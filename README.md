# ЛР7 — веб-интерфейс сметы небольшого проекта

Одностраничное Node.js-приложение для работы с серверным API из ЛР6. Пользователь задаёт URL API, адрес сохраняется в `localStorage`, добавляет работы и материалы и отправляет смету на сервер для расчёта.

## Docker-образ сервера из ЛР6

```text
ghcr.io/blatyaga666-arch/lab6-project-estimate:latest
```

Запуск API локально:

```bash
docker run --rm -p 8001:8000 ghcr.io/blatyaga666-arch/lab6-project-estimate:latest
```

В интерфейсе укажи `http://localhost:8001`, если сайт открыт в том же браузере и на том же компьютере, где запущен Docker. Если контейнер запущен на другом компьютере/сервере, укажи его адрес и порт. GitHub Pages работает по HTTPS; браузер может блокировать вызов API по HTTP. Для удалённого API настрой HTTPS либо используй интерфейс локально.

## Команды Node.js

Требуется Node.js 22+ и npm.

```bash
npm ci
npm run dev
npm test
npm run lint
npm run build
```

Сборка находится в `dist/`. `npm test` проверяет обработку URL сервера, сохранение настройки и проверку входной сметы. `npm run lint` проверяет JavaScript ESLint.

## GitHub Actions

При Pull Request выполняются три независимые проверки: тесты, ESLint и сборка. При push в `main`, если все проверки прошли, готовый сайт публикуется в GitHub Pages.

Для публикации в Pages открой **Settings → Pages → Build and deployment → Source** и выбери **GitHub Actions**. После публикации укажи URL GitHub Pages в поле **About → Website** репозитория.
