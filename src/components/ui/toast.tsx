"use client";

import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react";

type ToastItem = { id: number; message: string };

const ToastContext = createContext<{ toast: (message: string) => void } | null>(
  null,
);

/**
 * Toasts are for lightweight, reversible confirmations only ("Statement
 * uploaded", "Answer saved"): brief, non-blocking, auto-dismissing, and never
 * carrying critical information the user must act on (appendix Section 6).
 * State changes the user needs to see persist belong inline, not here.
 *
 * Success is stated in the same vocabulary as the action: "Check this
 * statement" leads to "Statement checked", not "Success".
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextId = useRef(0);

  const toast = useCallback((message: string) => {
    const id = nextId.current++;
    setToasts((current) => [...current, { id, message }]);
    setTimeout(() => {
      setToasts((current) => current.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex flex-col items-center gap-2 px-4"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            className="rounded-(--radius-field) bg-ink px-4 py-2.5 text-body text-paper shadow-(--shadow-lift)"
          >
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context.toast;
}
