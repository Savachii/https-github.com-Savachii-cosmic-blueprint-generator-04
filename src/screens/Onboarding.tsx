import { useState } from 'react';
import { useStore } from '../store/store';
import type { Cadence, PlatformId } from '../store/types';
import {
  PLATFORMS,
  formatHours,
  platformName,
  weeklyHours,
  weeklyPosts,
} from '../store/logic';
import { Check, CloseGlyph } from '../components/ui';

const CadenceCard = ({
  id,
  cadence,
  onChange,
}: {
  id: PlatformId;
  cadence: Cadence;
  onChange: (c: Cadence) => void;
}) => (
  <div className="card" style={{ marginBottom: 14 }}>
    <div style={{ fontWeight: 600, fontSize: 16.5, marginBottom: 12 }}>
      {platformName(id)}
    </div>
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <div className="seg">
        <button
          type="button"
          className={cadence.mode === 'daily' ? 'on' : ''}
          onClick={() => onChange({ ...cadence, mode: 'daily' })}
        >
          Daily
        </button>
        <button
          type="button"
          className={cadence.mode === 'weekly' ? 'on' : ''}
          onClick={() => onChange({ ...cadence, mode: 'weekly' })}
        >
          Weekly
        </button>
      </div>
      <div className="stepper">
        <button
          type="button"
          aria-label="Fewer"
          onClick={() => onChange({ ...cadence, count: Math.max(1, cadence.count - 1) })}
        >
          −
        </button>
        <span className="stepper-n">{cadence.count}</span>
        <button
          type="button"
          aria-label="More"
          onClick={() => onChange({ ...cadence, count: Math.min(7, cadence.count + 1) })}
        >
          +
        </button>
      </div>
    </div>
  </div>
);

export const Onboarding = () => {
  const { state, dispatch } = useStore();
  const [step, setStep] = useState(0);
  const [platforms, setPlatforms] = useState<PlatformId[]>(state.settings.platforms);
  const [cadence, setCadence] = useState<Record<string, Cadence>>(
    state.settings.cadence
  );

  const finish = (skipped: boolean) => {
    if (!skipped) {
      dispatch({ type: 'setPlatforms', platforms });
      for (const id of platforms) {
        dispatch({ type: 'cadence', platformId: id, cadence: cadence[id] });
      }
    }
    dispatch({ type: 'settings', patch: { onboarded: true, skippedSetup: skipped } });
  };

  const toggle = (id: PlatformId) => {
    setPlatforms((p) => {
      const next = p.includes(id) ? p.filter((x) => x !== id) : [...p, id];
      return next;
    });
    setCadence((c) => (c[id] ? c : { ...c, [id]: { mode: 'weekly', count: 1 } }));
  };

  const hours = weeklyHours(platforms, cadence);

  // Quiet per-day distribution preview for the workload chart.
  const totalPosts = platforms.reduce((n, id) => n + weeklyPosts(cadence[id]), 0);
  const bars = [0.55, 0.9, 0.45, 1, 0.8, 0.3, 0.6].map(
    (v) => 0.25 + v * Math.min(1, totalPosts / 5)
  );

  return (
    <div className="screen">
      <div className="statusbar">
        <span>9:41</span>
        <span className="sb-right">●●●</span>
      </div>
      <div className="appbar">
        <div className="progress-dashes">
          {[0, 1, 2].map((i) => (
            <span key={i} className={i <= step ? 'on' : ''} />
          ))}
        </div>
        <button type="button" className="iconbtn" aria-label="Set up later" onClick={() => finish(true)}>
          <CloseGlyph />
        </button>
      </div>

      {step === 0 && (
        <div className="screen-scroll" style={{ paddingTop: 12 }}>
          <h1 className="h-screen" style={{ marginBottom: 24 }}>
            Which platforms do you create for?
          </h1>
          {PLATFORMS.map((p) => {
            const on = platforms.includes(p.id);
            return (
              <button
                type="button"
                key={p.id}
                className={`select-card${on ? ' selected' : ''}`}
                style={{ marginBottom: 12 }}
                onClick={() => toggle(p.id)}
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
          <div style={{ marginTop: 20 }}>
            <button
              type="button"
              className={`btn ${platforms.length ? 'btn-primary' : 'btn-disabled'}`}
              onClick={() => setStep(1)}
            >
              Continue
            </button>
            <button
              type="button"
              className="btn"
              style={{ color: 'var(--ink-soft)', fontWeight: 500 }}
              onClick={() => finish(true)}
            >
              Set up later
            </button>
          </div>
        </div>
      )}

      {step === 1 && (
        <div className="screen-scroll" style={{ paddingTop: 12 }}>
          <h1 className="h-screen">How often will you post?</h1>
          <p className="sub" style={{ margin: '10px 0 24px' }}>
            Set a rhythm you can actually keep.
          </p>
          {platforms.map((id) => (
            <CadenceCard
              key={id}
              id={id}
              cadence={cadence[id] ?? { mode: 'weekly', count: 1 }}
              onChange={(c) => setCadence((prev) => ({ ...prev, [id]: c }))}
            />
          ))}
          <p className="sub" style={{ textAlign: 'center', margin: '18px 0' }}>
            About <strong style={{ color: 'var(--ink)' }}>{formatHours(hours)} hours</strong> a week
          </p>
          <button type="button" className="btn btn-primary" onClick={() => setStep(2)}>
            Continue
          </button>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 28, marginTop: 14 }}>
            <button type="button" className="textbtn muted" onClick={() => setStep(0)}>
              Back
            </button>
            <button type="button" className="textbtn muted" onClick={() => finish(true)}>
              Set up later
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="screen-scroll" style={{ paddingTop: 30, textAlign: 'center' }}>
          <p className="sub" style={{ fontSize: 16 }}>
            That’s about
          </p>
          <div className="h-display" style={{ fontSize: 56, margin: '6px 0 2px' }}>
            {formatHours(hours)} hours
          </div>
          <p style={{ fontWeight: 600 }}>a week</p>
          <p className="sub" style={{ margin: '14px auto 26px', maxWidth: 260 }}>
            Based on your selected platforms and cadence.
          </p>

          <div
            className="rhythm"
            style={{ maxWidth: 250, margin: '0 auto 30px', height: 84, alignItems: 'flex-end' }}
          >
            {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
              <div className="rb" key={i}>
                <div
                  className="bar"
                  style={{
                    height: `${bars[i] * 56}px`,
                    opacity: 0.45 + bars[i] * 0.5,
                    borderRadius: 6,
                  }}
                />
                <span>{d}</span>
              </div>
            ))}
          </div>

          <div style={{ textAlign: 'left', maxWidth: 320, margin: '0 auto' }}>
            {platforms.map((id, i) => (
              <div key={id}>
                {i > 0 && <hr className="divider" />}
                <div className="row" style={{ padding: '13px 0' }}>
                  <span className="row-label" style={{ fontWeight: 500 }}>
                    {platformName(id)}
                  </span>
                  <span className="row-value">
                    {weeklyPosts(cadence[id])} / week
                  </span>
                </div>
              </div>
            ))}
          </div>

          <p style={{ fontWeight: 600, marginTop: 26 }}>Feels sustainable?</p>
          <p className="sub" style={{ marginBottom: 22 }}>
            You can change this any time.
          </p>
          <button type="button" className="btn btn-primary" onClick={() => finish(false)}>
            Start planning
          </button>
          <button
            type="button"
            className="btn"
            style={{ color: 'var(--ink-soft)', fontWeight: 500 }}
            onClick={() => setStep(1)}
          >
            Adjust
          </button>
        </div>
      )}
    </div>
  );
};
