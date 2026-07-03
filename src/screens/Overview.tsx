import { useStore } from '../store/store';
import { useNav } from '../nav';
import {
  addDays,
  dayName,
  mondayOf,
  pieceStatus,
  todayKey,
  weekRangeLabel,
} from '../store/logic';
import { Chevron } from '../components/ui';

const MIX_COLORS: Record<string, string> = {
  Authority: 'var(--mix-decision)',
  Personal: 'var(--mix-personal)',
  Proof: 'var(--mix-awareness)',
  'Belief shift': 'var(--mix-consideration)',
  Offer: 'var(--mix-other)',
};

const CONTENT_GROUPS: Record<string, string> = {
  Authority: 'Authority',
  Story: 'Personal',
  Proof: 'Proof',
  Contrarian: 'Belief shift',
  Offer: 'Offer',
};

export const Overview = () => {
  const { state } = useStore();
  const { push, setExpandedDay, setPager, openCapture } = useNav();
  const today = todayKey();
  const monday = mondayOf(today);
  const days = Array.from({ length: 7 }, (_, i) => addDays(monday, i));
  const weekdays = days.slice(0, 5);

  const active = state.pieces.filter((p) => !p.archived);
  const thisWeek = active.filter(
    (p) => p.publishDate >= monday && p.publishDate <= days[6]
  );
  const scheduled = thisWeek.filter((p) => !p.publishedAt && p.publishDate >= today);
  const overduePieces = active.filter((p) => pieceStatus(state, p) === 'overdue');
  const unplannedIdeas = state.ideas.filter((i) => !i.planned && !i.archived);
  const inProduction = active.filter((p) => pieceStatus(state, p) === 'in-production');
  const publishedCount = active.filter((p) => p.publishedAt).length;

  const isEmpty = active.length === 0 && unplannedIdeas.length === 0;

  const coveredDays = weekdays.map((d) =>
    thisWeek.some((p) => p.publishDate === d)
  );
  const coveredCount = coveredDays.filter(Boolean).length;

  const emptyWeekday = weekdays.find(
    (d) => d >= today && !thisWeek.some((p) => p.publishDate === d)
  );

  // Next best action, in priority order.
  const nextAction = emptyWeekday
    ? {
        label: `Plan ${dayName(emptyWeekday)}’s content`,
        run: () => openCapture(emptyWeekday),
      }
    : overduePieces.length
      ? {
          label: `Catch up on “${overduePieces[0].title}”`,
          run: () => push({ name: 'piece', pieceId: overduePieces[0].id }),
        }
      : unplannedIdeas.length
        ? { label: 'Plan your next idea', run: () => push({ name: 'ideaBank' }) }
        : { label: 'Capture an idea', run: () => openCapture() };

  const attention: { label: string; run: () => void }[] = [];
  if (overduePieces.length) {
    attention.push({
      label: `${overduePieces.length} topic${overduePieces.length === 1 ? '' : 's'} ${overduePieces.length === 1 ? 'has' : 'have'} overdue tasks`,
      run: () => push({ name: 'piece', pieceId: overduePieces[0].id }),
    });
  }
  if (emptyWeekday) {
    attention.push({
      label: `${dayName(emptyWeekday)} has nothing planned`,
      run: () => {
        setExpandedDay(emptyWeekday);
        setPager(0);
      },
    });
  }
  if (unplannedIdeas.length) {
    attention.push({
      label: `${unplannedIdeas.length} idea${unplannedIdeas.length === 1 ? '' : 's'} ${unplannedIdeas.length === 1 ? 'is' : 'are'} missing a format`,
      run: () => push({ name: 'ideaBank' }),
    });
  }

  // Content mix across active pieces + tagged ideas.
  const mixCounts: Record<string, number> = {};
  for (const p of active) {
    const g = CONTENT_GROUPS[p.contentType] ?? 'Personal';
    mixCounts[g] = (mixCounts[g] ?? 0) + 1;
  }
  const mixTotal = Object.values(mixCounts).reduce((a, b) => a + b, 0);
  const mix = Object.entries(mixCounts)
    .map(([k, n]) => ({ k, pct: Math.round((n / mixTotal) * 100) }))
    .sort((a, b) => b.pct - a.pct);

  const awarenessShare =
    active.filter((p) => p.funnelStage === 'Awareness').length / (active.length || 1);
  const proofShare = (mixCounts['Proof'] ?? 0) / (mixTotal || 1);
  const mixHeadline =
    awarenessShare > 0.45
      ? { a: 'Heavy on awareness.', b: proofShare < 0.2 ? ' Light on proof.' : '' }
      : { a: 'A balanced mix this week.', b: '' };

  // Format mix.
  const fmtCounts: Record<string, number> = {};
  for (const p of active) fmtCounts[p.format] = (fmtCounts[p.format] ?? 0) + 1;
  const fmtEntries = Object.entries(fmtCounts).sort((a, b) => b[1] - a[1]);
  const fmtTop = fmtEntries.slice(0, 3);
  const fmtOther = fmtEntries.slice(3).reduce((n, [, c]) => n + c, 0);
  const fmtTotal = active.length || 1;
  const fmtLine = [
    ...fmtTop.map(
      ([k, c], i) =>
        `${i === 0 ? '' : ''}${k} ${Math.round((c / fmtTotal) * 100)}%`
    ),
    ...(fmtOther ? [`Other ${Math.round((fmtOther / fmtTotal) * 100)}%`] : []),
  ];

  const rhythmMax = Math.max(1, ...weekdays.map((d) => thisWeek.filter((p) => p.publishDate === d).length));

  if (isEmpty) {
    return (
      <div className="screen-scroll" style={{ paddingTop: 4 }}>
        <h1 className="h-display">Overview</h1>
        <p className="sub" style={{ marginTop: 6 }}>
          {weekRangeLabel(monday)}
        </p>
        <div style={{ textAlign: 'center', padding: '90px 20px 0' }}>
          <div className="pager-dots" style={{ justifyContent: 'center', marginBottom: 26, display: 'flex' }}>
            {[0, 1, 2, 3, 4].map((i) => (
              <span key={i} />
            ))}
          </div>
          <p style={{ fontWeight: 600, fontSize: 17 }}>Nothing to review yet.</p>
          <p className="sub" style={{ margin: '6px auto 24px', maxWidth: 240 }}>
            Capture your first idea and Signal will build your weekly rhythm.
          </p>
          <button
            type="button"
            className="chip"
            style={{ padding: '11px 22px', fontSize: 15 }}
            onClick={() => openCapture()}
          >
            Capture an idea
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="screen-scroll" style={{ paddingTop: 4 }}>
      <h1 className="h-display">Overview</h1>
      <p className="sub" style={{ marginTop: 6 }}>
        {weekRangeLabel(monday)}
      </p>

      {/* This week */}
      <div style={{ marginTop: 26 }}>
        <div className="section-label">This week</div>
        <p style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 21, lineHeight: 1.35 }}>
          {thisWeek.length} planned{'  '}
          <span style={{ opacity: 0.35 }}>·</span> {scheduled.length} scheduled
          {overduePieces.length > 0 && (
            <>
              {' '}
              <span style={{ opacity: 0.35 }}>·</span>{' '}
              <span style={{ color: 'var(--warm-text)' }}>
                {overduePieces.length} overdue
              </span>
            </>
          )}
        </p>
        <p className="sub" style={{ marginTop: 8, display: 'flex', alignItems: 'center' }}>
          <span className="cover-dots">
            {coveredDays.map((on, i) => (
              <span key={i} className={on ? 'on' : ''} />
            ))}
          </span>
          {coveredCount} of 5 weekdays covered
        </p>
      </div>

      <hr className="divider" style={{ margin: '22px 0' }} />

      {/* Next best action */}
      <div className="section-label">Next best action</div>
      <button
        type="button"
        onClick={nextAction.run}
        style={{ display: 'flex', alignItems: 'center', gap: 6, width: '100%' }}
      >
        <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 20 }}>
          {nextAction.label}
        </span>
        <span style={{ color: 'var(--accent)', display: 'flex' }}>
          <Chevron />
        </span>
      </button>

      {attention.length > 0 && (
        <>
          <hr className="divider" style={{ margin: '22px 0' }} />
          <div className="section-label">Needs attention</div>
          {attention.map((a) => (
            <button
              key={a.label}
              type="button"
              onClick={a.run}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                width: '100%',
                padding: '11px 0',
              }}
            >
              <span
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: 3,
                  background: 'var(--warm-text)',
                  flexShrink: 0,
                }}
              />
              <span style={{ fontWeight: 500, fontSize: 15.5, flex: 1 }}>{a.label}</span>
              <Chevron />
            </button>
          ))}
        </>
      )}

      <hr className="divider" style={{ margin: '22px 0' }} />

      {/* Content mix */}
      <div className="section-label">Content mix</div>
      <p style={{ fontWeight: 600, fontSize: 16.5 }}>
        {mixHeadline.a}
        <span style={{ color: 'var(--warm-text)' }}>{mixHeadline.b}</span>
      </p>
      <div className="mixbar">
        {mix.map((m) => (
          <span
            key={m.k}
            style={{ width: `${m.pct}%`, background: MIX_COLORS[m.k] ?? 'var(--stone)' }}
          />
        ))}
      </div>
      <div className="legend">
        {mix.map((m) => (
          <span className="lg" key={m.k}>
            <span className="dot" style={{ background: MIX_COLORS[m.k] ?? 'var(--stone)' }} />
            {m.k} {m.pct}%
          </span>
        ))}
      </div>

      <hr className="divider" style={{ margin: '22px 0' }} />

      {/* Weekly rhythm */}
      <div className="section-label">Weekly rhythm</div>
      <div className="rhythm" style={{ height: 78 }}>
        {weekdays.map((d) => {
          const n = thisWeek.filter((p) => p.publishDate === d).length;
          return (
            <div className="rb" key={d}>
              <div
                className={`bar${n === 0 ? ' zero' : ''}`}
                style={{ height: `${(n / rhythmMax) * 48 + 8}px`, opacity: n ? 0.55 + (n / rhythmMax) * 0.45 : 1 }}
              />
              <span>
                {dayName(d).slice(0, 3)} {n === 0 ? '—' : n}
              </span>
            </div>
          );
        })}
      </div>

      <hr className="divider" style={{ margin: '22px 0' }} />

      {/* Format mix */}
      <div className="section-label">Format mix</div>
      <p className="sub" style={{ fontSize: 15 }}>
        <strong style={{ color: 'var(--ink)' }}>{fmtLine[0]}</strong>
        {fmtLine.slice(1).map((s) => ` · ${s}`)}
      </p>

      <hr className="divider" style={{ margin: '22px 0' }} />

      {/* Pipeline */}
      <div className="section-label">Pipeline</div>
      <p className="sub" style={{ fontSize: 15, marginBottom: 8 }}>
        <strong style={{ color: 'var(--ink)' }}>{unplannedIdeas.length} ideas</strong>
        {` · ${inProduction.length} in production · ${scheduled.length} scheduled · ${publishedCount} published`}
      </p>
    </div>
  );
};
