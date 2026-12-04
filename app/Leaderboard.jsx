'use client';
import { useEffect, useRef, useState } from 'react';
import { translations } from './i18n/translations';

const CUT = 16;
const MAIN = 'https://www.bu.ac.th/th/engineering';
const PARTICIPANT_KEY = 'buen-participant-auth-session';
const ENTERED_KEY = 'buen-leaderboard-entered';
const LANGUAGE_KEY = 'buen_lang';
const LANGUAGES = ['en', 'th'];
const PARTICLE_COLORS = [
  [212, 175, 106],
  [255, 150, 60],
  [255, 90, 90],
  [255, 215, 130],
];
const EMBERS = [
  ['8%', '12%', '2px', '12s', '-4s', '18px', '#e5c170'],
  ['17%', '38%', '3px', '18s', '-13s', '-14px', '#f97316'],
  ['26%', '5%', '2px', '9s', '-7s', '12px', '#d4af37'],
  ['35%', '52%', '3px', '20s', '-18s', '-20px', '#fb923c'],
  ['44%', '22%', '2px', '14s', '-5s', '15px', '#e5c170'],
  ['53%', '68%', '3px', '17s', '-14s', '-12px', '#f97316'],
  ['62%', '15%', '2px', '10s', '-10s', '20px', '#d4af37'],
  ['71%', '44%', '3px', '19s', '-20s', '-16px', '#fb923c'],
  ['80%', '8%', '2px', '13s', '-8s', '14px', '#e5c170'],
  ['89%', '58%', '3px', '16s', '-16s', '-18px', '#f97316'],
  ['95%', '28%', '2px', '11s', '-11s', '11px', '#d4af37'],
];

function BackgroundEffects() {
  return (
    <>
      <div className="atmosphere" aria-hidden="true">
        {EMBERS.map(([left, top, size, duration, delay, drift, color], index) => (
          <span
            className="ember"
            key={index}
            style={{ '--ember-left': left, '--ember-top': top, '--ember-size': size, '--ember-duration': duration, '--ember-delay': delay, '--ember-drift': drift, '--ember-color': color }}
          />
        ))}
      </div>
      <div className="watermark" aria-hidden="true">
        <span>2027</span>
        <span>THE NEXT GENERATION</span>
      </div>
    </>
  );
}

function HeaderGlows() {
  return (
    <div className="header-glows" aria-hidden="true">
      <span className="header-glow header-glow--one" />
      <span className="header-glow header-glow--two" />
      <span className="header-glow header-glow--three" />
    </div>
  );
}

