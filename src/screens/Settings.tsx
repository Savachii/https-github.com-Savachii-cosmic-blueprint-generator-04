import { useState } from 'react';
import { clearStorage, useStore } from '../store/store';
import { useNav } from '../nav';
import {
  PLATFORMS,
  formatHours,
  platformName,
  weeklyHours,
} from '../store/logic';
import type { Appearance, Cadence, PlatformId } from '../store/types';
import { BackGlyph, Check, Chevron, Circle, Sheet } from '../components/ui';

const Shell = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => {
  const { pop } = useNav();
  return (
    <div className="screen push">
      <div className="statusbar">
        <span>9:41</span>
        <span className="sb-right">●●●</span>
      </div>
      <div className="appbar">
        <button type="button" className="iconbtn" aria-label="Back" onClick={pop}>
          <BackGlyph />
        </button>
        <span className="bar-title">{title}</span>
        <span style={{ width: 40 }} />
      </div>
      <div className="screen-scroll" style={{ paddingTop: 8 }}>{children}</div>
    </div>
  );
};

/* ————— Index ————— */

const glyph = (d: string) => (
  <span
    style={{
      width: 38,
      height: 38,
      borderRadius: 12,
      background: 'var(--sand)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: 'var(--ink-soft)',
      flexShrink: 0,
    }}
    aria-hidden
  >
    <svg width="17" height="17" viewBox="0 0 17 17" fill="none">
      <path d={d} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </span>
);

export const SettingsIndex = () => {
  const { state } = useStore();
  const { pop, push } = useNav();
  const appearanceLabel =
    state.settings.appearance === 'system'
      ? 'System'
      : state.settings.appearance === 'light'
        ? 'Light'
        : 'Dark';
  const notifOn =
    state.settings.notifications.allowed &&
    (state.settings.notifications.morningSummary ||
      state.settings.notifications.stalledNudge ||
      state.settings.notifications.sundayReview);

  const rows: { label: string; value?: string; route: Parameters<typeof push>[0]; icon: React.ReactNode }[] = [
    { label: 'Persona', route: { name: 'settings.persona' }, icon: glyph('M8.5 8a2.8 2.8 0 100-5.6A2.8 2.8 0 008.5 8zM3 14.5c.7-2.6 2.9-4 5.5-4s4.8 1.4 5.5 4') },
    { label: 'Brand voice', route: { name: 'settings.voice' }, icon: glyph('M4 3.5h3v5H4.5A2.5 2.5 0 017 11M10 3.5h3v5h-2.5A2.5 2.5 0 0113 11') },
    { label: 'Platforms and cadence', route: { name: 'settings.platforms' }, icon: glyph('M3 3h4.5v4.5H3zM9.5 3H14v4.5H9.5zM3 9.5h4.5V14H3zM9.5 9.5H14V14H9.5z') },
    { label: 'Notifications', value: notifOn ? 'On' : 'Off', route: { name: 'settings.notifications' }, icon: glyph('M8.5 2.5c-2.3 0-4 1.7-4 4v3l-1.2 2h10.4l-1.2-2v-3c0-2.3-1.7-4-4-4zM7 13.5a1.5 1.5 0 003 0') },
    { label: 'Appearance', value: appearanceLabel, route: { name: 'settings.appearance' }, icon: glyph('M8.5 2v13M8.5 2a6.5 6.5 0 110 13') },
    { label: 'Account', route: { name: 'settings.account' }, icon: glyph('M3 5h11v7.5H3zM3 7.5h11') },
  ];

  return (
    <div className="screen push">
      <div className="statusbar">
        <span>9:41</span>
        <span className="sb-right">●●●</span>
      </div>
      <div className="appbar">
        <button type="button" className="iconbtn" aria-label="Back" onClick={pop}>
          <BackGlyph />
        </button>
        <span style={{ flex: 1 }} />
      </div>
      <div className="screen-scroll" style={{ paddingTop: 6 }}>
        <h1 className="h-display" style={{ fontSize: 36, marginBottom: 14 }}>
          Settings
        </h1>
        {rows.map((r, i) => (
          <div key={r.label}>
            {i > 0 && <hr className="divider" />}
            <button type="button" className="row" onClick={() => push(r.route)}>
              {r.icon}
              <span className="row-label">{r.label}</span>
              <span className="row-value">
                {r.value}
                <Chevron />
              </span>
            </button>
          </div>
        ))}
        <p className="sub" style={{ textAlign: 'center', margin: '34px 0 8px', fontSize: 13 }}>
          Signal · v1.0 · plans, you execute
        </p>
      </div>
    </div>
  );
};

