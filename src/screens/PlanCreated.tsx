import { useNav } from '../nav';
import { Check } from '../components/ui';

export const PlanCreated = ({
  pieceId,
  taskCount,
  platformCount,
  firstTask,
  batchCount,
}: {
  pieceId: string;
  taskCount: number;
  platformCount: number;
  firstTask: string;
  batchCount?: number;
}) => {
  const { popAll, replace, setPager } = useNav();
  const isBatch = (batchCount ?? 0) > 1;

  return (
    <div className="screen push">
      <div className="statusbar">
        <span>9:41</span>
        <span className="sb-right">●●●</span>
      </div>
      <div className="confirm-center">
        <div className="big-check">
          <Check size={30} />
        </div>
        <h1 className="h-screen">{isBatch ? `${batchCount} plans created.` : 'Plan created.'}</h1>
        <p className="sub" style={{ fontSize: 16, maxWidth: 260 }}>
          {taskCount} tasks across {platformCount} platform
          {platformCount === 1 ? '' : 's'}, film once.
        </p>
        <p className="sub" style={{ maxWidth: 260 }}>
          First task: <strong style={{ color: 'var(--ink)' }}>{firstTask}</strong>
        </p>

        <div style={{ width: '100%', maxWidth: 300, marginTop: 30 }}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => replace({ name: 'piece', pieceId })}
          >
            {isBatch ? 'View first piece' : 'View piece'}
          </button>
          <button
            type="button"
            className="btn"
            style={{ color: 'var(--ink-soft)', fontWeight: 500 }}
            onClick={() => {
              popAll();
              setPager(0);
            }}
          >
            Back to Today
          </button>
        </div>
      </div>
    </div>
  );
};
