package study.lexico.pocket;

import android.app.Activity;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.IntentFilter;
import android.content.pm.PackageInstaller;
import android.os.Build;
import android.webkit.WebView;
import java.io.FileInputStream;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.provider.Settings;
import android.widget.Toast;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.URL;
import java.util.Arrays;
import javax.net.ssl.HttpsURLConnection;
import org.json.JSONArray;
import org.json.JSONObject;

final class AppUpdate {
    private static final String REPO = "kokazolik/lexi-android";
    private static final String LATEST = "https://api.github.com/repos/" + REPO + "/releases/latest";
    private static final String RELEASES = "https://github.com/" + REPO + "/releases/";
    private static final String DOWNLOAD = "https://github.com/" + REPO + "/releases/download/";
    private static final String TAG_FILES = "https://raw.githubusercontent.com/" + REPO + "/refs/tags/";
    private static final long MAX_APK = 100L * 1024 * 1024;
    static final int INSTALL_ACCESS = 73;

    private final Activity activity;
    private boolean busy;
    private boolean askingInstallAccess;
    private final WebView web;
    private final PackageInstaller installer;
    private final String resultAction;
    private volatile int sessionId = -1;
    private boolean resumed;
    private Intent confirmation;
    private Release available;
    private String phase = "";
    private String caption = "";
    private int percent = -1;

    private static final class Release {
        final String version;
        final String url;
        final long size;

        Release(String version, String url, long size) {
            this.version = version;
            this.url = url;
            this.size = size;
        }
    }

    private final BroadcastReceiver installResult = new BroadcastReceiver() {
        @Override public void onReceive(Context context, Intent result) {
            if (sessionId < 0 || result.getIntExtra(PackageInstaller.EXTRA_SESSION_ID, -1) != sessionId) return;
            int status = result.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
            if (status == PackageInstaller.STATUS_PENDING_USER_ACTION) {
                confirmation = result.getParcelableExtra(Intent.EXTRA_INTENT);
                if (confirmation != null) {
                    show("confirm", "Подтверди обновление в окне Android.", -1);
                    openConfirmation();
                    return;
                }
            }
            sessionId = -1;
            confirmation = null;
            if (status == PackageInstaller.STATUS_SUCCESS) {
                show("complete", "Обновление установлено.", 100);
            } else if (status == PackageInstaller.STATUS_FAILURE_ABORTED) {
                show("ready", "Установка отменена. APK уже скачан.", -1);
            } else {
                show("ready", "Android не завершил установку. Можно повторить.", -1);
            }
        }
    };

    private final PackageInstaller.SessionCallback sessionProgress = new PackageInstaller.SessionCallback() {
        @Override public void onCreated(int id) {}
        @Override public void onBadgingChanged(int id) {}
        @Override public void onActiveChanged(int id, boolean active) {}
        @Override public void onFinished(int id, boolean success) {}
        @Override public void onProgressChanged(int id, float progress) {
            if (id == sessionId && "install".equals(phase)) {
                show("install", "Android устанавливает обновление…",
                        Math.min(99, Math.max(0, Math.round(progress * 100))));
            }
        }
    };

    AppUpdate(Activity activity, WebView web) {
        this.activity = activity;
        this.web = web;
        installer = activity.getPackageManager().getPackageInstaller();
        resultAction = activity.getPackageName() + ".UPDATE_RESULT." + java.util.UUID.randomUUID();
        IntentFilter filter = new IntentFilter(resultAction);
        if (Build.VERSION.SDK_INT >= 33) {
            activity.registerReceiver(installResult, filter, Context.RECEIVER_NOT_EXPORTED);
        } else {
            activity.registerReceiver(installResult, filter);
        }
        installer.registerSessionCallback(sessionProgress, new android.os.Handler(activity.getMainLooper()));
    }

    void resume() {
        resumed = true;
        openConfirmation();
    }

    void pause() {
        resumed = false;
    }

