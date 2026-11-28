// Gobble Dash — THE CHEF: the Dining Room boss (stage 4 only).
// One job: the finale's set-piece hunter. He is big, slow and loud — he
// patrols the long table, chases at a walk the turkey can outrun, and every
// few seconds he winds up (cleaver raised, "!" over his toque) and HURLS a
// cleaver at where the turkey WILL be (v11 lead aim — the blade is aimed at
// the turkey's predicted position and landing height, so jumping early no
// longer dodges it; a sprinting turkey still outruns a chase blade, and a
// grounded turkey must jump or dash as the blade arrives). Jump or dash and
// underneath you; stand still and it is dinner time. A cleaver counts as
// dodged when it genuinely threatens you (closes within ~200 px) and then
// whiffs — jumped, dashed, hidden, invulnerable, or simply out of its path.
// He CAN be beaten — once, per visit, by wit: dodge TWO of his cleavers in
// a single stage-4 visit and he trips over his own feet, stunned ~1.7 s
// with his toque in the air and stars round his head (CHEF OUTWITTED! +500),
// throwing nothing while he sits there dazed. He never throws at a turkey
// hidden in a haystack (he can't see it), and a gravy slide outruns his
// throws outright.
import {
  CHEF_CATCH_RANGE,
  CHEF_CHASE_SPEED,
  CHEF_DODGE_INTENT_RANGE,
  CHEF_LEAD_FACTOR,
  CHEF_PATROL_SPEED,
  CHEF_SPOT_RANGE,
  CHEF_STUN_FRAMES,
  CHEF_THROW_EVERY_FRAMES,
  CHEF_THROW_SPEED,
  CHEF_WINDUP_FRAMES,
  GRAVITY,
  GROUND_Y,
} from './config.js';

export class Chef {
  constructor() {
    this.active = false;
    this.reset(2000, 1);
    this.state = 'patrol';
    this.dir = -1;
    this.homeX = 2000;
    this.patrolRange = 320;
    this.throwTimer = 120;
    this.windupT = 0;
    this.exclaimT = 0;
    this.animT = 0;
    this.knives = [];
    this.throws = 0;
    this.dodges = 0;
    // v8: the outwit state. `outwitted` is once per stage-4 visit (reset
    // with everything else in reset()); `outwittedCount` is the run
    // total, for the debug handle. `stunT` counts the stun down.
    this.stunT = 0;
    this.outwitted = false;
    this.outwittedCount = 0;
  }

  reset(x, farmerMul) {
    this.x = x;
    this.y = GROUND_Y - 52;
    this.w = 58;
    this.h = 104;
    this.state = 'patrol';
    this.dir = -1;
    this.homeX = x;
    this.patrolRange = 320;
    this.throwTimer = 140;
    this.windupT = 0;
    this.exclaimT = 0;
    this.animT = 0;
    this.knives = [];
    this.throws = 0;
    this.dodges = 0;
    this.stunT = 0;
    this.outwitted = false;
    this.outwittedCount = 0;
    this.patrolSpeed = CHEF_PATROL_SPEED * (farmerMul || 1);
    this.chaseSpeed = CHEF_CHASE_SPEED * (farmerMul || 1);
  }

  // v8: CHEF OUTWITTED! The caller (main.js) trips him the moment the
  // turkey's second dodge of the visit lands. He sits down dazed for
  // CHEF_STUN_FRAMES: no moving, no winding up, no throwing, no
  // catching — a thrown cleaver already in the air keeps flying, so
  // nothing already dodged is undone. Returns false if he is already
  // stunned or already outwitted this visit, so the +500 can only ever
  // pay once per visit. A mid-wind-up trip cancels the wind-up.
  trip() {
    if (this.state === 'stunned' || this.outwitted) return false;
    this.outwitted = true;
    this.outwittedCount += 1;
    this.state = 'stunned';
    this.stunT = CHEF_STUN_FRAMES;
    this.windupT = 0;
    this.exclaimT = 0;
    return true;
  }

  canSee(turkey) {
    if (turkey.hidden) return false;
    return Math.abs(turkey.x - this.x) < CHEF_SPOT_RANGE;
  }

