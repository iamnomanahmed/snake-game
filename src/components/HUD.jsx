import React from 'react';

/**
 * HUD (Heads-Up Display)
 * Shows current score, high score, and contextual controls
 * (pause/resume + theme toggle) above the game board.
 */
function HUD({ score, highScore, status, onTogglePause, theme, onToggleTheme }) {
  return (
    <div className="hud">
      <div className="hud-scores">
        <div className="hud-score-box">
          <span className="hud-label">Score</span>
          <span className="hud-value">{score}</span>
        </div>
        <div className="hud-score-box">
          <span className="hud-label">High Score</span>
          <span className="hud-value">{highScore}</span>
        </div>
      </div>

      <div className="hud-actions">
        {(status === 'playing' || status === 'paused') && (
          <button className="icon-btn" onClick={onTogglePause} aria-label="Pause or resume">
            {status === 'playing' ? '⏸' : '▶'}
          </button>
        )}
        <button className="icon-btn" onClick={onToggleTheme} aria-label="Toggle theme">
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>
      </div>
    </div>
  );
}

export default HUD;
