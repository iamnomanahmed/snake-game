import { useState, useRef, useCallback, useEffect } from 'react';

// ---- Game constants -------------------------------------------------------
export const GRID_SIZE = 20; // 20x20 grid
const INITIAL_SNAKE = [
  { x: 8, y: 10 },
  { x: 7, y: 10 },
  { x: 6, y: 10 },
];
const INITIAL_DIRECTION = { x: 1, y: 0 }; // moving right
const INITIAL_SPEED = 150; // ms per tick (lower = faster)
const MIN_SPEED = 60; // fastest the game is allowed to get
const SPEED_STEP = 5; // ms shaved off per speed-up threshold
const SCORE_PER_FOOD = 10;
const SPEED_UP_EVERY = 50; // increase speed every N points
const HIGH_SCORE_KEY = 'snake-game-high-score';

/**
 * Returns a random grid cell that is not currently occupied by the snake.
 */
function getRandomFoodPosition(snake) {
  const occupied = new Set(snake.map((seg) => `${seg.x},${seg.y}`));
  let position;
  do {
    position = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };
  } while (occupied.has(`${position.x},${position.y}`));
  return position;
}

/**
 * useSnakeGame
 * Encapsulates all game state + logic: movement, collisions, scoring,
 * speed scaling, persistence of high score, and game loop timing.
 * Components stay "dumb" and simply render what this hook returns.
 */
