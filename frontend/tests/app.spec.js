import { expect, test } from '@playwright/test';

async function register(page, role = 'player') {
  await page.setViewportSize({ width: 1240, height: 890 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Войти', exact: true }).click();
  await page.screenshot({ path: 'test-results/auth-login-check.png' });
  await page.getByRole('button', { name: 'Зарегистрироваться' }).click();
  await page.screenshot({ path: 'test-results/auth-register-check.png' });
  await page.getByLabel('Имя героя').fill(`Игрок ${Date.now()}`);
  await page.getByLabel('Электронная почта').fill(`${role}-${Date.now()}@example.test`);
  await page.getByLabel('Пароль').fill('demo-password-42');
  await expect(page.getByLabel('Кем ты будешь?')).toHaveCSS('border-radius', '5px');
  await page.getByLabel('Кем ты будешь?').selectOption(role);
  await page.getByRole('button', { name: 'Создать аккаунт' }).click();
  await expect(page.getByTitle('Профиль')).toBeVisible();
}

test('главная показывает справочник без выдуманных рейтингов и сессий', async ({ page }) => {
  const pageErrors = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await page.setViewportSize({ width: 1252, height: 702 });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page).toHaveTitle('ArcaneDice');
  const artwork = page.getByRole('img', {
    name: 'Старинная карта мира с отмеченными землями',
  });
  await expect(artwork).toBeVisible();
  await expect.poll(() => artwork.evaluate((image) => image.naturalWidth)).toBeGreaterThan(0);
  await expect(page.locator('.hero-map-logo')).toHaveCount(0);
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute('href', /logo-map/);
  const tornEdges = page.locator('.hero-tear');
  await expect(tornEdges).toHaveCount(2);
  for (const edge of await tornEdges.all()) {
    await expect.poll(() => edge.evaluate((image) => image.naturalWidth)).toBeGreaterThan(0);
  }
  const globalTexture = await page
    .locator('body')
    .evaluate((body) => getComputedStyle(body).backgroundImage);
  expect(globalTexture).toContain('page-paper-dark');
  await page.setViewportSize({ width: 1930, height: 643 });
  await page.screenshot({ path: 'test-results/home-torn-edges-reference-size.png' });
  await page.setViewportSize({ width: 1252, height: 702 });
  await page.screenshot({ path: 'test-results/home-dark-fantasy-check.png' });
  await expect(page.locator('.hero h1')).toContainText('Мир полон');
  await expect(page.locator('.featured-card')).toHaveCount(3);
  await expect(page.locator('.featured-thumb').first()).toBeVisible();
  await expect(page.getByText('Эльф', { exact: true })).toBeVisible();
  await expect(page.locator('.sessions-empty')).toContainText('опубликованные мастерами');
  await expect(page.getByText(/ТОП-3|уже [\d\s]+ искател/i)).toHaveCount(0);
  await expect(page.locator('.api-status')).toHaveCount(0);
  expect(pageErrors).toEqual([]);
});

test('категории и поиск справочника возвращают статью правильной категории', async ({ page }) => {
  await page.setViewportSize({ width: 1240, height: 890 });
  await page.goto('/#/directory');
  const globalTexture = await page
    .locator('body')
    .evaluate((body) => getComputedStyle(body).backgroundImage);
  expect(globalTexture).toContain('page-paper-dark');
  await expect(page.getByRole('tab', { name: 'Расы' })).toHaveClass(/active/);
  await page.screenshot({ path: 'test-results/directory-dark-fantasy-check.png' });
  await expect(page.locator('.directory-art').first()).toHaveAttribute('src', /race-elf\.png$/);
  await page.getByRole('button', { name: '2', exact: true }).click();
  await expect(page.locator('.directory-card h3').first()).toHaveText('Аасимар');
  await expect(page.locator('.directory-art').first()).toHaveAttribute('src', /race-aasimar\.png$/);
  await page.getByRole('button', { name: '1', exact: true }).click();
  const racesTab = page.getByRole('tab', { name: 'Расы' });
  const classesTab = page.getByRole('tab', { name: 'Классы' });
  await expect(racesTab).toHaveCSS('background-color', 'rgb(241, 38, 47)');
  await classesTab.hover();
  await expect(classesTab).toHaveCSS('background-color', 'rgb(255, 224, 43)');
  await page.getByRole('tab', { name: 'Заклинания' }).click();
  await expect(page.locator('.spell-art-tile')).toHaveCount(5);
  await expect(page.locator('.spell-art-tile img').first()).toHaveAttribute(
    'src',
    /magic-spell\.webp$/,
  );
  await expect
    .poll(() =>
      page
        .locator('.spell-art-tile img')
        .evaluateAll((images) => images.every((image) => image.complete && image.naturalWidth > 0)),
    )
    .toBe(true);
  await page.getByRole('tab', { name: 'Правила' }).click();
  await expect(page.locator('.directory-art').first()).toHaveAttribute(
    'src',
    /reference-rules\.png$/,
  );
  await page.getByRole('tab', { name: 'Классы' }).click();
  await page.locator('.page-intro h1').hover();
  await expect(classesTab).toHaveCSS('background-color', 'rgb(241, 38, 47)');
  await expect(page.locator('.directory-card h3').first()).toHaveText('Воин');
  await expect(page.locator('.directory-art').first()).toHaveAttribute(
    'src',
    /class-fighter\.png$/,
  );
  await page.getByRole('button', { name: '2', exact: true }).click();
  await expect(page.locator('.directory-card h3').first()).toHaveText('Варвар');
  await expect(page.locator('.directory-art').first()).toHaveAttribute(
    'src',
    /class-barbarian\.png$/,
  );
  await page.getByRole('button', { name: '3', exact: true }).click();
  await expect(page.locator('.directory-card h3').first()).toHaveText('Изобретатель');
  await expect(page.locator('.directory-art').first()).toHaveAttribute(
    'src',
    /class-artificer\.jpg$/,
  );
  await page.getByPlaceholder('Найти в библиотеке...').fill('Волшебник');
  await expect(page.locator('.directory-card h3')).toHaveText(['Волшебник']);
  await page.getByRole('button', { name: 'Читать' }).click();
  await expect(page.getByRole('dialog')).toContainText('Волшебник');
  await page.screenshot({ path: 'test-results/article-modal-check.png' });
});

test('фильтры гильдии отбирают сессии по уровню и формату', async ({ page }) => {
  await page.route('**/api/sessions', (route) =>
    route.fulfill({
      json: [
        {
          id: 801,
          title: 'Тропа к крепости',
          masterName: 'Ведущий теста',
          masterLevel: 4,
          date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          requiredLevel: '1-3',
          platform: 'Discord',
          format: 'online',
          description: 'Тестовая запись для фильтра.',
          slots: 2,
        },
        {
          id: 802,
          title: 'Последний поезд на север',
          masterName: 'Ведущий теста',
          masterLevel: 7,
          date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
          requiredLevel: '5-10',
          platform: 'Москва',
          format: 'offline',
          description: 'Тестовая запись для фильтра.',
          slots: 1,
        },
      ],
    }),
  );
  await page.setViewportSize({ width: 1240, height: 890 });
  await page.goto('/#/guild');
  await expect(page.locator('.session-card')).toHaveCount(2);
  await page.screenshot({ path: 'test-results/guild-dark-fantasy-check.png' });

  const levelFilter = page.getByRole('combobox', { name: 'УРОВЕНЬ' });
  await expect(levelFilter).toHaveCSS('border-radius', '5px');
  await levelFilter.click();
  await expect(page.locator('.filter-options')).toHaveCSS('border-radius', '5px');
  await page.getByRole('option', { name: '5-10' }).click();
  await expect(page.locator('.session-card h3')).toHaveText(['Последний поезд на север']);

  await page.getByRole('combobox', { name: 'УРОВЕНЬ' }).click();
  await page.getByRole('option', { name: 'Любой уровень' }).click();
  await page.getByRole('combobox', { name: 'ФОРМАТ' }).click();
  await page.getByRole('option', { name: 'Офлайн' }).click();
  await expect(page.locator('.session-card h3')).toHaveText(['Последний поезд на север']);
});

test('фильтр ближайших дат скрывает прошедшие сессии', async ({ page }) => {
  await page.route('**/api/sessions', (route) =>
    route.fulfill({
      json: [
        {
          id: 201,
          title: 'Предстоящее приключение',
          masterName: 'Наталья',
          masterLevel: 7,
          date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          requiredLevel: '1-3',
          platform: 'Discord',
          format: 'online',
          description: 'Скоро',
          slots: 2,
        },
        {
          id: 202,
          title: 'Прошедшее приключение',
          masterName: 'Илья',
          masterLevel: 5,
          date: '2020-01-01T18:00:00',
          requiredLevel: '1-5',
          platform: 'Discord',
          format: 'online',
          description: 'Уже прошло',
          slots: 2,
        },
      ],
    }),
  );

  await page.setViewportSize({ width: 1240, height: 890 });
  await page.goto('/#/guild');
  await expect(page.locator('.session-card')).toHaveCount(2);
  await page.getByRole('combobox', { name: 'КОГДА' }).click();
  await page.getByRole('option', { name: 'Ближайшие' }).click();

  await expect(page.locator('.session-card h3')).toHaveText(['Предстоящее приключение']);
});

test('пагинация справочника открывает следующие статьи и возвращается назад', async ({ page }) => {
  await page.route('**/api/directory/races', (route) =>
    route.fulfill({
      json: Array.from({ length: 7 }, (_, index) => ({
        id: 'race-' + (index + 1),
        name: 'Раса ' + (index + 1),
        type: 'Раса',
        shortDescription: 'Описание записи ' + (index + 1),
      })),
    }),
  );

  await page.setViewportSize({ width: 1240, height: 890 });
  await page.goto('/#/directory');
  await expect(page.locator('.directory-card')).toHaveCount(6);
  await page.getByRole('button', { name: 'Вперёд' }).click();
  await expect(page.locator('.directory-card h3')).toHaveText(['Раса 7']);
  await page.getByRole('button', { name: 'Назад' }).click();
  await expect(page.locator('.directory-card')).toHaveCount(6);
});

test('игрок регистрируется, создаёт героя и подаёт заявку на сессию', async ({ page }) => {
  await page.route('https://www.svgrepo.com/download/**', (route) =>
    route.fulfill({
      contentType: 'image/svg+xml',
      body: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#000" d="M4 4h16v16H4z"/></svg>',
    }),
  );
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const result = await page.evaluate(async () => {
    const masterResponse = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'Тестовый мастер',
        email: `master-${Date.now()}@example.test`,
        password: 'demo-password-42',
        role: 'master',
      }),
    });
    const master = await masterResponse.json();
    const sessionResponse = await fetch('/api/sessions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${master.token}`,
      },
      body: JSON.stringify({
        title: 'Приключение для заявки',
        date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
        requiredLevel: '1-5',
        platform: 'Discord',
        description: 'Создано тестом через API.',
      }),
    });
    return { masterStatus: masterResponse.status, sessionStatus: sessionResponse.status };
  });
  expect(result.masterStatus).toBe(200);
  expect(result.sessionStatus).toBe(201);
  await register(page, 'player');
  await page.getByTitle('Профиль').click();
  await expect(page.getByRole('heading', { name: 'Мои герои' })).toBeVisible();
  await expect(page.locator('.profile-avatar')).toHaveText('?');
  await page.screenshot({ path: 'test-results/profile-dark-fantasy-check.png' });
  await page.getByRole('button', { name: 'Создать героя' }).click();
  await page.getByLabel('Имя героя').fill('Лира Тестовая');
  await page.getByLabel('Раса').selectOption({ label: 'Эльф' });
  await page.getByLabel('Класс').selectOption({ label: 'Волшебник' });
  await page.getByRole('button', { name: 'Сохранить героя' }).click();
  await expect(page.getByText('Лира Тестовая')).toBeVisible();
  await expect(page.locator('.profile-avatar img')).toHaveAttribute(
    'src',
    'https://www.svgrepo.com/download/355453/class-mage.svg',
  );
  await expect(page.locator('.character-portrait img')).toHaveAttribute(
    'src',
    'https://www.svgrepo.com/download/355453/class-mage.svg',
  );
  const classCases = [
    ['Воин', 'class-warrior.svg'],
    ['Плут', 'class-rogue.svg'],
    ['Жрец', 'class-priest.svg'],
    ['Следопыт', 'class-hunter.svg'],
    ['Бард', 'lute.svg'],
  ];
  for (const [index, [characterClass]] of classCases.entries()) {
    await page.getByRole('button', { name: 'Создать героя' }).click();
    await page.getByLabel('Имя героя').fill(`Герой ${index + 1}`);
    await page.getByLabel('Класс').selectOption({ label: characterClass });
    await page.getByRole('button', { name: 'Сохранить героя' }).click();
  }
  await expect(page.locator('.character-card')).toHaveCount(6);
  const portraitFiles = await page
    .locator('.character-portrait img')
    .evaluateAll((images) => images.map((image) => new URL(image.src).pathname.split('/').pop()));
  expect(portraitFiles).toEqual(['class-mage.svg', ...classCases.map(([, file]) => file)]);
  await page.getByRole('navigation').getByRole('link', { name: 'Гильдия' }).click();
  await page.getByRole('button', { name: 'Подать заявку' }).first().click();
  await expect(page.getByRole('status')).toContainText('Заявка отправлена');
  await expect(page.locator('.session-application-state')).toHaveText('Заявка отправлена');
});

