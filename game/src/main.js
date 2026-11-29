// Boot and the one loop: input is read every frame, the match advances in
// fixed 1/60 s steps, and the renderer paints what is there. Screens: title,
// fight and match end.
//
// ?shot=faceoff|exchange|block|ko stages that scene instead of running the
// loop, paints it twice and sets window.__shotReady for a screenshot.
import { STEP } from './config.js';
import { createAudio } from './audio.js';
import { ACTION_CONFIRM, ACTION_DUMMY, ACTION_MUTE, clearPresses, createInput, playerInput, takeActions } from './input.js';
import { createMatch, PHASE_INTRO, PHASE_MATCH_END, startRound, stepMatch } from './rounds.js';
import { createRenderer, SCREEN_END, SCREEN_FIGHT, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const match = createMatch();
const renderer = createRenderer(canvas);
const audio = createAudio();
// Test handle: the play-test reads health, phase and round state through it.
window.__match = match;

function runShot(name) {
  const scene = stageShot(name, match);
  let painted = 0;
  function paint() {
    renderer.draw(match, scene.screen, null);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput();
  input.onKeyDown = () => audio.unlock();
  let screen = SCREEN_TITLE;
  let accumulator = 0;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function startFight() {
    match.round = 1;
    match.p1.roundsWon = 0;
    match.p2.roundsWon = 0;
    match.winner = null;
    startRound(match);
    screen = SCREEN_FIGHT;
    announce('Round 1. Sari versus Bimo.');
  }

  function step() {
    try {
      stepInner();
    } finally {
      // Edge presses are one step only, even when several steps run in a frame.
      clearPresses(input);
    }
  }

  function stepInner() {
    const actions = takeActions(input);
    if (actions & ACTION_MUTE) {
      const muted = audio.toggleMute();
      announce(muted ? 'Sound off.' : 'Sound on.');
    }
    if (actions & ACTION_DUMMY) {
      match.dummy = !match.dummy;
      announce(match.dummy ? 'Training dummy on: player 2 stands in.' : 'Training dummy off.');
    }
    if (actions & ACTION_CONFIRM && (screen === SCREEN_TITLE || screen === SCREEN_END)) {
      startFight();
      return;
    }
    if (screen !== SCREEN_FIGHT) return;
    const in1 = playerInput(input, 1, 'sari');
    const in2 = playerInput(input, 2, 'bimo');
    const events = stepMatch(match, in1, in2);
    for (const e of events) {
      if (e.type === 'hit') audio.hit(e.move && e.move.shake > 0);
      else if (e.type === 'block') audio.block();
      else if (e.type === 'throw') audio.throwSound();
      else if (e.type === 'ko') audio.ko();
    }
    if (match.phase === PHASE_INTRO && match.phaseFrame === 1) audio.round();
    if (match.phase === PHASE_MATCH_END && screen !== SCREEN_END) {
      screen = SCREEN_END;
      announce(`${match.winner ? match.winner.fullName : 'Nobody'} wins the match.`);
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    while (accumulator >= STEP) {
      step();
      accumulator -= STEP;
      if (screen === SCREEN_TITLE) {
        // The title idles behind the fighters: keep the loop cheap.
        accumulator = 0;
        break;
      }
    }
    renderer.draw(match, screen, match.dummy ? 'Training dummy on - T to turn off' : null);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) accumulator = 0;
  });

  announce('Rooftop Rumble. Press Enter to fight.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
