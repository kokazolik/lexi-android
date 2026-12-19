# Лекси

Офлайн-приложение для подготовки к экзамену по лексикологии. В нём 15 экзаменационных вопросов с полными ответами на английском, раскрывающиеся подсказки на русском, письменная проверка, озвучка и 50 карточек терминов. Прогресс хранится на устройстве.

## Установка

Готовый APK для Android 8.0 и новее доступен в [релизах](../../releases).

## Экраны

<img src="docs/Lexi41-contents.png" width="220" alt="Главная"> <img src="docs/Lexi41-lesson.png" width="220" alt="Урок"> <img src="docs/Lexi41-cards.png" width="220" alt="Карточки">

## Сборка

Понадобятся JDK, Python 3, zip, Android SDK Platform 35 и Android SDK Build Tools 34.0.0. Укажи каталог SDK в `ANDROID_SDK_ROOT` и запусти `./build.sh`. Скрипт соберёт `build/lexi-unsigned.apk`. Для установки подпиши его своим ключом через `apksigner`.

Учебный материал хранится в `source/course.json`. Скрипт `source/build.py` собирает офлайн-интерфейс в `assets/index.html`. Источники звуков указаны в [audio-credits.txt](assets/audio-credits.txt), лицензии шрифтов находятся в [assets/type](assets/type).
