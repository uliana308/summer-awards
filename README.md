# SUMMERAWARDS 2027

Учебный командный сайт летней музыкальной премии SUMMERAWARDS

## Команда

| ФИО | Страница | Ветка |
|---|---|---|
| Полонская Ульяна Викторовна (лид) | Каркас, общие файлы, главная `index.html` | `main`, `feature/home` |
|Чиркунова Анастасия Андреевна | Расписание `schedule.html` | `feature/schedule` |
| Лесная Валерия Витальбевна | Лайтстик `lightstick.html` | `feature/lightstick` |
|Чиркунова Анастасия Андреевна | Билеты `tickets.html` | `feature/tickets` |

Файлы своей страницы: `<страница>.html`, `css/<страница>.css`, `js/<страница>.js`. Чужие файлы не трогаем.


## Структура

```
index.html          главная
schedule.html       расписание концерта
tickets.html        схема зала и покупка билетов
lightstick.html     подключение лайтстика
css/common.css      ОБЩИЕ стили: цвета, шрифты, кнопки, боковая панель, меню, подвал
css/<страница>.css  стили своей страницы
js/common.js        ОБЩИЙ скрипт: данные, заказы, панель, меню, подвал, анимации
js/<страница>.js    скрипт своей страницы
assets/img/         картинки (фото групп: assets/img/artists/<id>.jpg)
```

Общие файлы `common.css` и `common.js` меняем только по договорённости с командой. Свою страницу пишем в своих `css/<страница>.css` и `js/<страница>.js`.

## Общие договорённости

**ID объектов** (в `js/common.js`, не переименовывать):

- Артисты: `art-bts`, `art-seventeen`, `art-skz`, `art-blackpink`, `art-twice`, `art-aespa`, `art-newjeans`, `art-enhypen`
- Дни: `day-1` (Sunset Stage, 14.08), `day-2` (Night Stage, 15.08)
- Зоны зала: `zone-fan`, `zone-vip`, `zone-a`, `zone-b`, `zone-c`
- Номинации: `nom-artist`, `nom-song`, `nom-album`, `nom-stage`, `nom-global`, `nom-dance`, `nom-ost`, `nom-fan`
- Место: `<зона>-r<ряд>-s<место>`, например `zone-b-r4-s12`

**Ключ хранения заказов:** `summerawards_orders` (localStorage). Формат заказа:

```json
{
  "id": "ord-1723650000000",
  "day": "day-2",
  "seats": [{ "seatId": "zone-b-r4-s12", "zoneId": "zone-b", "price": 6500 }],
  "total": 6500,
  "name": "Иван",
  "email": "ivan@mail.ru",
  "status": "active",
  "createdAt": "2027-08-01T12:00:00.000Z"
}
```

Отмена меняет `status` на `"cancelled"`, заказ не удаляется. Работаем с заказами только через функции из `common.js`:

- `getOrders()` — все заказы
- `getActiveOrders()` — только активные
- `addOrder({ day, seats, name, email })` — создать заказ, сумма считается сама
- `cancelOrder(id)` — отменить заказ
- `getTakenSeats(dayId)` — занятые места на день

Также доступны: `ARTISTS`, `DAYS`, `ZONES`, `NOMINATIONS`, `getArtist(id)`, `getZone(id)`, `getDay(id)`, `formatPrice(n)`, `showToast(text)`.

**Фото групп:** у каждого артиста в `ARTISTS` есть поле `photo` (например `assets/img/artists/art-bts.jpg`). Используйте его, а не свои копии картинок. Откуда взяты фото, написано в `assets/img/artists/README.txt`.

**Стиль (важно, чтобы страницы выглядели одинаково):**

- Фон чёрный, акцент розовый `var(--c-pink)`, второй акцент пурпурный `var(--c-purple)`. Цвета берём только из переменных в `common.css`.
- Никаких скруглений: карточки и кнопки прямоугольные.
- Подписи без подчёркивания «_» на конце.
- Кнопки: `btn` (с рамкой), `btn--solid` (белая), `btn--pink` (розовая), `btn--sm` (маленькая). Подписи: `label`, `label--pink`. Заголовки: `h2`, `h3`.
- Мобильная версия обязательна. Проверяйте страницу на ширине 390 px (в браузере: F12 → значок телефона). Стили для телефона пишем в `@media (max-width: 900px) { … }`.

## Работа над своей страницей

**1. Создайте свою ветку** (один раз):
```bash
git checkout main
git pull
git checkout -b feature/schedule      # у каждого своя: feature/schedule, feature/lightstick, feature/tickets
```
Проверить, в какой ветке вы сейчас: `git branch` (текущая отмечена `*`).

**2. Делайте страницу.** В `<страница>.html` замените блок `<section class="stub">…</section>` своей вёрсткой. Не удаляйте `sa-rail`, `sa-menu`, `sa-topbar`, `sa-footer` и подключение `common.css` / `common.js`: из них собираются общие меню, шапка и подвал.

**3. Сохраняйте прогресс коммитами.** Каждый раз, когда кусок готов и работает:
```bash
git status                            # что изменилось
git add .
git commit -m "Расписание: таблица выступлений по дням"
```
Пишите в сообщении, что именно сделано. «fix» или «правки» не годится. Нужно минимум два осмысленных коммита: рабочая основа и доработка или исправление.

**4. Отправьте ветку на GitHub:**
```bash
git push -u origin feature/schedule   # первый раз
git push                              # следующие разы
```

**5. Создайте Pull Request (запрос на слияние).** На странице репозитория появится жёлтая плашка **Compare & pull request**: нажмите её. Если плашки нет: **Pull requests → New pull request**, где base: `main`, compare: ваша ветка.
- В названии укажите страницу, в описании — что сделано и что проверено.
- Справа в **Reviewers** выберите товарища, который будет проверять.

**6. Проверка.** Проверяющий открывает вкладку **Files changed**, запускает страницу у себя и пишет комментарии или нажимает **Review changes → Approve**. Чтобы запустить чужую ветку у себя:
```bash
git fetch
git checkout feature/lightstick
```
Автор исправляет замечания в той же ветке и снова делает `commit` и `push`. Pull Request обновится сам.

**7. Слияние.** Лид нажимает **Merge pull request**. После этого все обновляют у себя `main` (см. ниже).