  // Returns events for the caller: 'windup' | 'throw' | 'caught' | 'hit' | null.
  update(turkey, level) {
    if (!this.active) return null;
    const dx = turkey.x - this.x;
    const dist = Math.abs(dx);
    let event = null;
    if (this.exclaimT > 0) this.exclaimT -= 1;

    // Thrown cleavers keep flying (and spinning) whatever he does next.
    for (const k of this.knives) {
      k.x += k.vx;
      k.rot += k.vr;
      k.life -= 1;
      const overlap =
        Math.abs(turkey.x - k.x) < 28 &&
        Math.abs(turkey.y - k.y) < 40;
      const side = Math.sign(k.x - turkey.x);
      // v10: THREAT — a cleaver that comes within ~200 px of the
      // turkey has genuinely threatened it, whatever the turkey does
      // next: jump, dash, hide, stand in emerge-grace, or simply move
      // out of its path. Latched the moment it happens (any turkey
      // state — grounded, airborne, hidden, invulnerable) and never
      // unlatched: the blade stays a threat until it settles. A blade
      // that never gets this close — one the turkey outran before it
      // closed, or one aimed at a jumped turkey that sails over a
      // grounded one that landed before it closed — counts nothing.
      if (
        !k.threatened &&
        Math.abs(k.x - turkey.x) <= CHEF_DODGE_INTENT_RANGE
      ) {
        k.threatened = true;
      }
      // v9: INTENT — a jump (onGround === false) or a dash
      // (dashFrames > 0) while this cleaver is closing within ~200 px
      // marks the blade as dodged-at. The mark is only ever set BEFORE
      // the blade passes the turkey (never after it has passed): a jump
      // once the blade is already past you is not a dodge of that
      // blade. A missing onGround field counts as grounded — a
      // malformed caller never grants intent. (v10: intent is now a
      // subset of the survival rule — a jump/dash within 200 px sets
      // intent AND threat — so the marking stays as the record of the
      // deliberate dodge, but the pay below no longer requires it.)
      if (
        !k.intent &&
        !k.passed &&
        Math.abs(k.x - turkey.x) <= CHEF_DODGE_INTENT_RANGE &&
        (turkey.onGround === false || (turkey.dashFrames || 0) > 0)
      ) {
        k.intent = true;
      }
      // v9: PASS — the blade has crossed the turkey's line. Tracked
      // across frames (k.lastSide), not within one frame: a dashing
      // turkey moves 11 px/frame against the blade's 6, so the
      // crossing is often driven by the turkey's own step, and a blade
      // overlapping an invulnerable turkey spends ~9 frames on top of
      // it — the sign flips inside the overlap window, where the old
      // same-frame check could never see it. That is exactly why v8
      // never counted a dash-through.
      if (
        !k.passed &&
        k.lastSide !== undefined &&
        k.lastSide !== 0 &&
        side !== 0 &&
        side !== k.lastSide
      ) {
        k.passed = true;
      }
      if (side !== 0) k.lastSide = side;
      if (overlap && turkey.invuln <= 0) {
        k.life = 0;
        k.hit = true;
        event = 'hit';
      } else if (
        // v10: SURVIVAL — a cleaver that THREATENED the turkey (came
        // within ~200 px) and then passed its line without hitting is
        // a DODGE, whatever the turkey did to survive it: jumped,
        // dashed, hid, stood in emerge-grace, or simply moved out of
        // its path. The v9 intent rule is a subset of this (a jump or
        // dash within 200 px sets intent AND threat), so the pay no
        // longer requires intent — the v9 cases all still count, and
        // the intent-free passes now count too. Kept: the no-hit
        // requirement (a mistimed move still pays nothing), once per
        // blade (k.counted), and the |dy| < 160 crossing geometry (a
        // full jump clears ~126 px). A blade that never came within
        // 200 px counts nothing here — it never threatened.
        !k.counted && !overlap && k.threatened && k.passed &&
        Math.abs(turkey.y - k.y) < 160
      ) {
        k.counted = true;
        this.dodges += 1;
      }
    }
    // v10: a threatened blade that LEAVES PLAY without hitting is also
    // a dodge — the turkey outran it (a dash or sprint faster than the
    // blade's 6 px/f) or it expired while the turkey stood clear of
    // its line. A blade that never threatened counts nothing when it
    // leaves (it flew far away from a turkey that outran it before it
    // closed), and a blade that hit never counts (k.hit). The |dy|
    // guard is the same crossing geometry as the pass path. The
    // removal test mirrors the filter below exactly (life <= 0 or out
    // of the level), so a blade can only ever settle once.
    for (const k of this.knives) {
      if (
        (k.life <= 0 || k.x <= 0 || k.x >= level.length) &&
        k.threatened && !k.counted && !k.hit &&
        Math.abs(turkey.y - k.y) < 160
      ) {
        k.counted = true;
        this.dodges += 1;
      }
    }
    this.knives = this.knives.filter((k) => k.life > 0 && k.x > 0 && k.x < level.length);

    if (this.state === 'stunned') {
      // v8: OUTWITTED — he sits there dazed, toque gone, stars circling.
      // He does not move, wind up, throw, or catch while the stun runs;
      // a cleaver already in the air keeps flying (handled above). When
      // the stun ends he shakes it off back to patrol with a breather
      // timer, and the turkey is long gone toward the window.
      this.stunT -= 1;
      if (this.stunT <= 0) {
        this.state = 'patrol';
        this.throwTimer = 90;
      }
    } else if (this.state === 'windup') {
      // Cleaver raised, shouting — the throw is coming, get moving.
      this.windupT -= 1;
      this.dir = Math.sign(dx) || 1;
      if (this.windupT <= 0) {
        // v7: the release distinguishes HIDDEN from merely FAR. The v5
        // fix's intent was "never throw at a turkey hidden in a
        // haystack" — but canSee() also returns false past the 800 px
        // spot range, so a dash-heavy turkey that cleared 800 px during
        // the 60-frame wind-up cancelled the second throw (v6: fastest
        // crossings met exactly one blade; the release range, not the
        // throw interval, was the binding constraint). A far-but-visible
        // turkey now gets the blade: it is aimed, it flies at 6 px/f
        // with a 300-frame life, and it is dodgeable by jump/dash — the
        // same fairness as the greeting throw. The geometry bounds it:
        // a wind-up only starts inside 920 px (chase-break), so at
        // release the turkey is at most ~1260 px out, inside the
        // blade's 1800 px reach. Hidden mid-wind-up still cancels.
        if (turkey.hidden) {
          this.state = 'patrol';
          this.throwTimer = 90;
        } else {
          this.state = 'chase';
          this.throwTimer = CHEF_THROW_EVERY_FRAMES;
          this.throws += 1;
          const dir = Math.sign(dx) || 1;
          // v11: PREDICTIVE (LEAD) AIM — aim at where the turkey WILL
          // be, not where it is. The lead point is turkey.x + turkey.vx
          // * (dist / bladeSpeed) * CHEF_LEAD_FACTOR (0.7), clamped to
          // the level bounds so the blade never targets off-stage; the
          // blade's HEIGHT is the turkey's predicted height at
          // intercept — a jump lasts ~43 frames and the flight is ~67+
          // frames from 400 px out, so a jumping turkey has landed by
          // then and the blade flies at ground level instead of at the
          // height the turkey happened to be at release (where it used
          // to sail harmlessly over a landed turkey and even count as
          // a free dodge). A grounded turkey's predicted height is its
          // current height, so a sprinting turkey gets the same blade
          // height as before — the lead changes the AIM, not the
          // blade's speed (6 px/f) or life (300 f): a chase blade
          // still cannot catch a continuous sprinter (closing
          // 0.3 px/f). The flight direction stays toward the turkey's
          // CURRENT position (sign of dx): a dashing turkey can push
          // the lead point past the Chef, and aiming at the lead point
          // would throw the blade away from it. A missing vx/vy counts
          // as 0, and a missing onGround counts as grounded.
          const flightTime = dist / CHEF_THROW_SPEED;
          const leadX = Math.max(
            20,
            Math.min(
              level.length - 40,
              turkey.x + (turkey.vx || 0) * flightTime * CHEF_LEAD_FACTOR,
            ),
          );
          let leadY = turkey.y;
          if (turkey.onGround === false) {
            const groundY = GROUND_Y - (turkey.h || 52) / 2;
            let simY = turkey.y;
            let simVy = turkey.vy || 0;
            for (let i = 0; i < flightTime; i++) {
              simVy += GRAVITY;
              simY += simVy;
              if (simY >= groundY) {
                simY = groundY;
                break;
              }
            }
            leadY = simY;
          }
          this.knives.push({
            x: this.x + dir * 30,
            y: leadY,
            vx: dir * CHEF_THROW_SPEED,
            rot: 0,
            vr: 0.35,
            life: 300,
            // v9: intent-dodge bookkeeping — `intent` is set when the
            // turkey jumps/dashes while this blade closes within
            // ~200 px (and before it passes); `passed` records the
            // blade crossing the turkey's line (tracked across frames
            // via `lastSide`, so a turkey-driven crossing counts too);
            // `counted` pays the dodge once when it crosses clear.
            // v10: `threatened` latches when the blade comes within
            // ~200 px of the turkey in ANY state (the survival rule);
            // `hit` marks a blade that struck the turkey, so the
            // leave-play path never pays a blade that hit.
            // v11: `aimX` records the lead aim point (for tests and
            // debugging); the blade itself still flies horizontally
            // at 6 px/f from the Chef's hand.
            intent: false,
            passed: false,
            counted: false,
            threatened: false,
            hit: false,
            aimX: leadX,
          });
          event = 'throw';
        }
      }
    } else if (this.state === 'patrol') {
      const left = Math.max(20, this.homeX - this.patrolRange);
      const right = Math.min(level.length - 40, this.homeX + this.patrolRange);
      this.x += this.dir * this.patrolSpeed;
      if (this.x < left) this.dir = 1;
      if (this.x > right) this.dir = -1;
      this.throwTimer -= 1;
      if (this.canSee(turkey)) {
        // v5: GREETING THROW — the first time he spots the turkey inside
        // his zone (his timer is long spent by the time the turkey walks
        // in) he winds up and hurls one immediately, THEN gives chase.
        // v6: his spot range is 800 px now, so the greeting fires while
        // the turkey is still far out — and the chase throw cycle
        // (120 + 60 frames) now comes round BEFORE most sprinters reach
        // the Freedom Window, so most visits meet a second cleaver too.
        // v7: the release no longer cancels on range alone (see the
        // wind-up release above), so even the fastest dash-heavy
        // crossing now meets the second blade — far but visible is
        // still a throw, only hidden cancels.
        if (this.throwTimer <= 0) {
          this.state = 'windup';
          this.windupT = CHEF_WINDUP_FRAMES;
          this.exclaimT = CHEF_WINDUP_FRAMES;
          event = 'windup';
        } else {
          this.state = 'chase';
          this.exclaimT = 40;
        }
      } else if (this.throwTimer <= 0 && dist < CHEF_SPOT_RANGE) {
        this.state = 'windup';
        this.windupT = CHEF_WINDUP_FRAMES;
        this.exclaimT = CHEF_WINDUP_FRAMES;
        event = 'windup';
      }
    } else if (this.state === 'chase') {
      this.x += Math.sign(dx) * this.chaseSpeed;
      this.dir = Math.sign(dx) || 1;
      this.throwTimer -= 1;
      if (turkey.hidden || dist > CHEF_SPOT_RANGE + 120) {
        this.state = 'patrol';
        this.throwTimer = 90;
      } else if (this.throwTimer <= 0) {
        this.state = 'windup';
        this.windupT = CHEF_WINDUP_FRAMES;
        this.exclaimT = CHEF_WINDUP_FRAMES;
        event = 'windup';
      }
      if (dist < CHEF_CATCH_RANGE && turkey.invuln <= 0) event = 'caught';
    }

    this.animT += 1;
    this.x = Math.max(20, Math.min(level.length - 40, this.x));
    return event;
  }
}