    void close() {
        installer.unregisterSessionCallback(sessionProgress);
        activity.unregisterReceiver(installResult);
    }

    private void openConfirmation() {
        if (!resumed || confirmation == null) return;
        Intent prompt = confirmation;
        confirmation = null;
        try {
            activity.startActivity(prompt);
            show("install", "Установка обновления…", -1);
        } catch (RuntimeException error) {
            int id = sessionId;
            sessionId = -1;
            if (id >= 0) {
                try { installer.abandonSession(id); }
                catch (RuntimeException ignored) { /* Android may already have closed the session. */ }
            }
            show("ready", "Не удалось открыть окно подтверждения Android.", -1);
        }
    }

    void publish() {
        JSONObject state = new JSONObject();
        try {
            state.put("phase", phase);
            state.put("caption", caption);
            state.put("version", available == null ? "" : available.version);
            state.put("percent", percent);
        } catch (org.json.JSONException impossible) {
            throw new IllegalStateException(impossible);
        }
        web.evaluateJavascript("window.renderLexiUpdate && window.renderLexiUpdate(" + state + ")", null);
    }

    private void show(String stage, String text, int progress) {
        phase = stage;
        caption = text;
        percent = progress;
        publish();
    }

    boolean dismiss() {
        if (phase.isEmpty()) return false;
        if ("offer".equals(phase) || "failed".equals(phase) || "ready".equals(phase)
                || "permission".equals(phase) || "complete".equals(phase)
                || "checkFailed".equals(phase) || "current".equals(phase)) show("", "", -1);
        return true;
    }

