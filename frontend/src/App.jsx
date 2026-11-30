import React, { useEffect, useMemo, useState } from 'react';
import { api, categories, matchesLevel } from './lib/appUtils.js';
import Home from './pages/Home.jsx';
import Directory from './pages/Directory.jsx';
import Guild from './pages/Guild.jsx';
import Profile from './pages/Profile.jsx';
import Admin from './pages/Admin.jsx';
import Modal from './components/Modal.jsx';
import SupportWidget from './components/SupportWidget.jsx';
import NotFound from './components/NotFound.jsx';
import SessionCreate from './pages/SessionCreate.jsx';
import brandLogo from '../assets/provided/logo-map.png';

const getRoute = () => location.hash.replace(/^#\/?/, '') || 'home';

function App() {
  const [route, setRoute] = useState(getRoute);
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('arcane_user') || 'null');
    } catch {
      return null;
    }
  });
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState('');
  const [featured, setFeatured] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [applications, setApplications] = useState([]);
  const [articles, setArticles] = useState([]);
  const [category, setCategory] = useState('races');
  const [query, setQuery] = useState('');
  const [directoryPage, setDirectoryPage] = useState(1);
  const [filters, setFilters] = useState({ level: 'all', format: 'all', date: 'all' });
  const [profile, setProfile] = useState(null);
  const [characters, setCharacters] = useState([]);
  const [notes, setNotes] = useState([]);
  const [error, setError] = useState('');
  const [apiStatus, setApiStatus] = useState('checking');

  useEffect(() => {
    const onHash = () => setRoute(getRoute());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  useEffect(() => {
    api('/health')
      .then(() => setApiStatus('online'))
      .catch(() => setApiStatus('offline'));
    api('/directory/featured')
      .then(setFeatured)
      .catch(() => setFeatured(null));
    api('/sessions')
      .then(setSessions)
      .catch(() => setSessions([]));
  }, []);
  useEffect(() => {
    if (route !== 'directory') return;
    const url = query.trim()
      ? `/directory/search?q=${encodeURIComponent(query.trim())}&category=${encodeURIComponent(category)}`
      : `/directory/${category}`;
    const timer = setTimeout(
      () =>
        api(url)
          .then((data) => {
            setArticles(data);
            setError('');
          })
          .catch((e) => {
            setArticles([]);
            setError(e.message);
          }),
      query ? 180 : 0,
    );
    return () => clearTimeout(timer);
  }, [route, category, query]);
  useEffect(() => {
    if (route !== 'guild') return undefined;
    if (!user) {
      setApplications([]);
      return undefined;
    }
    let active = true;
    Promise.all([api('/sessions'), api('/sessions/applications')])
      .then(([nextSessions, nextApplications]) => {
        if (!active) return;
        setSessions(nextSessions);
        setApplications(nextApplications);
      })
      .catch((e) => active && setToast(e.message));
    return () => {
      active = false;
    };
  }, [route, user?.id]);
  useEffect(() => {
    if (route !== 'profile') return;
    if (!localStorage.getItem('arcane_token')) {
      setProfile(null);
      return;
    }
    Promise.all([api('/users/me'), api('/users/me/characters')])
      .then(([me, heroes]) => {
        setProfile(me);
        setCharacters(heroes);
        setUser(me);
        localStorage.setItem('arcane_user', JSON.stringify(me));
        if (me.level >= 7)
          api('/notes')
            .then(setNotes)
            .catch(() => setNotes([]));
      })
      .catch((e) => {
        setError(e.message);
        setProfile(null);
      });
  }, [route, user?.username]);
  useEffect(() => {
    if (!toast) return undefined;
    const id = setTimeout(() => setToast(''), 3000);
    return () => clearTimeout(id);
  }, [toast]);

  const visibleSessions = useMemo(
    () =>
      sessions.filter((s) => {
        const format = String(
          s.format || (/discord|online/i.test(s.platform || '') ? 'online' : 'offline'),
        ).toLowerCase();
        return (
          matchesLevel(s, filters.level) &&
          (filters.format === 'all' || format === filters.format) &&
          (filters.date === 'all' || new Date(s.date).getTime() >= Date.now())
        );
      }),
    [sessions, filters],
  );

  const openAuth = (mode = 'login') => setModal({ type: 'auth', mode });
  const logout = () => {
    localStorage.removeItem('arcane_token');
    localStorage.removeItem('arcane_user');
    setUser(null);
    setProfile(null);
    setToast('Вы вышли из аккаунта.');
  };
  const apply = async (id) => {
    if (!localStorage.getItem('arcane_token')) return openAuth('login');
    try {
      await api(`/sessions/${id}/apply`, { method: 'POST', body: '{}' });
      const [nextSessions, nextApplications] = await Promise.all([
        api('/sessions'),
        api('/sessions/applications'),
      ]);
      setSessions(nextSessions);
      setApplications(nextApplications);
      setToast('Заявка отправлена мастеру.');
    } catch (e) {
      setToast(e.message);
    }
  };
  const updateApplication = async (application, status) => {
    try {
      await api(`/sessions/${application.sessionId}/applications/${application.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      const [nextSessions, nextApplications] = await Promise.all([
        api('/sessions'),
        api('/sessions/applications'),
      ]);
      setSessions(nextSessions);
      setApplications(nextApplications);
      setToast(status === 'accepted' ? 'Заявка принята.' : 'Заявка отклонена.');
    } catch (e) {
      setToast(e.message);
    }
  };
  const saveForm =
    (url, message, update, transform = (data) => data, afterSave) =>
    async (event) => {
      event.preventDefault();
      try {
        const data = transform(Object.fromEntries(new FormData(event.currentTarget)));
        const result = await api(url, { method: 'POST', body: JSON.stringify(data) });
        await update?.(result);
        setModal(null);
        afterSave?.(result);
        setToast(message);
      } catch (error) {
        setToast(error.message);
      }
    };
  const saveAuth = saveForm(
    `/auth/${modal?.mode === 'register' ? 'register' : 'login'}`,
    'Добро пожаловать в ArcaneDice.',
    (result) => {
      localStorage.setItem('arcane_token', result.token);
      localStorage.setItem('arcane_user', JSON.stringify(result.user));
      setUser(result.user);
    },
  );
  const saveSession = saveForm(
    '/sessions',
    'Сессия опубликована.',
    async () => setSessions(await api('/sessions')),
    ({ requiredLevel, ...data }) => ({ ...data, levelReq: requiredLevel }),
    () => {
      location.hash = '#/guild';
    },
  );
  const saveCharacter = saveForm('/users/me/characters', 'Герой добавлен в профиль.', (hero) =>
    setCharacters((items) => [...items, hero]),
  );
  const saveNote = saveForm('/notes', 'Заметка сохранена.', (note) =>
    setNotes((items) => [...items, note]),
  );
  const openArticle = async (article) => {
    const articleCategory =
      categories.find(({ singular }) => singular === article.type)?.id || category;
    try {
      setModal({
        type: 'article',
        article: await api(`/directory/${articleCategory}/${encodeURIComponent(article.id)}`),
      });
    } catch (e) {
      setToast(e.message);
    }
  };
  const createSession = () => {
    setModal(null);
    location.hash = '#/session/new';
  };
  const createCharacter = () => setModal({ type: 'character' });
  const createNote = () => setModal({ type: 'note' });

  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <a className="brand" href="#/home" aria-label="ArcaneDice — на главную">
            <img className="brand-mark" src={brandLogo} alt="" />
            <span>ArcaneDice</span>
          </a>
          <nav className="nav-links" aria-label="Основная навигация">
            <a className={route === 'home' ? 'active' : ''} href="#/home">
              Главная
            </a>
            <a className={route === 'directory' ? 'active' : ''} href="#/directory">
              Справочник
            </a>
            <a className={route === 'guild' ? 'active' : ''} href="#/guild">
              Гильдия
            </a>
            {user?.role === 'master' && (
              <a className="nav-create-session" href="#/session/new">
                Создать сессию
              </a>
            )}
            {['admin', 'operator'].includes(user?.role) && (
              <a className={route === 'admin' ? 'active' : ''} href="#/admin">
                Панель оператора
              </a>
            )}
          </nav>
          <div className="header-actions">
            {user ? (
              <>
                <a className="profile-link" title="Профиль" href="#/profile">
                  {user.username || 'Профиль'}
                </a>
                <button className="header-login" onClick={logout}>
                  Выйти
                </button>
              </>
            ) : (
              <button className="header-login" onClick={() => openAuth()}>
                Войти
              </button>
            )}
            <button
              className="menu-toggle"
              onClick={() => document.querySelector('.nav-links')?.classList.toggle('open')}
              aria-label="Открыть меню"
            >
              Меню
            </button>
          </div>
        </div>
      </header>
      <main>
        {apiStatus === 'offline' && (
          <div className="api-status shell" role="status">
            API не отвечает. Проверь, что Node-сервер запущен на порту 3001.
          </div>
        )}
        {route === 'home' && (
          <Home
            featured={featured}
            sessions={sessions}
            setCategory={(value) => {
              setCategory(value);
              setDirectoryPage(1);
            }}
          />
        )}
        {route === 'directory' && (
          <Directory
            articles={articles}
            category={category}
            setCategory={(value) => {
              setCategory(value);
              setDirectoryPage(1);
            }}
            query={query}
            setQuery={(value) => {
              setQuery(value);
              setDirectoryPage(1);
            }}
            page={directoryPage}
            setPage={setDirectoryPage}
            openArticle={openArticle}
            error={error}
          />
        )}
        {route === 'guild' && (
          <Guild
            sessions={visibleSessions}
            filters={filters}
            setFilters={setFilters}
            apply={apply}
            applications={applications}
            respondToApplication={updateApplication}
            createSession={createSession}
            canCreate={user?.role === 'master'}
            canApply={['player', 'master'].includes(user?.role)}
            userRole={user?.role || null}
            userId={user?.id}
          />
        )}
        {route === 'session/new' && (
          <SessionCreate
            user={user}
            saveSession={saveSession}
            openAuth={openAuth}
            onCancel={() => (location.hash = '#/guild')}
          />
        )}
        {route === 'admin' && <Admin user={user} openAuth={openAuth} setToast={setToast} />}
        {route === 'profile' && (
          <Profile
            user={user}
            profile={profile}
            sessions={sessions}
            characters={characters}
            notes={notes}
            openAuth={openAuth}
            createCharacter={createCharacter}
            createNote={createNote}
          />
        )}
        {!['home', 'directory', 'guild', 'session/new', 'profile', 'admin'].includes(route) && (
          <NotFound />
        )}
      </main>
      <footer className="site-footer">
        <div className="footer-inner shell">
          <a className="brand" href="#/home" aria-label="ArcaneDice — на главную">
            <img className="brand-mark" src={brandLogo} alt="" />
            <span>ArcaneDice</span>
          </a>
          <div className="footer-copy">
            © {new Date().getFullYear()} ArcaneDice. Истории создаём вместе.
          </div>
          <div className="footer-links">
            <a href="#/directory">Справочник</a>
            <a href="#/guild">Гильдия</a>
          </div>
          <div className="footer-contact">
            <section>
              <p className="eyebrow">ПАРТНЁРАМ</p>
              <p>Предложения о совместных проектах принимаем через службу поддержки.</p>
            </section>
            <section>
              <p className="eyebrow">СВЯЗЬ</p>
              <p>Оставьте обращение оператору через чат поддержки.</p>
              <p>Почтовый адрес команды пока не указан.</p>
              <button
                className="footer-support-link"
                onClick={() =>
                  ['admin', 'operator'].includes(user?.role)
                    ? (location.hash = '#/admin')
                    : window.dispatchEvent(new Event('arcane:open-support'))
                }
              >
                {['admin', 'operator'].includes(user?.role)
                  ? 'Панель оператора'
                  : 'Открыть поддержку'}
              </button>
            </section>
          </div>
        </div>
      </footer>
      {modal && (
        <Modal
          modal={modal}
          setModal={setModal}
          saveAuth={saveAuth}
          saveSession={saveSession}
          saveCharacter={saveCharacter}
          saveNote={saveNote}
          openAuth={openAuth}
        />
      )}
      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
      <SupportWidget user={user} openAuth={openAuth} />
    </>
  );
}

export default App;
