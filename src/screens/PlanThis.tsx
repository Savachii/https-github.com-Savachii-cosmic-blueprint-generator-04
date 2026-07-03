import { useMemo, useState } from 'react';
import { buildPlan, useStore } from '../store/store';
import { useNav } from '../nav';
import {
  PLATFORMS,
  addDays,
  mondayOf,
  todayKey,
} from '../store/logic';
import type { FunnelStage, IdeaTag, PlatformId } from '../store/types';
import { BackGlyph, Check, Chevron } from '../components/ui';
import { DateSelect } from './EditPiece';

const HOOKS = [
  'Most people think X, but the real problem is Y',
  'Stop doing this one thing',
  'Here is what nobody shows you',
  'The uncomfortable answer first',
  'A story I almost didn’t tell',
];

const ANGLES = ['Contrarian', 'Story', 'Authority', 'Proof', 'Offer'];
const FORMATS = ['Talking head', 'Podcast clip', 'Docu journey', 'Tutorial'];
const CTAS = ['Comment CTA', 'Question CTA', 'DM CTA', 'No CTA'];
const STAGES: FunnelStage[] = ['Awareness', 'Consideration', 'Decision'];

const tagToAngle: Record<IdeaTag, string> = {
  story: 'Story',
  authority: 'Authority',
  proof: 'Proof',
  offer: 'Offer',
};

/** Editable suggestion chip: tap cycles to the next option. */
const CycleChip = ({
  options,
  value,
  onChange,
}: {
  options: string[];
  value: string;
  onChange: (v: string) => void;
}) => (
  <button
    type="button"
    className="chip accent-outline"
    style={{ gap: 7 }}
    onClick={() => {
      const i = options.indexOf(value);
      onChange(options[(i + 1) % options.length]);
    }}
  >
    {value}
    <span style={{ color: 'var(--accent)', fontSize: 10 }}>▾</span>
  </button>
);

const taskCountFor = (platforms: PlatformId[]) => {
  let n = 2 + 1; // script + film + publish
  for (const pf of platforms) {
    n += 1; // edit
    if (pf === 'linkedin' || pf === 'youtube') n += 1; // captions
  }
  return n;
};

