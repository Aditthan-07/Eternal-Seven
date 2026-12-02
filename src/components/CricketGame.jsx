import React, { useState, useEffect, useRef } from 'react';
import { Trophy, XCircle, Volume2, VolumeX } from 'lucide-react';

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

// Lightweight Synthesized Web Audio Engine (Zero external dependencies)
class SoundFx {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }
  
  init() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }
  
  playBatCrack() {
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    
    // High-frequency leather impact noise
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.04);
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) output[i] = Math.random() * 2 - 1;
    
    const noise = this.ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2600, t);
    filter.Q.setValueAtTime(3.0, t);
    
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.9, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
    
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    noise.start(t);
    noise.stop(t + 0.045);
    
    // Body resonance
    const osc = this.ctx.createOscillator();
    const oscGain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(220, t);
    osc.frequency.exponentialRampToValueAtTime(70, t + 0.08);
    oscGain.gain.setValueAtTime(0.8, t);
    oscGain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
    osc.connect(oscGain);
    oscGain.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.085);
  }
  
  playSixRoar() {
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    
    // Pinkish roaring noise
    const bufferSize = Math.floor(this.ctx.sampleRate * 1.4);
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99 * b0 + white * 0.05;
      b1 = 0.96 * b1 + white * 0.11;
      b2 = 0.86 * b2 + white * 0.25;
      output[i] = (b0 + b1 + b2) * 0.35;
    }
    
    const noise = this.ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(450, t);
    filter.frequency.linearRampToValueAtTime(1400, t + 0.5);
    filter.frequency.exponentialRampToValueAtTime(300, t + 1.4);
    
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.01, t);
    gain.gain.linearRampToValueAtTime(0.7, t + 0.35);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 1.4);
    
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    noise.start(t);
    noise.stop(t + 1.45);
  }
  
  playWicketClatter() {
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    
    const freqs = [380, 520, 710];
    freqs.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, t + idx * 0.03);
      osc.frequency.exponentialRampToValueAtTime(120, t + idx * 0.03 + 0.18);
      gain.gain.setValueAtTime(0.4, t + idx * 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.03 + 0.18);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t + idx * 0.03);
      osc.stop(t + idx * 0.03 + 0.19);
    });
  }
  
  playFanfare() {
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    const notes = [261.63, 329.63, 392.00, 523.25];
    notes.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t + idx * 0.12);
      gain.gain.setValueAtTime(0.5, t + idx * 0.12);
      gain.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.12 + 0.35);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t + idx * 0.12);
      osc.stop(t + idx * 0.12 + 0.4);
    });
  }
}

