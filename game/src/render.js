// Canvas drawing: the rooftop at dusk, the two fighters drawn in code, hit
// sparks, health bars, the timer, round pips and banners. The stage stays
// muted so the fighters stay in front.
import { CANVAS_H, CANVAS_W, COLORS, FLOOR_Y, MAX_HEALTH } from './config.js';
import { PHASE_FIGHT, PHASE_INTRO, PHASE_KO, PHASE_MATCH_END } from './rounds.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_FIGHT = 'fight';
export const SCREEN_END = 'end';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  canvas.width = CANVAS_W;
  canvas.height = CANVAS_H;

  function drawStage() {
    const sky = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
    sky.addColorStop(0, COLORS.skyTop);
    sky.addColorStop(0.55, COLORS.skyMid);
    sky.addColorStop(1, COLORS.skyLow);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, CANVAS_W, FLOOR_Y + 4);

    // Low sun.
    ctx.fillStyle = COLORS.sun;
    ctx.beginPath();
    ctx.arc(1010, 470, 54, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(232,165,107,0.25)';
    ctx.beginPath();
    ctx.arc(1010, 470, 78, 0, Math.PI * 2);
    ctx.fill();

    // Far skyline, then a nearer one.
    ctx.fillStyle = COLORS.skylineFar;
    skyline([0, 210, 90, 320, 150, 260, 230, 360, 300, 290, 380, 420, 470, 330, 560, 390, 650, 300, 740, 380, 830, 320, 920, 400, 1010, 330, 1100, 390, 1190, 340, 1280, 380]);
    ctx.fillStyle = COLORS.skylineNear;
    skyline([0, 330, 120, 430, 210, 380, 330, 470, 430, 400, 540, 480, 660, 420, 780, 490, 900, 440, 1020, 500, 1140, 450, 1280, 490]);

    // Water tanks and laundry lines on the roof behind the fight.
    ctx.fillStyle = COLORS.tank;
    ctx.fillRect(90, FLOOR_Y - 120, 70, 120);
    ctx.beginPath();
    ctx.ellipse(125, FLOOR_Y - 120, 35, 12, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(1120, FLOOR_Y - 100, 60, 100);
    ctx.beginPath();
    ctx.ellipse(1150, FLOOR_Y - 100, 30, 10, 0, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = COLORS.line;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(190, FLOOR_Y - 150);
    ctx.quadraticCurveTo(320, FLOOR_Y - 128, 450, FLOOR_Y - 150);
    ctx.stroke();
    ctx.fillStyle = COLORS.clothA;
    ctx.fillRect(240, FLOOR_Y - 140, 26, 34);
    ctx.fillStyle = COLORS.clothB;
    ctx.fillRect(290, FLOOR_Y - 136, 22, 30);
    ctx.fillStyle = COLORS.clothC;
    ctx.fillRect(330, FLOOR_Y - 138, 24, 32);
    ctx.beginPath();
    ctx.moveTo(760, FLOOR_Y - 140);
    ctx.quadraticCurveTo(880, FLOOR_Y - 120, 1000, FLOOR_Y - 140);
    ctx.stroke();
    ctx.fillStyle = COLORS.clothB;
    ctx.fillRect(820, FLOOR_Y - 130, 24, 30);
    ctx.fillStyle = COLORS.clothA;
    ctx.fillRect(880, FLOOR_Y - 128, 26, 32);

    // The roof floor and its front edge.
    ctx.fillStyle = COLORS.roof;
    ctx.fillRect(0, FLOOR_Y, CANVAS_W, CANVAS_H - FLOOR_Y);
    ctx.fillStyle = COLORS.roofEdge;
    ctx.fillRect(0, FLOOR_Y, CANVAS_W, 6);
    ctx.strokeStyle = COLORS.roofLine;
    ctx.lineWidth = 2;
    for (let x = 60; x < CANVAS_W; x += 130) {
      ctx.beginPath();
      ctx.moveTo(x, FLOOR_Y + 22);
      ctx.lineTo(x + 40, FLOOR_Y + 22);
      ctx.stroke();
    }
    // Parapet at the back of the roof.
    ctx.fillStyle = COLORS.roofEdge;
    ctx.fillRect(0, FLOOR_Y - 14, CANVAS_W, 14);
  }

  function skyline(points) {
    ctx.beginPath();
    ctx.moveTo(0, FLOOR_Y);
    for (let i = 0; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
    ctx.lineTo(CANVAS_W, FLOOR_Y);
    ctx.closePath();
    ctx.fill();
  }

  function drawFighter(f) {
    const crouch = f.crouching || f.state === 'down';
    const h = crouch ? f.crouchHeight : f.height;
    const x = f.x;
    const y = f.y;
    ctx.save();
    if (f.flash > 0 && f.flash % 2 === 0) ctx.globalAlpha = 0.45;

    // Shadow.
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(x, FLOOR_Y + 8, f.width * 0.7, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    if (f.id === 'sari') drawSari(f, x, y, h);
    else drawBimo(f, x, y, h);

    // Guard flash ring while blocking a hit.
    if (f.guardFlash > 0) {
      ctx.strokeStyle = COLORS.guard;
      ctx.lineWidth = 4;
      ctx.globalAlpha = 0.6 + 0.4 * Math.sin(f.guardFlash);
      ctx.beginPath();
      ctx.arc(x, y - h / 2, f.width * 0.75, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  function drawSari(f, x, y, h) {
    const dir = f.facing;
    const bob = f.state === 'walk' ? Math.sin(f.stateFrame * 0.5) * 3 : 0;
    const top = y - h + bob;
    // Legs: long dress split, or tucked when crouched.
    ctx.fillStyle = COLORS.sariDress;
    if (f.state === 'down') {
      ctx.fillRect(x - 70, y - 26, 140, 22);
    } else if (f.crouching) {
      ctx.fillRect(x - 24, y - 52, 48, 48);
    } else {
      ctx.fillRect(x - 16, top + 78, 14, y - top - 78);
      ctx.fillRect(x + 4, top + 78, 14, y - top - 78);
    }
    // Torso and arms.
    ctx.fillRect(x - 15, top + 34, 30, 48);
    // Head with yellow scarf.
    ctx.fillStyle = COLORS.sariSkin;
    ctx.beginPath();
    ctx.arc(x, top + 18, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = COLORS.sariScarf;
    ctx.beginPath();
    ctx.arc(x, top + 14, 16, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(x - 16, top + 8, 8, 26);
    // The broom: held across the body, sweeping forward on attacks.
    const swing = f.state === 'attack' ? attackSwing(f) : 0;
    const bx = x + dir * 30;
    const by = top + 58;
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(dir * (0.5 + swing));
    ctx.strokeStyle = COLORS.sariBroom;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-dir * 66, 0);
    ctx.lineTo(dir * 66, 0);
    ctx.stroke();
    ctx.fillStyle = COLORS.sariBristle;
    ctx.beginPath();
    ctx.moveTo(dir * 66, -12);
    ctx.lineTo(dir * 96, -4);
    ctx.lineTo(dir * 96, 10);
    ctx.lineTo(dir * 66, 12);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    // Attack arm reaching with the broom.
    ctx.fillStyle = COLORS.sariDress;
    ctx.fillRect(x + (dir > 0 ? 8 : -26), top + 40, 18, 10);
  }

  function attackSwing(f) {
    if (!f.moveKey) return 0;
    // The jab thrusts the broom out level; the overhead winds up then swings down.
    if (f.moveKey === 'jab') return f.moveFrame < 5 ? -0.2 : -0.45;
    if (f.moveKey === 'heavy') return f.moveFrame < 14 ? -0.9 : 0.9;
    return 0.7;
  }

  function drawBimo(f, x, y, h) {
    const dir = f.facing;
    const bob = f.state === 'walk' ? Math.sin(f.stateFrame * 0.6) * 2 : 0;
    const top = y - h + bob;
    if (f.state === 'down') {
      // Knocked flat, barrel on its side.
      ctx.fillStyle = COLORS.bimoBarrel;
      ctx.beginPath();
      ctx.ellipse(x, y - 18, 52, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = COLORS.bimoSkin;
      ctx.beginPath();
      ctx.arc(x + 58, y - 22, 14, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    // The barrel: a round body with hoops, the monk inside it.
    ctx.fillStyle = COLORS.bimoBarrel;
    ctx.beginPath();
    ctx.ellipse(x, y - 46, 46, 44, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = COLORS.bimoHoop;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(x, y - 66, 38, 12, 0, 0, Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(x, y - 26, 38, 12, 0, 0, Math.PI);
    ctx.stroke();
    // Head and shoulders above the barrel rim.
    ctx.fillStyle = COLORS.bimoRobe;
    ctx.fillRect(x - 20, top + 8, 40, 26);
    ctx.fillStyle = COLORS.bimoSkin;
    ctx.beginPath();
    ctx.arc(x, top + 6, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = COLORS.bimoRobe;
    ctx.beginPath();
    ctx.arc(x, top + 2, 16, Math.PI, 0);
    ctx.fill();
    // Fists: out front on attacks, tucked otherwise.
    const reach = f.state === 'attack' ? 26 : 8;
    ctx.fillStyle = COLORS.bimoSkin;
    ctx.beginPath();
    ctx.arc(x + dir * (34 + reach), top + 34, 11, 0, Math.PI * 2);
    ctx.fill();
    if (f.state === 'attack' && f.moveKey === 'heavy') {
      ctx.fillStyle = COLORS.bimoRobe;
      ctx.beginPath();
      ctx.arc(x + dir * 30, top + 30, 16, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawSparks(sparks) {
    for (const s of sparks) {
      const a = Math.min(1, s.life / 8);
      ctx.save();
      ctx.globalAlpha = a;
      if (s.kind === 'guard') {
        ctx.strokeStyle = COLORS.guard;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(s.x, s.y, 26 - s.life, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.fillStyle = s.kind === 'throw' ? '#ff9a4a' : COLORS.spark;
        for (let i = 0; i < 6; i += 1) {
          const ang = (i / 6) * Math.PI * 2 + s.life * 0.2;
          const r = 8 + (12 - s.life) * 2;
          ctx.beginPath();
          ctx.arc(s.x + Math.cos(ang) * r, s.y + Math.sin(ang) * r, 4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.beginPath();
        ctx.arc(s.x, s.y, 7, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawBars(match) {
    // P1 bar (left), timer (centre), P2 bar (right).
    bar(40, 28, 520, 26, match.p1.hp / MAX_HEALTH, COLORS.barP1, false);
    bar(720, 28, 520, 26, match.p2.hp / MAX_HEALTH, COLORS.barP2, true);
    ctx.fillStyle = COLORS.barBg;
    ctx.fillRect(608, 16, 64, 48);
    ctx.strokeStyle = COLORS.text;
    ctx.lineWidth = 2;
    ctx.strokeRect(608, 16, 64, 48);
    ctx.fillStyle = COLORS.text;
    ctx.font = 'bold 30px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(Math.ceil(match.timerFrames / 60)), 640, 42);

    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('SARI', 40, 76);
    ctx.textAlign = 'right';
    ctx.fillText('BIMO', 1240, 76);
    // Round pips under each name.
    pips(40, 100, match.p1.roundsWon, COLORS.barP1);
    pips(1240, 100, match.p2.roundsWon, COLORS.barP2, true);
  }

  function bar(x, y, w, h, frac, color, flip) {
    ctx.fillStyle = COLORS.barBg;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = color;
    const bw = Math.max(0, Math.round(w * frac));
    if (flip) ctx.fillRect(x + w - bw, y, bw, h);
    else ctx.fillRect(x, y, bw, h);
    ctx.strokeStyle = COLORS.text;
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, h);
    // White chip at the lost end, so a fresh hit reads at once.
    if (frac < 1) {
      ctx.fillStyle = COLORS.barChip;
      if (flip) ctx.fillRect(x, y, 6, h);
      else ctx.fillRect(x + w - 6, y, 6, h);
    }
  }

  function pips(x, y, won, color, right) {
    for (let i = 0; i < 2; i += 1) {
      ctx.beginPath();
      const px = right ? x - i * 26 : x + i * 26;
      ctx.arc(px, y, 8, 0, Math.PI * 2);
      ctx.fillStyle = i < won ? color : COLORS.barBg;
      ctx.fill();
      ctx.strokeStyle = COLORS.text;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  function drawBanner(text, sub) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(20,16,32,0.55)';
    ctx.fillRect(0, 250, CANVAS_W, 130);
    ctx.fillStyle = COLORS.text;
    ctx.font = 'bold 84px sans-serif';
    ctx.fillText(text, CANVAS_W / 2, 300);
    if (sub) {
      ctx.font = 'bold 26px sans-serif';
      ctx.fillStyle = COLORS.dim;
      ctx.fillText(sub, CANVAS_W / 2, 356);
    }
    ctx.restore();
  }

  function drawHint() {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = 'bold 19px sans-serif';
    ctx.fillStyle = COLORS.text;
    ctx.fillText('P1: A/D move  W jump  S block  F light  G heavy      P2: Arrows move/jump/block  K light  L heavy', CANVAS_W / 2, 688);
    ctx.font = '16px sans-serif';
    ctx.fillStyle = COLORS.dim;
    ctx.fillText('Light up close against a blocking foe throws. T toggles the training dummy. M mutes.', CANVAS_W / 2, 712);
    ctx.restore();
  }

  function drawTitle(match) {
    drawStage();
    drawFighter(match.p1);
    drawFighter(match.p2);
    drawBars(match);
    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(20,16,32,0.6)';
    ctx.fillRect(0, 150, CANVAS_W, 190);
    ctx.fillStyle = COLORS.text;
    ctx.font = 'bold 92px sans-serif';
    ctx.fillText('ROOFTOP RUMBLE', CANVAS_W / 2, 220);
    ctx.font = 'bold 30px sans-serif';
    ctx.fillStyle = COLORS.sariScarf;
    ctx.fillText('Sari the Sweeper  vs  Bimo the Barrel Monk', CANVAS_W / 2, 276);
    ctx.font = 'bold 24px sans-serif';
    ctx.fillStyle = COLORS.text;
    ctx.fillText('Best of 3 rounds - 60 seconds - Press Enter to fight', CANVAS_W / 2, 322);
    ctx.restore();
    drawHint();
  }

  function draw(match, screen, message) {
    ctx.save();
    if (match.shake > 0) {
      const s = match.shake;
      ctx.translate((Math.random() * 2 - 1) * s, (Math.random() * 2 - 1) * s);
    }
    drawStage();
    if (screen === SCREEN_TITLE) {
      ctx.restore();
      drawTitle(match);
      return;
    }
    drawFighter(match.p1);
    drawFighter(match.p2);
    drawSparks(match.sparks);
    drawBars(match);
    if (match.phase === PHASE_INTRO) {
      drawBanner(match.banner, 'First to 2 rounds takes the match');
    } else if (match.phase === PHASE_FIGHT && match.banner === 'FIGHT' && match.phaseFrame < 30) {
      drawBanner('FIGHT', null);
    } else if (match.phase === PHASE_KO) {
      const ko = match.roundWinner ? 'K.O.' : 'DRAW';
      drawBanner(ko, match.banner);
    } else if (match.phase === PHASE_MATCH_END) {
      drawBanner('K.O.', match.banner);
    }
    if (message) {
      ctx.textAlign = 'center';
      ctx.font = 'bold 22px sans-serif';
      ctx.fillStyle = COLORS.text;
      ctx.fillText(message, CANVAS_W / 2, 420);
    }
    if (match.phase === PHASE_MATCH_END) {
      ctx.textAlign = 'center';
      ctx.font = 'bold 22px sans-serif';
      ctx.fillStyle = COLORS.text;
      ctx.fillText('Press Enter to fight again', CANVAS_W / 2, 460);
    }
    drawHint();
    ctx.restore();
  }

  return { draw, SCREEN_TITLE, SCREEN_FIGHT, SCREEN_END };
}