export const PlanThis = ({
  ideaId,
  topic: initialTopic,
  batchIds,
  day,
}: {
  ideaId?: string;
  topic?: string;
  batchIds?: string[];
  day?: string;
}) => {
  const { state, dispatch } = useStore();
  const { pop, replace, toast } = useNav();

  const idea = ideaId ? state.ideas.find((i) => i.id === ideaId) : undefined;
  const batch = useMemo(
    () => (batchIds ? state.ideas.filter((i) => batchIds.includes(i.id)) : []),
    // Freeze the batch at mount so planning doesn't reshuffle it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );
  const isBatch = batch.length > 1;

  const [topic, setTopic] = useState(idea?.topic ?? initialTopic ?? batch[0]?.topic ?? '');
  const [editingTopic, setEditingTopic] = useState(false);
  const [platforms, setPlatforms] = useState<PlatformId[]>(
    state.settings.platforms.length ? state.settings.platforms.slice(0, 2) : ['linkedin']
  );
  const [stage, setStage] = useState<FunnelStage>('Awareness');
  const [format, setFormat] = useState(FORMATS[0]);
  const [angle, setAngle] = useState(
    idea?.tag ? tagToAngle[idea.tag] : 'Contrarian'
  );
  const [cta, setCta] = useState(CTAS[0]);
  const [hook, setHook] = useState(HOOKS[0]);

  const defaultDay = useMemo(() => {
    if (day && day >= todayKey()) return day;
    // Next uncovered weekday, else tomorrow.
    const today = todayKey();
    const monday = mondayOf(today);
    for (let i = 0; i < 5; i++) {
      const d = addDays(monday, i);
      if (d >= today && !state.pieces.some((p) => !p.archived && p.publishDate === d)) {
        return d;
      }
    }
    return addDays(today, 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [publishDate, setPublishDate] = useState(defaultDay);

  const togglePlatform = (id: PlatformId) =>
    setPlatforms((p) =>
      p.includes(id) ? p.filter((x) => x !== id) : [...p, id]
    );

  const taskCount = taskCountFor(platforms);
  const canCreate = platforms.length > 0 && topic.trim().length > 0;

  const create = () => {
    if (isBatch) {
      let date = publishDate;
      let firstPieceId = '';
      let totalTasks = 0;
      batch.forEach((b, idx) => {
        const { piece, tasks } = buildPlan({
          topic: b.topic,
          platforms,
          funnelStage: stage,
          format,
          contentType: b.tag ? tagToAngle[b.tag] : angle,
          hookStyle: hook,
          publishDate: date,
        });
        dispatch({ type: 'createPlan', piece, tasks, fromIdeaId: b.id });
        if (idx === 0) firstPieceId = piece.id;
        totalTasks += tasks.length;
        date = addDays(date, 1);
      });
      replace({
        name: 'planCreated',
        pieceId: firstPieceId,
        taskCount: totalTasks,
        platformCount: platforms.length,
        firstTask: `Write the hook, ${new Date(publishDate).toLocaleDateString('en-US', { weekday: 'short' })}`,
        batchCount: batch.length,
      });
      return;
    }
    const { piece, tasks } = buildPlan({
      topic: topic.trim(),
      capturedText: idea?.topic === topic ? undefined : idea?.topic,
      platforms,
      funnelStage: stage,
      format,
      contentType: angle,
      hookStyle: hook,
      publishDate,
    });
    dispatch({ type: 'createPlan', piece, tasks, fromIdeaId: ideaId });
    toast('Plan created');
    replace({
      name: 'planCreated',
      pieceId: piece.id,
      taskCount: tasks.length,
      platformCount: platforms.length,
      firstTask: `Write the hook, ${new Date(
        addDays(publishDate, -3)
      ).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}`,
    });
  };

  const label = { fontSize: 13.5, fontWeight: 600 as const, color: 'var(--ink-soft)', margin: '20px 0 9px' };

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
        <span className="bar-title">Plan this</span>
        <span style={{ width: 40 }} />
      </div>

      <div className="screen-scroll" style={{ paddingTop: 6 }}>
        <div style={{ ...label, marginTop: 6 }}>
          {isBatch ? `Your ideas · ${batch.length}` : 'Your idea'}
        </div>
        {isBatch ? (
          <div>
            {batch.map((b) => (
              <div key={b.id} style={{ padding: '7px 0', fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 19, letterSpacing: '-0.02em' }}>
                {b.topic}
              </div>
            ))}
            <p className="sub" style={{ marginTop: 6, fontSize: 13.5 }}>
              Planned on consecutive days, one topic per day.
            </p>
          </div>
        ) : editingTopic ? (
          <textarea
            value={topic}
            autoFocus
            rows={2}
            onChange={(e) => setTopic(e.target.value)}
            onBlur={() => setEditingTopic(false)}
            style={{
              width: '100%',
              fontFamily: 'var(--font-display)',
              fontWeight: 700,
              fontSize: 24,
              letterSpacing: '-0.02em',
              background: 'transparent',
              border: 'none',
              borderBottom: '1.5px solid var(--accent)',
              outline: 'none',
              resize: 'none',
            }}
          />
        ) : (
          <button
            type="button"
            onClick={() => setEditingTopic(true)}
            style={{ display: 'flex', gap: 10, alignItems: 'flex-start', width: '100%' }}
          >
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 24, letterSpacing: '-0.02em', flex: 1 }}>
              {topic}
            </span>
            <span style={{ color: 'var(--ink-soft)', marginTop: 6 }}>
              <svg width="15" height="15" viewBox="0 0 18 18" fill="none">
                <path d="M11.5 3.5L14.5 6.5L6 15H3V12L11.5 3.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
              </svg>
            </span>
          </button>
        )}

        <div style={label}>Going to</div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {PLATFORMS.filter(
            (p) => state.settings.platforms.includes(p.id) || platforms.includes(p.id)
          ).map((p) => {
            const on = platforms.includes(p.id);
            return (
              <button
                key={p.id}
                type="button"
                className={`chip${on ? ' accent-outline' : ''}`}
                onClick={() => togglePlatform(p.id)}
              >
                {p.name.replace('YouTube Shorts', 'Shorts').replace('Instagram Reels', 'Reels')}
                {on && (
                  <span
                    style={{
                      width: 17,
                      height: 17,
                      borderRadius: 9,
                      background: 'var(--accent)',
                      color: '#fff',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Check size={9} />
                  </span>
                )}
              </button>
            );
          })}
          {PLATFORMS.filter(
            (p) => !state.settings.platforms.includes(p.id) && !platforms.includes(p.id)
          ).map((p) => (
            <button
              key={p.id}
              type="button"
              className="chip"
              style={{ opacity: 0.75 }}
              onClick={() => togglePlatform(p.id)}
            >
              {p.name.replace('YouTube Shorts', 'Shorts').replace('Instagram Reels', 'Reels')}
            </button>
          ))}
        </div>

        <div style={{ ...label, display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <span>Signal suggests</span>
          <span style={{ fontWeight: 400, fontSize: 12.5, color: 'var(--ink-soft)' }}>
            tap any to change
          </span>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <CycleChip options={STAGES} value={stage} onChange={(v) => setStage(v as FunnelStage)} />
          <CycleChip options={FORMATS} value={format} onChange={setFormat} />
          {!isBatch && <CycleChip options={ANGLES} value={angle} onChange={setAngle} />}
          <CycleChip options={CTAS} value={cta} onChange={setCta} />
        </div>

        <div style={label}>Hook style</div>
        <button
          type="button"
          className="card"
          style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10 }}
          onClick={() => setHook(HOOKS[(HOOKS.indexOf(hook) + 1) % HOOKS.length])}
        >
          <span style={{ flex: 1, fontWeight: 500, fontSize: 15.5 }}>{hook}</span>
          <Chevron dir="down" />
        </button>

        <div style={label}>Publish</div>
        <DateSelect value={publishDate} onChange={setPublishDate} />

        <p className="sub" style={{ textAlign: 'center', margin: '20px 0 14px', fontSize: 14 }}>
          Creates {isBatch ? `${taskCount * batch.length}` : taskCount} tasks across{' '}
          {platforms.length} platform{platforms.length === 1 ? '' : 's'}, film once
        </p>

        <button
          type="button"
          className={`btn ${canCreate ? 'btn-primary' : 'btn-disabled'}`}
          onClick={create}
          disabled={!canCreate}
        >
          {isBatch ? `Create ${batch.length} plans` : 'Create plan'}
        </button>
      </div>
    </div>
  );
};