const sfx = new SoundFx();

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
  const [canRestart, setCanRestart] = useState(true);
  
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
    isGameOver: false,
    activeTimers: [],
    ctx: null,
    canvas: null,
    currentSixes: 0,
    currentBalls: 6
  });

  // Safe timer tracking to prevent unmanaged async resets
  const addGameTimeout = (fn, delay) => {
    const game = gameRef.current;
    const id = setTimeout(() => {
      game.activeTimers = game.activeTimers.filter(t => t !== id);
      fn();
    }, delay);
    game.activeTimers.push(id);
    return id;
  };

  const clearAllGameTimers = () => {
    const game = gameRef.current;
    game.activeTimers.forEach(id => clearTimeout(id));
    game.activeTimers = [];
  };

  // Cooldown protection: prevent instant accidental restart when Game Over / Victory appears
  useEffect(() => {
    if (gameState === 'win' || gameState === 'lose') {
      setCanRestart(false);
      const timer = setTimeout(() => {
        setCanRestart(true);
      }, 850);
      return () => clearTimeout(timer);
    } else {
      setCanRestart(true);
    }
  }, [gameState]);

  // Global key listener for starting game on spacebar
  useEffect(() => {
    const handleGlobalKey = (e) => {
      if (e.code === 'Space') {
        if (gameState === 'start') {
          e.preventDefault();
          startGame();
        } else if ((gameState === 'win' || gameState === 'lose') && canRestart) {
          e.preventDefault();
          startGame();
        }
      }
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, [gameState, canRestart]);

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
      game.isGameOver = false;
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
      if (game.isGameOver) return;
      game.countdownActive = true;
      let currentCount = 2;
      setCountdown(currentCount);
      
      const countdownInterval = setInterval(() => {
        if (game.isGameOver) {
          clearInterval(countdownInterval);
          setCountdown(null);
          return;
        }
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
      if (game.isGameOver || game.waitingForNextBall || game.countdownActive) return;
      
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
      game.catchAttempt = null;
    };
    
    const checkTiming = () => {
      if (!game.ball) return false;
      
      const batsmanTop = game.batsman.y - 20;
      const perfectZoneStart = batsmanTop - 20;
      const perfectZoneEnd = batsmanTop + 20;
      
      return game.ball.y >= perfectZoneStart && game.ball.y <= perfectZoneEnd;
    };
    
    const hitBall = () => {
      sfx.init();
      // Guard against double clicks or clicks after dismissal
      if (game.isGameOver || !game.ball || !game.ballInAir || game.hitBall || game.waitingForNextBall || game.countdownActive) {
        return;
      }
      
      const isPerfectTiming = checkTiming();
      
      if (isPerfectTiming) {
        sfx.playBatCrack();
        sfx.playSixRoar();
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
        addGameTimeout(() => {
          setActiveReaction(prev => prev && prev.id === reaction.id ? null : prev);
        }, 1450);
        
        // IMMEDIATE ZERO-LAG HUD COUNTER UPDATE:
        // Immediately sync RUNS, BALLS LEFT, and SIXES on shot contact
        game.currentSixes += 1;
        game.currentBalls -= 1;
        game.currentBallIndex += 1;
        
        const newSixes = game.currentSixes;
        const newBalls = game.currentBalls;
        const newRuns = newSixes * 6;
        
        setScore(newRuns);
        setSixesInRow(newSixes);
        setBallsLeft(newBalls);
        
        // Check for Match Victory or Next Delivery
        if (newSixes === 6) {
          game.isGameOver = true;
          // Exactly 900ms delay so player watches ball cross the boundary before victory modal
          addGameTimeout(() => {
            endGame(true, `You saved CSK! MS Dhoni finishes off in style with an iconic ${currentShot.shortName}! 🦁🏆`);
          }, 900);
        } else if (newBalls > 0) {
          addGameTimeout(() => {
            game.waitingForNextBall = false;
            startCountdown();
          }, 1000);
        }
      } else {
        // Mistimed swing: strictly transition to Game Over without silent reset
        game.isGameOver = true;
        game.ballInAir = false;
        game.waitingForNextBall = true;
        sfx.playWicketClatter();
        
        // 900ms delay so player sees stumps scatter before modal appears
        addGameTimeout(() => {
          endGame(false, 'Mistimed! You need ice-cold timing for the SWEET SPOT • SIX ZONE!');
        }, 900);
      }
    };
    
    const endGame = (won, msg) => {
      clearAllGameTimers();
      game.ball = null;
      game.hitBall = null;
      game.currentShot = null;
      game.ballInAir = false;
      game.waitingForNextBall = false;
      game.countdownActive = false;
      game.isGameOver = true;
      setCountdown(null);
      
      if (won) {
        sfx.playFanfare();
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
        if (game.ball.y > game.batsman.y + 15 && !game.isGameOver) {
          game.isGameOver = true;
          game.ballInAir = false;
          game.waitingForNextBall = true;
          sfx.playWicketClatter();
          
          // Smooth 900ms delay so player sees stumps scatter
          addGameTimeout(() => {
            endGame(false, 'Missed the ball! Bowled at the death!');
          }, 900);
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
      
      // Clean TV broadcast view: redundant in-canvas counter removed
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
    } else {
      if (game.animationId) {
        cancelAnimationFrame(game.animationId);
        game.animationId = null;
      }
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
    sfx.init();
    clearAllGameTimers();
    const game = gameRef.current;
    game.isGameOver = false;
    game.waitingForNextBall = false;
    game.countdownActive = false;
    game.currentSixes = 0;
    game.currentBalls = 6;
    game.currentBallIndex = 0;
    game.lastShotName = null;
    
    setGameState('playing');
    setScore(0);
    setBallsLeft(6);
    setSixesInRow(0);
    setMessage('');
    setActiveReaction(null);
    setCountdown(null);
  };
  
  const toggleMute = () => {
    sfx.muted = !isMuted;
    setIsMuted(!isMuted);
  };
  
  return (
    <div className="h-screen h-dvh max-h-screen w-screen max-w-full overflow-hidden flex flex-col justify-between items-center bg-gradient-to-br from-slate-950 via-[#0a1324] to-slate-900 select-none relative p-2 md:p-3">
      
      {/* Decoupled Floating Reaction Popup (Single-Side, Direction-Synced) */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-40 select-none" aria-hidden="true">
        {activeReaction && (
          <div
            key={activeReaction.id}
            className={`absolute bottom-10 ${
              activeReaction.side === 'right' 
                ? 'right-3 sm:right-6 md:right-8 items-end' 
                : 'left-3 sm:left-6 md:left-8 items-start'
            } pointer-events-none flex flex-col`}
          >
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

      {/* Main Stadium Frame - 100% Locked in Place */}
      <div className="w-full max-w-4xl h-full flex flex-col justify-between mx-auto relative z-10">
        <div className="bg-[#0f172a]/95 border-2 border-yellow-400/60 rounded-2xl shadow-2xl p-2.5 md:p-3.5 w-full h-full max-h-full flex flex-col justify-between relative backdrop-blur-md overflow-hidden">
          
          {/* Header Bar */}
          {gameState === 'playing' ? (
            <div className="flex items-center justify-between gap-2 px-3 py-1.5 bg-[#1e293b]/90 border border-yellow-400/30 rounded-xl shrink-0 h-12">
              <div className="flex items-center gap-2 shrink-0 w-44">
                <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-yellow-400/10 border border-yellow-400/30 text-yellow-400 text-[11px] font-mono font-bold uppercase shrink-0">
                  🦁 CHEPAUK FORTRESS
                </div>
                <span className="text-white font-black text-xs sm:text-sm tracking-wide hidden sm:inline truncate">
                  MS DHONI #7
                </span>
              </div>
              
              {/* Top Scorebug HUD: Live updates immediately on every shot without lag */}
              <div className="flex items-center gap-1.5 sm:gap-3 font-mono shrink-0">
                <div className="text-center px-2 py-0.5 rounded bg-black/40 border border-white/10 w-14 sm:w-16 shrink-0">
                  <span className="text-[9px] text-white/60 block leading-none font-sans font-semibold">TARGET</span>
                  <span className="text-xs sm:text-sm font-black text-yellow-400">36</span>
                </div>
                <div className="text-center px-2 py-0.5 rounded bg-black/40 border border-white/10 w-14 sm:w-16 shrink-0">
                  <span className="text-[9px] text-white/60 block leading-none font-sans font-semibold">RUNS</span>
                  <span className="text-xs sm:text-sm font-black text-green-400">{score}/36</span>
                </div>
                <div className="text-center px-2 py-0.5 rounded bg-black/40 border border-white/10 w-14 sm:w-16 shrink-0">
                  <span className="text-[9px] text-white/60 block leading-none font-sans font-semibold">BALLS</span>
                  <span className="text-xs sm:text-sm font-black text-white">{ballsLeft}</span>
                </div>
                <div className="text-center px-2 py-0.5 rounded bg-black/40 border border-yellow-400/40 w-14 sm:w-16 shrink-0">
                  <span className="text-[9px] text-yellow-400/80 block leading-none font-sans font-semibold">SIXES</span>
                  <span className="text-xs sm:text-sm font-black text-yellow-400">{sixesInRow}/6</span>
                </div>
              </div>

              {/* Sound toggle button */}
              <div className="shrink-0 w-24 flex justify-end">
                <button 
                  onClick={toggleMute}
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/5 hover:bg-white/10 text-white/70 text-xs font-mono border border-white/10 transition-colors shrink-0 cursor-pointer"
                  title={isMuted ? 'Unmute' : 'Mute'}
                >
                  {isMuted ? <VolumeX className="w-3.5 h-3.5 text-red-400" /> : <Volume2 className="w-3.5 h-3.5 text-yellow-400" />}
                  <span className="hidden md:inline">{isMuted ? 'Muted' : 'Sound ON'}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="flex justify-end mb-1 shrink-0 h-8">
              <button 
                onClick={toggleMute}
                className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 hover:bg-white/10 text-white/70 text-xs font-mono border border-white/10 transition-colors cursor-pointer"
              >
                {isMuted ? <VolumeX className="w-3.5 h-3.5 text-red-400" /> : <Volume2 className="w-3.5 h-3.5 text-yellow-400" />}
                <span>{isMuted ? 'Muted' : 'Sound ON'}</span>
              </button>
            </div>
          )}
          
          {/* State: Start Screen */}
          {gameState === 'start' && (
            <div className="flex-1 flex flex-col justify-between py-2 text-center overflow-y-auto">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-0.5 rounded-full bg-yellow-400/10 border border-yellow-400/30 text-yellow-400 text-xs font-mono font-bold uppercase mb-1">
                  🦁 CHEPAUK FORTRESS • MS DHONI #7
                </div>
                <h1 className="text-3xl md:text-4xl font-black text-center mb-1 bg-gradient-to-r from-yellow-400 via-amber-300 to-yellow-500 bg-clip-text text-transparent">
                  ETERNAL SEVEN • SAVE CSK!
                </h1>
                <p className="text-center text-white/80 text-xs md:text-sm font-semibold mb-3">
                  A fun, kid-friendly cricket game! Team up with MS Dhoni #7 and hit 6 sixes in a row to win the big match! ⚡
                </p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3 text-left">
                {/* Challenge Card */}
                <div className="bg-[#1e293b]/80 border border-yellow-400/30 rounded-xl p-3.5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center mb-1.5">
                      <span className="text-xl mr-2">🏏</span>
                      <h2 className="text-base font-black text-yellow-400">The Big Chepauk Match!</h2>
                    </div>
                    <p className="text-white/90 text-xs md:text-sm mb-1.5 font-medium leading-relaxed">
                      CSK needs 36 runs from the final 6 balls, and Captain Cool <span className="font-black text-yellow-400">MS DHONI #7</span> is stepping up to bat!
                    </p>
                    <p className="text-white/80 text-xs md:text-sm mb-2 font-medium leading-relaxed">
                      Time your swing to smash <span className="font-black text-yellow-400">6 super sixes in a row</span> into the cheering yellow stands and win the trophy!
                    </p>
                  </div>
                  <div className="bg-amber-500/10 border border-amber-400/30 rounded-lg p-2">
                    <p className="text-amber-300 font-bold text-xs">
                      ⚡ Watch out for fast and sneaky slow balls—one miss ends the over! ⚡
                    </p>
                  </div>
                </div>
                
                {/* How to Play */}
                <div className="bg-[#1e293b]/60 border border-white/10 rounded-xl p-3.5">
                  <h3 className="font-bold text-yellow-400 text-sm mb-2 flex items-center gap-1.5">
                    <span>📖</span> Easy Controls for Kids (One Button!)
                  </h3>
                  <ul className="text-white/80 space-y-1.5 text-xs">
                    <li className="flex items-start">
                      <span className="text-yellow-400 font-bold mr-1.5">✓</span>
                      <span>Click or press <span className="font-black text-yellow-400">SPACEBAR</span> when the ball enters the <span className="font-black text-yellow-400">SWEET SPOT • SIX ZONE</span></span>
                    </li>
                    <li className="flex items-start">
                      <span className="text-green-400 font-bold mr-1.5">✓</span>
                      <span>Swing early = <span className="font-bold text-green-400">Helicopter, Slog Sweep, or Flick Six!</span></span>
                    </li>
                    <li className="flex items-start">
                      <span className="text-amber-400 font-bold mr-1.5">✓</span>
                      <span>Swing right on time = <span className="font-bold text-amber-400">Straight Six over the bowler!</span></span>
                    </li>
                    <li className="flex items-start">
                      <span className="text-blue-400 font-bold mr-1.5">✓</span>
                      <span>Swing late = <span className="font-bold text-blue-400">Inside-Out, Upper Cut, or Cover Drive Six!</span></span>
                    </li>
                    <li className="flex items-start">
                      <span className="text-red-400 font-bold mr-1.5">✗</span>
                      <span>Miss the timing = <span className="font-bold text-red-400">Out! Tap Try Again anytime to play more</span></span>
                    </li>
                  </ul>
                </div>
              </div>
              
              <div className="text-center pt-1">
                <button
                  onClick={startGame}
                  className="w-full sm:w-auto px-10 py-3 rounded-xl bg-gradient-to-r from-yellow-500 via-amber-400 to-yellow-500 text-slate-950 font-black text-xl hover:brightness-110 active:scale-95 transition-all shadow-lg shadow-yellow-500/20 cursor-pointer"
                >
                  🚀 START CHASE • SPACEBAR 🚀
                </button>
              </div>
            </div>
          )}
          
          {/* State: Playing Canvas View (Zero-Scroll Responsive Fit) */}
          {gameState === 'playing' && (
            <div className="flex-1 min-h-0 w-full flex items-center justify-center relative overflow-hidden my-0.5">
              <canvas
                ref={canvasRef}
                width={600}
                height={700}
                className="max-h-[72vh] aspect-[6/7] w-auto h-full border-2 border-yellow-400/40 rounded-2xl shadow-2xl object-contain cursor-pointer shrink-0"
              />
            </div>
          )}
          
          {/* State: Victory Screen (Smooth 0.9s Delayed Modal) */}
          {gameState === 'win' && (
            <div className="animate-modal-fade flex-1 flex flex-col justify-center items-center py-4 text-center overflow-y-auto">
              <Trophy className="w-16 h-16 md:w-20 md:h-20 mx-auto text-yellow-400 mb-2 drop-shadow-[0_0_20px_rgba(249,205,5,0.6)]" />
              <h2 className="text-2xl md:text-4xl font-black text-yellow-400 mb-1">
                THALA FINISHES OFF IN STYLE! 🏆
              </h2>
              <p className="text-sm md:text-base font-bold text-white/90 mb-3">{message}</p>
              <div className="bg-[#1e293b]/80 border border-yellow-400/30 rounded-xl p-4 mb-4 max-w-md w-full">
                <p className="text-sm md:text-base text-yellow-400 font-bold mb-1">
                  🔥 You launched 6 consecutive maximums! 🔥
                </p>
                <p className="text-xs text-white/70">
                  Chepauk remains an unconquered fortress thanks to Thala Dhoni! 🦁
                </p>
              </div>
              <button
                onClick={startGame}
                disabled={!canRestart}
                className={`px-8 py-3 rounded-xl bg-gradient-to-r from-yellow-500 via-amber-400 to-yellow-500 text-slate-950 font-black text-lg transition-all shadow-lg ${
                  canRestart ? 'hover:brightness-110 active:scale-95 cursor-pointer opacity-100' : 'opacity-80 cursor-not-allowed'
                }`}
              >
                🎮 Play Again (SPACEBAR) 🎮
              </button>
            </div>
          )}
          
          {/* State: Heartbreak Defeat Screen (Guaranteed to show on any miss/mistime on balls 1-6) */}
          {gameState === 'lose' && (
            <div className="animate-modal-fade flex-1 flex flex-col justify-center items-center py-4 text-center overflow-y-auto">
              <XCircle className="w-16 h-16 md:w-20 md:h-20 mx-auto text-red-500 mb-2 drop-shadow-[0_0_20px_rgba(239,68,68,0.5)]" />
              <h2 className="text-2xl md:text-4xl font-black text-red-400 mb-1">
                HEARTBREAK AT CHEPAUK 😢
              </h2>
              <p className="text-sm md:text-base font-bold text-white/80 mb-3">{message}</p>
              <div className="bg-[#1e293b]/80 border border-red-500/30 rounded-xl p-4 mb-4 max-w-md w-full">
                <p className="text-sm text-white/80 font-bold mb-1">
                  You hit <span className="text-yellow-400">{sixesInRow}</span> sixes in a row ({score}/36 Runs).
                </p>
                <p className="text-xs text-white/60">
                  Needed 6 consecutive maximums in the final over to save CSK!
                </p>
              </div>
              <button
                onClick={startGame}
                disabled={!canRestart}
                className={`px-8 py-3 rounded-xl bg-gradient-to-r from-yellow-500 via-amber-400 to-yellow-500 text-slate-950 font-black text-lg transition-all shadow-lg ${
                  canRestart ? 'hover:brightness-110 active:scale-95 cursor-pointer opacity-100' : 'opacity-80 cursor-not-allowed'
                }`}
              >
                🔄 Try Again (SPACEBAR) 🔄
              </button>
            </div>
          )}

          {/* Bottom Instruction Pill (Shown strictly during active play; hidden immediately on game over/win) */}
          {gameState === 'playing' && (
            <div className="shrink-0 h-9 flex items-center justify-center py-0.5 z-20">
              <p className="text-slate-950 font-black text-[11px] sm:text-xs md:text-sm bg-gradient-to-r from-yellow-400 via-amber-300 to-yellow-400 px-4 sm:px-6 py-1.5 rounded-full shadow-lg border border-yellow-300 flex items-center gap-1.5 text-center">
                <span>⚡ Click or press <kbd className="bg-slate-950 text-yellow-400 px-1.5 py-0.5 rounded text-[10px] sm:text-[11px] font-mono font-bold">SPACEBAR</kbd> when ball enters SWEET SPOT • SIX ZONE!</span>
              </p>
            </div>
          )}

        </div>
      </div>

    </div>
  );
};

export default CricketGame;