import type { AppState, Idea, Piece, Task } from './types';
import { addDays, generateTasks, mondayOf, todayKey, uid } from './logic';

const hoursAgo = (h: number) => new Date(Date.now() - h * 3.6e6).toISOString();
const daysAgo = (d: number) => new Date(Date.now() - d * 864e5).toISOString();

/** A blank slate: used after "Delete account". */
export const buildEmpty = (): AppState => ({
  settings: {
    onboarded: false,
    skippedSetup: false,
    appearance: 'system',
    platforms: [],
    cadence: {},
    persona: 'Founder building in public',
    voiceTones: [],
    voiceSample: '“Most advice about consistency is backwards. Here’s what actually worked.”',
    wordsToAvoid: 'hustle, grind, crush it, unlock, seamless',
    notifications: {
      allowed: null,
      morningSummary: true,
      stalledNudge: true,
      sundayReview: false,
      preferredTime: '8:00 am',
    },
    email: 'sam@field.studio',
  },
  ideas: [],
  pieces: [],
  tasks: [],
});

/**
 * Seed data mirrors the v2 mockup board, laid out relative to the real
 * current week so "Today" is always meaningful.
 */
export const buildSeed = (): AppState => {
  const today = todayKey();
  const mon = mondayOf(today);
  const tue = addDays(mon, 1);
  const wed = addDays(mon, 2);
  const thu = addDays(mon, 3);
  const fri = addDays(mon, 4);

  const pieces: Piece[] = [];
  const tasks: Task[] = [];

  const addPiece = (
    p: Omit<Piece, 'id' | 'createdAt'>,
    opts?: {
      completeFirst?: number;
      completeAll?: boolean;
      overdueDays?: number;
      /** Complete every task that was due before today. */
      catchUp?: boolean;
    }
  ) => {
    const id = uid('p');
    const piece: Piece = { ...p, id, createdAt: daysAgo(7) };
    pieces.push(piece);
    if (piece.publishedAt) {
      const ts = generateTasks(id, p.platforms, p.publishDate).map((t) => ({
        ...t,
        completed: true,
        completedAt: piece.publishedAt,
      }));
      tasks.push(...ts);
      return piece;
    }
    let ts = generateTasks(id, p.platforms, p.publishDate);
    if (opts?.overdueDays) {
      ts = ts.map((t) => ({ ...t, dueDate: addDays(t.dueDate, -opts.overdueDays!) }));
    }
    const doneCount = opts?.completeAll ? ts.length : opts?.completeFirst ?? 0;
    ts = ts.map((t, i) =>
      i < doneCount || (opts?.catchUp && t.dueDate < today)
        ? { ...t, completed: true, completedAt: daysAgo(1) }
        : t
    );
    tasks.push(...ts);
    return piece;
  };

  // Flagship in-production piece publishes on the next open day this week.
  const flagDate = [thu, fri, addDays(mon, 5), addDays(mon, 6)].find((d) => d >= today) ?? thu;
  addPiece(
    {
      title: 'Why consistency beats talent',
      capturedText:
        'Teach one idea clearly and directly to camera. The workhorse of authority content.',
      format: 'Talking head',
      platforms: ['linkedin', 'shorts'],
      funnelStage: 'Awareness',
      contentType: 'Contrarian',
      hookStyle: 'Most people think X, but the real problem is Y',
      publishDate: flagDate,
    },
    { completeFirst: 1 }
  );

  addPiece({
    title: 'Studio tour, building in public',
    capturedText:
      'Show the messy desk. People trust what they can see being made.',
    format: 'Docu journey',
    platforms: ['reels'],
    funnelStage: 'Consideration',
    contentType: 'Story',
    publishDate: mon,
    hookStyle: 'Here is what nobody shows you',
    publishedAt: daysAgo(0.2),
  });

  addPiece(
    {
      title: 'Five myths about personal branding',
      capturedText:
        'List the myths quickly, then spend the time on the one that costs people money.',
      format: 'Talking head',
      platforms: ['linkedin'],
      funnelStage: 'Awareness',
      contentType: 'Authority',
      hookStyle: 'Stop doing this one thing',
      publishDate: today,
    },
    { overdueDays: 2 }
  );

  // Rest of the week: days already behind us read as published,
  // days ahead read as planned or in production.
  const wasOrWill = (d: string) =>
    d < today ? { publishedAt: new Date(new Date(d).getTime() + 6.5e7).toISOString() } : {};
  addPiece({
    title: 'The 20-minute filming setup',
    capturedText: 'Walk through the exact corner-of-the-room setup, no gear talk.',
    format: 'Tutorial',
    platforms: ['shorts'],
    funnelStage: 'Consideration',
    contentType: 'Authority',
    hookStyle: 'The setup that removes every excuse',
    publishDate: tue,
    ...wasOrWill(tue),
  });
  addPiece({
    title: 'What clients actually pay for',
    capturedText: 'Answer the question I get on every discovery call.',
    format: 'Talking head',
    platforms: ['linkedin', 'shorts'],
    funnelStage: 'Decision',
    contentType: 'Proof',
    hookStyle: 'The uncomfortable answer first',
    publishDate: wed,
    ...wasOrWill(wed),
  });
  addPiece(
    {
      title: 'One offer, said plainly',
      capturedText: 'Say what I sell in one sentence, then show one result.',
      format: 'Talking head',
      platforms: ['linkedin'],
      funnelStage: 'Decision',
      contentType: 'Offer',
      hookStyle: 'Here is exactly what working together looks like',
      publishDate: wed >= today ? wed : fri >= today ? fri : wed,
    },
    { catchUp: true }
  );
  addPiece(
    {
      title: 'A week of ideas from one walk',
      capturedText: 'Film the capture habit itself. Meta but honest.',
      format: 'Docu journey',
      platforms: ['reels'],
      funnelStage: 'Awareness',
      contentType: 'Story',
      hookStyle: 'Where the ideas actually come from',
      publishDate: fri,
      ...wasOrWill(fri),
    },
    // Mid-production when still ahead: only the publish-day task remains.
    { catchUp: true }
  );

  // Published history from previous weeks.
  addPiece({
    title: 'The DM that changed my pricing',
    capturedText: 'Tell the story straight, keep the numbers real.',
    format: 'Talking head',
    platforms: ['linkedin'],
    funnelStage: 'Consideration',
    contentType: 'Story',
    hookStyle: 'A message I almost ignored',
    publishDate: addDays(mon, -3),
    publishedAt: new Date(new Date(addDays(mon, -3)).getTime() + 6e7).toISOString(),
  });
  addPiece({
    title: 'What a slow week taught me',
    capturedText: 'Quiet weeks are data, not failure.',
    format: 'Talking head',
    platforms: ['shorts'],
    funnelStage: 'Awareness',
    contentType: 'Story',
    hookStyle: 'The week nothing worked',
    publishDate: addDays(mon, -5),
    publishedAt: new Date(new Date(addDays(mon, -5)).getTime() + 6e7).toISOString(),
  });
  addPiece({
    title: 'Three lies about lead magnets',
    capturedText: 'Contrarian teardown, end on the one that works.',
    format: 'Podcast clip',
    platforms: ['linkedin'],
    funnelStage: 'Awareness',
    contentType: 'Contrarian',
    hookStyle: 'Everyone repeats this advice',
    publishDate: addDays(mon, -7),
    publishedAt: new Date(new Date(addDays(mon, -7)).getTime() + 6e7).toISOString(),
  });

  const ideas: Idea[] = [
    { id: uid('i'), topic: 'The tool I refuse to give up', capturedAt: hoursAgo(2), source: 'typed', planned: false, archived: false, tag: 'authority' },
    { id: uid('i'), topic: 'What I wish I knew before going full time', capturedAt: daysAgo(1), source: 'typed', planned: false, archived: false, tag: 'story' },
    { id: uid('i'), topic: "The metric everyone tracks and shouldn't", capturedAt: daysAgo(2), source: 'typed', planned: false, archived: false, tag: 'authority' },
    { id: uid('i'), topic: "A client win I almost didn't post about", capturedAt: daysAgo(3), source: 'voice', planned: false, archived: false, tag: 'proof' },
    { id: uid('i'), topic: 'The one question that ends most objections', capturedAt: daysAgo(5), source: 'typed', planned: false, archived: false, tag: 'offer' },
    { id: uid('i'), topic: 'Behind the scenes of a bad filming day', capturedAt: daysAgo(6), source: 'typed', planned: false, archived: false, tag: 'story' },
    { id: uid('i'), topic: 'My worst client call, honestly', capturedAt: daysAgo(7), source: 'voice', planned: false, archived: false, tag: 'story' },
    { id: uid('i'), topic: 'Why I film before 9am', capturedAt: daysAgo(8), source: 'typed', planned: false, archived: false, tag: 'authority' },
    { id: uid('i'), topic: 'The question I ask every prospect', capturedAt: daysAgo(9), source: 'typed', planned: false, archived: false, tag: 'offer' },
  ];

  return {
    settings: {
      onboarded: false,
      skippedSetup: false,
      appearance: 'system',
      platforms: ['youtube', 'shorts', 'linkedin'],
      cadence: {
        youtube: { mode: 'weekly', count: 1 },
        shorts: { mode: 'weekly', count: 1 },
        linkedin: { mode: 'weekly', count: 2 },
      },
      persona: 'Founder building in public',
      voiceTones: ['Direct', 'Contrarian'],
      voiceSample:
        '“Most advice about consistency is backwards. Here’s what actually worked.”',
      wordsToAvoid: 'hustle, grind, crush it, unlock, seamless',
      notifications: {
        allowed: null,
        morningSummary: true,
        stalledNudge: true,
        sundayReview: false,
        preferredTime: '8:00 am',
      },
      email: 'sam@field.studio',
    },
    ideas,
    pieces,
    tasks,
  };
};
