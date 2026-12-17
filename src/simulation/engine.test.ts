import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createInitialSimulationState,
  startFeeding,
  pauseFeeding,
  resumeFeeding,
  returnToDock,
  resetSimulation,
  stepSimulation,
  TOTAL_STATIONS,
} from './engine';

test('initial state starts docked at reservoir station with empty history', () => {
  const state = createInitialSimulationState();
  assert.equal(state.status, 'docked');
  assert.equal(state.stationsCompleted, 0);
  assert.equal(state.totalCycles, 0);
  assert.equal(state.history.length, 0);
});

test('startFeeding loads hopper from reservoir when low and then navigates track', () => {
  let state = createInitialSimulationState();
  state = startFeeding(state);
  assert.equal(state.status, 'loading');
  assert.equal(state.isLoadingFeedActive, true);

  // Advance 2.2s in 0.1s steps to finish loading
  for (let i = 0; i < 22; i++) {
    state = stepSimulation(state, 0.1);
  }
  assert.equal(state.status, 'navigating');
  assert.equal(state.hopperLevelPct, 100);
  assert.equal(state.isLoadingFeedActive, false);
});

test('robot completes full 8-station feeding cycle and returns to dock', () => {
  let state = startFeeding(createInitialSimulationState());
  const startHopper = 100;

  // Run enough simulated seconds (up to 60s in 0.1s increments)
  for (let i = 0; i < 600; i++) {
    state = stepSimulation(state, 0.1);
    if (state.status === 'docked' && state.totalCycles === 1) {
      break;
    }
  }

  assert.equal(state.status, 'docked');
  assert.equal(state.totalCycles, 1);
  assert.equal(state.stationsCompleted, TOTAL_STATIONS);
  assert.equal(state.history.length, TOTAL_STATIONS);
  assert.ok(state.hopperLevelPct < startHopper);
  assert.ok(state.troughLevels.every((level) => level > 50));
});

test('pause, resume, returnToDock, and resetSimulation behave deterministically', () => {
  let state = startFeeding(createInitialSimulationState());
  for (let i = 0; i < 35; i++) {
    state = stepSimulation(state, 0.1);
  }
  assert.equal(state.status, 'navigating');
  const pausedPos = { x: state.x, z: state.z };

  state = pauseFeeding(state);
  assert.equal(state.status, 'paused');
  state = stepSimulation(state, 0.1);
  assert.equal(state.x, pausedPos.x);
  assert.equal(state.z, pausedPos.z);

  state = resumeFeeding(state);
  assert.equal(state.status, 'navigating');

  state = returnToDock(state);
  assert.equal(state.status, 'returning');

  state = resetSimulation();
  assert.equal(state.status, 'docked');
  assert.equal(state.totalCycles, 0);
});

test('feeding station waypoints align cleanly beside north and south troughs', () => {
  const state = startFeeding(createInitialSimulationState());
  assert.equal(state.status, 'loading');

  // Step through a full cycle and record positions whenever dispensing becomes active
  let s = state;
  const northDispenseZs: number[] = [];
  const southDispenseZs: number[] = [];
  for (let i = 0; i < 600; i++) {
    s = stepSimulation(s, 0.1);
    if (s.isDispensingActive && s.currentStation !== null) {
      if (s.currentStation <= 4) northDispenseZs.push(Number(s.z.toFixed(2)));
      else southDispenseZs.push(Number(s.z.toFixed(2)));
    }
    if (s.status === 'docked' && s.totalCycles === 1) break;
  }

  assert.ok(northDispenseZs.length > 0);
  assert.ok(southDispenseZs.length > 0);
  assert.ok(northDispenseZs.every((z) => Math.abs(z - -1.62) < 0.05));
  assert.ok(southDispenseZs.every((z) => Math.abs(z - 1.62) < 0.05));
  assert.equal(s.history[0]?.dispensedKg, 9.0);
});
