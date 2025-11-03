# Neon Noughts and Crosses

A small, component-driven web implementation of Noughts and Crosses (Tic‑Tac‑Toe) built with Next.js, TypeScript and Tailwind CSS.

This repository contains the app UI components, game logic, small unit tests and some developer tooling to run and test the project locally.

## Key features

- Built with Next.js (app router) and React + TypeScript
- Tailwind CSS for styling and a set of small reusable UI components in `src/app/components/ui`
- Game-specific components and logic under `src/app/components/game` and `src/lib`
- Unit tests with Jest for core game logic

## Tech stack

- Next.js 15
- React 18
- TypeScript
- Tailwind CSS
- Jest for testing

## Quick start

Requirements
- Node.js 18+ (recommended)
- npm (or a compatible package manager)

Install dependencies

```bash
npm install
```

Run the development server (uses port 9002 by default)

```bash
npm run dev
```

Build and run production

```bash
npm run build
npm run start
```

Useful scripts (from `package.json`)

- `dev`: Run Next.js in development with turbopack (port 9002)
- `build`: Build the production app
- `start`: Start the built app
- `lint`: Run Next.js linter
- `typecheck`: Run TypeScript typecheck
- `test`: Run Jest tests
- `test:watch`: Run Jest in watch mode

Run tests

```bash
npm test
```

Run typecheck and lint

```bash
npm run typecheck
npm run lint
```

## Project layout (important files)

- `src/app` — Next.js app entry, pages and global styles
- `src/app/components/game` — game UI (squares, confetti, etc.)
- `src/app/components/ui` — shared UI primitives and components
- `src/lib` — game logic and utilities (unit tests live alongside)