/* ————— Persona ————— */

const PERSONAS = [
  { name: 'Founder building in public', sub: 'Journey, lessons, behind the scenes' },
  { name: 'Consultant', sub: 'Frameworks, client stories, proof' },
  { name: 'Coach', sub: 'Teaching, belief shifts, encouragement' },
  { name: 'Operator', sub: 'Process, numbers, how things run' },
];

export const SettingsPersona = () => {
  const { state, dispatch } = useStore();
  return (
    <Shell title="Persona">
      <p className="sub" style={{ marginBottom: 20 }}>
        Who you are on camera. Signal uses this to shape suggestions and task
        wording.
      </p>
      {PERSONAS.map((p) => {
        const on = state.settings.persona === p.name;
        return (
          <button
            key={p.name}
            type="button"
            className={`select-card${on ? ' selected' : ''}`}
            style={{ marginBottom: 12 }}
            onClick={() => dispatch({ type: 'settings', patch: { persona: p.name } })}
          >
            <span>
              <span className="sc-title">{p.name}</span>
              <div className="sc-sub">{p.sub}</div>
            </span>
            <span className="sc-mark">
              <span className={`circle${on ? ' done' : ''}`} style={{ width: 24, height: 24, minWidth: 24 }}>
                {on && <Check />}
              </span>
            </span>
          </button>
        );
      })}
      <p className="sub" style={{ textAlign: 'center', marginTop: 18 }}>
        You can change this any time.
      </p>
    </Shell>
  );
};

/* ————— Brand voice ————— */

const TONES = ['Direct', 'Warm', 'Contrarian', 'Playful', 'Calm authority', 'Storyteller'];

