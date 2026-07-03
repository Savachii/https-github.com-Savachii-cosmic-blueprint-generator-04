import { useMemo } from 'react';
import { useStore } from '../store/store';
import { useNav } from '../nav';
import {
  addDays,
  dayName,
  mondayOf,
  pieceStatus,
  shortDate,
  statusLabel,
  todayKey,
} from '../store/logic';
import type { Piece } from '../store/types';
import { Chevron, Circle } from '../components/ui';

const TopicRow = ({ piece }: { piece: Piece }) => {
  const { state, dispatch } = useStore();
  const { push, toast } = useNav();
  const status = pieceStatus(state, piece);

  const onCircle = () => {
    if (status === 'published') {
      push({ name: 'piece', pieceId: piece.id });
      return;
    }
    if (status === 'ready') {
      // Publishing from Today is only allowed when every task is done.
      dispatch({ type: 'markPublished', pieceId: piece.id });
      toast('Published. Saved to History', {
        label: 'View',
        run: () => push({ name: 'history' }),
      });
      return;
    }
    // Tasks incomplete — the circle opens the active task, never publishes.
    push({ name: 'piece', pieceId: piece.id });
  };

  return (
    <div className="topic-row">
      <Circle
        done={status === 'published'}
        onClick={onCircle}
        label={status === 'ready' ? 'Mark published' : 'Open piece'}
      />
      <button
        type="button"
        style={{ flex: 1 }}
        onClick={() => push({ name: 'piece', pieceId: piece.id })}
      >
        <div className="tr-title">{piece.title}</div>
        <div className={`tr-status${status === 'overdue' ? ' overdue' : ''}`}>
          {statusLabel[status]}
        </div>
      </button>
    </div>
  );
};

export const Today = () => {
  const { state } = useStore();
  const { expandedDay, setExpandedDay, openCapture } = useNav();
  const today = todayKey();
  const monday = mondayOf(today);
  const open = expandedDay ?? today;

  const days = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(monday, i)),
    [monday]
  );

  const piecesOn = (day: string) =>
    state.pieces.filter(
      (p) =>
        !p.archived &&
        p.publishDate === day &&
        // Published pieces stay on Today through this week.
        (!p.publishedAt || p.publishDate >= monday)
    );

  const skipped = state.settings.skippedSetup && state.settings.platforms.length === 0;

  return (
    <div className="screen-scroll" style={{ paddingTop: 4 }}>
      {skipped && (
        <p className="sub" style={{ marginBottom: 14 }}>
          Welcome. Set your platforms and cadence any time in Settings.
        </p>
      )}
      {days.map((day, idx) => {
        const pieces = piecesOn(day);
        const isOpen = day === open;
        const isToday = day === today;

        if (!isOpen) {
          return (
            <div key={day}>
              {idx > 0 && <hr className="divider" />}
              <button
                type="button"
                className="day-collapsed"
                onClick={() => setExpandedDay(day)}
              >
                <span className="dc-name">{dayName(day)}</span>
                <span className="dc-meta">
                  {pieces.length === 0
                    ? 'Nothing planned'
                    : `${pieces.length} topic${pieces.length === 1 ? '' : 's'}`}
                  <Chevron />
                </span>
              </button>
            </div>
          );
        }

        return (
          <div key={day} style={{ paddingBottom: 10 }}>
            {idx > 0 && <hr className="divider" />}
            <div style={{ padding: '20px 0 4px' }}>
              <h1 className="h-display">{dayName(day)}</h1>
              <p className="sub" style={{ marginTop: 6 }}>
                {isToday ? 'Today, ' : ''}
                {shortDate(day)}
                {' · '}
                {pieces.length === 0
                  ? 'Nothing planned'
                  : `${pieces.length} topic${pieces.length === 1 ? '' : 's'}`}
              </p>
            </div>

            {pieces.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '44px 20px 30px' }}>
                <div className="empty-mark" />
                <p style={{ fontWeight: 600, fontSize: 17 }}>Nothing planned yet.</p>
                <p className="sub" style={{ margin: '4px 0 20px' }}>
                  Capture an idea to get started.
                </p>
                <button
                  type="button"
                  className="chip"
                  style={{ padding: '11px 22px', fontSize: 15 }}
                  onClick={() => openCapture(day)}
                >
                  Add idea
                </button>
              </div>
            ) : (
              <div style={{ padding: '6px 0 2px' }}>
                {pieces.map((p) => (
                  <TopicRow key={p.id} piece={p} />
                ))}
                <button
                  type="button"
                  className="textbtn"
                  style={{ padding: '10px 0 4px' }}
                  onClick={() => openCapture(day)}
                >
                  + Add idea
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
