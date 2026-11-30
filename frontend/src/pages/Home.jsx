import React from 'react';
import heroArtwork from '../../assets/provided/home-map.png';
import tornBottom from '../../assets/hero-tear-bottom.png';
import tornTop from '../../assets/hero-tear-top.png';
import { formatDate, getSessionLevel } from '../lib/appUtils.js';
import { getDirectoryArtwork } from '../lib/artwork.js';

export default function Home({ featured, sessions, setCategory }) {
  const groups = [
    ['РАСЫ', 'featuredRaces', 'races'],
    ['КЛАССЫ', 'featuredClasses', 'classes'],
    ['ЗАКЛИНАНИЯ', 'featuredSpells', 'spells'],
  ];
  const upcomingSessions = [...sessions]
    .filter((session) => new Date(session.date).getTime() >= Date.now())
    .sort((first, second) => new Date(first.date) - new Date(second.date))
    .slice(0, 3);
  return (
    <>
      <section className="hero" aria-labelledby="home-title">
        <img
          className="hero-artwork"
          src={heroArtwork}
          alt="Старинная карта мира с отмеченными землями"
        />
        <img className="hero-tear hero-tear-top" src={tornTop} alt="" aria-hidden="true" />
        <img className="hero-tear hero-tear-bottom" src={tornBottom} alt="" aria-hidden="true" />
        <div className="hero-inner">
          <div className="hero-copy">
            <p className="eyebrow">ТВОЯ ИСТОРИЯ НАЧИНАЕТСЯ ЗДЕСЬ</p>
            <h1 id="home-title">
              Мир полон
              <br />
              неизведанного.
            </h1>
            <p className="hero-lede">
              Собери отряд, создай героя и шагни навстречу приключению. Хорошая история начинается с
              одного броска.
            </p>
            <div className="hero-actions">
              <a className="button button-primary" href="#/directory">
                Начать приключение
              </a>
              <a className="button button-quiet" href="#/guild">
                Найти партию
              </a>
            </div>
          </div>
        </div>
      </section>
      <section className="section shell">
        <div className="section-heading">
          <div>
            <p className="eyebrow">БИБЛИОТЕКА ПРИКЛЮЧЕНИЙ</p>
            <h2>С чего начнём?</h2>
          </div>
          <a className="text-link" href="#/directory">
            Весь справочник
          </a>
        </div>
        <div className="featured-grid">
          {groups.map(([label, key, category]) => (
            <a
              className="featured-card"
              href="#/directory"
              onClick={() => setCategory(category)}
              key={key}
            >
              <span className="card-kicker">{label}</span>
              <div className="featured-list">
                {(featured?.[key] || []).slice(0, 3).map((item) => (
                  <div className="featured-row" key={item.id}>
                    <img
                      className="featured-thumb"
                      src={getDirectoryArtwork(category, item.id, item.name)}
                      alt=""
                      aria-hidden="true"
                    />
                    <span className="featured-name">{item.name}</span>
                  </div>
                ))}
              </div>
            </a>
          ))}
        </div>
      </section>
      <section className="section shell sessions-preview">
        <div className="section-heading">
          <div>
            <p className="eyebrow">СОБЕРИ СВОЮ ПАРТИЮ</p>
            <h2>Скоро за игровым столом</h2>
          </div>
          <a className="text-link" href="#/guild">
            Все сессии
          </a>
        </div>
        {upcomingSessions.length ? (
          <div className="session-preview-grid">
            {upcomingSessions.map((s) => (
              <article className="session-teaser" key={s.id}>
                <span className="teaser-date">
                  {formatDate(s.date, false).toUpperCase()} · {s.platform || 'ОНЛАЙН'}
                </span>
                <h3>{s.title}</h3>
                <p>
                  Мастер {s.masterName}, уровни {getSessionLevel(s)}
                </p>
              </article>
            ))}
          </div>
        ) : (
          <p className="sessions-empty">Здесь появятся сессии, опубликованные мастерами.</p>
        )}
      </section>
      <section className="beginner-band shell">
        <p className="eyebrow">ПЕРВЫЙ РАЗ ЗА СТОЛОМ?</p>
        <h2>
          Не нужно знать всё.
          <br />
          Достаточно сказать «да».
        </h2>
        <p className="beginner-copy">
          Выбери первую игру, познакомься с мастером, а остальное расскажет сама история. Мы собрали
          всё, чтобы сделать первый шаг простым.
        </p>
        <a className="button button-outline" href="#/directory">
          Путеводитель новичка
        </a>
      </section>
    </>
  );
}
