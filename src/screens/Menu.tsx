import { useNav } from '../nav';
import { BackGlyph } from '../components/ui';

export const Menu = () => {
  const { setMenuOpen, setPager, pager, push, popAll, stack } = useNav();

  const go = (fn: () => void) => {
    setMenuOpen(false);
    fn();
  };

  const onIdeaBank = stack.some((r) => r.name === 'ideaBank');
  const onSettings = stack.some((r) => r.name.startsWith('settings'));
  const onToday = !onIdeaBank && !onSettings && pager === 0;
  const onOverview = !onIdeaBank && !onSettings && pager === 1;

  return (
    <div className="menu-overlay">
      <div className="menu-brand">Signal</div>
      <nav>
        <button
          type="button"
          className={`menu-link${onToday ? ' active' : ''}`}
          onClick={() =>
            go(() => {
              popAll();
              setPager(0);
            })
          }
        >
          Today
        </button>
        <button
          type="button"
          className={`menu-link${onOverview ? ' active' : ''}`}
          onClick={() =>
            go(() => {
              popAll();
              setPager(1);
            })
          }
        >
          Overview
        </button>
        <button
          type="button"
          className={`menu-link${onIdeaBank ? ' active' : ''}`}
          onClick={() =>
            go(() => {
              popAll();
              push({ name: 'ideaBank' });
            })
          }
        >
          Idea bank
        </button>
        <button
          type="button"
          className={`menu-link${onSettings ? ' active' : ''}`}
          onClick={() =>
            go(() => {
              popAll();
              push({ name: 'settings' });
            })
          }
        >
          Settings
        </button>
      </nav>

      <div className="menu-words">
        one topic at a time
        <br />
        no scheduling
        <br />
        no hosting
        <br />
        just the plan
      </div>

      <button type="button" className="menu-back" onClick={() => setMenuOpen(false)}>
        <BackGlyph /> back
      </button>
    </div>
  );
};
