import React, { useEffect, useState } from 'react';
import { api, formatDate } from '../lib/appUtils.js';

const ticketStatus = {
  waiting_operator: 'Ожидает оператора',
  waiting_user: 'Ожидает вашего ответа',
  closed: 'Закрыто',
};

export default function SupportWidget({ user, openAuth }) {
  const [open, setOpen] = useState(false);
  const [tickets, setTickets] = useState([]);
  const [ticket, setTicket] = useState(null);
  const [creating, setCreating] = useState(false);
  const [message, setMessage] = useState('');
  const [subject, setSubject] = useState('');
  const [reply, setReply] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open || !user || ['admin', 'operator'].includes(user.role)) return undefined;
    let active = true;
    const load = () =>
      api('/support/tickets')
        .then((items) => active && setTickets(items))
        .catch((err) => active && setError(err.message));
    load();
    const timer = setInterval(load, 8000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [open, user?.id, user?.role]);

  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener('arcane:open-support', show);
    return () => window.removeEventListener('arcane:open-support', show);
  }, []);

  useEffect(() => {
    if (!open || !user || ['admin', 'operator'].includes(user.role) || !ticket?.id)
      return undefined;
    let active = true;
    const load = () =>
      api(`/support/tickets/${ticket.id}`)
        .then((item) => active && setTicket(item))
        .catch((err) => active && setError(err.message));
    load();
    const timer = setInterval(load, 8000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [open, user?.id, user?.role, ticket?.id]);

  if (['admin', 'operator'].includes(user?.role)) return null;

  const createTicket = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const created = await api('/support/tickets', {
        method: 'POST',
        body: JSON.stringify({ subject, message }),
      });
      setTicket(created);
      setTickets((items) => [created, ...items]);
      setSubject('');
      setMessage('');
      setCreating(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const sendReply = async (event) => {
    event.preventDefault();
    if (!ticket || !reply.trim()) return;
    setBusy(true);
    setError('');
    try {
      const updated = await api(`/support/tickets/${ticket.id}/messages`, {
        method: 'POST',
        body: JSON.stringify({ message: reply.trim() }),
      });
      setTicket(updated);
      setTickets(await api('/support/tickets'));
      setReply('');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="support-widget">
      <button
        className="support-launcher button button-primary"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        {open ? 'Свернуть' : 'Поддержка'}
      </button>
      {open && (
        <section className="support-panel" aria-label="Поддержка ArcaneDice">
          <div className="support-panel-head">
            <div>
              <p className="eyebrow">ПОМОЩЬ И ОБРАЩЕНИЯ</p>
              <h2>{ticket ? ticket.subject : 'Поддержка'}</h2>
            </div>
            {ticket && (
              <button className="text-link" onClick={() => setTicket(null)}>
                К списку
              </button>
            )}
          </div>
          {!user ? (
            <div className="support-login-prompt">
              <p>Войди в аккаунт, чтобы отправить вопрос и получить ответ оператора.</p>
              <button className="button button-primary" onClick={() => openAuth()}>
                Войти
              </button>
            </div>
          ) : ticket ? (
            <>
              <p className="support-ticket-status">
                {ticketStatus[ticket.status] || ticket.status}
              </p>
              <MessageList messages={ticket.messages || []} />
              {ticket.status !== 'closed' ? (
                <form className="support-reply-form" onSubmit={sendReply}>
                  <textarea
                    aria-label="Ваш ответ"
                    maxLength="2000"
                    value={reply}
                    onChange={(event) => setReply(event.target.value)}
                    placeholder="Напиши ответ оператору"
                    required
                  />
                  <button className="button button-primary" type="submit" disabled={busy}>
                    Отправить
                  </button>
                </form>
              ) : (
                <p className="support-closed-note">
                  Обращение закрыто. Для нового вопроса создай обращение.
                </p>
              )}
            </>
          ) : creating ? (
            <form className="support-new-form" onSubmit={createTicket}>
              <label>
                Тема
                <input
                  value={subject}
                  onChange={(event) => setSubject(event.target.value)}
                  maxLength="100"
                  required
                />
              </label>
              <label>
                Что случилось?
                <textarea
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  maxLength="2000"
                  required
                />
              </label>
              <button className="button button-primary" type="submit" disabled={busy}>
                Отправить оператору
              </button>
            </form>
          ) : (
            <>
              <div className="support-ticket-list user-tickets">
                {tickets.length ? (
                  tickets.map((item) => (
                    <button
                      className="support-ticket-link"
                      key={item.id}
                      onClick={async () => {
                        try {
                          setTicket(await api(`/support/tickets/${item.id}`));
                        } catch (err) {
                          setError(err.message);
                        }
                      }}
                    >
                      <strong>{item.subject}</strong>
                      <span>
                        {ticketStatus[item.status] || item.status} · {formatDate(item.updatedAt)}
                      </span>
                      <small>{item.latestMessage}</small>
                    </button>
                  ))
                ) : (
                  <p className="support-empty">Пока обращений нет.</p>
                )}
              </div>
              <button
                className="button button-outline support-new-button"
                onClick={() => setCreating(true)}
              >
                Новое обращение
              </button>
            </>
          )}
          {error && (
            <p className="support-error" role="alert">
              {error}
            </p>
          )}
        </section>
      )}
    </div>
  );
}

function MessageList({ messages }) {
  return (
    <div className="support-messages" aria-live="polite">
      {messages.map((item) => (
        <article
          className={'support-message ' + (item.authorRole === 'operator' ? 'operator' : '')}
          key={item.id}
        >
          <div>
            <strong>{item.authorRole === 'operator' ? 'Оператор' : item.authorName}</strong>
            <time>{formatDate(item.createdAt)}</time>
          </div>
          <p>{item.text}</p>
        </article>
      ))}
    </div>
  );
}