export default function useSnakeGame() {
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [food, setFood] = useState(() => getRandomFoodPosition(INITIAL_SNAKE));
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => {
    const stored = localStorage.getItem(HIGH_SCORE_KEY);
    return stored ? parseInt(stored, 10) : 0;
  });
  const [status, setStatus] = useState('idle'); // idle | playing | paused | gameover
  const [speed, setSpeed] = useState(INITIAL_SPEED);

  // Refs used inside the interval/effect to avoid stale closures and to
  // prevent the snake from reversing into itself within a single tick.
  const directionRef = useRef(INITIAL_DIRECTION);
  const nextDirectionRef = useRef(INITIAL_DIRECTION);
  const snakeRef = useRef(INITIAL_SNAKE);
  const statusRef = useRef('idle');

  // Keep refs in sync with state so the game loop always reads fresh values.
  useEffect(() => {
    snakeRef.current = snake;
  }, [snake]);
  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  // ---- Sound effects (generated via WebAudio, no external files) --------
  const audioCtxRef = useRef(null);
  const getAudioCtx = useCallback(() => {
    if (!audioCtxRef.current) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        audioCtxRef.current = new AudioContextClass();
      }
    }
    return audioCtxRef.current;
  }, []);

  const playTone = useCallback(
    (frequency, duration, type = 'sine', volume = 0.15) => {
      const ctx = getAudioCtx();
      if (!ctx) return;
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();
      oscillator.type = type;
      oscillator.frequency.value = frequency;
      gainNode.gain.value = volume;
      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);
      oscillator.start();
      gainNode.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
      oscillator.stop(ctx.currentTime + duration);
    },
    [getAudioCtx]
  );

  const playEatSound = useCallback(() => playTone(660, 0.12, 'square', 0.12), [playTone]);
  const playGameOverSound = useCallback(() => {
    playTone(220, 0.25, 'sawtooth', 0.15);
    setTimeout(() => playTone(140, 0.35, 'sawtooth', 0.15), 150);
  }, [playTone]);

  // ---- Direction handling -------------------------------------------------
  /**
   * Queues a new direction. Prevents the snake from reversing directly into
   * itself (e.g. moving right then immediately pressing left).
   */
  const changeDirection = useCallback((newDirection) => {
    const current = directionRef.current;
    const isOpposite =
      newDirection.x === -current.x && newDirection.y === -current.y;
    const isSame = newDirection.x === current.x && newDirection.y === current.y;
    if (isOpposite || isSame) return;
    nextDirectionRef.current = newDirection;
  }, []);

  // ---- Game controls -------------------------------------------------------
  const startGame = useCallback(() => {
    const freshSnake = INITIAL_SNAKE;
    setSnake(freshSnake);
    snakeRef.current = freshSnake;
    setFood(getRandomFoodPosition(freshSnake));
    setScore(0);
    setSpeed(INITIAL_SPEED);
    directionRef.current = INITIAL_DIRECTION;
    nextDirectionRef.current = INITIAL_DIRECTION;
    setStatus('playing');
  }, []);

  const togglePause = useCallback(() => {
    setStatus((prev) => {
      if (prev === 'playing') return 'paused';
      if (prev === 'paused') return 'playing';
      return prev;
    });
  }, []);

  // ---- Core tick: moves the snake one cell, handles collisions ----------
  const tick = useCallback(() => {
    directionRef.current = nextDirectionRef.current;
    const dir = directionRef.current;
    const currentSnake = snakeRef.current;
    const head = currentSnake[0];
    const newHead = { x: head.x + dir.x, y: head.y + dir.y };

    // Wall collision
    const hitWall =
      newHead.x < 0 ||
      newHead.x >= GRID_SIZE ||
      newHead.y < 0 ||
      newHead.y >= GRID_SIZE;

    // Self collision — check against every segment (skip the tail cell,
    // since it will move away unless we just ate food this tick).
    const hitSelf = currentSnake.some(
      (segment) => segment.x === newHead.x && segment.y === newHead.y
    );

    if (hitWall || hitSelf) {
      setStatus('gameover');
      playGameOverSound();
      setHighScore((prevHigh) => {
        const finalScore = score;
        if (finalScore > prevHigh) {
          localStorage.setItem(HIGH_SCORE_KEY, String(finalScore));
          return finalScore;
        }
        return prevHigh;
      });
      return;
    }

    const ateFood = newHead.x === food.x && newHead.y === food.y;
    const newSnake = [newHead, ...currentSnake];

    if (ateFood) {
      playEatSound();
      setScore((prevScore) => {
        const updated = prevScore + SCORE_PER_FOOD;
        // Speed up every SPEED_UP_EVERY points, down to a minimum interval.
        const speedLevel = Math.floor(updated / SPEED_UP_EVERY);
        setSpeed(Math.max(MIN_SPEED, INITIAL_SPEED - speedLevel * SPEED_STEP));
        return updated;
      });
      setFood(getRandomFoodPosition(newSnake));
      // Don't pop the tail -> snake grows by one segment.
    } else {
      newSnake.pop();
    }

    snakeRef.current = newSnake;
    setSnake(newSnake);
  }, [food, playEatSound, playGameOverSound, score]);

  // ---- Game loop using setInterval, re-armed whenever speed changes ------
  useEffect(() => {
    if (status !== 'playing') return undefined;
    const intervalId = setInterval(() => {
      tick();
    }, speed);
    return () => clearInterval(intervalId);
  }, [status, speed, tick]);

  // ---- Keyboard controls (Arrow keys + WASD) -----------------------------
  useEffect(() => {
    const handleKeyDown = (event) => {
      const key = event.key.toLowerCase();
      const keyMap = {
        arrowup: { x: 0, y: -1 },
        arrowdown: { x: 0, y: 1 },
        arrowleft: { x: -1, y: 0 },
        arrowright: { x: 1, y: 0 },
        w: { x: 0, y: -1 },
        s: { x: 0, y: 1 },
        a: { x: -1, y: 0 },
        d: { x: 1, y: 0 },
      };

      if (keyMap[key]) {
        event.preventDefault();
        if (statusRef.current === 'playing') {
          changeDirection(keyMap[key]);
        }
      }

      // Spacebar toggles pause/resume during play.
      if (key === ' ') {
        event.preventDefault();
        if (statusRef.current === 'playing' || statusRef.current === 'paused') {
          togglePause();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [changeDirection, togglePause]);

  return {
    snake,
    food,
    score,
    highScore,
    status,
    speed,
    startGame,
    togglePause,
    changeDirection,
  };
}
