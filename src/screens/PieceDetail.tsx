import { useState } from 'react';
import { useStore } from '../store/store';
import { useNav } from '../nav';
import {
  nextTask,
  pieceStatus,
  pieceTasks,
  statusLabel,
  tinyDate,
  todayKey,
  wDate,
} from '../store/logic';
import { BackGlyph, Check, Circle, PencilGlyph, Sheet } from '../components/ui';

export const PieceDetail = ({ pieceId }: { pieceId: string }) => {
  const { state, dispatch } = useStore();
  const { pop, popAll, push, setPager, toast } = useNav();
  const [moreOpen, setMoreOpen] = useState(false);
  const [confirmLetGo, setConfirmLetGo] = useState(false);
  const [showTasks, setShowTasks] = useState(false);
  const [justPublished, setJustPublished] = useState(false);

  const piece = state.pieces.find((p) => p.id === pieceId);
  if (!piece) return null;

  const tasks = pieceTasks(state, pieceId);
  const status = pieceStatus(state, piece);
  const next = nextTask(state, pieceId);
  const doneCount = tasks.filter((t) => t.completed).length;
  const allDone = tasks.length > 0 && doneCount === tasks.length;
  const today = todayKey();
  const isPublished = status === 'published';
  const hasOverdue = tasks.some((t) => !t.completed && t.dueDate < today);

  const markPublished = () => {
    dispatch({ type: 'markPublished', pieceId });
    setJustPublished(true);
  };

  const letGo = () => {
    dispatch({ type: 'archivePiece', id: pieceId });
    setConfirmLetGo(false);
    popAll();
    toast('Moved to History', {
      label: 'View',
      run: () => push({ name: 'history' }),
    });
  };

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
        {!isPublished && (
          <button
            type="button"
            className="iconbtn"
            aria-label="Edit piece"
            onClick={() => push({ name: 'editPiece', pieceId })}
          >
            <PencilGlyph />
          </button>
        )}
        <button
          type="button"
          className="iconbtn"
          aria-label="More"
          onClick={() => setMoreOpen(true)}
          style={{ letterSpacing: 2, fontWeight: 700 }}
        >
          ···
        </button>
      </div>

      <div className="screen-scroll" style={{ paddingTop: 8 }}>
        <h1 className="h-display" style={{ fontSize: 34 }}>
          {piece.title}
        </h1>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '14px 0 8px' }}>
          <span
            className={`status-pill${isPublished ? ' published' : ''}${status === 'ready' ? ' attention' : ''}`}
          >
            {statusLabel[status]}
          </span>
          <span className="sub">{piece.format}</span>
        </div>

        <p className="sub" style={{ marginBottom: 18 }}>
          {isPublished ? 'Published' : 'Publishes'} {wDate(piece.publishDate)}
        </p>

        <p className="voice" style={{ marginBottom: 18 }}>
          {piece.capturedText}
        </p>

        <div style={{ display: 'flex', gap: 8, marginBottom: 26 }}>
          <span className="chip tinted" style={{ background: 'var(--mix-awareness)', color: '#fff', borderColor: 'transparent', opacity: 0.85 }}>
            {piece.funnelStage}
          </span>
          <span className="chip tinted">{piece.contentType}</span>
        </div>

        {isPublished ? (
          <>
            <div className="published-banner">
              <div className="pb-check">
                <Check size={20} />
              </div>
              <div className="pb-title">Published</div>
              <p className="pb-body">
                This piece moved to History.
                <br />
                It stays visible on Today through this week.
              </p>
            </div>

            <button
              type="button"
              className="row"
              onClick={() => setShowTasks((s) => !s)}
            >
              <Circle done label="All tasks complete" />
              <span className="row-label" style={{ fontWeight: 500 }}>
                {tasks.length} tasks, all complete
              </span>
              <span className="row-value">{showTasks ? 'Hide' : 'Show'}</span>
            </button>
            {showTasks &&
              tasks.map((t) => (
                <div key={t.id} className="task-row done" style={{ opacity: 0.65 }}>
                  <Circle done />
                  <span className="task-title">{t.title}</span>
                  <span className="task-due">{tinyDate(t.dueDate)}</span>
                </div>
              ))}

            <div style={{ display: 'flex', gap: 12, marginTop: 22 }}>
              <button
                type="button"
                className="btn btn-quiet"
                onClick={() => {
                  popAll();
                  push({ name: 'history' });
                }}
              >
                View History
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  popAll();
                  setPager(0);
                }}
              >
                Back to Today
              </button>
            </div>
            {justPublished && (
              <p className="sub" style={{ textAlign: 'center', marginTop: 16, fontSize: 13.5 }}>
                Nice. The plan is done — the rest is the work.
              </p>
            )}
          </>
        ) : (
          <>
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 4 }}>
              <span style={{ fontWeight: 700, fontSize: 16 }}>Production checklist</span>
              <span className="sub" style={{ fontSize: 13.5, color: allDone ? 'var(--accent)' : undefined }}>
                {doneCount} of {tasks.length} complete
              </span>
            </div>

            {/* Completed tasks recede */}
            {tasks
              .filter((t) => t.completed)
              .map((t) => (
                <div key={t.id} className="task-row done" style={{ opacity: 0.55 }}>
                  <Circle
                    done
                    onClick={() => dispatch({ type: 'uncompleteTask', id: t.id })}
                    label={`Undo ${t.title}`}
                  />
                  <span className="task-title" style={{ textDecoration: 'line-through', textDecorationColor: 'var(--stone)' }}>
                    {t.title}
                  </span>
                  <span className="task-due">{tinyDate(t.dueDate)}</span>
                </div>
              ))}

            {/* The one Next card */}
            {next && (
              <div className="next-card">
                <div className="nc-top">
                  <span>NEXT</span>
                  <span className="nc-due">
                    {next.dueDate < today ? `Overdue, ${tinyDate(next.dueDate)}` : tinyDate(next.dueDate)}
                  </span>
                </div>
                <div className="nc-title">{next.title}</div>
                {next.instruction && <p className="nc-instr">{next.instruction}</p>}
                <button
                  type="button"
                  className="btn btn-accent"
                  style={{ marginTop: 14, padding: '13px 20px' }}
                  onClick={() => dispatch({ type: 'completeTask', id: next.id })}
                >
                  Mark done
                </button>
              </div>
            )}

            {hasOverdue && (
              <p className="sub" style={{ textAlign: 'center', margin: '10px 0 4px', fontSize: 14 }}>
                Running late?{' '}
                <button
                  type="button"
                  className="textbtn"
                  style={{ padding: 0, fontSize: 14 }}
                  onClick={() => {
                    dispatch({ type: 'shiftTasks', pieceId });
                    toast('Remaining tasks shifted from today');
                  }}
                >
                  Shift remaining tasks
                </button>
              </p>
            )}

            {/* Future tasks are plain rows */}
            {tasks
              .filter((t) => !t.completed && t.id !== next?.id)
              .map((t) => (
                <div key={t.id} className="task-row">
                  <Circle
                    onClick={() => dispatch({ type: 'completeTask', id: t.id })}
                    label={`Mark ${t.title} done`}
                  />
                  <span className="task-title">{t.title}</span>
                  <span className="task-due">{tinyDate(t.dueDate)}</span>
                </div>
              ))}

            {allDone && (
              <p
                style={{
                  textAlign: 'center',
                  color: 'var(--accent)',
                  fontWeight: 600,
                  fontSize: 14.5,
                  margin: '14px 0 2px',
                }}
              >
                ✓ All tasks done
              </p>
            )}

            <button
              type="button"
              className={`btn ${allDone ? 'btn-accent' : 'btn-disabled'}`}
              style={{ marginTop: 12 }}
              onClick={markPublished}
              disabled={!allDone}
            >
              Mark published
            </button>
            {!allDone && (
              <p className="sub" style={{ textAlign: 'center', marginTop: 10, fontSize: 13.5 }}>
                Available once every task is done
              </p>
            )}
          </>
        )}
      </div>

      {moreOpen && (
        <Sheet onClose={() => setMoreOpen(false)}>
          {!isPublished && (
            <button
              type="button"
              className="row"
              onClick={() => {
                setMoreOpen(false);
                push({ name: 'editPiece', pieceId });
              }}
            >
              <span className="row-label">Edit piece</span>
            </button>
          )}
          <button
            type="button"
            className="row"
            onClick={() => {
              setMoreOpen(false);
              popAll();
              push({ name: 'history' });
            }}
          >
            <span className="row-label">View History</span>
          </button>
          {!isPublished && (
            <>
              <hr className="divider" />
              <button
                type="button"
                className="row"
                onClick={() => {
                  setMoreOpen(false);
                  setConfirmLetGo(true);
                }}
              >
                <span className="row-label" style={{ color: 'var(--warm-text)' }}>
                  Let this piece go
                </span>
              </button>
            </>
          )}
          <button type="button" className="btn btn-quiet" style={{ marginTop: 10 }} onClick={() => setMoreOpen(false)}>
            Cancel
          </button>
        </Sheet>
      )}

      {confirmLetGo && (
        <Sheet onClose={() => setConfirmLetGo(false)}>
          <h2 style={{ fontSize: 22, marginBottom: 8 }}>Let this piece go?</h2>
          <p className="sub" style={{ marginBottom: 20 }}>
            It moves to History as archived. Nothing is deleted, and its tasks
            leave your week.
          </p>
          <button type="button" className="btn btn-primary" onClick={letGo}>
            Let it go
          </button>
          <button
            type="button"
            className="btn"
            style={{ color: 'var(--ink-soft)' }}
            onClick={() => setConfirmLetGo(false)}
          >
            Keep it
          </button>
        </Sheet>
      )}
    </div>
  );
};
