import React from 'react';
import { getDirectoryOptions } from '../lib/directoryDetails.js';

export default function Modal({
  modal,
  setModal,
  saveAuth,
  saveSession,
  saveCharacter,
  saveNote,
  openAuth,
}) {
  const close = () => setModal(null);
  const title = {
    login: 'С возвращением',
    register: 'Добро пожаловать в гильдию',
    session: 'Открыть игровой стол',
    character: 'Новый герой',
    note: 'Новая заметка',
    article: modal.article?.name,
  }[modal.mode || modal.type];
  let content;
  if (modal.type === 'auth')
    content = (
      <>
        <p>
          {modal.mode === 'register'
            ? 'Создай аккаунт и начни свою историю.'
            : 'Войди, чтобы продолжить приключение.'}
        </p>
        <form onSubmit={saveAuth}>
          {modal.mode === 'register' && (
            <Field label="Имя героя">
              <input name="username" required minLength="2" placeholder="Например, Лира" />
            </Field>
          )}
          <Field label="Электронная почта">
            <input name="email" type="email" required placeholder="ты@пример.ru" />
          </Field>
          <Field label="Пароль">
            <input
              name="password"
              type="password"
              required
              minLength="6"
              placeholder="Не менее 6 символов"
            />
          </Field>
          {modal.mode === 'register' && (
            <Field label="Кем ты будешь?">
              <select name="role">
                <option value="player">Игрок</option>
                <option value="master">Мастер</option>
              </select>
            </Field>
          )}
          <button className="button button-primary" type="submit">
            {modal.mode === 'register' ? 'Создать аккаунт' : 'Войти'}
          </button>
        </form>
        <div className="modal-switch">
          {modal.mode === 'register' ? 'Уже есть аккаунт?' : 'Впервые здесь?'}{' '}
          <button onClick={() => openAuth(modal.mode === 'register' ? 'login' : 'register')}>
            {modal.mode === 'register' ? 'Войти' : 'Зарегистрироваться'}
          </button>
        </div>
      </>
    );
  if (modal.type === 'session')
    content = (
      <>
        <p>Расскажи, какое приключение ждёт игроков.</p>
        <form onSubmit={saveSession}>
          <Field label="Название кампании">
            <input name="title" required maxLength="100" placeholder="Тропа через туманный лес" />
          </Field>
          <Field label="Дата и время">
            <input name="date" type="datetime-local" required />
          </Field>
          <Field label="Уровень героев">
            <select name="requiredLevel">
              <option>1-3</option>
              <option>1-5</option>
              <option>5-10</option>
              <option>10+</option>
            </select>
          </Field>
          <Field label="Формат">
            <input name="platform" defaultValue="Discord" />
          </Field>
          <Field label="Описание">
            <textarea name="description" required />
          </Field>
          <button className="button button-primary" type="submit">
            Опубликовать сессию
          </button>
        </form>
      </>
    );
  if (modal.type === 'character')
    content = (
      <>
        <p>Выбери, с кем отправишься в приключение.</p>
        <form onSubmit={saveCharacter}>
          <Field label="Имя героя">
            <input name="name" required maxLength="50" />
          </Field>
          <Field label="Раса">
            <select name="race">
              {[
                'Человек',
                'Эльф',
                'Дварф',
                'Тифлинг',
                'Полурослик',
                'Драконорождённый',
                'Аасимар',
                'Гитцерай',
                'Гном',
                'Полуорк',
              ].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </Field>
          <Field label="Класс">
            <select name="characterClass">
              {[
                'Варвар',
                'Бард',
                'Жрец',
                'Друид',
                'Воин',
                'Монах',
                'Паладин',
                'Следопыт',
                'Плут',
                'Чародей',
                'Колдун',
                'Волшебник',
                'Изобретатель',
              ].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </Field>
          <button className="button button-primary" type="submit">
            Сохранить героя
          </button>
        </form>
      </>
    );
  if (modal.type === 'note')
    content = (
      <>
        <p>Поделись подсказкой со следующими искателями.</p>
        <form onSubmit={saveNote}>
          <Field label="ID статьи справочника">
            <input name="articleId" required placeholder="elf" />
          </Field>
          <Field label="Заголовок">
            <input name="title" required maxLength="100" />
          </Field>
          <Field label="Текст заметки">
            <textarea name="content" required />
          </Field>
          <button className="button button-primary" type="submit">
            Сохранить заметку
          </button>
        </form>
      </>
    );
  if (modal.type === 'article') content = <ArticleContent article={modal.article} />;
  return (
    <div
      className={'modal-backdrop modal-backdrop-' + modal.type}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <section className={'modal modal-' + modal.type} role="dialog" aria-modal="true">
        <div className="modal-head">
          <h2>{title}</h2>
          <button className="modal-close" onClick={close} aria-label="Закрыть">
            Закрыть
          </button>
        </div>
        {content}
      </section>
    </div>
  );
}

const statLabels = {
  speed: 'Скорость',
  senses: 'Чувства',
  darkvision: 'Тёмное зрение',
  size: 'Размер',
  languages: 'Языки',
};

function ArticleContent({ article }) {
  const options = getDirectoryOptions(article);
  const stats = Object.entries(article?.stats || {});
  return (
    <div className="article-content">
      <p className="article-copy">{article?.fullText || article?.shortDescription}</p>
      {stats.length > 0 && (
        <dl className="article-stats">
          {stats.map(([key, value]) => (
            <div key={key}>
              <dt>{statLabels[key] || key}</dt>
              <dd>{key === 'speed' && value === '30 футов' ? '30 футов (около 9 м)' : value}</dd>
            </div>
          ))}
        </dl>
      )}
      {options && (
        <section className="article-options">
          <h3>{options.title}</h3>
          <ul>
            {options.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p>{options.note}</p>
        </section>
      )}
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div className="form-field">
      <label>
        {label}
        {children}
      </label>
    </div>
  );
}
