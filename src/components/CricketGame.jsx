import React, { useState, useEffect, useRef } from 'react';

// Directional Shot Pools (Guarantees back-to-back shot names are never identical)
const LEG_SIDE_SHOTS = [
  {
    id: 'helicopter',
    name: 'HELICOPTER SIX!',
    shortName: 'HELICOPTER SHOT',
    callout: 'WHIPPED OVER DEEP MID-WICKET!',
    desc: 'Whipped over deep mid-wicket / cow corner',
    vx: -10.5,
    vy: -13.8
  },
  {
    id: 'slog-sweep',
    name: 'SLOG SWEEP SIX!',
    shortName: 'SLOG SWEEP',
    callout: 'CLEARED DEEP SQUARE LEG!',
    desc: 'Cleared deep square leg',
    vx: -12.2,
    vy: -12.5
  },
  {
    id: 'flick',
    name: 'FLICK OVER FINE LEG SIX!',
    shortName: 'FLICK OVER FINE LEG',
    callout: 'WRISTY PICKUP OVER FINE LEG!',
    desc: 'Wristy pickup over backward square / fine leg',
    vx: -14.5,
    vy: -10.2
  }
];

const OFF_SIDE_SHOTS = [
  {
    id: 'inside-out',
    name: 'INSIDE-OUT LOFTED SIX!',
    shortName: 'INSIDE-OUT SIX',
    callout: 'CRACKED OVER EXTRA COVER!',
    desc: 'Cracked over extra cover',
    vx: 11.2,
    vy: -13.5
  },
  {
    id: 'upper-cut',
    name: 'UPPER CUT SIX!',
    shortName: 'UPPER CUT',
    callout: 'SLICED HIGH OVER THIRD MAN!',
    desc: 'Sliced high over third man',
    vx: 14.5,
    vy: -10.2
  },
  {
    id: 'cover-drive',
    name: 'LOFTED COVER DRIVE SIX!',
    shortName: 'LOFTED COVER DRIVE',
    callout: 'LOFTED HIGH OVER COVER!',
    desc: 'Lofted high over cover',
    vx: 12.0,
    vy: -13.0
  }
];

const STRAIGHT_SHOTS = [
  {
    id: 'straight',
    name: 'DOWN-THE-GROUND STRAIGHT SIX!',
    shortName: 'STRAIGHT DOWN THE GROUND',
    callout: "SMASHED OVER BOWLER'S HEAD!",
    desc: "Smashed straight over the bowler's head",
    vx: 0.0,
    vy: -16.0
  },
  {
    id: 'long-on',
    name: 'LONG-ON POWER MAXIMUM SIX!',
    shortName: 'LONG-ON POWER HIT',
    callout: 'PUNCHED HIGH OVER LONG-ON!',
    desc: 'Punched high over long-on',
    vx: -0.05,
    vy: -15.8
  }
];

// Helper to select a shot from a pool without repeating the last shot name
const pickUniqueShot = (pool, lastShotName) => {
  const candidates = pool.filter(s => s.shortName !== lastShotName);
  const selectionPool = candidates.length > 0 ? candidates : pool;
  return selectionPool[Math.floor(Math.random() * selectionPool.length)];
};

