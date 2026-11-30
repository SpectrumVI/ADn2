import React from 'react';

export default function SessionCreate({ user, saveSession, openAuth, onCancel }) {
  if (user?.role !== 'master')
    return (
      <div className="shell page-main session-create-main">
        <button className="text-link session-back" onClick={onCancel}>
          ← Вернуться в гильдию
        </button>
        <div className="session-create-intro page-intro">
          <p className="eyebrow">НОВАЯ ИСТОРИЯ</p>
          <h1>Создание сессии</h1>
          <p>Публиковать игровые столы могут мастера.</p>
        </div>
        <div className="session-create-notice">
          <p>
            {user
              ? 'Эта функция доступна аккаунтам с ролью мастера.'
              : 'Войди или зарегистрируйся как мастер, чтобы открыть игровой стол.'}
          </p>
          {!user && (
            <button className="button button-primary" onClick={() => openAuth('login')}>
              Войти в гильдию
            </button>
          )}
        </div>
      </div>
    );

  const dateMin = new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);

  return (
    <div className="shell page-main session-create-main">
      <button className="text-link session-back" onClick={onCancel}>
        ← Вернуться в гильдию
      </button>
      <div className="session-create-intro page-intro">
        <p className="eyebrow">СОБЕРИ СВОЮ ПАРТИЮ</p>
        <h1>Создание сессии</h1>
        <p>Расскажи о приключении и пригласи игроков за свой стол.</p>
      </div>
      <form className="session-create-form" onSubmit={saveSession}>
        <div className="session-create-fields">
          <Field label="Название кампании">
            <input
              name="title"
              required
              maxLength="100"
              placeholder="Например, Пепел старого королевства"
            />
          </Field>
          <div className="form-field">
            <label htmlFor="session-master">Имя мастера</label>
            <input id="session-master" value={user.username} readOnly />
          </div>
          <Field label="Требуемый уровень героев">
            <select name="requiredLevel" defaultValue="1-3">
              <option>1-3</option>
              <option>1-5</option>
              <option>5-10</option>
              <option>10+</option>
            </select>
          </Field>
          <Field label="Дата и время">
            <input name="date" type="datetime-local" min={dateMin} required />
          </Field>
          <Field label="Формат и площадка">
            <select name="platform" defaultValue="Discord">
              <option>Discord</option>
              <option>Онлайн</option>
              <option>Офлайн</option>
            </select>
          </Field>
          <Field label="Описание приключения" className="session-description-field">
            <textarea
              name="description"
              required
              maxLength="1200"
              placeholder="Сеттинг, настроение и что ждёт героев за игровым столом."
            />
          </Field>
        </div>
        <div className="session-create-actions">
          <button className="button button-quiet" type="button" onClick={onCancel}>
            Отмена
          </button>
          <button className="button button-primary" type="submit">
            Опубликовать сессию
          </button>
        </div>
      </form>
    </div>
  );
}

function Field({ label, className = '', children }) {
  return (
    <div className={'form-field ' + className}>
      <label>
        {label}
        {children}
      </label>
    </div>
  );
}