function SparkCanvas({ pauseForPortal = false }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const context = canvas.getContext('2d');
    if (!context) throw new Error('Unable to create the background canvas context.');

    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let width = 0;
    let height = 0;
    let frame = 0;
    let running = false;
    let pausedForPortal = false;
    let sparks = [];
    let bokeh = [];

    const makeParticle = (y, isBokeh) => ({
      x: Math.random() * width,
      y,
      radius: isBokeh ? 22 + Math.random() * 40 : 0.8 + Math.random() * 2.4,
      speed: isBokeh ? 0.1 + Math.random() * 0.14 : 0.2 + Math.random() * 0.55,
      sway: 10 + Math.random() * 30,
      swaySpeed: 0.35 + Math.random() * 0.75,
      phase: Math.random() * Math.PI * 2,
      opacity: isBokeh ? 0.07 + Math.random() * 0.09 : 0.4 + Math.random() * 0.5,
      blinkSpeed: 0.7 + Math.random() * 1.8,
      color: PARTICLE_COLORS[Math.floor(Math.random() * PARTICLE_COLORS.length)],
    });

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      sparks = Array.from({ length: 85 }, () => makeParticle(Math.random() * height, false));
      bokeh = Array.from({ length: 12 }, () => makeParticle(Math.random() * height, true));
    };

    const rgba = (color, opacity) => `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${opacity})`;

    const draw = timestamp => {
      if (!running || motionPreference.matches) return;

      const time = timestamp / 1000;
      context.clearRect(0, 0, width, height);
      context.globalCompositeOperation = 'lighter';

      sparks.forEach(particle => {
        particle.y -= particle.speed;
        if (particle.y + particle.radius * 3.2 < 0) {
          particle.y = height + particle.radius * 3.2;
          particle.x = Math.random() * width;
          particle.phase = Math.random() * Math.PI * 2;
        }

        const x = particle.x + Math.sin(time * particle.swaySpeed + particle.phase) * particle.sway;
        const glowRadius = particle.radius * 3.2;
        const alpha = 0.4 + ((Math.sin(time * particle.blinkSpeed + particle.phase) + 1) / 2) * (particle.opacity - 0.4);
        const glow = context.createRadialGradient(x, particle.y, 0, x, particle.y, glowRadius);
        glow.addColorStop(0, rgba(particle.color, alpha));
        glow.addColorStop(0.3, rgba(particle.color, alpha * 0.45));
        glow.addColorStop(1, rgba(particle.color, 0));
        context.fillStyle = glow;
        context.fillRect(x - glowRadius, particle.y - glowRadius, glowRadius * 2, glowRadius * 2);
      });

      bokeh.forEach(particle => {
        particle.y -= particle.speed;
        if (particle.y + particle.radius < 0) {
          particle.y = height + particle.radius;
          particle.x = Math.random() * width;
        }

        const x = particle.x + Math.sin(time * particle.swaySpeed + particle.phase) * particle.sway;
        const glow = context.createRadialGradient(x, particle.y, 0, x, particle.y, particle.radius);
        glow.addColorStop(0, rgba(particle.color, particle.opacity));
        glow.addColorStop(1, rgba(particle.color, 0));
        context.fillStyle = glow;
        context.fillRect(x - particle.radius, particle.y - particle.radius, particle.radius * 2, particle.radius * 2);
      });

      frame = window.requestAnimationFrame(draw);
    };

    const start = () => {
      if (motionPreference.matches || running) return;
      running = true;
      frame = window.requestAnimationFrame(draw);
    };

    const stop = () => {
      running = false;
      window.cancelAnimationFrame(frame);
      context.clearRect(0, 0, width, height);
    };

    const handleResize = () => {
      if (motionPreference.matches || pausedForPortal) return;
      resize();
    };

    const handleMotionChange = () => {
      if (motionPreference.matches) {
        stop();
        return;
      }
      if (pausedForPortal) return;
      resize();
      start();
    };

    const syncPortalState = () => {
      const portalIsOpen = pauseForPortal && document.querySelector('.portal-centered-layer') !== null;
      if (portalIsOpen === pausedForPortal) return;
      pausedForPortal = portalIsOpen;
      if (pausedForPortal) {
        stop();
      } else if (!motionPreference.matches) {
        resize();
        start();
      }
    };

    let portalObserver;
    if (pauseForPortal) {
      portalObserver = new MutationObserver(syncPortalState);
      portalObserver.observe(document.body, { childList: true, subtree: true });
      syncPortalState();
    }

    if (!motionPreference.matches && !pausedForPortal) {
      resize();
      start();
    }

    window.addEventListener('resize', handleResize);
    motionPreference.addEventListener('change', handleMotionChange);

    return () => {
      stop();
      window.removeEventListener('resize', handleResize);
      motionPreference.removeEventListener('change', handleMotionChange);
      portalObserver?.disconnect();
    };
  }, [pauseForPortal]);

  return <canvas ref={canvasRef} className="spark-canvas" aria-hidden="true" />;
}

export function BackgroundAnimations() {
  return (
    <>
      <SparkCanvas pauseForPortal />
      <BackgroundEffects />
    </>
  );
}

function formatLeaderboardRank(rank, lang) {
  return lang === 'en' ? formatOrdinal(rank) : String(rank);
}

function formatOrdinal(rank) {
  const remainder = rank % 100;
  const suffix = remainder >= 11 && remainder <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' }[rank % 10] ?? 'th');
  return `${rank}${suffix}`;
}

function ParticipantPortrait({ participant, lazy = true }) {
  const [failed, setFailed] = useState(false);
  if (!participant.photo || failed) {
    return <span className="portrait-fallback" aria-hidden="true">{participant.id}</span>;
  }
  return (
    <img
      src={participant.photo}
      alt=""
      loading={lazy ? 'lazy' : undefined}
      onError={() => setFailed(true)}
    />
  );
}

function getLocalizedValue(value, lang) {
  if (typeof value === 'string') return value;
  return value?.[lang] || value?.en || value?.th || '';
}

