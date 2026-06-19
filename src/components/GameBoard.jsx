import React, { useRef, useCallback } from 'react';
import Snake from './Snake';
import Food from './Food';

const SWIPE_THRESHOLD = 25; // minimum px movement to register as a swipe

/**
 * GameBoard
 * Renders the playable grid (snake + food) and all overlays:
 * idle "Start" screen, paused screen, and game-over screen.
 * Also owns touch handlers so the whole board is swipeable on mobile.
 */
function GameBoard({
  snake,
  food,
  status,
  score,
  highScore,
  onStart,
  onSwipe,
}) {
  const touchStartRef = useRef(null);

  const handleTouchStart = useCallback((event) => {
    const touch = event.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  }, []);

  const handleTouchEnd = useCallback(
    (event) => {
      if (!touchStartRef.current) return;
      const touch = event.changedTouches[0];
      const deltaX = touch.clientX - touchStartRef.current.x;
      const deltaY = touch.clientY - touchStartRef.current.y;
      touchStartRef.current = null;

      if (Math.abs(deltaX) < SWIPE_THRESHOLD && Math.abs(deltaY) < SWIPE_THRESHOLD) {
        return; // too small to count as an intentional swipe
      }

      if (Math.abs(deltaX) > Math.abs(deltaY)) {
        onSwipe(deltaX > 0 ? { x: 1, y: 0 } : { x: -1, y: 0 });
      } else {
        onSwipe(deltaY > 0 ? { x: 0, y: 1 } : { x: 0, y: -1 });
      }
    },
    [onSwipe]
  );

  return (
    <div
      className="game-board"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <Snake segments={snake} />
      <Food position={food} />

      {status === 'idle' && (
        <div className="overlay">
          <h2 className="overlay-title">🐍 Snake</h2>
          <p className="overlay-text">
            Use Arrow Keys / WASD or swipe to move.
          </p>
          <button className="primary-btn" onClick={onStart}>
            Start Game
          </button>
        </div>
      )}

      {status === 'paused' && (
        <div className="overlay">
          <h2 className="overlay-title">Paused</h2>
          <p className="overlay-text">Press Space or the ▶ button to resume.</p>
        </div>
      )}

      {status === 'gameover' && (
        <div className="overlay overlay-gameover">
          <h2 className="overlay-title">Game Over</h2>
          <p className="overlay-text">
            Final Score: <strong>{score}</strong>
          </p>
          {score >= highScore && score > 0 && (
            <p className="overlay-highscore">🏆 New High Score!</p>
          )}
          <button className="primary-btn" onClick={onStart}>
            Restart Game
          </button>
        </div>
      )}
    </div>
  );
}

export default GameBoard;
