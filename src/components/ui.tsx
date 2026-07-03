import type { ReactNode } from 'react';

/* Minimal inline glyphs — the app itself stays icon-free on content;
   these are only functional marks (check, chevron, close, back). */

export const Check = ({ size = 13 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 14 14" fill="none" aria-hidden>
    <path
      d="M2.5 7.5L5.5 10.5L11.5 3.5"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const Chevron = ({ dir = 'right', size = 16 }: { dir?: 'right' | 'down' | 'left'; size?: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    fill="none"
    aria-hidden
    style={{
      transform:
        dir === 'down' ? 'rotate(90deg)' : dir === 'left' ? 'rotate(180deg)' : undefined,
      transition: 'transform .2s ease',
      opacity: 0.55,
      flexShrink: 0,
    }}
  >
    <path
      d="M6 3.5L10.5 8L6 12.5"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const BackGlyph = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
    <path
      d="M12.5 4L6.5 10L12.5 16"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const CloseGlyph = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
    <path
      d="M4 4L14 14M14 4L4 14"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
  </svg>
);

export const MenuGlyph = () => (
  <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden>
    <path d="M3 7H15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    <path d="M3 13H10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const PlusGlyph = ({ size = 24 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
    <path
      d="M12 4V20M4 12H20"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

export const PencilGlyph = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
    <path
      d="M11.5 3.5L14.5 6.5L6 15H3V12L11.5 3.5Z"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
  </svg>
);

export const Circle = ({
  done,
  dashed,
  onClick,
  label,
}: {
  done?: boolean;
  dashed?: boolean;
  onClick?: () => void;
  label?: string;
}) => {
  const cls = `circle${done ? ' done' : ''}${dashed ? ' dashed' : ''}`;
  if (!onClick) {
    // Presentational — safe to nest inside row buttons.
    return (
      <span className={cls} aria-hidden>
        {done && <Check />}
      </span>
    );
  }
  return (
    <button
      type="button"
      className={cls}
      onClick={onClick}
      aria-label={label ?? (done ? 'Done' : 'Not done')}
    >
      {done && <Check />}
    </button>
  );
};

export const Sheet = ({
  onClose,
  children,
}: {
  onClose: () => void;
  children: ReactNode;
}) => (
  <>
    <div className="sheet-backdrop" onClick={onClose} />
    <div className="sheet" role="dialog" aria-modal>
      <div className="sheet-grab" />
      {children}
    </div>
  </>
);
