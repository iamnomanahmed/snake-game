import React, { useState, useCallback, useEffect } from 'react';
import GameBoard from './components/GameBoard';
import HUD from './components/HUD';
import useSnakeGame from './hooks/useSnakeGame';

const THEME_KEY = 'snake-game-theme';

function App() {
  const {
    snake,
    food,
    score,
    highScore,
    status,
    startGame,
    togglePause,
    changeDirection,
  } = useSnakeGame();

  const [theme, setTheme] = useState(
    () => localStorage.getItem(THEME_KEY) || 'dark'
  );

  // Apply the theme to the root element and persist it.
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  // Swipe gesture from the board, or tap from the on-screen D-pad.
  const handleDirectionInput = useCallback(
    (direction) => {
      if (status === 'playing') {
        changeDirection(direction);
      }
    },
    [status, changeDirection]
  );

  return (
    <div className="app">
      <div className="game-container">
        <HUD
          score={score}
          highScore={highScore}
          status={status}
          onTogglePause={togglePause}
          theme={theme}
          onToggleTheme={toggleTheme}
        />

        <GameBoard
          snake={snake}
          food={food}
          status={status}
          score={score}
          highScore={highScore}
          onStart={startGame}
          onSwipe={handleDirectionInput}
        />

        {/* On-screen D-pad: always available, primarily for mobile/touch */}
        <div className="dpad" aria-label="Touch controls">
          <button
            className="dpad-btn dpad-up"
            onClick={() => handleDirectionInput({ x: 0, y: -1 })}
            aria-label="Move up"
          >
            ▲
          </button>
          <button
            className="dpad-btn dpad-left"
            onClick={() => handleDirectionInput({ x: -1, y: 0 })}
            aria-label="Move left"
          >
            ◀
          </button>
          <button
            className="dpad-btn dpad-right"
            onClick={() => handleDirectionInput({ x: 1, y: 0 })}
            aria-label="Move right"
          >
            ▶
          </button>
          <button
            className="dpad-btn dpad-down"
            onClick={() => handleDirectionInput({ x: 0, y: 1 })}
            aria-label="Move down"
          >
            ▼
          </button>
        </div>

        <p className="hint-text">
          Arrow Keys / WASD to move &middot; Space to pause &middot; Swipe on
          mobile
        </p>
      </div>
    </div>
  );
}

export default App;