export const SettingsVoice = () => {
  const { state, dispatch } = useStore();
  const { toast } = useNav();
  const [editingAvoid, setEditingAvoid] = useState(false);
  const [avoid, setAvoid] = useState(state.settings.wordsToAvoid);
  const tones = state.settings.voiceTones;

  const toggleTone = (t: string) => {
    const next = tones.includes(t)
      ? tones.filter((x) => x !== t)
      : tones.length >= 3
        ? tones
        : [...tones, t];
    dispatch({ type: 'settings', patch: { voiceTones: next } });
  };

  return (
    <Shell title="Brand voice">
      <p className="sub" style={{ marginBottom: 18 }}>
        How you sound. Pick up to three; hooks and angles follow.
      </p>
      <div style={{ display: 'flex', gap: 9, flexWrap: 'wrap', marginBottom: 26 }}>
        {TONES.map((t) => (
          <button
            key={t}
            type="button"
            className={`chip${tones.includes(t) ? ' accent-outline' : ''}`}
            onClick={() => toggleTone(t)}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="section-label">Sounds like</div>
      <div className="card" style={{ marginBottom: 22 }}>
        <p style={{ fontWeight: 500, fontSize: 15.5, lineHeight: 1.5 }}>
          {state.settings.voiceSample}
        </p>
      </div>

      <div className="section-label">Words to avoid</div>
      <div className="card">
        {editingAvoid ? (
          <textarea
            value={avoid}
            autoFocus
            rows={2}
            onChange={(e) => setAvoid(e.target.value)}
            onBlur={() => {
              dispatch({ type: 'settings', patch: { wordsToAvoid: avoid } });
              setEditingAvoid(false);
              toast('Saved');
            }}
            style={{ width: '100%', background: 'transparent', border: 'none', outline: 'none', resize: 'none', fontSize: 15 }}
          />
        ) : (
          <p style={{ fontSize: 15, color: 'var(--ink)' }}>
            {state.settings.wordsToAvoid}{' '}
            <button type="button" className="textbtn" style={{ padding: 0 }} onClick={() => setEditingAvoid(true)}>
              Edit
            </button>
          </p>
        )}
      </div>
    </Shell>
  );
};

/* ————— Platforms and cadence ————— */

export const SettingsPlatforms = () => {
  const { state, dispatch } = useStore();
  const [adding, setAdding] = useState(false);
  const { platforms, cadence } = state.settings;
  const hours = weeklyHours(platforms, cadence);
  const unused = PLATFORMS.filter((p) => !platforms.includes(p.id));

  const setCadence = (id: PlatformId, c: Cadence) =>
    dispatch({ type: 'cadence', platformId: id, cadence: c });

  return (
    <Shell title="Platforms and cadence">
      {platforms.length === 0 && (
        <p className="sub" style={{ marginBottom: 16 }}>
          No platforms yet. Add one to set your weekly rhythm.
        </p>
      )}
      {platforms.map((id) => {
        const c = cadence[id] ?? { mode: 'weekly' as const, count: 1 };
        return (
          <div className="card" key={id} style={{ marginBottom: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
              <span style={{ fontWeight: 600, fontSize: 16.5 }}>{platformName(id)}</span>
              <button
                type="button"
                className="textbtn muted"
                style={{ padding: 0, fontSize: 13.5 }}
                onClick={() =>
                  dispatch({
                    type: 'setPlatforms',
                    platforms: platforms.filter((x) => x !== id),
                  })
                }
              >
                Remove
              </button>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div className="seg">
                <button
                  type="button"
                  className={c.mode === 'daily' ? 'on' : ''}
                  onClick={() => setCadence(id, { ...c, mode: 'daily' })}
                >
                  Daily
                </button>
                <button
                  type="button"
                  className={c.mode === 'weekly' ? 'on' : ''}
                  onClick={() => setCadence(id, { ...c, mode: 'weekly' })}
                >
                  Weekly
                </button>
              </div>
              <div className="stepper">
                <button type="button" aria-label="Fewer" onClick={() => setCadence(id, { ...c, count: Math.max(1, c.count - 1) })}>
                  −
                </button>
                <span className="stepper-n">{c.count}</span>
                <button type="button" aria-label="More" onClick={() => setCadence(id, { ...c, count: Math.min(7, c.count + 1) })}>
                  +
                </button>
              </div>
            </div>
          </div>
        );
      })}

      {platforms.length > 0 && (
        <p className="sub" style={{ textAlign: 'center', margin: '18px 0 8px' }}>
          About <strong style={{ color: 'var(--ink)' }}>{formatHours(hours)} hours</strong> a week
        </p>
      )}

      {adding ? (
        <div style={{ marginTop: 10 }}>
          {unused.map((p) => (
            <button
              key={p.id}
              type="button"
              className="select-card"
              style={{ marginBottom: 10 }}
              onClick={() => {
                dispatch({ type: 'setPlatforms', platforms: [...platforms, p.id] });
                setAdding(false);
              }}
            >
              <span>
                <span className="sc-title">{p.name}</span>
                <div className="sc-sub">{p.sub}</div>
              </span>
            </button>
          ))}
          <button type="button" className="textbtn muted" style={{ display: 'block', margin: '4px auto' }} onClick={() => setAdding(false)}>
            Cancel
          </button>
        </div>
      ) : (
        unused.length > 0 && (
          <button
            type="button"
            className="textbtn"
            style={{ display: 'block', margin: '4px auto' }}
            onClick={() => setAdding(true)}
          >
            + Add a platform
          </button>
        )
      )}

      <p className="sub" style={{ textAlign: 'center', marginTop: 16, fontSize: 13.5 }}>
        Changes apply from next week.
      </p>
    </Shell>
  );
};

/* ————— Notifications ————— */

const TIMES = ['7:00 am', '8:00 am', '9:00 am', '6:00 pm'];

export const SettingsNotifications = () => {
  const { state, dispatch } = useStore();
  const n = state.settings.notifications;

  const allow = async () => {
    try {
      if ('Notification' in window) await Notification.requestPermission();
    } catch {
      /* prototype: the in-app state is what matters */
    }
    dispatch({ type: 'notifications', patch: { allowed: true } });
  };

  const ToggleRow = ({
    label,
    sub,
    value,
    onChange,
  }: {
    label: string;
    sub: string;
    value: boolean;
    onChange: (b: boolean) => void;
  }) => (
    <div className="row" style={{ alignItems: 'flex-start' }}>
      <span style={{ flex: 1 }}>
        <span className="row-label">{label}</span>
        <div className="sub" style={{ fontSize: 13.5, marginTop: 2 }}>
          {sub}
        </div>
      </span>
      <button
        type="button"
        className={`switch${value ? ' on' : ''}`}
        role="switch"
        aria-checked={value}
        aria-label={label}
        onClick={() => onChange(!value)}
        style={{ marginTop: 2 }}
      />
    </div>
  );

  return (
    <Shell title="Notifications">
      {n.allowed === null && (
        <div
          style={{
            background: 'var(--sand)',
            borderRadius: 18,
            padding: '18px 20px',
            marginBottom: 20,
          }}
        >
          <p style={{ fontWeight: 700, fontSize: 16.5 }}>Allow notifications?</p>
          <p className="sub" style={{ margin: '4px 0 12px' }}>
            Signal names the actual task, in plain language. It never nags.
          </p>
          <div style={{ display: 'flex', gap: 22 }}>
            <button type="button" className="textbtn" style={{ padding: 0 }} onClick={allow}>
              Allow
            </button>
            <button
              type="button"
              className="textbtn muted"
              style={{ padding: 0 }}
              onClick={() => dispatch({ type: 'notifications', patch: { allowed: false } })}
            >
              Not now
            </button>
          </div>
        </div>
      )}
      {n.allowed === false && (
        <p className="sub" style={{ marginBottom: 16 }}>
          Notifications are off. You can allow them any time — Signal names the
          actual task and never nags.{' '}
          <button type="button" className="textbtn" style={{ padding: 0 }} onClick={allow}>
            Allow
          </button>
        </p>
      )}

      <ToggleRow
        label="Morning task summary"
        sub="“Script due today: why consistency beats talent”"
        value={n.morningSummary}
        onChange={(b) => dispatch({ type: 'notifications', patch: { morningSummary: b } })}
      />
      <hr className="divider" />
      <ToggleRow
        label="Gentle stalled-task nudge"
        sub="Once, after two quiet days on a piece"
        value={n.stalledNudge}
        onChange={(b) => dispatch({ type: 'notifications', patch: { stalledNudge: b } })}
      />
      <hr className="divider" />
      <ToggleRow
        label="Sunday weekly review"
        sub="A look at next week’s rhythm"
        value={n.sundayReview}
        onChange={(b) => dispatch({ type: 'notifications', patch: { sundayReview: b } })}
      />
      <hr className="divider" />
      <button
        type="button"
        className="row"
        onClick={() => {
          const i = TIMES.indexOf(n.preferredTime);
          dispatch({
            type: 'notifications',
            patch: { preferredTime: TIMES[(i + 1) % TIMES.length] },
          });
        }}
      >
        <span className="row-label">Preferred time</span>
        <span className="row-value">
          {n.preferredTime}
          <Chevron />
        </span>
      </button>
    </Shell>
  );
};

/* ————— Appearance ————— */

export const SettingsAppearance = () => {
  const { state, dispatch } = useStore();
  const current = state.settings.appearance;

  const Swatch = ({ mode }: { mode: Appearance }) => {
    const on = current === mode;
    return (
      <button
        type="button"
        className="ap"
        onClick={() => dispatch({ type: 'settings', patch: { appearance: mode } })}
      >
        <span className="swatch">
          {mode === 'system' ? (
            <>
              <span style={{ flex: 1, background: '#fdfbf7' }} />
              <span style={{ flex: 1, background: '#201f1c' }} />
            </>
          ) : mode === 'light' ? (
            <span style={{ flex: 1, background: '#fdfbf7' }} />
          ) : (
            <span style={{ flex: 1, background: '#201f1c' }} />
          )}
        </span>
        <span style={{ textTransform: 'capitalize' }}>{mode}</span>
        <span className={`circle${on ? ' done' : ''}`} style={{ width: 22, height: 22, minWidth: 22 }}>
          {on && <Check size={11} />}
        </span>
      </button>
    );
  };

  return (
    <Shell title="Appearance">
      <div className="appearance-opts">
        <Swatch mode="system" />
        <Swatch mode="light" />
        <Swatch mode="dark" />
      </div>
      <p className="sub" style={{ textAlign: 'center', margin: '18px auto 0', maxWidth: 280 }}>
        Dark is the same product dimmed, not inverted. Warm charcoal, never
        black.
      </p>

      <hr className="divider" style={{ margin: '26px 0 16px' }} />
      <div className="section-label">Preview</div>
      <div className="topic-row" style={{ pointerEvents: 'none' }}>
        <Circle />
        <span>
          <span className="tr-title" style={{ display: 'block' }}>
            Why consistency beats talent
          </span>
          <span className="tr-status">In production</span>
        </span>
      </div>
    </Shell>
  );
};

/* ————— Account ————— */

export const SettingsAccount = () => {
  const { state, dispatch } = useStore();
  const { popAll, toast } = useNav();
  const [confirm, setConfirm] = useState<null | 'logout' | 'delete'>(null);

  const exportData = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'signal-export.json';
    a.click();
    URL.revokeObjectURL(url);
    toast('Exported. Ideas, plans and history — yours.');
  };

  const logout = () => {
    setConfirm(null);
    popAll();
    dispatch({ type: 'settings', patch: { onboarded: false } });
  };

  const deleteAccount = () => {
    clearStorage();
    setConfirm(null);
    popAll();
    dispatch({ type: 'reset', to: 'empty' });
  };

  return (
    <Shell title="Account">
      <div className="row">
        <span className="row-label">Email</span>
        <span className="row-value">{state.settings.email}</span>
      </div>
      <hr className="divider" />
      <button type="button" className="row" style={{ alignItems: 'flex-start' }} onClick={exportData}>
        <span style={{ flex: 1 }}>
          <span className="row-label">Export data</span>
          <div className="sub" style={{ fontSize: 13.5, marginTop: 2 }}>
            Ideas, plans and history as a file. Yours.
          </div>
        </span>
        <Chevron />
      </button>
      <hr className="divider" />
      <button type="button" className="row" onClick={() => setConfirm('logout')}>
        <span className="row-label">Log out</span>
        <Chevron />
      </button>
      <hr className="divider" />
      <button type="button" className="row" style={{ alignItems: 'flex-start' }} onClick={() => setConfirm('delete')}>
        <span style={{ flex: 1 }}>
          <span className="row-label" style={{ color: 'var(--warm-text)' }}>
            Delete account
          </span>
          <div className="sub" style={{ fontSize: 13.5, marginTop: 2 }}>
            Removes everything, after a plain confirmation.
          </div>
        </span>
        <Chevron />
      </button>
      <hr className="divider" />
      <p className="sub" style={{ textAlign: 'center', marginTop: 26, fontSize: 13 }}>
        Signed in since June 2026
      </p>

      {confirm === 'logout' && (
        <Sheet onClose={() => setConfirm(null)}>
          <h2 style={{ fontSize: 22, marginBottom: 8 }}>Log out?</h2>
          <p className="sub" style={{ marginBottom: 20 }}>
            Your ideas, plans and history stay on this phone.
          </p>
          <button type="button" className="btn btn-primary" onClick={logout}>
            Log out
          </button>
          <button type="button" className="btn" style={{ color: 'var(--ink-soft)' }} onClick={() => setConfirm(null)}>
            Stay
          </button>
        </Sheet>
      )}

      {confirm === 'delete' && (
        <Sheet onClose={() => setConfirm(null)}>
          <h2 style={{ fontSize: 22, marginBottom: 8 }}>Delete everything?</h2>
          <p className="sub" style={{ marginBottom: 20 }}>
            This removes your ideas, plans, history and settings from this
            phone. There’s no undo.
          </p>
          <button
            type="button"
            className="btn"
            style={{ background: 'var(--attention-text)', color: '#fff' }}
            onClick={deleteAccount}
          >
            Delete everything
          </button>
          <button type="button" className="btn" style={{ color: 'var(--ink-soft)' }} onClick={() => setConfirm(null)}>
            Keep my data
          </button>
        </Sheet>
      )}
    </Shell>
  );
};
