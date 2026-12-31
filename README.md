# TVST Mod

Offline single-player mod for **TV Station Tycoon** (Electron). Press **F1** in game to open the menu.
Made for build 27674010. The in-game menu is in Russian.

[English](#english) · [Русский](#русский)

## English

**Features**

- Money: add any amount, or keep the budget above 1 million
- Reputation, viewer loyalty and sponsor reputation up to 100
- Crew: always happy, never quits
- Shows: refresh them all, or never wear out from reruns
- Licenses: extend them all, or never expire

The mod is disabled in online games, and results are not sent to the shared leaderboard.

**Install**

1. Close the game and back up your save.
2. Put `tvmod`, `install.bat` and `uninstall.bat` next to `TV Station Tycoon.exe`.
3. Run `install.bat`.
4. Start the game as usual and press **F1**.

Run `uninstall.bat` to remove the mod and restore the original state.

**How it works**

`install.bat` renames `resources\app.asar` to `game.asar` and puts a small loader in `resources\app`. The loader starts the original game and adds the menu. The contents of the game's files are not modified.

## Русский

**Возможности**

- Деньги: любая сумма, или бюджет не падает ниже 1 млн
- Репутация, лояльность зрителей и репутация у спонсоров до 100
- Команда всегда довольна и не уходит
- Передачи: освежить все, или они не надоедают от повторов
- Лицензии: продлить все, или они не кончаются

В сетевой игре мод отключён, результаты в общую таблицу рекордов не отправляются.

**Установка**

1. Закройте игру и сделайте копию сохранения.
2. Положите `tvmod`, `install.bat` и `uninstall.bat` в папку, где лежит `TV Station Tycoon.exe`.
3. Запустите `install.bat`.
4. Запустите игру как обычно и нажмите **F1**.

Убрать мод и вернуть всё как было: `uninstall.bat`.

**Как это работает**

`install.bat` переименовывает `resources\app.asar` в `game.asar` и кладёт в `resources\app` маленький загрузчик. Он запускает оригинальную игру и добавляет меню. Содержимое файлов игры не меняется.

---

Unofficial fan-made mod, not affiliated with the game's developer. No game files are included.
License: [MIT](LICENSE)
