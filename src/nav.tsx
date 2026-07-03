/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

export type Route =
  | { name: 'piece'; pieceId: string }
  | { name: 'editPiece'; pieceId: string }
  | {
      name: 'planThis';
      ideaId?: string;
      topic?: string;
      batchIds?: string[];
      day?: string;
    }
  | {
      name: 'planCreated';
      pieceId: string;
      taskCount: number;
      platformCount: number;
      firstTask: string;
      batchCount?: number;
    }
  | { name: 'ideaBank' }
  | { name: 'history' }
  | { name: 'settings' }
  | { name: 'settings.persona' }
  | { name: 'settings.voice' }
  | { name: 'settings.platforms' }
  | { name: 'settings.notifications' }
  | { name: 'settings.appearance' }
  | { name: 'settings.account' };

export interface Toast {
  id: string;
  text: string;
  action?: { label: string; run: () => void };
}

interface NavCtx {
  stack: Route[];
  push: (r: Route) => void;
  pop: () => void;
  popAll: () => void;
  replace: (r: Route) => void;
  pager: 0 | 1; // 0 = Today, 1 = Overview
  setPager: (p: 0 | 1) => void;
  menuOpen: boolean;
  setMenuOpen: (b: boolean) => void;
  captureOpen: boolean;
  openCapture: (day?: string) => void;
  closeCapture: () => void;
  captureDay?: string;
  expandedDay: string | null;
  setExpandedDay: (d: string | null) => void;
  toasts: Toast[];
  toast: (text: string, action?: Toast['action']) => void;
  dismissToast: (id: string) => void;
}

const Ctx = createContext<NavCtx | null>(null);

let toastSeq = 0;

export const NavProvider = ({ children }: { children: ReactNode }) => {
  const [stack, setStack] = useState<Route[]>([]);
  const [pager, setPager] = useState<0 | 1>(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [captureOpen, setCaptureOpen] = useState(false);
  const [captureDay, setCaptureDay] = useState<string | undefined>();
  const [expandedDay, setExpandedDay] = useState<string | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const timers = useRef<Record<string, number>>({});

  const push = useCallback((r: Route) => setStack((s) => [...s, r]), []);
  const pop = useCallback(() => setStack((s) => s.slice(0, -1)), []);
  const popAll = useCallback(() => setStack([]), []);
  const replace = useCallback(
    (r: Route) => setStack((s) => [...s.slice(0, -1), r]),
    []
  );

  const openCapture = useCallback((day?: string) => {
    setCaptureDay(day);
    setCaptureOpen(true);
  }, []);
  const closeCapture = useCallback(() => setCaptureOpen(false), []);

  const dismissToast = useCallback((id: string) => {
    setToasts((ts) => ts.filter((t) => t.id !== id));
    window.clearTimeout(timers.current[id]);
    delete timers.current[id];
  }, []);

  const toast = useCallback(
    (text: string, action?: Toast['action']) => {
      const id = `toast_${toastSeq++}`;
      setToasts((ts) => [...ts.slice(-1), { id, text, action }]);
      timers.current[id] = window.setTimeout(() => dismissToast(id), 3200);
    },
    [dismissToast]
  );

  const value = useMemo(
    () => ({
      stack,
      push,
      pop,
      popAll,
      replace,
      pager,
      setPager,
      menuOpen,
      setMenuOpen,
      captureOpen,
      openCapture,
      closeCapture,
      captureDay,
      expandedDay,
      setExpandedDay,
      toasts,
      toast,
      dismissToast,
    }),
    [stack, push, pop, popAll, replace, pager, menuOpen, captureOpen, openCapture, closeCapture, captureDay, expandedDay, toasts, toast, dismissToast]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
};

export const useNav = () => {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useNav outside provider');
  return ctx;
};
