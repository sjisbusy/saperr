interface Props {
  status: 'won' | 'lost' | 'playing';
  onRestart: () => void;
  onClose: () => void;
}

export function GameOverModal({ status, onRestart, onClose }: Props) {
  if (status === 'playing') return null;

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.6)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: 'white',
          color: 'black',
          padding: '24px',
          borderRadius: '12px',
          minWidth: '260px',
          textAlign: 'center',
        }}
      >
        <h2>{status === 'won' ? '🎉 Вы победили!' : '💣 Вы проиграли'}</h2>
        <div
          style={{
            display: 'flex',
            gap: '12px',
            justifyContent: 'center',
            marginTop: '16px',
          }}
        >
          <button onClick={onRestart}>Играть снова</button>
          <button onClick={onClose}>Закрыть</button>
        </div>
      </div>
    </div>
  );
}
