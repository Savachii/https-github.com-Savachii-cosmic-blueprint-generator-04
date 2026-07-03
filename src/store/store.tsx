/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  type ReactNode,
} from 'react';
import type {
  AppState,
  Cadence,
  Idea,
  Piece,
  PlatformId,
  Settings,
  Task,
} from './types';
import { buildEmpty, buildSeed } from './seed';
import { addDays, generateTasks, todayKey, uid } from './logic';

const STORAGE_KEY = 'signal.state.v1';

type Action =
  | { type: 'settings'; patch: Partial<Settings> }
  | { type: 'notifications'; patch: Partial<Settings['notifications']> }
  | { type: 'cadence'; platformId: PlatformId; cadence: Cadence }
  | { type: 'setPlatforms'; platforms: PlatformId[] }
  | { type: 'addIdea'; idea: Idea }
  | { type: 'addIdeas'; ideas: Idea[] }
  | { type: 'archiveIdeas'; ids: string[] }
  | { type: 'createPlan'; piece: Piece; tasks: Task[]; fromIdeaId?: string }
  | { type: 'updatePiece'; id: string; patch: Partial<Piece> }
  | { type: 'archivePiece'; id: string }
  | { type: 'completeTask'; id: string }
  | { type: 'uncompleteTask'; id: string }
  | { type: 'shiftTasks'; pieceId: string }
  | { type: 'markPublished'; pieceId: string }
  | { type: 'reset'; to?: 'seed' | 'empty' };

const reducer = (state: AppState, action: Action): AppState => {
  switch (action.type) {
    case 'settings':
      return { ...state, settings: { ...state.settings, ...action.patch } };
    case 'notifications':
      return {
        ...state,
        settings: {
          ...state.settings,
          notifications: { ...state.settings.notifications, ...action.patch },
        },
      };
    case 'cadence':
      return {
        ...state,
        settings: {
          ...state.settings,
          cadence: { ...state.settings.cadence, [action.platformId]: action.cadence },
        },
      };
    case 'setPlatforms': {
      const cadence = { ...state.settings.cadence };
      for (const id of action.platforms) {
        if (!cadence[id]) cadence[id] = { mode: 'weekly', count: 1 };
      }
      return {
        ...state,
        settings: { ...state.settings, platforms: action.platforms, cadence },
      };
    }
    case 'addIdea':
      return { ...state, ideas: [action.idea, ...state.ideas] };
    case 'addIdeas':
      return { ...state, ideas: [...action.ideas, ...state.ideas] };
    case 'archiveIdeas':
      return {
        ...state,
        ideas: state.ideas.map((i) =>
          action.ids.includes(i.id) ? { ...i, archived: true } : i
        ),
      };
    case 'createPlan': {
      const ideas = action.fromIdeaId
        ? state.ideas.map((i) =>
            i.id === action.fromIdeaId ? { ...i, planned: true } : i
          )
        : state.ideas;
      return {
        ...state,
        ideas,
        pieces: [...state.pieces, action.piece],
        tasks: [...state.tasks, ...action.tasks],
      };
    }
    case 'updatePiece': {
      const prev = state.pieces.find((p) => p.id === action.id);
      let tasks = state.tasks;
      // If the publish date moved, shift incomplete task due dates with it.
      if (
        prev &&
        action.patch.publishDate &&
        action.patch.publishDate !== prev.publishDate
      ) {
        const deltaMs =
          new Date(action.patch.publishDate).getTime() -
          new Date(prev.publishDate).getTime();
        const deltaDays = Math.round(deltaMs / 864e5);
        tasks = state.tasks.map((t) =>
          t.pieceId === action.id && !t.completed
            ? { ...t, dueDate: addDays(t.dueDate, deltaDays) }
            : t
        );
      }
      return {
        ...state,
        tasks,
        pieces: state.pieces.map((p) =>
          p.id === action.id ? { ...p, ...action.patch } : p
        ),
      };
    }
    case 'archivePiece':
      return {
        ...state,
        pieces: state.pieces.map((p) =>
          p.id === action.id ? { ...p, archived: true } : p
        ),
      };
    case 'completeTask':
      return {
        ...state,
        tasks: state.tasks.map((t) =>
          t.id === action.id
            ? { ...t, completed: true, completedAt: new Date().toISOString() }
            : t
        ),
      };
    case 'uncompleteTask':
      return {
        ...state,
        tasks: state.tasks.map((t) =>
          t.id === action.id ? { ...t, completed: false, completedAt: undefined } : t
        ),
      };
    case 'shiftTasks': {
      // Shift remaining tasks so the earliest overdue one lands today.
      const today = todayKey();
      const remaining = state.tasks.filter(
        (t) => t.pieceId === action.pieceId && !t.completed
      );
      if (remaining.length === 0) return state;
      const earliest = remaining.reduce(
        (min, t) => (t.dueDate < min ? t.dueDate : min),
        remaining[0].dueDate
      );
      if (earliest >= today) return state;
      const delta = Math.round(
        (new Date(today).getTime() - new Date(earliest).getTime()) / 864e5
      );
      const tasks = state.tasks.map((t) =>
        t.pieceId === action.pieceId && !t.completed
          ? { ...t, dueDate: addDays(t.dueDate, delta) }
          : t
      );
      const piece = state.pieces.find((p) => p.id === action.pieceId);
      const pieces =
        piece && !piece.publishedAt
          ? state.pieces.map((p) =>
              p.id === action.pieceId
                ? { ...p, publishDate: addDays(p.publishDate, delta) }
                : p
            )
          : state.pieces;
      return { ...state, tasks, pieces };
    }
    case 'markPublished':
      return {
        ...state,
        pieces: state.pieces.map((p) =>
          p.id === action.pieceId
            ? { ...p, publishedAt: new Date().toISOString() }
            : p
        ),
      };
    case 'reset':
      return action.to === 'empty' ? buildEmpty() : buildSeed();
    default:
      return state;
  }
};

const load = (): AppState => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as AppState;
  } catch {
    /* fall through to seed */
  }
  return buildSeed();
};

interface StoreCtx {
  state: AppState;
  dispatch: React.Dispatch<Action>;
}

const Ctx = createContext<StoreCtx | null>(null);

export const StoreProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(reducer, undefined, load);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* storage may be unavailable; prototype keeps working in memory */
    }
  }, [state]);

  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
};

export const useStore = () => {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useStore outside provider');
  return ctx;
};

export const clearStorage = () => localStorage.removeItem(STORAGE_KEY);

/** Create a piece + its generated tasks from planning inputs. */
export const buildPlan = (input: {
  topic: string;
  capturedText?: string;
  platforms: PlatformId[];
  funnelStage: Piece['funnelStage'];
  format: string;
  contentType: string;
  hookStyle: string;
  publishDate: string;
}): { piece: Piece; tasks: Task[] } => {
  const id = uid('p');
  const piece: Piece = {
    id,
    title: input.topic,
    capturedText: input.capturedText || input.topic,
    format: input.format,
    platforms: input.platforms,
    funnelStage: input.funnelStage,
    contentType: input.contentType,
    hookStyle: input.hookStyle,
    publishDate: input.publishDate,
    createdAt: new Date().toISOString(),
  };
  return { piece, tasks: generateTasks(id, input.platforms, input.publishDate) };
};
