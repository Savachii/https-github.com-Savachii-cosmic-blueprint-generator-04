import { useEffect, useRef } from 'react';
import { StoreProvider, useStore } from './store/store';
import { NavProvider, useNav, type Route } from './nav';
import { Onboarding } from './screens/Onboarding';
import { Today } from './screens/Today';
import { Overview } from './screens/Overview';
import { PieceDetail } from './screens/PieceDetail';
import { EditPiece } from './screens/EditPiece';
import { QuickCapture } from './screens/QuickCapture';
import { PlanThis } from './screens/PlanThis';
import { PlanCreated } from './screens/PlanCreated';
import { IdeaBank } from './screens/IdeaBank';
import { Menu } from './screens/Menu';
import { History } from './screens/History';
import {
  SettingsAccount,
  SettingsAppearance,
  SettingsIndex,
  SettingsNotifications,
  SettingsPersona,
  SettingsPlatforms,
  SettingsVoice,
} from './screens/Settings';
import { Check, MenuGlyph } from './components/ui';

const ThemeSync = () => {
  const { state } = useStore();
  const mode = state.settings.appearance;
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const dark = mode === 'dark' || (mode === 'system' && mq.matches);
      document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    };
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [mode]);
  return null;
};

const StackScreen = ({ route }: { route: Route }) => {
  switch (route.name) {
    case 'piece':
      return <PieceDetail pieceId={route.pieceId} />;
    case 'editPiece':
      return <EditPiece pieceId={route.pieceId} />;
    case 'planThis':
      return (
        <PlanThis
          ideaId={route.ideaId}
          topic={route.topic}
          batchIds={route.batchIds}
          day={route.day}
        />
      );
    case 'planCreated':
      return (
        <PlanCreated
          pieceId={route.pieceId}
          taskCount={route.taskCount}
          platformCount={route.platformCount}
          firstTask={route.firstTask}
          batchCount={route.batchCount}
        />
      );
    case 'ideaBank':
      return <IdeaBank />;
    case 'history':
      return <History />;
    case 'settings':
      return <SettingsIndex />;
    case 'settings.persona':
      return <SettingsPersona />;
    case 'settings.voice':
      return <SettingsVoice />;
    case 'settings.platforms':
      return <SettingsPlatforms />;
    case 'settings.notifications':
      return <SettingsNotifications />;
    case 'settings.appearance':
      return <SettingsAppearance />;
    case 'settings.account':
      return <SettingsAccount />;
    default:
      return null;
  }
};

const Main = () => {
  const { state } = useStore();
  const {
    stack,
    pager,
    setPager,
    menuOpen,
    setMenuOpen,
    captureOpen,
    toasts,
    dismissToast,
  } = useNav();
  const touchX = useRef<number | null>(null);

  if (!state.settings.onboarded) {
    return <Onboarding />;
  }

  const onTouchStart = (e: React.TouchEvent) => {
    touchX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    if (Math.abs(dx) > 64) {
      if (dx < 0 && pager === 0) setPager(1);
      if (dx > 0 && pager === 1) setPager(0);
    }
    touchX.current = null;
  };

  return (
    <>
      {/* Pager: Today ↔ Overview */}
      <div className="screen" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        <div className="statusbar">
          <span>9:41</span>
          <span className="sb-right">●●●</span>
        </div>
        <div className="appbar">
          <button
            type="button"
            className="iconbtn"
            aria-label="Menu"
            onClick={() => setMenuOpen(true)}
          >
            <MenuGlyph />
          </button>
          <span style={{ flex: 1 }} />
          <button
            type="button"
            className="iconbtn"
            aria-label={pager === 0 ? 'Go to Overview' : 'Go to Today'}
            onClick={() => setPager(pager === 0 ? 1 : 0)}
          >
            <span className="pager-dots">
              <span className={pager === 0 ? 'on' : ''} />
              <span className={pager === 1 ? 'on' : ''} />
            </span>
          </button>
        </div>
        {pager === 0 ? <Today /> : <Overview />}
      </div>

      {/* Pushed stack */}
      {stack.map((route, i) => (
        <StackScreen key={`${route.name}_${i}`} route={route} />
      ))}

      {/* Overlays */}
      {menuOpen && <Menu />}
      {captureOpen && <QuickCapture />}

      {/* Toasts */}
      {toasts.length > 0 && (
        <div className="toast-wrap">
          {toasts.map((t) => (
            <div className="toast" key={t.id} onClick={() => dismissToast(t.id)}>
              <span className="toast-check">
                <Check size={11} />
              </span>
              {t.text}
              {t.action && (
                <button
                  type="button"
                  className="toast-action"
                  onClick={(e) => {
                    e.stopPropagation();
                    t.action!.run();
                    dismissToast(t.id);
                  }}
                >
                  {t.action.label}
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </>
  );
};

const App = () => (
  <StoreProvider>
    <NavProvider>
      <ThemeSync />
      <div className="board">
        <div className="phone">
          <Main />
        </div>
      </div>
    </NavProvider>
  </StoreProvider>
);

export default App;