function getParticipantEmail(participant) {
  const nameParts = getLocalizedValue(participant.name, 'en').trim().split(/\s+/);
  const firstName = nameParts[0] || '';
  const surname = nameParts[nameParts.length - 1] || '';
  if (!firstName || nameParts.length < 2) return '';
  return `${firstName}.${surname.slice(0, 4)}@bumail.net`.toLowerCase();
}

function ParticipantName({ name, lang }) {
  return <span lang={lang}>{getLocalizedValue(name, lang)}</span>;
}

export default function Leaderboard({ kicker, title, updated, countdown, workshops: ws, rows }) {
  const [lang, setLang] = useState('en');
  const [languageReady, setLanguageReady] = useState(false);
  const [languageError, setLanguageError] = useState('');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [participant, setParticipant] = useState(null);
  const [resultImageActive, setResultImageActive] = useState(false);
  const [selectedTopRank, setSelectedTopRank] = useState(null);
  const [hasEntered, setHasEntered] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [loginError, setLoginError] = useState('');
  const t = key => translations[lang][key] ?? key;
  const translateValue = value => value === title
    ? t('pageTitle')
    : value === kicker
      ? t('category')
      : value === 'Final round'
        ? t('finalRound')
        : translations[lang].workshopNames[value] ?? translations[lang].majorNames[value] ?? value;

  useEffect(() => {
    let hasStoredEntry = false;
    try {
      const savedId = localStorage.getItem(PARTICIPANT_KEY);
      const index = rows.findIndex(p => p.id.toUpperCase() === savedId?.toUpperCase());
      if (index !== -1) {
        setParticipant({ person: rows[index], rank: index + 1 });
        hasStoredEntry = localStorage.getItem(ENTERED_KEY) === 'true';
        setHasEntered(hasStoredEntry);
      }
    } catch {
      setLoginError('readStatusError');
    } finally {
      setDrawerOpen(!hasStoredEntry);
      setAuthReady(true);
    }
  }, [rows]);

  useEffect(() => {
    let initialLanguage = 'en';
    try {
      const savedLanguage = localStorage.getItem(LANGUAGE_KEY);
      if (Object.hasOwn(translations, savedLanguage)) initialLanguage = savedLanguage;
      else initialLanguage = LANGUAGES.find(locale => navigator.language.toLowerCase().startsWith(locale)) ?? 'en';
    } catch {
      initialLanguage = LANGUAGES.find(locale => navigator.language.toLowerCase().startsWith(locale)) ?? 'en';
    }
    setLang(initialLanguage);
    setLanguageReady(true);
  }, []);

  useEffect(() => {
    if (!languageReady) return;
    document.documentElement.lang = lang;
    const updateTitle = () => {
      const localizedTitle = translations[lang].documentTitle;
      if (document.title !== localizedTitle) document.title = localizedTitle;
    };
    updateTitle();
    const observer = new MutationObserver(updateTitle);
    observer.observe(document.head, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, [lang, languageReady]);

  useEffect(() => {
    if (!drawerOpen) return;
    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = event => {
      if (event.key === 'Escape') setDrawerOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', closeOnEscape);
    };
  }, [drawerOpen]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    const updateParallax = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        document.documentElement.style.setProperty('--scroll-depth', `${window.scrollY * -0.14}px`);
      });
    };
    window.addEventListener('scroll', updateParallax, { passive: true });
    updateParallax();
    return () => {
      window.removeEventListener('scroll', updateParallax);
      cancelAnimationFrame(frame);
    };
  }, []);

  const selectLanguage = selectedLanguage => {
    if (!Object.hasOwn(translations, selectedLanguage)) return;
    setLang(selectedLanguage);
    setLanguageError('');
    try {
      localStorage.setItem(LANGUAGE_KEY, selectedLanguage);
    } catch {
      setLanguageError('saveLanguageError');
    }
  };

  const submitCredentials = event => {
    event.preventDefault();
    const normalizedEmail = loginEmail.trim().toLowerCase();
    const normalizedPassword = loginPassword.trim().toUpperCase();
    const index = rows.findIndex(person => person.id.toUpperCase() === normalizedPassword);
    const person = rows[index];
    if (!person || getParticipantEmail(person) !== normalizedEmail) {
      setLoginError('invalidCredentials');
      return;
    }
    setParticipant({ person, rank: index + 1 });
    setLoginEmail('');
    setLoginPassword('');
    setLoginError('');
    setHasEntered(false);
    try {
      localStorage.setItem(PARTICIPANT_KEY, person.id);
      localStorage.removeItem(ENTERED_KEY);
    } catch {
      setLoginError('saveLoginError');
    }
  };

  const enterLeaderboard = () => {
    try {
      localStorage.setItem(ENTERED_KEY, 'true');
    } catch {
      setLoginError('saveEntryError');
    }
    setHasEntered(true);
    setLoginError('');
    setDrawerOpen(false);
  };

  const switchAccount = () => {
    try {
      localStorage.removeItem(PARTICIPANT_KEY);
      localStorage.removeItem(ENTERED_KEY);
    } catch {
      setLoginError('removeLoginError');
    }
    setParticipant(null);
    setResultImageActive(false);
    setLoginEmail('');
    setLoginPassword('');
    setLoginError('');
    setHasEntered(false);
  };

  const openParticipant = targetParticipantId => {
    if (!participant || participant.person.id !== targetParticipantId) return;
    setLoginEmail('');
    setLoginPassword('');
    setLoginError('');
    setResultImageActive(false);
    setDrawerOpen(true);
  };

  const selectTopRank = (person, rank, isOwnParticipant) => {
    setSelectedTopRank(rank);
    if (isOwnParticipant) openParticipant(person.id);
  };

  const languageControl = (
    <div className="language-control" role="group" aria-label={t('switchLanguage')}>
      {LANGUAGES.map((locale, index) => (
        <span className="language-option" key={locale}>
          {index > 0 && <span aria-hidden="true">/</span>}
          <button
            type="button"
            aria-pressed={lang === locale}
            disabled={!languageReady}
            onClick={() => selectLanguage(locale)}
          >
            {locale.toUpperCase()}
          </button>
        </span>
      ))}
      {languageError && <span className="language-error" role="alert">{t(languageError)}</span>}
    </div>
  );

  return (
    <>
      <header className="lb-bar">
      <HeaderGlows />
        <a className="brand" href={MAIN} aria-label={t('institutionName')}>
          <img src={`${process.env.BASE_PATH}/assets/BUEN-Logo-header.png`} alt="" width="380" height="99" />
        </a>
        <div className="nav-actions">
          {languageControl}
          <button
            className="menu-toggle"
            type="button"
            aria-label={t('openPortal')}
            aria-expanded={drawerOpen}
            aria-controls="personal-portal"
            onClick={() => setDrawerOpen(true)}
            disabled={!authReady}
          >
            <span aria-hidden="true">☰</span>
          </button>
        </div>
      </header>

      {!authReady ? (
        <main className="loading-view" role="status">{t('loadingParticipants')}</main>
      ) : hasEntered ? (
        <>
          <main className="wrap page-shell">
            <div className="lb-head">
              <p className="eyebrow">{translateValue(kicker)}</p>
              <h1>{translateValue(title)}</h1>
              <p className="lb-subtitle">{t('subtitle')}</p>
              {updated && <p className="lead"><span>{t('updated')}</span> <span>{updated}</span></p>}
              {countdown?.to && <Countdown to={countdown.to} label={translateValue(countdown.label || '')} t={t} />}
            </div>
            {rows.length > 0 && (
              <ol className="podium" aria-label={t('topThree')}>
                {rows.slice(0, 3).map((person, index) => {
                  const isOwnParticipant = participant?.person.id === person.id;
                  return (
                    <li
                      key={person.id}
                      className={`pod pod${index + 1}${isOwnParticipant ? ' is-own' : ''}${selectedTopRank === index + 1 ? ' is-selected' : ''}`}
                      style={{ '--i': index }}
                      role="button"
                      tabIndex={0}
                      aria-pressed={selectedTopRank === index + 1}
                      aria-label={`${formatLeaderboardRank(index + 1, lang)} ${getLocalizedValue(person.name, lang)}`}
                      onClick={() => selectTopRank(person, index + 1, isOwnParticipant)}
                      onKeyDown={event => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault();
                          selectTopRank(person, index + 1, isOwnParticipant);
                        }
                      }}
                    >
                      <ParticipantPortrait participant={person} lazy={false} />
                      <span className={`pod-rank pod-rank-${index + 1}`} aria-label={`${t('rank')} ${index + 1}`}>
                        <svg viewBox="0 0 120 60" aria-hidden="true">
                          <path d="M48 52C32 47 20 34 16 14M72 52c16-5 28-18 32-38" fill="none" stroke="currentColor" strokeWidth="2" />
                          <path d="M28 38c-9 0-15-5-17-13 9-1 15 3 17 13Zm-8-14c-8-3-11-9-8-17 8 2 12 8 8 17Zm17 25c-10-2-15-7-15-15 9 1 14 6 15 15Z" />
                          <path d="M92 38c9 0 15-5 17-13-9-1-15 3-17 13Zm8-14c8-3 11-9 8-17-8 2-12 8-8 17ZM83 49c10-2 15-7 15-15-9 1-14 6-15 15Z" />
                        </svg>
                        <span>{formatLeaderboardRank(index + 1, lang)}</span>
                      </span>
                      <div className="pod-info">
                        {isOwnParticipant && <span className="own-badge">{t('you')}</span>}
                        <strong translate="no"><ParticipantName name={person.name} lang={lang} /></strong>
                        <span className="id">{person.id}</span>
                        {getLocalizedValue(person.major, lang) && <small>{getLocalizedValue(person.major, lang)}</small>}
                        <span className="pod-total">{person.total}<small>{t('total')}</small></span>
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
            {rows.length > 3 && <div className="podium-divider" aria-hidden="true" />}
            <ol className="rank-list" aria-label={t('rank')}>
              {rows.length ? rows.map((person, index) => {
                const rank = index + 1;
                if (rank <= 3) return null;
                const isOwnParticipant = participant?.person.id === person.id;
                return [
                  rank === CUT + 1 && <li className="rank-cut" key="cut"><span>{t('eliminated')}</span></li>,
                  <li
                    key={person.id}
                    className={`rank-row${rank > CUT ? ' out' : ''}${isOwnParticipant ? ' is-own' : ''}`}
                    style={{ '--i': index - 3 }}
                    role={isOwnParticipant ? 'button' : undefined}
                    tabIndex={isOwnParticipant ? 0 : undefined}
                    aria-label={isOwnParticipant ? `${t('openParticipantResult')} ${person.id}` : undefined}
                    onClick={isOwnParticipant ? () => openParticipant(person.id) : undefined}
                    onKeyDown={isOwnParticipant ? event => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        openParticipant(person.id);
                      }
                    } : undefined}
                  >
                    <div className="rank-profile">
                      <ParticipantPortrait participant={person} />
                      <div className="rank-person">
                        <div className="rank-name-line">
                          <strong translate="no"><ParticipantName name={person.name} lang={lang} /></strong>
                          {isOwnParticipant && <span className="own-badge">{t('you')}</span>}
                        </div>
                        <span className="id">{person.id}</span>
                        {getLocalizedValue(person.major, lang) && <small>{getLocalizedValue(person.major, lang)}</small>}
                      </div>
                    </div>
                    <div className="rank-result">
                      <div className="rank-total"><strong>{person.total}</strong><small>{t('total')}</small></div>
                      <span className="rank-badge" aria-label={`${t('rank')} ${rank}`}>{formatLeaderboardRank(rank, lang)}</span>
                    </div>
                  </li>,
                ];
              }) : <li className="rank-empty">{t('noResults')}</li>}
            </ol>
          </main>
          <footer className="lb-foot wrap">&copy; {t('institutionName')}</footer>
        </>
      ) : (
        <main className="portal-landing page-shell">
          <p className="eyebrow">{translateValue(kicker)}</p>
          <h1>{t('portalLandingTitle')}</h1>
          <p>{t('portalLandingIntro')}</p>
          <button className="text-action" type="button" onClick={() => setDrawerOpen(true)}>{t('openPortal')}</button>
        </main>
      )}

      {drawerOpen && authReady && (
        <div className="portal-layer portal-centered-layer">
          <div className="portal-header-strip">
            <HeaderGlows />
          </div>
          <SparkCanvas />
          <BackgroundEffects />
          <button className="portal-scrim" type="button" aria-label={t('closePortal')} onClick={() => setDrawerOpen(false)} />
          <aside
            className="portal-drawer"
            id="personal-portal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="portal-title"
          >
            <div className="portal-heading">
              {!participant && <p className="participant-eyebrow">{t('portalLabel')}</p>}
              <button className="portal-close" type="button" aria-label={t('closePortal')} onClick={() => setDrawerOpen(false)}>×</button>
            </div>
            {participant ? (
              <section className={`portal-result ${participant.rank <= CUT ? 'is-finalist' : 'is-eliminated'}`}>
                <h2 className="portal-result-heading" id="portal-title">{participant.rank <= CUT ? t('congratulationsTitle') : t('eliminatedTitle')}</h2>
                <p className="participant-intro">{participant.rank <= CUT ? t('congratulationsMessage') : t('eliminatedMessage')}</p>
                <div className="portal-profile">
                  <button
                    className={`portal-profile-portrait${resultImageActive ? ' is-active' : ''}`}
                    type="button"
                    aria-label={`${t('participantName')}: ${getLocalizedValue(participant.person.name, lang)}`}
                    aria-pressed={resultImageActive}
                    onClick={() => setResultImageActive(active => !active)}
                  >
                    <ParticipantPortrait participant={participant.person} />
                  </button>
                </div>
                <div className="participant-details">
                  <p><span>{t('participantName')}</span><strong translate="no"><ParticipantName name={participant.person.name} lang={lang} /></strong></p>
                  <p><span>{t('participantCode')}</span><strong>{participant.person.id}</strong></p>
                  {getLocalizedValue(participant.person.major, lang) && <p><span>{t('major')}</span><strong>{getLocalizedValue(participant.person.major, lang)}</strong></p>}
                  <p><span>{t('score')}</span><strong>{participant.person.total}</strong></p>
                </div>
                <h3 className="workshop-heading">{t('workshopBreakdown')}</h3>
                <dl className="portal-workshops">
                  {ws.map(workshop => (
                    <div key={workshop.id}>
                      <dt>{translateValue(workshop.name)}</dt>
                      <dd>{participant.person.points?.[workshop.id] ?? '–'}</dd>
                    </div>
                  ))}
                </dl>
                {loginError && <p className="participant-error" role="alert">{t(loginError)}</p>}
                <div className="portal-actions">
                  <button className="participant-action" type="button" onClick={hasEntered ? () => setDrawerOpen(false) : enterLeaderboard}>
                    {hasEntered ? t('closePortal') : t('enterLeaderboard')}
                  </button>
                  <button className="text-action" type="button" onClick={switchAccount}>{t('switchAccount')}</button>
                </div>
              </section>
            ) : (
              <section className="portal-login">
                <h2 id="portal-title">{t('loginTitle')}</h2>
                <p className="participant-intro">{t('loginIntro')}</p>
                <form onSubmit={submitCredentials} noValidate>
                  <label htmlFor="participant-email">{t('participantEmail')}</label>
                  <input
                    id="participant-email"
                    name="email"
                    type="email"
                    autoComplete="username"
                    autoCapitalize="none"
                    spellCheck="false"
                    placeholder={t('participantEmailPlaceholder')}
                    value={loginEmail}
                    onChange={event => { setLoginEmail(event.target.value.trim().toLowerCase()); setLoginError(''); }}
                    required
                  />
                  <label htmlFor="participant-password">{t('participantPassword')}</label>
                  <input
                    id="participant-password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    autoCapitalize="characters"
                    placeholder={t('participantPasswordPlaceholder')}
                    value={loginPassword}
                    onChange={event => { setLoginPassword(event.target.value.trim().toUpperCase()); setLoginError(''); }}
                    required
                  />
                  {loginError && <p className="participant-error" role="alert">{t(loginError)}</p>}
                  <button className="participant-action" type="submit">{t('submitLogin')}</button>
                </form>
              </section>
            )}
          </aside>
        </div>
      )}
    </>
  );
}

function Countdown({ to, label, t }) {
  const [now, setNow] = useState(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const left = Math.max(0, Date.parse(to) - (now ?? 0)) / 1000 | 0;
  const parts = [['days', left / 86400 | 0], ['hours', left / 3600 % 24 | 0], ['minutes', left / 60 % 60 | 0], ['seconds', left % 60]];
  return (
    <div className="cd" role="timer" aria-label={label}>
      {label && <p className="cd-label">{label}</p>}
      {now !== null && left === 0 ? <p className="cd-done">{t('timesUp')}</p> : (
        <div className="cd-units">{parts.map(([unit, value]) => <span key={unit}><b>{now === null ? '--' : String(value).padStart(2, '0')}</b><small>{t(unit)}</small></span>)}</div>
      )}
    </div>
  );
}
