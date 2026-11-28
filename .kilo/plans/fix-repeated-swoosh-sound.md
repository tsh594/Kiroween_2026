# Fix Repeated Cymbal/Swoosh Sound on Question 1

## Problem
In `GameScreen.tsx` (lines 17-21), a `useEffect` with dependency array `[game.currentCard, game.phase, sound]` calls `sound.playCardSwoosh()` whenever `game.timer` ticks down (every second). This causes the white-noise cymbal sound to play repeatedly every second on Question 1.

**Root cause:** The `sound` object is in the dependency array. When `game.timer` ticks down every second, it triggers a re-render, and since `sound` is in the dependency array, the effect re-fires.

**Correct behavior:** The swoosh sound should only play once when:
1. Starting a new game via `handleStart` (line 40)
2. Starting a practice replay via `handlePlayAgain` (line 54)

Both already call `sound.playCardSwoosh()` explicitly.

## Plan

### 1. Fix `GameScreen.tsx` (lines 17-21)
Remove the problematic `useEffect` entirely since `handleStart` and `handlePlayAlready` already call `sound.playCardSwoosh()` once at game start.

### 2. Fix `useSound.ts`
Wrap the return object in `useMemo` to provide a stable reference across renders, preventing unnecessary re-renders of components that depend on `sound`.

## Implementation Tasks

1. **Edit `src/client/components/GameScreen.tsx`**
   - Remove lines 17-21 (the `useEffect` that calls `sound.playCardSwoosh()`)
   - Keep the `useEffect` at lines 23-35 for correct/wrong sounds (that one is correct)

2. **Edit `src/client/hooks/useSound.ts`**
   - Import `useMemo` from React
   - Wrap the return object with `useMemo` for stable reference

## Validation
- Run `npm run test:types` - zero TypeScript errors
- Run `npm test` - all 26 tests pass
- Run `npm run build` - build completes successfully

## Files to Modify
1. `src/client/components/GameScreen.tsx` - remove lines 17-21
2. `src/client/hooks/useSound.ts` - add useMemo wrapper