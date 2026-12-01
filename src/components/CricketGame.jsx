import React, { useState, useEffect, useRef } from 'react';

// Core CSK Final Over Shot Definitions
const LEG_SIDE_SHOTS = [
  {
    id: 'helicopter',
    name: 'HELICOPTER SIX!',
    shortName: 'HELICOPTER SHOT',
    callout: 'WHIPPED OVER DEEP MID-WICKET!',
    desc: 'Whipped over deep mid-wicket / cow corner',
    vx: -10.5,
    vy: -13.8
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
  }
];

const CricketGame = () => {
  const canvasRef = useRef(null);
  const [gameState, setGameState] = useState('start');
  const [score, setScore] = useState(0);
  const [ballsLeft, setBallsLeft] = useState(6);
  const [sixesInRow, setSixesInRow] = useState(0);
  const [message, setMessage] = useState('');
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
    animationId: null,
    waitingForNextBall: false,
    countdownActive: false,
    ctx: null,
    canvas: null,
    currentSixes: 0,
    currentBalls: 6
  });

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

      game.ball = null;
      game.hitBall = null;
      game.currentShot = null;
      game.ballInAir = false;
      game.waitingForNextBall = false;
      game.countdownActive = false;
      game.currentSixes = 0;
      game.currentBalls = 6;
      game.currentBallIndex = 0;
    };

    const drawField = () => {
      // Base stadium backdrop
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    };

    const update = () => {};

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      drawField();
      update();
      game.animationId = requestAnimationFrame(render);
    };

    if (gameState === 'playing') {
      if (!game.animationId) {
        initGame();
        render();
      }
    } else if (game.animationId) {
      cancelAnimationFrame(game.animationId);
      game.animationId = null;
    }

    return () => {
      if (game.animationId) {
        cancelAnimationFrame(game.animationId);
        game.animationId = null;
      }
    };
  }, [gameState]);

  const startGame = () => {
    setGameState('playing');
    setScore(0);
    setBallsLeft(6);
    setSixesInRow(0);
    setMessage('');
    setCountdown(null);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-950 text-white select-none">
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
    </div>
  );
};

export default CricketGame;
