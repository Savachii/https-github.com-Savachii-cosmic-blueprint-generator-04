import { useState } from 'react';
import { useStore } from '../store/store';
import { useNav } from '../nav';
import { relativeCaptured } from '../store/logic';
import type { IdeaTag } from '../store/types';
import { BackGlyph, Check, PlusGlyph, Sheet } from '../components/ui';

const FILTERS: { key: 'all' | IdeaTag; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'story', label: 'Story' },
  { key: 'authority', label: 'Authority' },
  { key: 'proof', label: 'Proof' },
  { key: 'offer', label: 'Offer' },
];

const FILTER_EMPTY: Record<IdeaTag, { title: string; body: string }> = {
  story: {
    title: 'No story ideas yet.',
    body: 'Personal moments build trust fastest. Capture one.',
  },
  authority: {
    title: 'No authority ideas yet.',
    body: 'Teach one thing you know cold. Capture one.',
  },
  proof: {
    title: 'No proof ideas yet.',
    body: 'Client wins and results make the strongest proof. Capture one.',
  },
  offer: {
    title: 'No offer ideas yet.',
    body: 'Say what you sell, plainly. Capture one.',
  },
};

export const IdeaBank = () => {
  const { state, dispatch } = useStore();
  const { pop, push, openCapture, toast } = useNav();
  const [filter, setFilter] = useState<'all' | IdeaTag>('all');
  const [selectMode, setSelectMode] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [confirmLetGo, setConfirmLetGo] = useState(false);

  const ideas = state.ideas.filter((i) => !i.planned && !i.archived);
  const shown = ideas.filter((i) => filter === 'all' || i.tag === filter);
  const isEmpty = ideas.length === 0;

  const toggleSelect = (id: string) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const exitSelect = () => {
    setSelectMode(false);
    setSelected([]);
  };

  const letGo = () => {
    dispatch({ type: 'archiveIdeas', ids: selected });
    setConfirmLetGo(false);
    toast(
      `${selected.length} idea${selected.length === 1 ? '' : 's'} archived`,
      { label: 'View History', run: () => push({ name: 'history' }) }
    );
    exitSelect();
  };

  return (
    <div className="screen push">
      <div className="statusbar">
        <span>9:41</span>
        <span className="sb-right">●●●</span>
      </div>
      <div className="appbar">
        {selectMode ? (
          <button type="button" className="textbtn muted" onClick={exitSelect}>
            Cancel
          </button>
        ) : (
          <button type="button" className="iconbtn" aria-label="Back" onClick={pop}>
            <BackGlyph />
          </button>
        )}
        <span style={{ flex: 1 }} />
        {selectMode ? (
          <span style={{ fontWeight: 600 }}>
            {selected.length} selected
          </span>
        ) : (
          !isEmpty && (
            <button type="button" className="textbtn" onClick={() => setSelectMode(true)}>
              Select
            </button>
          )
        )}
      </div>

      <div className="screen-scroll" style={{ paddingTop: 6 }}>
        <h1 className="h-display" style={{ fontSize: 36 }}>
          Idea bank
        </h1>
        <p className="sub" style={{ marginTop: 6, marginBottom: 18 }}>
          {isEmpty
            ? 'No ideas yet'
            : selectMode
              ? 'Choose ideas to plan together'
              : filter === 'all'
                ? `${ideas.length} idea${ideas.length === 1 ? '' : 's'} · tap one to plan it`
                : `Showing ${filter} ideas`}
        </p>

        {!isEmpty && (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
            {FILTERS.map((f) => (
              <button
                key={f.key}
                type="button"
                className={`chip${filter === f.key ? ' selected' : ''}`}
                onClick={() => setFilter(f.key)}
              >
                {f.label}
              </button>
            ))}
          </div>
        )}

        {isEmpty ? (
          <div style={{ textAlign: 'center', padding: '70px 20px 0' }}>
            <div className="empty-mark" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--stone)' }}>
              <PlusGlyph size={18} />
            </div>
            <p style={{ fontWeight: 600, fontSize: 17 }}>Nothing here yet.</p>
            <p className="sub" style={{ margin: '6px auto 22px', maxWidth: 250 }}>
              Capture your first idea and it’ll live here until you’re ready to
              plan it.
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
        ) : shown.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '54px 20px 0' }}>
            <p style={{ fontWeight: 600, fontSize: 17 }}>
              {FILTER_EMPTY[filter as IdeaTag].title}
            </p>
            <p className="sub" style={{ margin: '6px auto 20px', maxWidth: 250 }}>
              {FILTER_EMPTY[filter as IdeaTag].body}
            </p>
            <div style={{ display: 'flex', gap: 24, justifyContent: 'center' }}>
              <button type="button" className="textbtn" onClick={() => openCapture()}>
                Capture an idea
              </button>
              <button type="button" className="textbtn muted" onClick={() => setFilter('all')}>
                Clear filter
              </button>
            </div>
          </div>
        ) : (
          <div style={{ marginTop: 4 }}>
            {shown.map((idea, i) => (
              <div key={idea.id}>
                {i > 0 && <hr className="divider" />}
                <button
                  type="button"
                  className="row"
                  style={{ alignItems: 'flex-start', padding: '15px 0' }}
                  onClick={() =>
                    selectMode
                      ? toggleSelect(idea.id)
                      : push({ name: 'planThis', ideaId: idea.id })
                  }
                >
                  {selectMode && (
                    <span
                      className={`circle${selected.includes(idea.id) ? ' done' : ''}`}
                      style={{ width: 24, height: 24, minWidth: 24, marginTop: 2 }}
                    >
                      {selected.includes(idea.id) && <Check />}
                    </span>
                  )}
                  <span style={{ flex: 1 }}>
                    <span style={{ fontWeight: 600, fontSize: 16.5, display: 'block' }}>
                      {idea.topic}
                    </span>
                    <span className="sub" style={{ fontSize: 13.5 }}>
                      {relativeCaptured(idea.capturedAt)}
                    </span>
                  </span>
                </button>
              </div>
            ))}
          </div>
        )}

        {selectMode && selected.length > 0 && (
          <div style={{ marginTop: 22 }}>
            <button
              type="button"
              className="btn btn-accent"
              onClick={() => {
                const ids = [...selected];
                exitSelect();
                push({ name: 'planThis', batchIds: ids, ideaId: ids[0] });
              }}
            >
              Plan {selected.length} idea{selected.length === 1 ? '' : 's'}
            </button>
            <button
              type="button"
              className="btn"
              style={{ color: 'var(--ink-soft)', fontWeight: 500 }}
              onClick={() => setConfirmLetGo(true)}
            >
              Let go of {selected.length} idea{selected.length === 1 ? '' : 's'}
            </button>
          </div>
        )}
      </div>

      {/* The one floating button in the app */}
      {!selectMode && !isEmpty && (
        <button type="button" className="fab" aria-label="Capture an idea" onClick={() => openCapture()}>
          <PlusGlyph />
        </button>
      )}

      {confirmLetGo && (
        <Sheet onClose={() => setConfirmLetGo(false)}>
          <h2 style={{ fontSize: 22, marginBottom: 8 }}>
            Archive {selected.length} idea{selected.length === 1 ? '' : 's'}?
          </h2>
          <p className="sub" style={{ marginBottom: 20 }}>
            They move to History as archived — out of the way, never deleted.
          </p>
          <button type="button" className="btn btn-primary" onClick={letGo}>
            Archive
          </button>
          <button
            type="button"
            className="btn"
            style={{ color: 'var(--ink-soft)' }}
            onClick={() => setConfirmLetGo(false)}
          >
            Keep them
          </button>
        </Sheet>
      )}
    </div>
  );
};
