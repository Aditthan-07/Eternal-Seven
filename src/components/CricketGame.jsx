import React, { useState, useRef } from 'react';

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
      </div>
    </div>
  );
};

export default CricketGame;