test('оператор видит сессии и отвечает на обращения поддержки', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const subject = `Вопрос ${Date.now()}`;
  const title = `Стол ${Date.now()}`;
  const setup = await page.evaluate(
    async ({ subject, title }) => {
      const masterEmail = `panel-master-${Date.now()}@example.test`;
      const register = async (role, username) => {
        const response = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            username,
            email: role === 'master' ? masterEmail : `${role}-${Date.now()}@example.test`,
            password: 'demo-password-42',
            role,
          }),
        });
        return response.json();
      };
      const master = await register('master', 'Мастер панели');
      await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${master.token}` },
        body: JSON.stringify({
          title,
          date: new Date(Date.now() + 14 * 86400000).toISOString(),
          description: 'Сессия для проверки панели оператора.',
          platform: 'Discord',
        }),
      });
      const player = await register('player', 'Игрок поддержки');
      const ticket = await fetch('/api/support/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${player.token}` },
        body: JSON.stringify({ subject, message: 'Помогите проверить обращение.' }),
      });
      return { ticketStatus: ticket.status, masterEmail };
    },
    { subject, title },
  );
  expect(setup.ticketStatus).toBe(201);

  await page.getByRole('button', { name: 'Войти', exact: true }).click();
  await page.getByLabel('Электронная почта').fill('operator-e2e@arcanedice.test');
  await page.getByLabel('Пароль').fill('e2e-only-operator-password');
  await page.getByRole('button', { name: 'Войти', exact: true }).last().click();
  await page.getByRole('navigation').getByRole('link', { name: 'Панель оператора' }).click();
  await expect(page.getByRole('heading', { name: 'Все сессии' })).toBeVisible();
  await expect(page.getByRole('heading', { name: title })).toBeVisible();
  await page.getByRole('button', { name: new RegExp(subject) }).click();
  await page.getByLabel('Ответ оператора').fill('Ответ из панели.');
  await page.getByRole('button', { name: 'Ответить' }).click();
  await expect(page.getByRole('status')).toContainText('Ответ отправлен');
});

