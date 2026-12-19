package study.lexico.pocket;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ClipData;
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
    private static final String DOWNLOAD = "https://github.com/" + REPO + "/releases/download/";
    private static final String TAG_FILES = "https://raw.githubusercontent.com/" + REPO + "/refs/tags/";
    private static final long MAX_APK = 100L * 1024 * 1024;
    static final int INSTALL_ACCESS = 73;

    private final Activity activity;
    private boolean busy;
    private boolean askingInstallAccess;

    AppUpdate(Activity activity) {
        this.activity = activity;
    }

    void check(boolean manual) {
        if (busy || askingInstallAccess) {
            if (manual) message("Проверка или загрузка уже выполняется.");
            return;
        }
        run(() -> {
            ByteArrayOutputStream response = new ByteArrayOutputStream();
            if (!transfer(LATEST, response, 512 * 1024, true)) {
                if (manual) onScreen(() -> message("На GitHub пока нет релиза."));
                return;
            }
            JSONObject release = new JSONObject(response.toString("UTF-8"));
            String tag = release.getString("tag_name");
            PackageInfo installed = installedPackage();
            if (!isNewer(tag, installed.versionName)) {
                if (manual) onScreen(() -> message("У тебя актуальная версия Лекси."));
                return;
            }
            String filename = "Lexi-" + tag.substring(1) + ".apk";
            String expectedUrl = DOWNLOAD + tag + "/" + filename;
            JSONArray assets = release.getJSONArray("assets");
            for (int i = 0; i < assets.length(); i++) {
                JSONObject asset = assets.getJSONObject(i);
                if (filename.equals(asset.optString("name"))
                        && expectedUrl.equals(asset.optString("browser_download_url"))) {
                    long size = asset.getLong("size");
                    if (size <= 0 || size > MAX_APK) throw new IOException("Invalid asset size");
                    onScreen(() -> offer(tag.substring(1), expectedUrl, size));
                    return;
                }
            }
            String taggedUrl = TAG_FILES + tag + "/releases/" + filename;
            onScreen(() -> offer(tag.substring(1), taggedUrl, -1));
        }, "Не удалось проверить обновления. Попробуй позже.", manual);
    }

    static boolean isNewer(String tag, String current) {
        if (!tag.matches("v[0-9]{1,6}(\\.[0-9]{1,6}){1,2}")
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
        new AlertDialog.Builder(activity)
                .setTitle("Доступна Лекси " + version)
                .setMessage("Скачать обновление с GitHub?")
                .setNegativeButton("Позже", null)
                .setPositiveButton("Скачать", (dialog, button) -> download(url, size))
                .show();
    }

    private void download(String url, long size) {
        if (busy) return;
        message("Скачиваю обновление…");
        run(() -> {
            File incomplete = new File(activity.getCacheDir(), "lexi-update-staged.apk");
            File apk = updateFile(activity);
            try {
                try (FileOutputStream stream = new FileOutputStream(incomplete)) {
                    transfer(url, stream, size > 0 ? size : MAX_APK, false);
                }
                if ((size > 0 && incomplete.length() != size) || !isValidUpgrade(incomplete)) {
                    throw new IOException("Invalid update APK");
                }
                if (!incomplete.renameTo(apk)) throw new IOException("Cannot stage update APK");
                onScreen(this::install);
            } finally {
                incomplete.delete();
            }
        }, "Не удалось скачать или проверить APK. Попробуй позже.", true);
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
        if (!activity.getPackageManager().canRequestPackageInstalls()) {
            new AlertDialog.Builder(activity)
                    .setTitle("Разрешение Android")
                    .setMessage("Разреши Лекси устанавливать обновления. Затем подтверди установку в системном окне.")
                    .setNegativeButton("Позже", null)
                    .setPositiveButton("Открыть настройки", (dialog, button) -> {
                        askingInstallAccess = true;
                        try {
                            activity.startActivityForResult(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                                    Uri.parse("package:" + activity.getPackageName())), INSTALL_ACCESS);
                        } catch (RuntimeException error) {
                            askingInstallAccess = false;
                            message("Не удалось открыть настройки установки.");
                        }
                    })
                    .show();
            return;
        }
        if (!updateFile(activity).isFile()) {
            message("Файл обновления недоступен. Скачай его ещё раз.");
            return;
        }
        Uri apk = UpdateFileProvider.uri(activity);
        Intent installer = new Intent(Intent.ACTION_VIEW)
                .setDataAndType(apk, "application/vnd.android.package-archive")
                .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        installer.setClipData(ClipData.newRawUri("Lexi update", apk));
        try {
            activity.startActivity(installer);
        } catch (RuntimeException error) {
            message("Android не смог открыть установщик.");
        }
    }

    void onInstallAccessResult() {
        askingInstallAccess = false;
        if (activity.getPackageManager().canRequestPackageInstalls()) install();
    }

    private static boolean transfer(String address, OutputStream output, long limit,
                                    boolean metadata) throws IOException {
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
            connection.setConnectTimeout(12000);
            connection.setReadTimeout(20000);
            connection.setRequestProperty("User-Agent", "Lexi-Android");
            if (metadata) connection.setRequestProperty("Accept", "application/vnd.github+json");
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
                    for (int count; (count = input.read(buffer)) != -1;) {
                        total += count;
                        if (total > limit) throw new IOException("Response exceeded size limit");
                        output.write(buffer, 0, count);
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
        void run() throws Exception;
    }

    private void run(Operation operation, String failure, boolean showFailure) {
        busy = true;
        new Thread(() -> {
            try {
                operation.run();
            } catch (Exception error) {
                if (showFailure) onScreen(() -> message(failure));
            } finally {
                activity.runOnUiThread(() -> busy = false);
            }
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
