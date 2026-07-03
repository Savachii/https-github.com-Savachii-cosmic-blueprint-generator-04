import { useStore } from '../store/store';
import { useNav } from '../nav';
import { mondayOf, toKey, todayKey, wDate } from '../store/logic';
import { BackGlyph, Circle } from '../components/ui';

export const History = () => {
  const { state } = useStore();
  const { pop, push } = useNav();
  const today = todayKey();
  const thisMonday = mondayOf(today);
  const lastMonday = mondayOf(
    toKey(new Date(new Date(thisMonday).getTime() - 864e5))
  );

  const published = state.pieces
    .filter((p) => p.publishedAt)
    .sort((a, b) => (b.publishedAt! < a.publishedAt! ? -1 : 1));
  const archivedPieces = state.pieces.filter((p) => p.archived && !p.publishedAt);
  const archivedIdeas = state.ideas.filter((i) => i.archived);

  const groups: { label: string; items: typeof published }[] = [
    { label: 'This week', items: [] },
    { label: 'Last week', items: [] },
    { label: 'Earlier', items: [] },
  ];
  for (const p of published) {
    const day = p.publishedAt!.slice(0, 10);
    if (day >= thisMonday) groups[0].items.push(p);
    else if (day >= lastMonday) groups[1].items.push(p);
    else groups[2].items.push(p);
  }

  const isEmpty =
    published.length === 0 && archivedPieces.length === 0 && archivedIdeas.length === 0;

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
      </div>

      <div className="screen-scroll" style={{ paddingTop: 6 }}>
        <h1 className="h-display" style={{ fontSize: 36 }}>
          History
        </h1>
        <p className="sub" style={{ marginTop: 6, marginBottom: 10 }}>
          {published.length} published piece{published.length === 1 ? '' : 's'}
        </p>

        {isEmpty ? (
          <div style={{ textAlign: 'center', padding: '70px 20px 0' }}>
            <div className="empty-mark" />
            <p style={{ fontWeight: 600, fontSize: 17 }}>Nothing here yet.</p>
            <p className="sub" style={{ margin: '6px auto 0', maxWidth: 260 }}>
              When you mark a piece published, it lives here for good.
            </p>
          </div>
        ) : (
          <>
            {groups.map(
              (g) =>
                g.items.length > 0 && (
                  <div key={g.label} style={{ marginTop: 18 }}>
                    <div className="section-label">{g.label}</div>
                    {g.items.map((p, i) => (
                      <div key={p.id}>
                        {i > 0 && <hr className="divider" />}
                        <button
                          type="button"
                          className="topic-row"
                          onClick={() => push({ name: 'piece', pieceId: p.id })}
                        >
                          <Circle done />
                          <span style={{ flex: 1 }}>
                            <span className="tr-title" style={{ display: 'block' }}>
                              {p.title}
                            </span>
                            <span className="tr-status">
                              Published {wDate(p.publishedAt!.slice(0, 10))}
                            </span>
                          </span>
                        </button>
                      </div>
                    ))}
                  </div>
                )
            )}

            {(archivedPieces.length > 0 || archivedIdeas.length > 0) && (
              <div style={{ marginTop: 26 }}>
                <div className="section-label">Archived</div>
                {archivedPieces.map((p) => (
                  <div key={p.id} className="topic-row" style={{ opacity: 0.7 }}>
                    <Circle />
                    <span style={{ flex: 1 }}>
                      <span className="tr-title" style={{ display: 'block' }}>
                        {p.title}
                      </span>
                      <span className="tr-status">Let go</span>
                    </span>
                  </div>
                ))}
                {archivedIdeas.map((i) => (
                  <div key={i.id} className="topic-row" style={{ opacity: 0.7 }}>
                    <Circle />
                    <span style={{ flex: 1 }}>
                      <span className="tr-title" style={{ display: 'block' }}>
                        {i.topic}
                      </span>
                      <span className="tr-status">Archived idea</span>
                    </span>
                  </div>
                ))}
              </div>
            )}

            <p className="sub" style={{ textAlign: 'center', margin: '30px 0 10px', fontSize: 13.5 }}>
              Published pieces live here for good.
            </p>
          </>
        )}
      </div>
    </div>
  );
};
