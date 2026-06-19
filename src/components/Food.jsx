import React from 'react';
import { GRID_SIZE } from '../hooks/useSnakeGame';

/**
 * Food
 * Renders the food item at its grid position with a subtle pulse animation
 * (defined in styles.css) to make it pop visually against the board.
 */
function Food({ position }) {
  const cellPercent = 100 / GRID_SIZE;
  const style = {
    left: `${position.x * cellPercent}%`,
    top: `${position.y * cellPercent}%`,
    width: `${cellPercent}%`,
    height: `${cellPercent}%`,
  };

  return <div className="food" style={style} />;
}

export default React.memo(Food);
