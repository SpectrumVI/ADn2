# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: app.spec.js >> категории и поиск справочника возвращают статью правильной категории
- Location: tests\app.spec.js:55:1

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: true
Received: false
```

# Page snapshot

```yaml
- generic [ref=e2]:
  - banner [ref=e3]:
    - generic [ref=e4]:
      - link "ArcaneDice" [ref=e5] [cursor=pointer]:
        - /url: "#/home"
      - navigation "Основная навигация" [ref=e6]:
        - link "Главная" [ref=e7] [cursor=pointer]:
          - /url: "#/home"
        - link "Справочник" [ref=e8] [cursor=pointer]:
          - /url: "#/directory"
        - link "Гильдия" [ref=e9] [cursor=pointer]:
          - /url: "#/guild"
      - button "Войти" [ref=e11] [cursor=pointer]
  - main [ref=e12]:
    - generic [ref=e13]:
      - generic [ref=e14]:
        - paragraph [ref=e15]: ПОЛЕВОЙ СПРАВОЧНИК
        - heading "Знания тоже оружие." [level=1] [ref=e16]: Знания тожеоружие.
        - paragraph [ref=e17]: Расы, классы, заклинания и правила. Всё, что пригодится в следующем приключении.
      - generic [ref=e18]:
        - generic [ref=e19]:
          - generic [ref=e20]: Поиск
          - searchbox "Поиск" [ref=e21]
        - tablist [ref=e22]:
          - tab "Расы" [ref=e23] [cursor=pointer]
          - tab "Классы" [ref=e24] [cursor=pointer]
          - tab "Заклинания" [active] [ref=e25] [cursor=pointer]
          - tab "Правила" [ref=e26] [cursor=pointer]
      - region "Образы магии" [ref=e27]:
        - figure "Заклинание" [ref=e28]
        - figure "Проклятие" [ref=e31]
        - figure "Заклятье" [ref=e34]
        - figure "Магия" [ref=e37]
        - figure "Способность" [ref=e40]
      - generic [ref=e43]:
        - generic [ref=e44]: 4 записи
        - generic [ref=e45]: СПРАВОЧНИК ИСКАТЕЛЕЙ
      - generic [ref=e46]:
        - article [ref=e47]:
          - generic [ref=e49]:
            - generic [ref=e50]: Заклинание
            - heading "Огненный снаряд" [level=3] [ref=e52]
            - paragraph [ref=e53]: Искра превращается в точный сгусток пламени и летит к выбранной цели.
            - button "Читать" [ref=e54] [cursor=pointer]
        - article [ref=e55]:
          - generic [ref=e57]:
            - generic [ref=e58]: Заклинание
            - heading "Лечащее слово" [level=3] [ref=e60]
            - paragraph [ref=e61]: Короткая молитва возвращает союзнику силы на расстоянии.
            - button "Читать" [ref=e62] [cursor=pointer]
        - article [ref=e63]:
          - generic [ref=e65]:
            - generic [ref=e66]: Заклинание
            - heading "Волшебная рука" [level=3] [ref=e68]
            - paragraph [ref=e69]: Полупрозрачная ладонь помогает достать предмет или проверить ловушку.
            - button "Читать" [ref=e70] [cursor=pointer]
        - article [ref=e71]:
          - generic [ref=e73]:
            - generic [ref=e74]: Заклинание
            - heading "Щит" [level=3] [ref=e76]
            - paragraph [ref=e77]: Магический барьер возникает в нужное мгновение и отклоняет удар.
            - button "Читать" [ref=e78] [cursor=pointer]
  - contentinfo [ref=e79]:
    - generic [ref=e80]:
      - link "ArcaneDice" [ref=e81] [cursor=pointer]:
        - /url: "#/home"
      - generic [ref=e82]: © 2026 ArcaneDice. Истории создаём вместе.
      - generic [ref=e83]:
        - link "Справочник" [ref=e84] [cursor=pointer]:
          - /url: "#/directory"
        - link "Гильдия" [ref=e85] [cursor=pointer]:
          - /url: "#/guild"
  - button "Поддержка" [ref=e87] [cursor=pointer]