test('мастер принимает заявку, игрок обращается в поддержку', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const masterEmail = `master-flow-${Date.now()}@example.test`;
  const playerEmail = `player-flow-${Date.now()}@example.test`;
  const title = `Заявка ${Date.now()}`;
  const setup = await page.evaluate(
    async ({ masterEmail, playerEmail, title }) => {
      const register = async (email, role, username) => {
        const response = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, email, password: 'demo-password-42', role }),
        });
        return response.json();
      };
      const master = await register(masterEmail, 'master', 'Мастер заявки');
      const created = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${master.token}` },
        body: JSON.stringify({
          title,
          date: new Date(Date.now() + 14 * 86400000).toISOString(),
          description: 'Проверка обработки заявки.',
        }),
      });
      const session = await created.json();
      const player = await register(playerEmail, 'player', 'Игрок заявки');
      const application = await fetch(`/api/sessions/${session.id}/apply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${player.token}` },
        body: '{}',
      });
      return { sessionStatus: created.status, applicationStatus: application.status };
    },
    { masterEmail, playerEmail, title },
  );
  expect(setup).toEqual({ sessionStatus: 201, applicationStatus: 201 });

  await page.getByRole('button', { name: 'Войти', exact: true }).click();
  await page.getByLabel('Электронная почта').fill(masterEmail);
  await page.getByLabel('Пароль').fill('demo-password-42');
  await page.getByRole('button', { name: 'Войти', exact: true }).last().click();
  await page.getByRole('navigation').getByRole('link', { name: 'Гильдия' }).click();
  const ownSession = page.locator('.session-card').filter({ hasText: title });
  await expect(ownSession.getByText('Игрок заявки')).toBeVisible();
  await ownSession.getByRole('button', { name: 'Принять' }).click();
  await expect(ownSession.getByText('Заявка принята')).toBeVisible();

  await page.getByRole('button', { name: 'Выйти' }).click();
  await page.getByRole('button', { name: 'Войти', exact: true }).click();
  await page.getByLabel('Электронная почта').fill(playerEmail);
  await page.getByLabel('Пароль').fill('demo-password-42');
  await page.getByRole('button', { name: 'Войти', exact: true }).last().click();
  await page.getByRole('button', { name: 'Поддержка' }).click();
  await page.getByRole('button', { name: 'Новое обращение' }).click();
  await page.getByLabel('Тема').fill('Не открывается игровой стол');
  await page.getByLabel('Что случилось?').fill('Нужна помощь оператора.');
  await page.getByRole('button', { name: 'Отправить оператору' }).click();
  await expect(page.getByRole('heading', { name: 'Не открывается игровой стол' })).toBeVisible();
  await expect(page.getByText('Ожидает оператора')).toBeVisible();
});

test('мастер создаёт сессию, которая появляется в гильдии', async ({ page }) => {
  await register(page, 'master');
  await page.getByRole('navigation').getByRole('link', { name: 'Гильдия' }).click();
  await page.getByRole('button', { name: 'Создать сессию' }).click();
  await page.screenshot({ path: 'test-results/session-modal-check.png' });
  const title = `Тестовое приключение ${Date.now()}`;
  await page.getByLabel('Название кампании').fill(title);
  const future = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
  const dateValue = `${future.getFullYear()}-${String(future.getMonth() + 1).padStart(2, '0')}-${String(future.getDate()).padStart(2, '0')}T19:00`;
  await page.getByLabel('Дата и время').fill(dateValue);
  await page.getByLabel('Описание').fill('Проверка публикации сессии.');
  await page.getByRole('button', { name: 'Опубликовать сессию' }).click();
  await expect(page.getByRole('heading', { name: title })).toBeVisible();
  await page.getByTitle('Профиль').click();
  await expect(page.getByRole('heading', { name: 'Мои сессии' })).toBeVisible();
  await expect(page.getByRole('heading', { name: title })).toBeVisible();
});

test('пользователь 7 уровня добавляет заметку к статье', async ({ page }) => {
  await register(page, 'player');
  const token = await page.evaluate(() => localStorage.getItem('arcane_token'));
  const leveledUser = await page.evaluate(async (authToken) => {
    const response = await fetch('/api/users/me/xp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${authToken}` },
      body: JSON.stringify({ amount: 600 }),
    });
    return response.json();
  }, token);
  expect(leveledUser.level).toBe(7);

  await page.getByTitle('Профиль').click();
  await expect(page.getByRole('heading', { name: 'Заметки гильдии' })).toBeVisible();
  await page.getByRole('button', { name: 'Добавить заметку' }).click();
  await page.getByLabel('ID статьи справочника').fill('elf');
  await page.getByLabel('Заголовок').fill('Подсказка из теста');
  await page.getByLabel('Текст заметки').fill('Проверяй старые записи в библиотеке.');
  await page.getByRole('button', { name: 'Сохранить заметку' }).click();
  await expect(page.locator('.note-card strong')).toHaveText('Подсказка из теста');
});

test('мобильная навигация открывает гильдию', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(
    page.getByRole('img', { name: 'Старинная карта мира с отмеченными землями' }),
  ).toBeVisible();
  const heroHeadingFits = await page
    .locator('.hero h1')
    .evaluate((element) => element.scrollWidth <= element.clientWidth);
  expect(heroHeadingFits).toBe(true);
  await page.screenshot({ path: 'test-results/home-dark-fantasy-mobile.png' });
  await page.getByRole('button', { name: 'Открыть меню' }).click();
  await page.getByRole('navigation').getByRole('link', { name: 'Гильдия' }).click();
  await expect(page.locator('.guild-intro h1')).toContainText('Гильдия');
});
