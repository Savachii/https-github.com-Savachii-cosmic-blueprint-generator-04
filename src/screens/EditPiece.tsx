import { useState } from 'react';
import { useStore } from '../store/store';
import { useNav } from '../nav';
import { addDays, todayKey, wDate } from '../store/logic';
import type { FunnelStage } from '../store/types';
import { Sheet } from '../components/ui';

export const FORMATS = [
  'Talking head',
  'Podcast clip',
  'Docu journey',
  'Tutorial',
  'Voiceover',
];

export const DateSelect = ({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) => {
  const today = todayKey();
  const opts = Array.from({ length: 28 }, (_, i) => addDays(today, i));
  if (!opts.includes(value)) opts.unshift(value);
  return (
    <div className="select-wrap" style={{ position: 'relative' }}>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{
          appearance: 'none',
          width: '100%',
          background: 'var(--ivory)',
          border: '1px solid var(--stone)',
          borderRadius: 14,
          padding: '13px 16px',
          fontSize: 15.5,
          fontWeight: 500,
          color: 'var(--ink)',
        }}
      >
        {opts.map((d) => (
          <option key={d} value={d}>
            {wDate(d)}
          </option>
        ))}
      </select>
      <span
        style={{
          position: 'absolute',
          right: 16,
          top: '50%',
          transform: 'translateY(-50%)',
          color: 'var(--ink-soft)',
          pointerEvents: 'none',
          fontSize: 12,
        }}
      >
        ▾
      </span>
    </div>
  );
};

export const FormatSelect = ({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) => (
  <div style={{ position: 'relative' }}>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      style={{
        appearance: 'none',
        width: '100%',
        background: 'var(--ivory)',
        border: '1px solid var(--stone)',
        borderRadius: 14,
        padding: '13px 16px',
        fontSize: 15.5,
        fontWeight: 500,
        color: 'var(--ink)',
      }}
    >
      {FORMATS.map((f) => (
        <option key={f} value={f}>
          {f}
        </option>
      ))}
    </select>
    <span
      style={{
        position: 'absolute',
        right: 16,
        top: '50%',
        transform: 'translateY(-50%)',
        color: 'var(--ink-soft)',
        pointerEvents: 'none',
        fontSize: 12,
      }}
    >
      ▾
    </span>
  </div>
);

export const EditPiece = ({ pieceId }: { pieceId: string }) => {
  const { state, dispatch } = useStore();
  const { pop, popAll, push, toast } = useNav();
  const piece = state.pieces.find((p) => p.id === pieceId);
  const [title, setTitle] = useState(piece?.title ?? '');
  const [captured, setCaptured] = useState(piece?.capturedText ?? '');
  const [format, setFormat] = useState(piece?.format ?? FORMATS[0]);
  const [publishDate, setPublishDate] = useState(piece?.publishDate ?? todayKey());
  const [funnel, setFunnel] = useState<FunnelStage>(piece?.funnelStage ?? 'Awareness');
  const [confirmLetGo, setConfirmLetGo] = useState(false);

  if (!piece) return null;

  const save = () => {
    dispatch({
      type: 'updatePiece',
      id: pieceId,
      patch: { title: title.trim() || piece.title, capturedText: captured, format, publishDate, funnelStage: funnel },
    });
    pop();
    toast('Changes saved');
  };

  const letGo = () => {
    dispatch({ type: 'archivePiece', id: pieceId });
    setConfirmLetGo(false);
    popAll();
    toast('Moved to History', { label: 'View', run: () => push({ name: 'history' }) });
  };

  const label = { fontSize: 13.5, fontWeight: 600 as const, color: 'var(--ink-soft)', margin: '18px 0 8px' };

  return (
    <div className="screen push">
      <div className="statusbar">
        <span>9:41</span>
        <span className="sb-right">●●●</span>
      </div>
      <div className="appbar">
        <button type="button" className="textbtn muted" onClick={pop}>
          Cancel
        </button>
        <span className="bar-title">Edit piece</span>
        <button type="button" className="textbtn" onClick={save}>
          Save
        </button>
      </div>

      <div className="screen-scroll" style={{ paddingTop: 10 }}>
        <div style={label}>Title</div>
        <textarea
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          rows={2}
          style={{
            width: '100%',
            background: 'var(--ivory)',
            border: '1.5px solid var(--accent)',
            borderRadius: 14,
            padding: '13px 16px',
            fontSize: 16.5,
            fontWeight: 600,
            resize: 'none',
            outline: 'none',
          }}
        />

        <div style={label}>Captured idea</div>
        <textarea
          value={captured}
          onChange={(e) => setCaptured(e.target.value)}
          rows={4}
          className="voice"
          style={{
            width: '100%',
            background: 'var(--ivory)',
            border: '1px solid var(--stone)',
            borderRadius: 14,
            padding: '13px 16px',
            resize: 'none',
            outline: 'none',
          }}
        />

        <div style={label}>Format</div>
        <FormatSelect value={format} onChange={setFormat} />

        <div style={label}>Publish date</div>
        <DateSelect value={publishDate} onChange={setPublishDate} />

        <div style={label}>Funnel stage</div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {(['Awareness', 'Consideration', 'Decision'] as FunnelStage[]).map((f) => (
            <button
              key={f}
              type="button"
              className={`chip${funnel === f ? ' selected' : ''}`}
              onClick={() => setFunnel(f)}
            >
              {f}
            </button>
          ))}
        </div>

        <div style={{ textAlign: 'center', marginTop: 34 }}>
          <button
            type="button"
            className="textbtn"
            style={{ color: 'var(--warm-text)' }}
            onClick={() => setConfirmLetGo(true)}
          >
            Let this piece go
          </button>
        </div>
      </div>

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
