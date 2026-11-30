import React from 'react';
import FilterSelect from '../components/FilterSelect.jsx';
import { formatDate, getSessionLevel, plural } from '../lib/appUtils.js';

const applicationLabels = {
  pending: 'Заявка отправлена',
  accepted: 'Заявка принята',
  rejected: 'Заявка отклонена',
};

export default function Guild({
  sessions,
  filters,
  setFilters,
  apply,
  applications = [],
  respondToApplication,
  createSession,
  canCreate,
  canApply,
  userRole,
  userId,
}) {
  const update = (key, value) => setFilters((prev) => ({ ...prev, [key]: value }));

  return (
    <div className="shell page-main guild-main">
      <div className="page-intro guild-intro">
        <div>
          <p className="eyebrow">НЕ ПРИКЛЮЧАЙСЯ В ОДИНОЧКУ</p>
          <h1>Гильдия</h1>
          <p>Найди мастера, собери компанию и назначь вечер, о котором будут вспоминать.</p>
        </div>
        {canCreate && (
          <button className="button button-primary" onClick={createSession}>
            Создать сессию
          </button>
        )}
      </div>
      <section className="guild-toolbar">
        <div className="toolbar-title">
          <strong>Открытые столы</strong>
          <span className="muted">
            {sessions.length} {plural(sessions.length, ['сессия', 'сессии', 'сессий'])}
          </span>
        </div>
        <div className="filter-row">
          <FilterSelect
            label="УРОВЕНЬ"
            value={filters.level}
            onChange={(value) => update('level', value)}
            options={['all', '1-5', '5-10', '10+']}
            names={['Любой уровень', '1-5', '5-10', '10+']}
          />
          <FilterSelect
            label="ФОРМАТ"
            value={filters.format}
            onChange={(value) => update('format', value)}
            options={['all', 'online', 'offline']}
            names={['Любой формат', 'Онлайн', 'Офлайн']}
          />
          <FilterSelect
            label="КОГДА"
            value={filters.date}
            onChange={(value) => update('date', value)}
            options={['all', 'soon']}
            names={['Любая дата', 'Ближайшие']}
          />
        </div>
      </section>
      <section className="guild-grid">
        {sessions.length ? (
          sessions.map((session) => {
            const isOwnSession = canCreate && String(session.masterId) === String(userId);
            const sessionApplications = isOwnSession
              ? applications.filter((application) => application.sessionId === session.id)
              : [];
            const applicationStatus = session.applicationStatus;

            return (
              <article className="session-card" key={session.id}>
                <div className="session-card-top">
                  <div>
                    <h3>{session.title}</h3>
                    <div className="session-master">
                      Ведёт {session.masterName}. Уровень мастера {session.masterLevel}
                    </div>
                  </div>
                  <span className="session-status">
                    {session.slots > 0 ? 'Идёт набор' : 'Мест нет'}
                  </span>
                </div>
                <p className="session-desc">{session.description}</p>
                <div className="session-details">
                  <span>{formatDate(session.date)}</span>
                  <span>Уровни {getSessionLevel(session)}</span>
                  <span>{session.platform}</span>
                </div>
                <div className="session-card-bottom">
                  <span className="session-master">Осталось мест: {session.slots}</span>
                  {isOwnSession ? (
                    <span className="session-application-state">Вы ведёте эту сессию</span>
                  ) : canApply && applicationStatus ? (
                    <span className="session-application-state">
                      {applicationLabels[applicationStatus] || applicationStatus}
                    </span>
                  ) : canApply ? (
                    <button
                      className="button button-outline"
                      disabled={session.slots < 1}
                      onClick={() => apply(session.id)}
                    >
                      {session.slots < 1 ? 'Мест нет' : 'Подать заявку'}
                    </button>
                  ) : !userRole ? (
                    <button className="button button-outline" onClick={() => apply(session.id)}>
                      Войти и подать заявку
                    </button>
                  ) : (
                    <span className="session-master">
                      {userRole === 'admin' || userRole === 'operator'
                        ? 'Сотрудники не подают заявки'
                        : 'Заявки подают игроки и мастера'}
                    </span>
                  )}
                </div>
                {isOwnSession && (
                  <ApplicationList
                    applications={sessionApplications}
                    respondToApplication={respondToApplication}
                  />
                )}
              </article>
            );
          })
        ) : (
          <div className="empty-state">
            Пока нет открытых сессий. Когда мастер опубликует игру, она появится здесь.
          </div>
        )}
      </section>
      <p className="guild-note">
        Каждая великая история начинается с «привет». Выбери стол и присоединяйся.
      </p>
    </div>
  );
}

function ApplicationList({ applications, respondToApplication }) {
  return (
    <section className="session-applications">
      <h4>
        Заявки игроков <span>{applications.length}</span>
      </h4>
      {applications.length ? (
        applications.map((application) => (
          <div className="session-application" key={application.id}>
            <span>{application.userName}</span>
            <strong>{applicationLabels[application.status] || application.status}</strong>
            {application.status === 'pending' && (
              <div className="session-application-actions">
                <button onClick={() => respondToApplication(application, 'accepted')}>
                  Принять
                </button>
                <button onClick={() => respondToApplication(application, 'rejected')}>
                  Отклонить
                </button>
              </div>
            )}
          </div>
        ))
      ) : (
        <p>Когда игрок отправит заявку, она появится здесь.</p>
      )}
    </section>
  );
}