const CricketGame = () => {
  const canvasRef = useRef(null);
  const [gameState, setGameState] = useState('start');
  const [score, setScore] = useState(0);
  const [ballsLeft, setBallsLeft] = useState(6);
  const [sixesInRow, setSixesInRow] = useState(0);
  const [message, setMessage] = useState('');
  const [activeReaction, setActiveReaction] = useState(null);
  const [countdown, setCountdown] = useState(null);
  const [isMuted, setIsMuted] = useState(false);

  const gameRef = useRef({
    ball: null,
    batsman: null,
    fielders: [],
    initialFielderPositions: [],
    crowd: [],
    ballInAir: false,
    ballSpeedPattern: [8, 6, 7, 9, 4, 10],
    currentBallIndex: 0,
    hitBall: null,
    currentShot: null,
    lastShotName: null,
    catchAttempt: null,
    animationId: null,
    waitingForNextBall: false,
    countdownActive: false,
    ctx: null,
    canvas: null,
    currentSixes: 0,
    currentBalls: 6
  });

  // Global key listener for starting game on spacebar
  useEffect(() => {
    const handleGlobalKey = (e) => {
      if (e.code === 'Space') {
        if (gameState === 'start') {
          e.preventDefault();
          startGame();
        }
      }
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, [gameState]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const game = gameRef.current;
    game.ctx = ctx;
    game.canvas = canvas;

    const initGame = () => {
      game.batsman = {
        x: canvas.width / 2,
        y: canvas.height - 100,
        width: 16,
        height: 42,
        batWidth: 42,
        batHeight: 8
      };

      game.initialFielderPositions = [
        { x: canvas.width / 2, y: 80 },
        { x: canvas.width / 2 - 150, y: 200 },
        { x: canvas.width / 2 + 150, y: 200 },
        { x: canvas.width / 2 - 100, y: 300 },
        { x: canvas.width / 2 + 100, y: 300 },
        { x: 100, y: 250 },
        { x: canvas.width - 100, y: 250 },
        { x: 150, y: 400 },
        { x: canvas.width - 150, y: 400 },
        { x: canvas.width / 2, y: 500 }
      ];

      game.fielders = game.initialFielderPositions.map(pos => ({
        x: pos.x,
        y: pos.y,
        width: 14,
        height: 14,
        vx: 0,
        vy: 0
      }));

      // Generate yellow-clad Chepauk crowd around boundary
      game.crowd = [];
      const numCrowdMembers = 84;
      for (let i = 0; i < numCrowdMembers; i++) {
        const angle = (i / numCrowdMembers) * Math.PI * 2;
        const radius = 290 + Math.random() * 16;
        const isYellow = Math.random() > 0.3;
        game.crowd.push({
          x: canvas.width / 2 + Math.cos(angle) * radius,
          y: canvas.height / 2 + Math.sin(angle) * radius,
          color: isYellow ? '#F9CD05' : '#002244',
          size: 4 + Math.random() * 2
        });
      }

      game.ball = null;
      game.hitBall = null;
      game.currentShot = null;
      game.ballInAir = false;
      game.waitingForNextBall = false;
      game.countdownActive = false;
      game.currentSixes = 0;
      game.currentBalls = 6;
      game.currentBallIndex = 0;
      game.lastShotName = null;
    };

    const resetFielderPositions = () => {
      game.fielders.forEach((fielder, i) => {
        fielder.x = game.initialFielderPositions[i].x;
        fielder.y = game.initialFielderPositions[i].y;
        fielder.vx = 0;
        fielder.vy = 0;
      });
    };

    const startCountdown = () => {
      game.countdownActive = true;
      let currentCount = 2;
      setCountdown(currentCount);

      const countdownInterval = setInterval(() => {
        currentCount -= 1;
        if (currentCount <= 0) {
          clearInterval(countdownInterval);
          game.countdownActive = false;
          setCountdown(null);
          startBallDelivery();
        } else {
          setCountdown(currentCount);
        }
      }, 600);
    };

    const startBallDelivery = () => {
      if (game.waitingForNextBall || game.countdownActive) return;

      resetFielderPositions();

      const currentSpeed = game.ballSpeedPattern[Math.min(game.currentBallIndex, game.ballSpeedPattern.length - 1)];
      const lineDrift = (Math.random() - 0.5) * 16;

      game.ball = {
        x: canvas.width / 2 + lineDrift,
        y: 80,
        radius: 6,
        vy: currentSpeed,
        trail: [],
        lineDrift: lineDrift
      };
      game.ballInAir = true;
      game.hitBall = null;
      game.currentShot = null;
    };

    const checkTiming = () => {
      if (!game.ball) return false;

      const batsmanTop = game.batsman.y - 20;
      const perfectZoneStart = batsmanTop - 20;
      const perfectZoneEnd = batsmanTop + 20;

      return game.ball.y >= perfectZoneStart && game.ball.y <= perfectZoneEnd;
    };

    const hitBall = () => {
      if (!game.ball || !game.ballInAir || game.hitBall || game.waitingForNextBall || game.countdownActive) {
        return;
      }

      const isPerfectTiming = checkTiming();

      if (isPerfectTiming) {
        game.waitingForNextBall = true;

        // Dynamic Shot Selection Synced Strictly with Horizontal Velocity:
        // batsmanTop is center of sweet spot (game.batsman.y - 20)
        // timingOffset ranges from -20 to +20:
        //   negative = early swing (met out in front) -> leg-side shots
        //   near 0   = centered timing -> straight down the ground
        //   positive = late swing (met deeper in crease) -> off-side shots
        const batsmanTop = game.batsman.y - 20;
        const timingOffset = game.ball.y - batsmanTop; // [-20, 20]
        const lineOffset = (game.ball.x - canvas.width / 2); // line drift
        const bias = timingOffset + lineOffset * 0.35;

        let currentShot;
        let shotVx;

        if (bias < -3.5) {
          // EARLY SWING -> Leg-side shots (Left boundary, vx < -0.15)
          currentShot = pickUniqueShot(LEG_SIDE_SHOTS, game.lastShotName);
          shotVx = Math.min(-1.0, currentShot.vx + (Math.random() - 0.5) * 0.8);
        } else if (bias > 3.5) {
          // SLIGHTLY LATE SWING -> Off-side shots (Right boundary, vx > 0.15)
          currentShot = pickUniqueShot(OFF_SIDE_SHOTS, game.lastShotName);
          shotVx = Math.max(1.0, currentShot.vx + (Math.random() - 0.5) * 0.8);
        } else {
          // CENTERED TIMING -> Straight shot over bowler's head (-0.15 <= vx <= 0.15)
          currentShot = pickUniqueShot(STRAIGHT_SHOTS, game.lastShotName);
          shotVx = (Math.random() - 0.5) * 0.15;
        }

        // Track last shot name to prevent back-to-back repetitions
        game.lastShotName = currentShot.shortName;
        game.currentShot = currentShot;

        // Setup hit ball physics
        game.hitBall = {
          x: game.ball.x,
          y: game.ball.y,
          vx: shotVx,
          vy: currentShot.vy + (Math.random() - 0.5) * 0.6,
          radius: 6,
          trail: [],
          shot: currentShot
        };

        game.fielders.forEach(fielder => {
          const dx = game.hitBall.x - fielder.x;
          const dy = game.hitBall.y - fielder.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          fielder.vx = (dx / dist) * 3.5;
          fielder.vy = (dy / dist) * 3.5;
        });

        game.ball = null;
        game.ballInAir = false;

        // SINGLE-SIDE DIRECTIONAL REACTION POPUP:
        // Leg-side shots (vx < -0.15) & Straight shots: Bottom-Left Gutter
        // Off-side shots (vx > 0.15): Bottom-Right Gutter
        const isOffSide = shotVx > 0.15;
        const side = isOffSide ? 'right' : 'left';
        const reaction = {
          id: Date.now() + Math.random(),
          side: side,
          shortName: currentShot.shortName,
          distance: `${Math.floor(98 + Math.random() * 24)}m`
        };
        setActiveReaction(reaction);
        setTimeout(() => {
          setActiveReaction(prev => prev && prev.id === reaction.id ? null : prev);
        }, 1450);

        game.currentBallIndex += 1;

        setTimeout(() => {
          game.waitingForNextBall = false;
          startCountdown();
        }, 1000);
      } else {
        // Mistimed swing: transition to Game Over
        game.ballInAir = false;
        game.waitingForNextBall = true;
        endGame(false, 'Mistimed! You need ice-cold timing for the SWEET SPOT • SIX ZONE!');
      }
    };

    const endGame = (won, msg) => {
      game.ball = null;
      game.hitBall = null;
      game.currentShot = null;
      game.ballInAir = false;
      game.waitingForNextBall = false;
      game.countdownActive = false;
      setCountdown(null);

      if (won) {
        setGameState('win');
        setMessage(msg);
      } else {
        setGameState('lose');
        setMessage(msg);
      }
    };

    const drawField = () => {
      // Chepauk green outfield
      ctx.fillStyle = '#1e5b2a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Chepauk Yellow Army crowd around the boundary
      game.crowd.forEach(person => {
        ctx.fillStyle = person.color;
        ctx.beginPath();
        ctx.arc(person.x, person.y, person.size, 0, Math.PI * 2);
        ctx.fill();
      });

      // Boundary rope
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(canvas.width / 2, canvas.height / 2, 280, 0, Math.PI * 2);
      ctx.stroke();

      // Boundary cushion markers
      ctx.setLineDash([12, 6]);
      ctx.strokeStyle = '#F9CD05';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(canvas.width / 2, canvas.height / 2, 285, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Chepauk tan clay pitch
      ctx.fillStyle = '#9b7c53';
      ctx.fillRect(canvas.width / 2 - 32, 0, 64, canvas.height);

      // Crease line
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(canvas.width / 2 - 42, game.batsman.y - 10);
      ctx.lineTo(canvas.width / 2 + 42, game.batsman.y - 10);
      ctx.stroke();

      // Yellow Sweet-Spot Timing Zone
      const batsmanTop = game.batsman.y - 20;
      ctx.fillStyle = 'rgba(249, 205, 5, 0.22)';
      ctx.fillRect(canvas.width / 2 - 60, batsmanTop - 20, 120, 40);

      ctx.strokeStyle = 'rgba(249, 205, 5, 0.75)';
      ctx.lineWidth = 2;
      ctx.strokeRect(canvas.width / 2 - 60, batsmanTop - 20, 120, 40);

      // Sweet spot label: SWEET SPOT • SIX ZONE
      ctx.fillStyle = 'rgba(249, 205, 5, 0.9)';
      ctx.font = 'bold 10px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('SWEET SPOT • SIX ZONE', canvas.width / 2, batsmanTop - 24);
      ctx.textAlign = 'left';
    };

    const drawBatsman = () => {
      const b = game.batsman;

      // MS Dhoni #7 in CSK Canary Yellow Jersey
      ctx.fillStyle = '#F9CD05';
      ctx.fillRect(b.x - b.width / 2, b.y - b.height, b.width, b.height);

      // Jersey Collar / Trim
      ctx.fillStyle = '#002244';
      ctx.fillRect(b.x - b.width / 2, b.y - b.height, b.width, 4);

      // Dhoni Jersey #7
      ctx.fillStyle = '#002244';
      ctx.font = 'bold 12px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('7', b.x, b.y - b.height + 22);
      ctx.textAlign = 'left';

      // Helmet (CSK Navy)
      ctx.fillStyle = '#002244';
      ctx.beginPath();
      ctx.arc(b.x, b.y - b.height - 8, 8, 0, Math.PI * 2);
      ctx.fill();

      // Face
      ctx.fillStyle = '#ffdbac';
      ctx.beginPath();
      ctx.arc(b.x, b.y - b.height - 5, 5, 0, Math.PI * 2);
      ctx.fill();

      // English Willow Bat
      ctx.fillStyle = '#d4a373';
      ctx.fillRect(b.x - b.batWidth / 2, b.y - 25, b.batWidth, b.batHeight);

      // Bat Rubber Grip
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(b.x - 3, b.y - 25, 6, b.batHeight);
    };

    const drawFielders = () => {
      game.fielders.forEach(fielder => {
        // Opposition death fielders (Navy / Blue)
        ctx.fillStyle = '#004BA0';
        ctx.beginPath();
        ctx.arc(fielder.x, fielder.y, fielder.width / 2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffdbac';
        ctx.beginPath();
        ctx.arc(fielder.x, fielder.y - 10, 5, 0, Math.PI * 2);
        ctx.fill();
      });
    };

    const drawBall = (ball) => {
      if (!ball) return;

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ball.trail.forEach((pos, i) => {
        if (i === 0) ctx.moveTo(pos.x, pos.y);
        else ctx.lineTo(pos.x, pos.y);
      });
      ctx.stroke();

      // Red leather cricket ball
      ctx.fillStyle = '#d00000';
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
      ctx.fill();

      // Seam highlight
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ball.x - 2, ball.y - 2, 2, 0, Math.PI * 2);
      ctx.fill();
    };

    const drawCountdown = () => {
      if (countdown !== null) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = '#F9CD05';
        ctx.font = 'bold 110px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(countdown.toString(), canvas.width / 2, canvas.height / 2);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 22px Arial';
        ctx.fillText('Get Ready for Delivery...', canvas.width / 2, canvas.height / 2 + 75);

        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
      }
    };

    const update = () => {
      if (game.ball && game.ballInAir) {
        game.ball.y += game.ball.vy;
        game.ball.trail.push({ x: game.ball.x, y: game.ball.y });
        if (game.ball.trail.length > 15) game.ball.trail.shift();

        // Bowled dismissal when ball passes the batting crease without shot
        if (game.ball.y > game.batsman.y + 15) {
          game.ballInAir = false;
          game.waitingForNextBall = true;
          endGame(false, 'Missed the ball! Bowled at the death!');
        }
      }

      if (game.hitBall) {
        game.hitBall.x += game.hitBall.vx;
        game.hitBall.y += game.hitBall.vy;
        game.hitBall.vy += 0.15;

        game.hitBall.trail.push({ x: game.hitBall.x, y: game.hitBall.y });
        if (game.hitBall.trail.length > 30) game.hitBall.trail.shift();

        if (game.hitBall.y < -50 || game.hitBall.x < -50 || game.hitBall.x > canvas.width + 50) {
          game.hitBall = null;
        }
      }

      game.fielders.forEach(fielder => {
        fielder.x += fielder.vx;
        fielder.y += fielder.vy;

        fielder.vx *= 0.95;
        fielder.vy *= 0.95;

        fielder.x = Math.max(20, Math.min(canvas.width - 20, fielder.x));
        fielder.y = Math.max(60, Math.min(canvas.height - 120, fielder.y));
      });
    };

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      drawField();
      drawFielders();
      drawBatsman();
      drawBall(game.ball);
      drawBall(game.hitBall);
      drawCountdown();
      update();
      game.animationId = requestAnimationFrame(render);
    };

    const handleClick = () => {
      hitBall();
    };

    const handleKeyDown = (e) => {
      if (e.code === 'Space') {
        e.preventDefault();
        hitBall();
      }
    };

    if (gameState === 'playing') {
      if (!game.animationId) {
        initGame();
        startCountdown();
        render();
      }
      canvas.addEventListener('click', handleClick);
      window.addEventListener('keydown', handleKeyDown);
    } else if (game.animationId) {
      cancelAnimationFrame(game.animationId);
      game.animationId = null;
    }

    return () => {
      if (game.animationId) {
        cancelAnimationFrame(game.animationId);
        game.animationId = null;
      }
      canvas.removeEventListener('click', handleClick);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [gameState]);

  const startGame = () => {
    const game = gameRef.current;
    game.lastShotName = null;
    setGameState('playing');
    setScore(0);
    setBallsLeft(6);
    setSixesInRow(0);
    setMessage('');
    setActiveReaction(null);
    setCountdown(null);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white select-none relative">
      {activeReaction && activeReaction.side === 'left' && (
        <div key={activeReaction.id} className="pointer-events-none mr-4 hidden md:flex flex-col justify-end pb-10">
          <div className="animate-float-up flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/95 border-2 border-yellow-400/90 shadow-[0_0_20px_rgba(249,205,5,0.4)] backdrop-blur-md whitespace-nowrap">
            <span className="w-5 h-5 rounded-full bg-gradient-to-r from-yellow-500 to-amber-400 text-slate-950 font-black text-xs flex items-center justify-center shrink-0">
              6
            </span>
            <span className="text-yellow-400 font-black text-xs sm:text-sm tracking-wide">
              6! {activeReaction.shortName}
            </span>
            <span className="text-white/60 text-xs font-mono">
              • {activeReaction.distance}
            </span>
          </div>
        </div>
      )}
      <div className="w-full max-w-4xl p-4">
        {gameState === 'start' && (
          <div className="text-center">
            <h1 className="text-3xl font-black text-yellow-400 mb-4">
              ETERNAL SEVEN • SAVE CSK!
            </h1>
            <button
              onClick={startGame}
              className="px-8 py-3 rounded-xl bg-yellow-400 text-slate-950 font-black"
            >
              START CHASE
            </button>
          </div>
        )}

        {gameState === 'playing' && (
          <div className="flex-1 min-h-0 w-full flex items-center justify-center relative overflow-hidden my-0.5">
            <canvas
              ref={canvasRef}
              width={600}
              height={700}
              className="w-full max-w-[600px] aspect-[6/7] border-2 border-yellow-400/40 rounded-2xl shadow-2xl object-contain cursor-pointer"
            />
          </div>
        )}
      </div>
      {activeReaction && activeReaction.side === 'right' && (
        <div key={activeReaction.id} className="pointer-events-none ml-4 hidden md:flex flex-col justify-end pb-10">
          <div className="animate-float-up flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/95 border-2 border-yellow-400/90 shadow-[0_0_20px_rgba(249,205,5,0.4)] backdrop-blur-md whitespace-nowrap">
            <span className="w-5 h-5 rounded-full bg-gradient-to-r from-yellow-500 to-amber-400 text-slate-950 font-black text-xs flex items-center justify-center shrink-0">
              6
            </span>
            <span className="text-yellow-400 font-black text-xs sm:text-sm tracking-wide">
              6! {activeReaction.shortName}
            </span>
            <span className="text-white/60 text-xs font-mono">
              • {activeReaction.distance}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default CricketGame;
