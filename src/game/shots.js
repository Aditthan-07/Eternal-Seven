// Directional Shot Pools (Guarantees back-to-back shot names are never identical)
export const LEG_SIDE_SHOTS = [
  {
    id: 'helicopter',
    name: 'HELICOPTER SIX!',
    shortName: 'HELICOPTER SHOT',
    callout: 'WHIPPED OVER DEEP MID-WICKET!',
    desc: 'Whipped over deep mid-wicket / cow corner',
    vx: -10.5,
    vy: -13.8,
  },
  {
    id: 'slog-sweep',
    name: 'SLOG SWEEP SIX!',
    shortName: 'SLOG SWEEP',
    callout: 'CLEARED DEEP SQUARE LEG!',
    desc: 'Cleared deep square leg',
    vx: -12.2,
    vy: -12.5,
  },
  {
    id: 'flick',
    name: 'FLICK OVER FINE LEG SIX!',
    shortName: 'FLICK OVER FINE LEG',
    callout: 'WRISTY PICKUP OVER FINE LEG!',
    desc: 'Wristy pickup over backward square / fine leg',
    vx: -14.5,
    vy: -10.2,
  },
];

export const OFF_SIDE_SHOTS = [
  {
    id: 'inside-out',
    name: 'INSIDE-OUT LOFTED SIX!',
    shortName: 'INSIDE-OUT SIX',
    callout: 'CRACKED OVER EXTRA COVER!',
    desc: 'Cracked over extra cover',
    vx: 11.2,
    vy: -13.5,
  },
  {
    id: 'upper-cut',
    name: 'UPPER CUT SIX!',
    shortName: 'UPPER CUT',
    callout: 'SLICED HIGH OVER THIRD MAN!',
    desc: 'Sliced high over third man',
    vx: 14.5,
    vy: -10.2,
  },
  {
    id: 'cover-drive',
    name: 'LOFTED COVER DRIVE SIX!',
    shortName: 'LOFTED COVER DRIVE',
    callout: 'LOFTED HIGH OVER COVER!',
    desc: 'Lofted high over cover',
    vx: 12.0,
    vy: -13.0,
  },
];

export const STRAIGHT_SHOTS = [
  {
    id: 'straight',
    name: 'DOWN-THE-GROUND STRAIGHT SIX!',
    shortName: 'STRAIGHT DOWN THE GROUND',
    callout: "SMASHED OVER BOWLER'S HEAD!",
    desc: "Smashed straight over the bowler's head",
    vx: 0.0,
    vy: -16.0,
  },
  {
    id: 'long-on',
    name: 'LONG-ON POWER MAXIMUM SIX!',
    shortName: 'LONG-ON POWER HIT',
    callout: 'PUNCHED HIGH OVER LONG-ON!',
    desc: 'Punched high over long-on',
    vx: -0.05,
    vy: -15.8,
  },
];

export const ALL_SHOTS = [...LEG_SIDE_SHOTS, ...OFF_SIDE_SHOTS, ...STRAIGHT_SHOTS];

/**
 * Select a shot from a directional pool without repeating the previous shot name.
 */
export function pickUniqueShot(pool, lastShotName, randomFn = Math.random) {
  if (!Array.isArray(pool) || pool.length === 0) {
    throw new Error('Shot pool must be a non-empty array');
  }
  const candidates = pool.filter((s) => s.shortName !== lastShotName);
  const selectionPool = candidates.length > 0 ? candidates : pool;
  const idx = Math.floor(randomFn() * selectionPool.length);
  return selectionPool[Math.min(selectionPool.length - 1, Math.max(0, idx))];
}

/**
 * Resolve shot selection and initial ball velocity based on timing/line bias.
 */
export function resolveSixerShot(bias, lastShotName = '', randomFn = Math.random) {
  let shot;
  let shotVx;

  if (bias < -3.5) {
    shot = pickUniqueShot(LEG_SIDE_SHOTS, lastShotName, randomFn);
    shotVx = Math.min(-1.0, shot.vx + (randomFn() - 0.5) * 0.8);
  } else if (bias > 3.5) {
    shot = pickUniqueShot(OFF_SIDE_SHOTS, lastShotName, randomFn);
    shotVx = Math.max(1.0, shot.vx + (randomFn() - 0.5) * 0.8);
  } else {
    shot = pickUniqueShot(STRAIGHT_SHOTS, lastShotName, randomFn);
    shotVx = (randomFn() - 0.5) * 0.15;
  }

  return {
    shot,
    vx: shotVx,
    vy: shot.vy + (randomFn() - 0.5) * 0.6,
  };
}
