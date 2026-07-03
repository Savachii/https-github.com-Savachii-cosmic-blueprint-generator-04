export type PlatformId = 'youtube' | 'shorts' | 'linkedin' | 'reels' | 'tiktok';

export interface PlatformDef {
  id: PlatformId;
  name: string;
  sub: string;
  hoursPerPost: number;
}

export type Cadence = { mode: 'daily' | 'weekly'; count: number };

export type Appearance = 'system' | 'light' | 'dark';

export type IdeaTag = 'story' | 'authority' | 'proof' | 'offer';

export interface Idea {
  id: string;
  topic: string;
  capturedAt: string; // ISO
  source: 'typed' | 'voice' | 'paste';
  planned: boolean;
  archived: boolean;
  tag?: IdeaTag;
}

export type FunnelStage = 'Awareness' | 'Consideration' | 'Decision';

export type PieceStatus =
  | 'planned'
  | 'in-production'
  | 'overdue'
  | 'ready'
  | 'published';

export interface Piece {
  id: string;
  title: string;
  capturedText: string;
  format: string;
  platforms: PlatformId[];
  funnelStage: FunnelStage;
  contentType: string; // angle: Contrarian, Story, Proof…
  hookStyle: string;
  publishDate: string; // yyyy-mm-dd
  createdAt: string;
  publishedAt?: string;
  archived?: boolean;
}

export interface Task {
  id: string;
  pieceId: string;
  title: string;
  type: 'script' | 'film' | 'edit' | 'captions' | 'publish';
  dueDate: string; // yyyy-mm-dd
  completed: boolean;
  completedAt?: string;
  order: number;
  instruction?: string;
  platform?: PlatformId;
}

export interface Settings {
  onboarded: boolean;
  skippedSetup: boolean;
  appearance: Appearance;
  platforms: PlatformId[];
  cadence: Record<string, Cadence>;
  persona: string;
  voiceTones: string[];
  voiceSample: string;
  wordsToAvoid: string;
  notifications: {
    allowed: boolean | null; // null = not asked
    morningSummary: boolean;
    stalledNudge: boolean;
    sundayReview: boolean;
    preferredTime: string;
  };
  email: string;
}

export interface AppState {
  settings: Settings;
  ideas: Idea[];
  pieces: Piece[];
  tasks: Task[];
}
