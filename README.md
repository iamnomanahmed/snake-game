# React Snake Game

A complete, self-contained classic Snake game built with React (functional
components + hooks only — no external game engines or libraries).

## Setup

```bash
npm install
npm start
```

The app opens automatically at http://localhost:3000.

## Controls

- **Desktop:** Arrow Keys or `WASD` to move, `Space` to pause/resume.
- **Mobile:** Swipe on the board, or use the on-screen D-pad buttons.

## Features

- 20x20 grid, smooth CSS-transition movement
- Score (+10 per food) and persistent high score (`localStorage`)
- Speed increases every 50 points (capped at a minimum interval)
- Sound effects for eating food and game over (generated via WebAudio,
  no audio files needed)
- Pause / Resume
- Light / Dark theme toggle (persisted)
- Fully responsive — playable on desktop and mobile

## Project structure

```
src/
  components/
    GameBoard.jsx   # grid, overlays, swipe handling
    Snake.jsx       # renders snake segments
    Food.jsx        # renders food cell
    HUD.jsx         # score / high score / pause / theme controls
  hooks/
    useSnakeGame.js # all game state + logic (movement, collisions, loop)
  App.jsx           # wires everything together, on-screen D-pad
  styles.css        # theming, layout, animations
  index.js          # React DOM entry point
```

## Build for production

```bash
npm run build
```
