import React from 'react';
import { GRID_SIZE } from '../hooks/useSnakeGame';

/**
 * Snake
 * Renders each segment of the snake as an absolutely-positioned cell
 * inside the grid. The head gets a distinct style + eyes for visual polish.
 */
function Snake({ segments }) {
  const cellPercent = 100 / GRID_SIZE;

  return (
    <>
      {segments.map((segment, index) => {
        const isHead = index === 0;
        const style = {
          left: `${segment.x * cellPercent}%`,
          top: `${segment.y * cellPercent}%`,
          width: `${cellPercent}%`,
          height: `${cellPercent}%`,
        };

        return (
          <div
            key={index === 0 ? 'head' : `${segment.x}-${segment.y}-${index}`}
            className={`snake-segment ${isHead ? 'snake-head' : 'snake-body'}`}
            style={style}
          >
            {isHead && (
              <>
                <span className="snake-eye snake-eye-left" />
                <span className="snake-eye snake-eye-right" />
              </>
            )}
          </div>
        );
      })}
    </>
  );
}

export default React.memo(Snake);