```

# Test source

```ts
  1   | import { expect, test } from '@playwright/test';
  2   | 
  3   | async function register(page, role = 'player') {
  4   |   await page.setViewportSize({ width: 1240, height: 890 });
  5   |   await page.goto('/');
  6   |   await page.getByRole('button', { name: 'Войти', exact: true }).click();
  7   |   await page.screenshot({ path: 'test-results/auth-login-check.png' });
  8   |   await page.getByRole('button', { name: 'Зарегистрироваться' }).click();
  9   |   await page.screenshot({ path: 'test-results/auth-register-check.png' });
  10  |   await page.getByLabel('Имя героя').fill(`Игрок ${Date.now()}`);
  11  |   await page.getByLabel('Электронная почта').fill(`${role}-${Date.now()}@example.test`);
  12  |   await page.getByLabel('Пароль').fill('demo-password-42');
  13  |   await expect(page.getByLabel('Кем ты будешь?')).toHaveCSS('border-radius', '5px');
  14  |   await page.getByLabel('Кем ты будешь?').selectOption(role);
  15  |   await page.getByRole('button', { name: 'Создать аккаунт' }).click();
  16  |   await expect(page.getByTitle('Профиль')).toBeVisible();
  17  | }
  18  | 
  19  | test('главная показывает справочник без выдуманных рейтингов и сессий', async ({ page }) => {
  20  |   const pageErrors = [];
  21  |   page.on('pageerror', (error) => pageErrors.push(error.message));
  22  |   await page.setViewportSize({ width: 1252, height: 702 });
  23  |   await page.goto('/', { waitUntil: 'domcontentloaded' });
  24  |   await expect(page).toHaveTitle('ArcaneDice');
  25  |   const artwork = page.getByRole('img', {
  26  |     name: 'Старинная карта мира с отмеченными землями',
  27  |   });
  28  |   await expect(artwork).toBeVisible();
  29  |   await expect.poll(() => artwork.evaluate((image) => image.naturalWidth)).toBeGreaterThan(0);
  30  |   await expect(page.locator('.hero-map-logo')).toHaveCount(0);
  31  |   await expect(page.locator('link[rel="icon"]')).toHaveAttribute('href', /logo-map/);
  32  |   const tornEdges = page.locator('.hero-tear');
  33  |   await expect(tornEdges).toHaveCount(2);
  34  |   for (const edge of await tornEdges.all()) {
  35  |     await expect.poll(() => edge.evaluate((image) => image.naturalWidth)).toBeGreaterThan(0);
  36  |   }
  37  |   const globalTexture = await page
  38  |     .locator('body')
  39  |     .evaluate((body) => getComputedStyle(body).backgroundImage);
  40  |   expect(globalTexture).toContain('page-paper-dark');
  41  |   await page.setViewportSize({ width: 1930, height: 643 });
  42  |   await page.screenshot({ path: 'test-results/home-torn-edges-reference-size.png' });
  43  |   await page.setViewportSize({ width: 1252, height: 702 });
  44  |   await page.screenshot({ path: 'test-results/home-dark-fantasy-check.png' });
  45  |   await expect(page.locator('.hero h1')).toContainText('Мир полон');
  46  |   await expect(page.locator('.featured-card')).toHaveCount(3);
  47  |   await expect(page.locator('.featured-thumb').first()).toBeVisible();
  48  |   await expect(page.getByText('Эльф', { exact: true })).toBeVisible();
  49  |   await expect(page.locator('.sessions-empty')).toContainText('опубликованные мастерами');
  50  |   await expect(page.getByText(/ТОП-3|уже [\d\s]+ искател/i)).toHaveCount(0);
  51  |   await expect(page.locator('.api-status')).toHaveCount(0);
  52  |   expect(pageErrors).toEqual([]);
  53  | });
  54  | 
  55  | test('категории и поиск справочника возвращают статью правильной категории', async ({ page }) => {
  56  |   await page.setViewportSize({ width: 1240, height: 890 });
  57  |   await page.goto('/#/directory');
  58  |   const globalTexture = await page
  59  |     .locator('body')
  60  |     .evaluate((body) => getComputedStyle(body).backgroundImage);
  61  |   expect(globalTexture).toContain('page-paper-dark');
  62  |   await expect(page.getByRole('tab', { name: 'Расы' })).toHaveClass(/active/);
  63  |   await page.screenshot({ path: 'test-results/directory-dark-fantasy-check.png' });
  64  |   await expect(page.locator('.directory-art').first()).toHaveAttribute('src', /race-elf\.png$/);
  65  |   await page.getByRole('button', { name: '2', exact: true }).click();
  66  |   await expect(page.locator('.directory-card h3').first()).toHaveText('Аасимар');
  67  |   await expect(page.locator('.directory-art').first()).toHaveAttribute('src', /race-aasimar\.png$/);
  68  |   await page.getByRole('button', { name: '1', exact: true }).click();
  69  |   const racesTab = page.getByRole('tab', { name: 'Расы' });
  70  |   const classesTab = page.getByRole('tab', { name: 'Классы' });
  71  |   await expect(racesTab).toHaveCSS('background-color', 'rgb(241, 38, 47)');
  72  |   await classesTab.hover();
  73  |   await expect(classesTab).toHaveCSS('background-color', 'rgb(255, 224, 43)');
  74  |   await page.getByRole('tab', { name: 'Заклинания' }).click();
  75  |   await expect(page.locator('.spell-art-tile')).toHaveCount(5);
  76  |   await expect(page.locator('.spell-art-tile img').first()).toHaveAttribute(
  77  |     'src',
  78  |     /magic-spell\.webp$/,
  79  |   );
  80  |   expect(
  81  |     await page
  82  |       .locator('.spell-art-tile img')
  83  |       .evaluateAll((images) => images.every((image) => image.complete && image.naturalWidth > 0)),
> 84  |   ).toBe(true);
      |     ^ Error: expect(received).toBe(expected) // Object.is equality
  85  |   await page.getByRole('tab', { name: 'Правила' }).click();
  86  |   await expect(page.locator('.directory-art').first()).toHaveAttribute(
  87  |     'src',
  88  |     /reference-rules\.png$/,
  89  |   );
  90  |   await page.getByRole('tab', { name: 'Классы' }).click();
  91  |   await page.locator('.page-intro h1').hover();
  92  |   await expect(classesTab).toHaveCSS('background-color', 'rgb(241, 38, 47)');
  93  |   await expect(page.locator('.directory-card h3').first()).toHaveText('Воин');
  94  |   await expect(page.locator('.directory-art').first()).toHaveAttribute(
  95  |     'src',
  96  |     /class-fighter\.png$/,
  97  |   );
  98  |   await page.getByRole('button', { name: '2', exact: true }).click();
  99  |   await expect(page.locator('.directory-card h3').first()).toHaveText('Варвар');
  100 |   await expect(page.locator('.directory-art').first()).toHaveAttribute(
  101 |     'src',
  102 |     /class-barbarian\.png$/,
  103 |   );
  104 |   await page.getByRole('button', { name: '3', exact: true }).click();
  105 |   await expect(page.locator('.directory-card h3').first()).toHaveText('Изобретатель');
  106 |   await expect(page.locator('.directory-art').first()).toHaveAttribute(
  107 |     'src',
  108 |     /class-artificer\.jpg$/,
  109 |   );
  110 |   await page.getByPlaceholder('Найти в библиотеке...').fill('Волшебник');
  111 |   await expect(page.locator('.directory-card h3')).toHaveText(['Волшебник']);
  112 |   await page.getByRole('button', { name: 'Читать' }).click();
  113 |   await expect(page.getByRole('dialog')).toContainText('Волшебник');
  114 |   await page.screenshot({ path: 'test-results/article-modal-check.png' });
  115 | });
  116 | 
  117 | test('фильтры гильдии отбирают сессии по уровню и формату', async ({ page }) => {
  118 |   await page.route('**/api/sessions', (route) =>
  119 |     route.fulfill({
  120 |       json: [
  121 |         {
  122 |           id: 801,
  123 |           title: 'Тропа к крепости',
  124 |           masterName: 'Ведущий теста',
  125 |           masterLevel: 4,
  126 |           date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
  127 |           requiredLevel: '1-3',
  128 |           platform: 'Discord',
  129 |           format: 'online',
  130 |           description: 'Тестовая запись для фильтра.',
  131 |           slots: 2,
  132 |         },
  133 |         {
  134 |           id: 802,
  135 |           title: 'Последний поезд на север',
  136 |           masterName: 'Ведущий теста',
  137 |           masterLevel: 7,
  138 |           date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
  139 |           requiredLevel: '5-10',
  140 |           platform: 'Москва',
  141 |           format: 'offline',
  142 |           description: 'Тестовая запись для фильтра.',
  143 |           slots: 1,
  144 |         },
  145 |       ],
  146 |     }),
  147 |   );
  148 |   await page.setViewportSize({ width: 1240, height: 890 });
  149 |   await page.goto('/#/guild');
  150 |   await expect(page.locator('.session-card')).toHaveCount(2);
  151 |   await page.screenshot({ path: 'test-results/guild-dark-fantasy-check.png' });
  152 | 
  153 |   const levelFilter = page.getByRole('combobox', { name: 'УРОВЕНЬ' });
  154 |   await expect(levelFilter).toHaveCSS('border-radius', '5px');
  155 |   await levelFilter.click();
  156 |   await expect(page.locator('.filter-options')).toHaveCSS('border-radius', '5px');
  157 |   await page.getByRole('option', { name: '5-10' }).click();
  158 |   await expect(page.locator('.session-card h3')).toHaveText(['Последний поезд на север']);
  159 | 
  160 |   await page.getByRole('combobox', { name: 'УРОВЕНЬ' }).click();
  161 |   await page.getByRole('option', { name: 'Любой уровень' }).click();
  162 |   await page.getByRole('combobox', { name: 'ФОРМАТ' }).click();
  163 |   await page.getByRole('option', { name: 'Офлайн' }).click();
  164 |   await expect(page.locator('.session-card h3')).toHaveText(['Последний поезд на север']);
  165 | });
  166 | 
  167 | test('фильтр ближайших дат скрывает прошедшие сессии', async ({ page }) => {
  168 |   await page.route('**/api/sessions', (route) =>
  169 |     route.fulfill({
  170 |       json: [
  171 |         {
  172 |           id: 201,
  173 |           title: 'Предстоящее приключение',
  174 |           masterName: 'Наталья',
  175 |           masterLevel: 7,
  176 |           date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
  177 |           requiredLevel: '1-3',
  178 |           platform: 'Discord',
  179 |           format: 'online',
  180 |           description: 'Скоро',
  181 |           slots: 2,
  182 |         },
  183 |         {
  184 |           id: 202,
```