    void act(String action) {
        if ("dismiss".equals(action)) {
            dismiss();
        } else if ("check".equals(action) && "checkFailed".equals(phase)) {
            check(true);
        } else if ("download".equals(action) && available != null
                && ("offer".equals(phase) || "failed".equals(phase))) {
            download(available.url, available.size);
        } else if ("install".equals(action) && "ready".equals(phase)) {
            install();
        } else if ("permission".equals(action) && "permission".equals(phase) && !askingInstallAccess) {
            askingInstallAccess = true;
            try {
                activity.startActivityForResult(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                        Uri.parse("package:" + activity.getPackageName())), INSTALL_ACCESS);
            } catch (RuntimeException error) {
                askingInstallAccess = false;
                show("ready", "Не удалось открыть настройки установки.", -1);
            }
        }
    }

    void check(boolean manual) {
        if (busy || askingInstallAccess || sessionId >= 0) {
            if (manual) message("Проверка или загрузка уже выполняется.");
            return;
        }
        if (manual) {
            available = null;
            show("checking", "Проверяю последнюю версию на GitHub…", -1);
        }
        run(() -> {
            String installed = installedPackage().versionName;
            Release release;
            try {
                release = apiRelease();
            } catch (IOException | org.json.JSONException apiError) {
                try {
                    String tag = latestTagFromWeb();
                    release = tag == null ? null : taggedRelease(tag);
                } catch (IOException webError) {
                    if (!manual) return null;
                    String details = "GitHub API: " + networkReason(apiError)
                            + ". Сайт GitHub: " + networkReason(webError) + ".";
                    return () -> show("checkFailed", details, -1);
                }
            }
            if (release == null || !isNewer("v" + release.version, installed)) {
                if (!manual) return null;
                String text = release == null ? "На GitHub пока нет релиза." : "У тебя актуальная версия Лекси.";
                return () -> show("current", text, -1);
            }
            Release next = release;
            return () -> offer(next.version, next.url, next.size);
        }, "Не удалось проверить обновления.", false, manual);
    }

    private static Release taggedRelease(String tag) {
        String version = tag.substring(1);
        return new Release(version, TAG_FILES + tag + "/releases/Lexi-" + version + ".apk", -1);
    }

    private static Release apiRelease() throws IOException, org.json.JSONException {
        ByteArrayOutputStream response = new ByteArrayOutputStream();
        if (!transfer(LATEST, response, 512 * 1024, true, -1, null)) {
            throw new IOException("GitHub HTTP 404");
        }
        JSONObject release = new JSONObject(response.toString("UTF-8"));
        String tag = release.getString("tag_name");
        if (!validTag(tag)) throw new IOException("Invalid release tag");
        Release fallback = taggedRelease(tag);
        String filename = "Lexi-" + fallback.version + ".apk";
        String expectedUrl = DOWNLOAD + tag + "/" + filename;
        JSONArray assets = release.getJSONArray("assets");
        for (int i = 0; i < assets.length(); i++) {
            JSONObject asset = assets.getJSONObject(i);
            long size = asset.optLong("size");
            if (filename.equals(asset.optString("name")) && expectedUrl.equals(asset.optString("browser_download_url"))
                    && size > 0 && size <= MAX_APK) {
                return new Release(fallback.version, expectedUrl, size);
            }
        }
        return fallback;
    }

    static String latestTagFromWeb() throws IOException {
        URL url = new URL(RELEASES + "latest");
        HttpsURLConnection connection = (HttpsURLConnection) url.openConnection();
        connection.setRequestMethod("HEAD");
        connection.setInstanceFollowRedirects(false);
        connection.setConnectTimeout(6500);
        connection.setReadTimeout(8000);
        connection.setRequestProperty("User-Agent", "Lexi-Android");
        connection.setRequestProperty("Cache-Control", "no-cache");
        try {
            int code = connection.getResponseCode();
            if (code == 404) return null;
            if (code != 301 && code != 302 && code != 303 && code != 307 && code != 308) {
                throw new IOException("GitHub HTTP " + code);
            }
            String location = connection.getHeaderField("Location");
            if (location == null) throw new IOException("Missing release redirect");
            String destination = new URL(url, location).toString();
            if (destination.equals(RELEASES.substring(0, RELEASES.length() - 1))) return null;
            String prefix = RELEASES + "tag/";
            if (!destination.startsWith(prefix)) throw new IOException("Invalid release redirect");
            String tag = destination.substring(prefix.length());
            if (!validTag(tag)) throw new IOException("Invalid release tag");
            return tag;
        } finally {
            connection.disconnect();
        }
    }

    private static String networkReason(Exception error) {
        if (error instanceof java.net.UnknownHostException) return "адрес недоступен";
        if (error instanceof java.net.SocketTimeoutException) return "время ожидания истекло";
        if (error instanceof javax.net.ssl.SSLException) return "ошибка защищённого соединения";
        String reason = error.getMessage();
        if (reason != null && reason.matches("GitHub HTTP [0-9]{3}")) return reason.substring(7);
        if (error instanceof org.json.JSONException) return "не удалось прочитать ответ";
        return "нет ответа или ответ не распознан";
    }

    private static boolean validTag(String tag) {
        return tag.matches("v[0-9]{1,6}(\\.[0-9]{1,6}){1,2}");
    }

    static boolean isNewer(String tag, String current) {
        if (!validTag(tag)
                || current == null || !current.matches("[0-9]{1,6}(\\.[0-9]{1,6}){1,2}")) {
            return false;
        }
        String[] candidate = tag.substring(1).split("\\.");
        String[] installed = current.split("\\.");
        for (int i = 0; i < Math.max(candidate.length, installed.length); i++) {
            int next = i < candidate.length ? Integer.parseInt(candidate[i]) : 0;
            int previous = i < installed.length ? Integer.parseInt(installed[i]) : 0;
            if (next != previous) return next > previous;
        }
        return false;
    }

    private void offer(String version, String url, long size) {
        if (askingInstallAccess) return;
        available = new Release(version, url, size);
        show("offer", "Новая версия готова к скачиванию.", -1);
    }

    private void download(String url, long size) {
        if (busy) return;
        show("download", "Скачиваю APK с GitHub…", size > 0 ? 0 : -1);
        run(() -> {
            File incomplete = new File(activity.getCacheDir(), "lexi-update-staged.apk");
            try {
                try (FileOutputStream stream = new FileOutputStream(incomplete)) {
                    transfer(url, stream, size > 0 ? size : MAX_APK, false, size,
                            progress -> onScreen(() -> show("download", "Скачиваю APK с GitHub…", progress)));
                }
                onScreen(() -> show("verify", "Проверяю подпись приложения…", -1));
                if ((size > 0 && incomplete.length() != size) || !isValidUpgrade(incomplete)) {
                    throw new IOException("Invalid update APK");
                }
                if (!incomplete.renameTo(updateFile(activity))) throw new IOException("Cannot stage update APK");
                return () -> show("ready", "Файл проверен. Всё готово к установке.", -1);
            } finally {
                incomplete.delete();
            }
        }, "Не удалось скачать или проверить APK. Попробуй ещё раз.", true, true);
    }

    @SuppressWarnings("deprecation")
    private PackageInfo installedPackage() throws PackageManager.NameNotFoundException {
        return activity.getPackageManager().getPackageInfo(
                activity.getPackageName(), PackageManager.GET_SIGNATURES);
    }

    @SuppressWarnings("deprecation")
    private boolean isValidUpgrade(File apk) throws PackageManager.NameNotFoundException {
        PackageInfo installed = installedPackage();
        PackageInfo candidate = activity.getPackageManager().getPackageArchiveInfo(
                apk.getAbsolutePath(), PackageManager.GET_SIGNATURES);
        return candidate != null && installed.packageName.equals(candidate.packageName)
                && candidate.versionCode > installed.versionCode
                && candidate.signatures != null && installed.signatures != null
                && Arrays.equals(installed.signatures, candidate.signatures);
    }

    static File updateFile(android.content.Context context) {
        return new File(context.getCacheDir(), "lexi-update.apk");
    }

    private void install() {
        if (busy || sessionId >= 0) return;
        if (!activity.getPackageManager().canRequestPackageInstalls()) {
            show("permission", "В настройках Android разреши Лекси устанавливать обновления.", -1);
            return;
        }
        File apk = updateFile(activity);
        if (!apk.isFile()) {
            show("failed", "Файл обновления недоступен. Скачай его ещё раз.", -1);
            return;
        }
        show("prepare", "Передаю APK установщику Android…", 0);
        run(() -> {
            PackageInstaller.SessionParams params = new PackageInstaller.SessionParams(
                    PackageInstaller.SessionParams.MODE_FULL_INSTALL);
            params.setAppPackageName(activity.getPackageName());
            params.setSize(apk.length());
            int id = installer.createSession(params);
            sessionId = id;
            boolean committed = false;
            try (PackageInstaller.Session session = installer.openSession(id);
                 InputStream input = new FileInputStream(apk)) {
                try (OutputStream output = session.openWrite("base.apk", 0, apk.length())) {
                    byte[] buffer = new byte[65536];
                    long total = 0;
                    int lastPercent = -1;
                    for (int count; (count = input.read(buffer)) != -1;) {
                        output.write(buffer, 0, count);
                        total += count;
                        int progress = (int) (total * 100 / apk.length());
                        if (progress != lastPercent) {
                            lastPercent = progress;
                            onScreen(() -> show("prepare", "Передаю APK установщику Android…", progress));
                        }
                    }
                    session.fsync(output);
                }
                Intent result = new Intent(resultAction).setPackage(activity.getPackageName());
                int flags = PendingIntent.FLAG_UPDATE_CURRENT;
                if (Build.VERSION.SDK_INT >= 31) flags |= PendingIntent.FLAG_MUTABLE;
                PendingIntent callback = PendingIntent.getBroadcast(activity, id, result, flags);
                onScreen(() -> show("confirm", "Ожидаю подтверждения Android…", -1));
                session.commit(callback.getIntentSender());
                committed = true;
                return null;
            } finally {
                if (!committed) {
                    sessionId = -1;
                    installer.abandonSession(id);
                }
            }
        }, "Не удалось подготовить установку. Можно повторить.", false, true);
    }

    void onInstallAccessResult() {
        askingInstallAccess = false;
        if (activity.getPackageManager().canRequestPackageInstalls()) install();
    }

    private interface Progress {
        void report(int percent);
    }

    private static boolean transfer(String address, OutputStream output, long limit,
                                    boolean metadata, long expectedSize, Progress progress) throws IOException {
        URL url = new URL(address);
        for (int redirect = 0; redirect <= 5; redirect++) {
            String host = url.getHost();
            if (!"https".equals(url.getProtocol()) || !(metadata ? "api.github.com".equals(host)
                    : "github.com".equals(host) || "release-assets.githubusercontent.com".equals(host)
                            || "objects.githubusercontent.com".equals(host) || "raw.githubusercontent.com".equals(host))) {
                throw new IOException("Unexpected GitHub URL");
            }
            HttpsURLConnection connection = (HttpsURLConnection) url.openConnection();
            connection.setInstanceFollowRedirects(false);
            connection.setConnectTimeout(metadata ? 6500 : 12000);
            connection.setReadTimeout(metadata ? 8000 : 20000);
            connection.setRequestProperty("User-Agent", "Lexi-Android");
            connection.setRequestProperty("Accept-Encoding", "identity");
            if (metadata) {
                connection.setRequestProperty("Accept", "application/vnd.github+json");
                connection.setRequestProperty("Cache-Control", "no-cache");
            }
            try {
                int status = connection.getResponseCode();
                if (status >= 300 && status < 400) {
                    String target = connection.getHeaderField("Location");
                    if (target == null) throw new IOException("Missing redirect target");
                    url = new URL(url, target);
                    continue;
                }
                if (metadata && status == 404) return false;
                if (status != 200) throw new IOException("GitHub HTTP " + status);
                try (InputStream input = connection.getInputStream()) {
                    byte[] buffer = new byte[32768];
                    long total = 0;
                    long length = expectedSize > 0 ? expectedSize : connection.getContentLengthLong();
                    int lastPercent = -1;
                    for (int count; (count = input.read(buffer)) != -1;) {
                        total += count;
                        if (total > limit) throw new IOException("Response exceeded size limit");
                        output.write(buffer, 0, count);
                        if (progress != null && length > 0) {
                            int value = (int) Math.min(100, total * 100 / length);
                            if (value != lastPercent) {
                                lastPercent = value;
                                progress.report(value);
                            }
                        }
                    }
                }
                return true;
            } finally {
                connection.disconnect();
            }
        }
        throw new IOException("Too many redirects");
    }

    private interface Operation {
        Runnable run() throws Exception;
    }

    private void run(Operation operation, String failure, boolean downloading, boolean showFailure) {
        busy = true;
        new Thread(() -> {
            Runnable completion;
            try {
                completion = operation.run();
            } catch (Exception error) {
                completion = showFailure ? () -> {
                    if (downloading) show("failed", failure, -1);
                    else if ("checking".equals(phase)) show("checkFailed", failure, -1);
                    else if ("prepare".equals(phase) || "confirm".equals(phase)) show("ready", failure, -1);
                    else message(failure);
                } : null;
            }
            Runnable done = completion;
            onScreen(() -> {
                busy = false;
                if (done != null) done.run();
            });
        }, "Lexi update").start();
    }

    private void onScreen(Runnable action) {
        activity.runOnUiThread(() -> {
            if (!activity.isFinishing() && !activity.isDestroyed()) action.run();
        });
    }

    private void message(String text) {
        Toast.makeText(activity, text, Toast.LENGTH_SHORT).show();
    }
}
