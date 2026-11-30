import React from 'react';
import { formatDate, getSessionLevel } from '../lib/appUtils.js';
import ClassPortrait from '../components/ClassPortrait.jsx';

export default function Profile({
  user,
  profile,
  sessions,
  characters,
  notes,
  openAuth,
  createCharacter,
  createNote,
}) {
  const heroList = Array.isArray(characters) ? characters : [];
  if (!localStorage.getItem('arcane_token'))
    return (
      <div className="shell page-main profile-main">
        <div className="page-intro">
          <p className="eyebrow">ТВОЯ ЛЕТОПИСЬ</p>
          <h1>Профиль</h1>
          <p>Твой путь, твои герои, твои истории.</p>
        </div>
        <div className="login-prompt">
          <h2>Продолжим твою историю?</h2>
          <p>Войди или создай аккаунт, чтобы увидеть героев и прогресс.</p>
          <button className="button button-primary" onClick={() => openAuth()}>
            Войти в гильдию
          </button>
        </div>
      </div>
    );
  const current = profile || user || {};
  const xpProgress = current.level >= 7 ? 100 : Number(current.xp || 0) % 100;
  const mySessions = sessions.filter(
    (session) =>
      String(session.masterId ?? '') === String(current.id) ||
      (!session.masterId && session.masterName === current.username),
  );
  return (
    <div className="shell page-main profile-main">
      <div className="page-intro">
        <p className="eyebrow">ТВОЯ ЛЕТОПИСЬ</p>
        <h1>Профиль</h1>
        <p>Твой путь, твои герои, твои истории.</p>
      </div>
      <article className="profile-card">
        <div
          className="profile-avatar"
          role="img"
          aria-label={heroList.length ? 'Герой профиля: ' + heroList[0].name : 'Пока нет героя'}
        >
          {heroList.length ? <ClassPortrait characterClass={heroList[0].characterClass} /> : '?'}
        </div>
        <div>
          <div className="profile-name">
            {current.username}{' '}
            <span className="role-badge">
              {current.role === 'master'
                ? 'Мастер'
                : current.role === 'admin'
                  ? 'Администратор'
                  : current.role === 'operator'
                    ? 'Оператор'
                    : 'Игрок'}
            </span>
          </div>
          <div className="profile-meta">{current.email}</div>
        </div>
        <div className="profile-level">
          <b>УРОВЕНЬ {current.level} / 7</b>
          <span>
            {current.level === 7 ? 'Максимальный уровень' : 100 - xpProgress + ' XP до следующего'}
          </span>
        </div>
        <div className="xp-track">
          <div className="xp-fill" style={{ width: String(xpProgress) + '%' }} />
        </div>
      </article>
      <section className="profile-block">
        <div className="profile-block-heading">
          <h2>Мои герои</h2>
          <span>{heroList.length} персонажей</span>
        </div>
        <div className="characters-grid">
          {heroList.length ? (
            heroList.map((c) => (
              <article className="character-card" key={c.id}>
                <div className="character-portrait" aria-hidden="true">
                  <ClassPortrait characterClass={c.characterClass} />
                </div>
                <div>
                  <h3>{c.name}</h3>
                  <p>
                    {c.race}, {c.characterClass}
                  </p>
                </div>
              </article>
            ))
          ) : (
            <div className="profile-empty">В твоей летописи пока нет героев.</div>
          )}
        </div>
        <button className="button button-outline create-character" onClick={createCharacter}>
          Создать героя
        </button>
      </section>
      {current.role === 'master' && (
        <section className="profile-block">
          <div className="profile-block-heading">
            <h2>Мои сессии</h2>
          </div>
          {mySessions.length ? (
            <div className="profile-sessions">
              {mySessions.map((session) => (
                <article className="profile-session" key={session.id}>
                  <h3>{session.title}</h3>
                  <p>
                    {formatDate(session.date)}. Уровни {getSessionLevel(session)}.{' '}
                    {session.platform}
                  </p>
                </article>
              ))}
            </div>
          ) : (
            <p className="profile-empty">Открой стол в гильдии, чтобы собрать партию.</p>
          )}
        </section>
      )}
      {current.level >= 7 && (
        <section className="profile-block">
          <div className="profile-block-heading">
            <h2>Заметки гильдии</h2>
            <button className="text-link" onClick={createNote}>
              Добавить заметку
            </button>
          </div>
          <div className="notes-list">
            {notes.length ? (
              notes.map((n) => (
                <article className="note-card" key={n.id}>
                  <strong>{n.title}</strong>
                  <p>{n.content}</p>
                </article>
              ))
            ) : (
              <div className="profile-empty">Пока заметок нет.</div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
