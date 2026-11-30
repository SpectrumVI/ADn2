import React, { useCallback, useEffect, useState } from 'react';
import { api, formatDate, getSessionLevel } from '../lib/appUtils.js';

const applicationStatus = {
  pending: 'Ожидает ответа',
  accepted: 'Принята',
  rejected: 'Отклонена',
};

const ticketStatus = {
  waiting_operator: 'Ждёт оператора',
  waiting_user: 'Ждёт пользователя',
  closed: 'Закрыто',
};

export default function Admin({ user, openAuth, setToast }) {
  const isAdmin = user?.role === 'admin';
  const isStaff = isAdmin || user?.role === 'operator';
  const [sessions, setSessions] = useState([]);
  const [applications, setApplications] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [reply, setReply] = useState('');
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    const [nextSessions, nextApplications, nextTickets] = await Promise.all([
      isAdmin ? api('/admin/sessions') : Promise.resolve([]),
      isAdmin ? api('/sessions/applications') : Promise.resolve([]),
      api('/support/tickets'),
    ]);
    setSessions(nextSessions);
    setApplications(nextApplications);
    setTickets(nextTickets);
    if (selectedTicket) {
      const current = nextTickets.find((ticket) => ticket.id === selectedTicket.id);
      if (current) setSelectedTicket(await api(`/support/tickets/${current.id}`));
    }
    setError('');
  }, [isAdmin, selectedTicket?.id]);

  useEffect(() => {
    if (!isStaff) return undefined;
    refresh().catch((err) => setError(err.message));
    const timer = setInterval(() => refresh().catch((err) => setError(err.message)), 8000);
    return () => clearInterval(timer);
  }, [isStaff, refresh]);

  const setSessionStatus = async (session, status) => {
    try {
      await api(`/admin/sessions/${session.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      await refresh();
    } catch (err) {
      setToast(err.message);
    }
  };

  const updateApplication = async (application, status) => {
    try {
      await api(`/sessions/${application.sessionId}/applications/${application.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      await refresh();
    } catch (err) {
      setToast(err.message);
    }
  };

  const sendReply = async (event) => {
    event.preventDefault();
    if (!selectedTicket || !reply.trim()) return;
    try {
      const ticket = await api(`/support/tickets/${selectedTicket.id}/messages`, {
        method: 'POST',
        body: JSON.stringify({ message: reply.trim() }),
      });
      setSelectedTicket(ticket);
      setReply('');
      await refresh();
      setToast('Ответ отправлен.');
    } catch (err) {
      setToast(err.message);
    }
  };

  const closeTicket = async () => {
    if (!selectedTicket) return;
    try {
      const ticket = await api(`/support/tickets/${selectedTicket.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'closed' }),
      });
      setSelectedTicket(ticket);
      await refresh();
    } catch (err) {
      setToast(err.message);
    }
  };

  if (!isStaff)
    return (
      <div className="shell page-main admin-main">
        <div className="page-intro">
          <p className="eyebrow">СЛУЖЕБНЫЙ ДОСТУП</p>
          <h1>Панель оператора</h1>
        </div>
        <div className="admin-empty">
          <p>Войди под учётной записью оператора или администратора, чтобы открыть панель.</p>
          <button className="button button-primary" onClick={() => openAuth()}>
            Войти
          </button>
        </div>
      </div>
    );

  const pendingApplications = applications.filter((item) => item.status === 'pending').length;
  const openTickets = tickets.filter((item) => item.status !== 'closed').length;

  return (
    <div className="shell page-main admin-main">
      <div className="page-intro">
        <p className="eyebrow">УПРАВЛЕНИЕ ГИЛЬДИЕЙ</p>
        <h1>Панель оператора</h1>
        <p>
          {isAdmin
            ? 'Все сессии, заявки игроков и обращения поддержки.'
            : 'Очередь обращений поддержки.'}
        </p>
      </div>

      {isAdmin && (
        <div className="admin-stats" aria-label="Сводка">
          <div>
            <strong>{sessions.length}</strong>
            <span>всего сессий</span>
          </div>
          <div>
            <strong>{sessions.filter((item) => item.status === 'open').length}</strong>
            <span>открыто</span>
          </div>
          <div>
            <strong>{pendingApplications}</strong>
            <span>заявок ждут ответа</span>
          </div>
          <div>
            <strong>{openTickets}</strong>
            <span>обращений поддержки</span>
          </div>
        </div>
      )}

      {isAdmin && (
        <section className="admin-section">
          <div className="profile-block-heading">
            <h2>Все сессии</h2>
            <span>{sessions.length}</span>
          </div>
          {sessions.length ? (
            <div className="admin-session-list">
              {sessions.map((session) => {
                const sessionApplications = applications.filter(
                  (item) => item.sessionId === session.id,
                );
                return (
                  <article className="admin-session" key={session.id}>
                    <div className="admin-session-head">
                      <div>
                        <h3>{session.title}</h3>
                        <p>
                          Мастер: {session.masterName} · {formatDate(session.date)} · уровни{' '}
                          {getSessionLevel(session)} · {session.platform}
                        </p>
                      </div>
                      <div className="admin-session-actions">
                        <span className={'status-pill status-' + session.status}>
                          {session.status === 'open' ? 'Открыта' : 'Закрыта'}
                        </span>
                        <button
                          className="button button-outline"
                          onClick={() =>
                            setSessionStatus(session, session.status === 'open' ? 'closed' : 'open')
                          }
                        >
                          {session.status === 'open' ? 'Закрыть' : 'Переоткрыть'}
                        </button>
                      </div>
                    </div>
                    <p className="admin-session-meta">
                      Свободно мест: {session.slots} из {session.capacity || 4} · заявок:{' '}
                      {sessionApplications.length}
                    </p>
                    {sessionApplications.length > 0 && (
                      <div className="admin-applications">
                        {sessionApplications.map((application) => (
                          <div className="admin-application" key={application.id}>
                            <span>{application.userName}</span>
                            <span className={'status-pill status-' + application.status}>
                              {applicationStatus[application.status] || application.status}
                            </span>
                            {application.status === 'pending' && (
                              <div className="admin-inline-actions">
                                <button onClick={() => updateApplication(application, 'accepted')}>
                                  Принять
                                </button>
                                <button onClick={() => updateApplication(application, 'rejected')}>
                                  Отклонить
                                </button>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          ) : (
            <p className="admin-empty">Сессий пока нет.</p>
          )}
        </section>
      )}

      <section className="admin-section">
        <div className="profile-block-heading">
          <h2>Поддержка</h2>
          <span>{openTickets} открытых</span>
        </div>
        {tickets.length ? (
          <div className="support-admin-layout">
            <div className="support-ticket-list">
              {tickets.map((ticket) => (
                <button
                  className={
                    'support-ticket-link' + (ticket.id === selectedTicket?.id ? ' active' : '')
                  }
                  key={ticket.id}
                  onClick={async () => {
                    try {
                      setSelectedTicket(await api(`/support/tickets/${ticket.id}`));
                    } catch (err) {
                      setToast(err.message);
                    }
                  }}
                >
                  <strong>{ticket.subject}</strong>
                  <span>
                    {ticket.userName} · {ticketStatus[ticket.status]}
                  </span>
                  <small>{ticket.latestMessage}</small>
                </button>
              ))}
            </div>
            {selectedTicket ? (
              <div className="support-admin-thread">
                <div className="support-thread-head">
                  <div>
                    <h3>{selectedTicket.subject}</h3>
                    <span>
                      {selectedTicket.userName} · {ticketStatus[selectedTicket.status]}
                    </span>
                  </div>
                  {selectedTicket.status !== 'closed' && (
                    <button className="text-link" onClick={closeTicket}>
                      Закрыть обращение
                    </button>
                  )}
                </div>
                <MessageList messages={selectedTicket.messages} />
                {selectedTicket.status !== 'closed' && (
                  <form className="support-reply-form" onSubmit={sendReply}>
                    <textarea
                      aria-label="Ответ оператора"
                      maxLength="2000"
                      value={reply}
                      onChange={(event) => setReply(event.target.value)}
                      placeholder="Ответ пользователю"
                      required
                    />
                    <button className="button button-primary" type="submit">
                      Ответить
                    </button>
                  </form>
                )}
              </div>
            ) : (
              <div className="admin-empty">Выбери обращение, чтобы прочитать переписку.</div>
            )}
          </div>
        ) : (
          <p className="admin-empty">Новых обращений нет.</p>
        )}
      </section>
      {error && (
        <p className="admin-error" role="alert">
          Не удалось обновить панель: {error}
        </p>
      )}
    </div>
  );
}

function MessageList({ messages = [] }) {
  return (
    <div className="support-messages" aria-live="polite">
      {messages.map((message) => (
        <article
          className={'support-message ' + (message.authorRole === 'operator' ? 'operator' : '')}
          key={message.id}
        >
          <div>
            <strong>{message.authorRole === 'operator' ? 'Оператор' : message.authorName}</strong>
            <time>{formatDate(message.createdAt)}</time>
          </div>
          <p>{message.text}</p>
        </article>
      ))}
    </div>
  );
}
