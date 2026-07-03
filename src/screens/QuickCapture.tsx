import { useRef, useState } from 'react';
import { useStore } from '../store/store';
import { useNav } from '../nav';
import { uid } from '../store/logic';
import type { Idea } from '../store/types';
import { Sheet } from '../components/ui';

type MicState = 'idle' | 'listening' | 'denied' | 'failed';

const MicRow = ({
  state,
  onTap,
  onRetry,
}: {
  state: MicState;
  onTap: () => void;
  onRetry: () => void;
}) => {
  if (state === 'denied') {
    return (
      <div className="micro">
        <div className="micro-label">Mic permission denied</div>
        <div className="micro-title">Signal can’t hear you yet.</div>
        <p className="micro-body">
          Allow the microphone in your phone’s settings, or keep typing.
        </p>
        <div className="micro-actions">
          <button type="button" className="textbtn" style={{ padding: 0 }} onClick={onRetry}>
            Open settings
          </button>
          <button type="button" className="textbtn muted" style={{ padding: 0 }} onClick={onRetry}>
            Keep typing
          </button>
        </div>
      </div>
    );
  }
  if (state === 'failed') {
    return (
      <div className="micro">
        <div className="micro-label">Transcription failed</div>
        <div className="micro-title">Couldn’t catch that.</div>
        <p className="micro-body">Try again somewhere quieter, or type it instead.</p>
        <div className="micro-actions">
          <button type="button" className="textbtn" style={{ padding: 0 }} onClick={onTap}>
            Try again
          </button>
          <button type="button" className="textbtn muted" style={{ padding: 0 }} onClick={onRetry}>
            Type it
          </button>
        </div>
      </div>
    );
  }
  return (
    <button type="button" className="row" style={{ padding: '14px 0' }} onClick={onTap}>
      <span
        style={{
          width: 40,
          height: 40,
          borderRadius: 20,
          background: 'var(--sand)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
        aria-hidden
      >
        {state === 'listening' ? (
          <span
            style={{
              width: 12,
              height: 12,
              borderRadius: 6,
              background: 'var(--accent)',
              animation: 'pop 0.8s ease infinite alternate',
            }}
          />
        ) : (
          <svg width="17" height="17" viewBox="0 0 17 17" fill="none">
            <rect x="6" y="1.5" width="5" height="9" rx="2.5" stroke="currentColor" strokeWidth="1.5" />
            <path d="M3 8.5C3 11.5 5.4 13.5 8.5 13.5C11.6 13.5 14 11.5 14 8.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M8.5 13.5V16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        )}
      </span>
      <span>
        <span className="row-label" style={{ fontSize: 15.5 }}>
          {state === 'listening' ? 'Listening…' : 'Or say it out loud'}
        </span>
        <div className="sub" style={{ fontSize: 13 }}>
          {state === 'listening'
            ? 'Speak the idea in one line.'
            : 'Optional — typing works just as well'}
        </div>
      </span>
    </button>
  );
};

export const QuickCapture = () => {
  const { dispatch } = useStore();
  const { closeCapture, captureDay, push, toast } = useNav();
  const [text, setText] = useState('');
  const [mic, setMic] = useState<MicState>('idle');
  const [bulk, setBulk] = useState<string[] | null>(null);
  const micTimer = useRef<number | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const hasWords = text.trim().length >= 3;

  const startMic = async () => {
    setMic('listening');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      // Prototype: we listen, then admit we couldn't transcribe.
      micTimer.current = window.setTimeout(() => {
        stream.getTracks().forEach((t) => t.stop());
        setMic('failed');
      }, 2400);
    } catch {
      setMic('denied');
    }
  };

  const detectBulk = (pasted: string) => {
    const lines = pasted
      .split('\n')
      .map((l) => l.replace(/^[-•*\d.\s]+/, '').trim())
      .filter((l) => l.length > 2);
    if (lines.length > 1) {
      setBulk(lines);
      return true;
    }
    return false;
  };

  const saveToBank = () => {
    const idea: Idea = {
      id: uid('i'),
      topic: text.trim(),
      capturedAt: new Date().toISOString(),
      source: 'typed',
      planned: false,
      archived: false,
    };
    dispatch({ type: 'addIdea', idea });
    closeCapture();
    toast('Saved to idea bank', {
      label: 'View',
      run: () => push({ name: 'ideaBank' }),
    });
  };

  const planThis = () => {
    const topic = text.trim();
    closeCapture();
    push({ name: 'planThis', topic, day: captureDay });
  };

  const addAllBulk = () => {
    const ideas: Idea[] = (bulk ?? []).map((topic, i) => ({
      id: uid('i'),
      topic,
      capturedAt: new Date(Date.now() - i).toISOString(),
      source: 'paste',
      planned: false,
      archived: false,
    }));
    dispatch({ type: 'addIdeas', ideas });
    closeCapture();
    toast(`${ideas.length} ideas saved to idea bank`, {
      label: 'View',
      run: () => push({ name: 'ideaBank' }),
    });
  };

  if (bulk) {
    return (
      <Sheet onClose={closeCapture}>
        <h2 style={{ fontSize: 26, marginBottom: 6 }}>{bulk.length} ideas detected</h2>
        <p className="sub" style={{ marginBottom: 16 }}>
          One idea per line. Each becomes its own entry.
        </p>
        <div style={{ marginBottom: 18 }}>
          {bulk.slice(0, 4).map((l) => (
            <div key={l} style={{ display: 'flex', gap: 10, padding: '7px 0', alignItems: 'baseline' }}>
              <span style={{ width: 5, height: 5, borderRadius: 3, background: 'var(--ink-soft)', flexShrink: 0, transform: 'translateY(-3px)' }} />
              <span style={{ fontWeight: 500, fontSize: 15.5 }}>{l}</span>
            </div>
          ))}
          {bulk.length > 4 && (
            <p className="sub" style={{ paddingLeft: 15, marginTop: 4 }}>
              + {bulk.length - 4} more
            </p>
          )}
        </div>
        <button type="button" className="btn btn-accent" onClick={addAllBulk}>
          Add all {bulk.length} to idea bank
        </button>
        <button
          type="button"
          className="btn"
          style={{ color: 'var(--ink-soft)' }}
          onClick={() => setBulk(null)}
        >
          Cancel
        </button>
      </Sheet>
    );
  }

  return (
    <Sheet onClose={closeCapture}>
      <h2 style={{ fontSize: 26, marginBottom: 14 }}>Capture an idea</h2>
      <textarea
        ref={inputRef}
        className="voice"
        value={text}
        placeholder="What’s the idea?"
        rows={2}
        autoFocus
        onChange={(e) => setText(e.target.value)}
        onPaste={(e) => {
          const pasted = e.clipboardData.getData('text');
          if (detectBulk(pasted)) e.preventDefault();
        }}
        style={{
          width: '100%',
          border: 'none',
          outline: 'none',
          background: 'transparent',
          resize: 'none',
          color: 'var(--ink)',
        }}
      />
      <hr className="divider" />

      <MicRow
        state={mic}
        onTap={startMic}
        onRetry={() => {
          setMic('idle');
          inputRef.current?.focus();
        }}
      />
      <hr className="divider" />
      <button
        type="button"
        className="row"
        style={{ padding: '14px 0' }}
        onClick={() => inputRef.current?.focus()}
      >
        <span
          style={{
            width: 40,
            height: 40,
            borderRadius: 20,
            background: 'var(--sand)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
          aria-hidden
        >
          <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
            <path d="M2 3H13M2 7.5H13M2 12H8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </span>
        <span>
          <span className="row-label" style={{ fontSize: 15.5 }}>
            Paste a list
          </span>
          <div className="sub" style={{ fontSize: 13 }}>
            One idea per line.
          </div>
        </span>
      </button>

      <div style={{ marginTop: 14 }}>
        <button
          type="button"
          className={`btn ${hasWords ? 'btn-accent' : 'btn-disabled'}`}
          onClick={planThis}
          disabled={!hasWords}
        >
          Plan this
        </button>
        <button
          type="button"
          className="btn"
          style={{ color: hasWords ? 'var(--ink)' : 'var(--ink-soft)', fontWeight: 600 }}
          onClick={saveToBank}
          disabled={!hasWords}
        >
          Save to idea bank
        </button>
        <p className="sub" style={{ textAlign: 'center', fontSize: 13 }}>
          {hasWords
            ? 'Plan this schedules it. Save keeps it for later.'
            : '“Plan this” and “Save” wake up once there’s at least a few words.'}
        </p>
      </div>
    </Sheet>
  );
};
