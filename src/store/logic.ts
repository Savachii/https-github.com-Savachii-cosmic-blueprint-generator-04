import type {
  AppState,
  Cadence,
  Piece,
  PieceStatus,
  PlatformDef,
  PlatformId,
  Task,
} from './types';

export const PLATFORMS: PlatformDef[] = [
  { id: 'youtube', name: 'YouTube', sub: 'Long-form video', hoursPerPost: 3.5 },
  { id: 'shorts', name: 'YouTube Shorts', sub: 'Short vertical clips', hoursPerPost: 1.5 },
  { id: 'linkedin', name: 'LinkedIn', sub: 'Video posts', hoursPerPost: 1.25 },
  { id: 'reels', name: 'Instagram Reels', sub: 'Short vertical clips', hoursPerPost: 1.25 },
  { id: 'tiktok', name: 'TikTok', sub: 'Short vertical clips', hoursPerPost: 1.25 },
];

export const platformName = (id: PlatformId) =>
  PLATFORMS.find((p) => p.id === id)?.name ?? id;

// ————— dates —————

export const toKey = (d: Date) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export const fromKey = (k: string) => {
  const [y, m, d] = k.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const todayKey = () => toKey(new Date());

export const addDays = (k: string, n: number) => {
  const d = fromKey(k);
  d.setDate(d.getDate() + n);
  return toKey(d);
};

/** Monday of the week containing `k`. */
export const mondayOf = (k: string) => {
  const d = fromKey(k);
  const dow = (d.getDay() + 6) % 7; // Mon=0
  d.setDate(d.getDate() - dow);
  return toKey(d);
};

export const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export const dayName = (k: string) => DAY_NAMES[(fromKey(k).getDay() + 6) % 7];

export const shortDate = (k: string) =>
  fromKey(k).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

/** e.g. "Thu, Jul 9" */
export const wDate = (k: string) =>
  fromKey(k).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

/** e.g. "Mon 6" */
export const tinyDate = (k: string) => {
  const d = fromKey(k);
  return `${d.toLocaleDateString('en-US', { weekday: 'short' })} ${d.getDate()}`;
};

export const weekRangeLabel = (mondayKey: string) => {
  const a = fromKey(mondayKey);
  const b = fromKey(addDays(mondayKey, 6));
  const am = a.toLocaleDateString('en-US', { month: 'short' });
  const bm = b.toLocaleDateString('en-US', { month: 'short' });
  return am === bm
    ? `${am} ${a.getDate()}–${b.getDate()}`
    : `${am} ${a.getDate()} – ${bm} ${b.getDate()}`;
};

export const relativeCaptured = (iso: string) => {
  const ms = Date.now() - new Date(iso).getTime();
  const h = Math.floor(ms / 3.6e6);
  if (h < 1) return 'Captured just now';
  if (h < 24) return `Captured ${h} hour${h === 1 ? '' : 's'} ago`;
  const d = Math.floor(h / 24);
  if (d === 1) return 'Captured yesterday';
  return `Captured ${d} days ago`;
};

// ————— status —————

export const pieceTasks = (state: AppState, pieceId: string): Task[] =>
  state.tasks
    .filter((t) => t.pieceId === pieceId)
    .sort((a, b) => a.order - b.order);

export const pieceStatus = (state: AppState, piece: Piece): PieceStatus => {
  if (piece.publishedAt) return 'published';
  const tasks = pieceTasks(state, piece.id);
  if (tasks.length === 0) return 'planned';
  const incomplete = tasks.filter((t) => !t.completed);
  if (incomplete.length === 0) return 'ready';
  const today = todayKey();
  if (incomplete.some((t) => t.dueDate < today)) return 'overdue';
  if (tasks.some((t) => t.completed)) return 'in-production';
  return 'planned';
};

export const statusLabel: Record<PieceStatus, string> = {
  planned: 'Planned',
  'in-production': 'In production',
  overdue: 'Tasks overdue',
  ready: 'Ready to publish',
  published: 'Published',
};

/** Next incomplete task for a piece. */
export const nextTask = (state: AppState, pieceId: string): Task | undefined =>
  pieceTasks(state, pieceId).find((t) => !t.completed);

// ————— task generation —————

const TASK_INSTRUCTIONS: Record<string, string> = {
  script: 'One idea, three beats: hook, story, takeaway.',
  film: 'Aim for 3 to 8 min, phone straight to camera',
  edit: 'Trim the start. Get to the point in 5 seconds.',
  captions: 'Plain words. Short lines. No hashtags stuffing.',
  publish: 'Post it, then step away. The plan is done.',
};

let idSeq = 0;
export const uid = (p = 'id') =>
  `${p}_${Date.now().toString(36)}_${(idSeq++).toString(36)}_${Math.random().toString(36).slice(2, 6)}`;

/**
 * Task plan per brief: one shared Script, one shared Film,
 * then Edit (+Captions where relevant) and Publish per platform.
 * Film once — extra platforms get adaptation tasks.
 * Due dates count backward from publish date.
 */
export const generateTasks = (
  pieceId: string,
  platforms: PlatformId[],
  publishDate: string
): Task[] => {
  const tasks: Omit<Task, 'order'>[] = [];
  tasks.push({
    id: uid('t'),
    pieceId,
    title: 'Write the hook',
    type: 'script',
    dueDate: addDays(publishDate, -3),
    completed: false,
    instruction: TASK_INSTRUCTIONS.script,
  });
  const primary = platforms[0];
  tasks.push({
    id: uid('t'),
    pieceId,
    title:
      primary === 'youtube' || primary === 'linkedin'
        ? 'Film the talking head'
        : 'Film it once',
    type: 'film',
    dueDate: addDays(publishDate, -2),
    completed: false,
    instruction: TASK_INSTRUCTIONS.film,
  });
  for (const pf of platforms) {
    const isShort = pf === 'shorts' || pf === 'reels' || pf === 'tiktok';
    tasks.push({
      id: uid('t'),
      pieceId,
      title: isShort
        ? `Cut the ${platformName(pf).replace('YouTube ', '').toLowerCase()} version`
        : `Edit for ${platformName(pf)}`,
      type: 'edit',
      dueDate: addDays(publishDate, -1),
      completed: false,
      platform: pf,
      instruction: TASK_INSTRUCTIONS.edit,
    });
    if (pf === 'linkedin' || pf === 'youtube') {
      tasks.push({
        id: uid('t'),
        pieceId,
        title: `Captions for ${platformName(pf)}`,
        type: 'captions',
        dueDate: addDays(publishDate, -1),
        completed: false,
        platform: pf,
        instruction: TASK_INSTRUCTIONS.captions,
      });
    }
  }
  tasks.push({
    id: uid('t'),
    pieceId,
    title: platforms.length > 1 ? 'Publish both' : 'Publish it',
    type: 'publish',
    dueDate: publishDate,
    completed: false,
    instruction: TASK_INSTRUCTIONS.publish,
  });
  return tasks.map((t, i) => ({ ...t, order: i }));
};

// ————— workload —————

export const weeklyPosts = (cadence: Cadence | undefined): number => {
  if (!cadence) return 0;
  return cadence.mode === 'daily' ? cadence.count * 7 : cadence.count;
};

export const weeklyHours = (
  platforms: PlatformId[],
  cadence: Record<string, Cadence>
): number => {
  let h = 0;
  for (const id of platforms) {
    const def = PLATFORMS.find((p) => p.id === id)!;
    h += def.hoursPerPost * weeklyPosts(cadence[id]);
  }
  return Math.round(h * 2) / 2;
};

export const formatHours = (h: number) =>
  h % 1 === 0 ? String(h) : h.toFixed(1);
