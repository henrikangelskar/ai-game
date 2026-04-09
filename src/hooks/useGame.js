import { useRef, useState, useCallback, useEffect } from 'react';

const TOTAL_ROUNDS = 20;
const BASE_SPEED = 1.4;
const SPEED_INCREMENT_TIME = 0.02;
const MAX_SPEED = 12;
const PERFECT_THRESHOLD = 0.03;
const GOOD_THRESHOLD = 0.08;
const OK_THRESHOLD = 0.18;

const PERFECT_POINTS = 5;
const GOOD_POINTS = 3;
const OK_POINTS = 1;

export function useGame() {
  const [scores, setScores] = useState([0, 0]);
  const [currentPlayer, setCurrentPlayer] = useState(1);
  const [round, setRound] = useState(1);
  const [speed, setSpeed] = useState(BASE_SPEED);
  const [position, setPosition] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [winner, setWinner] = useState(null);
  const [started, setStarted] = useState(false);
  const [running, setRunning] = useState(false);

  const posRef = useRef(0);
  const dirRef = useRef(1);
  const speedRef = useRef(BASE_SPEED);
  const runningRef = useRef(false);
  const waitingRef = useRef(false);
  const frameRef = useRef(null);
  const lastTimeRef = useRef(0);

  const animate = useCallback((timestamp) => {
    if (!runningRef.current) return;

    if (!lastTimeRef.current) lastTimeRef.current = timestamp;
    const delta = (timestamp - lastTimeRef.current) / 1000;
    lastTimeRef.current = timestamp;

    speedRef.current = Math.min(speedRef.current + SPEED_INCREMENT_TIME * delta, MAX_SPEED);

    posRef.current += dirRef.current * speedRef.current * delta;

    if (posRef.current >= 1) {
      posRef.current = 1;
      dirRef.current = -1;
    } else if (posRef.current <= 0) {
      posRef.current = 0;
      dirRef.current = 1;
    }

    setPosition(posRef.current);
    setSpeed(speedRef.current);

    frameRef.current = requestAnimationFrame(animate);
  }, []);

  const startRound = useCallback(() => {
    const startPos = Math.random() < 0.5 ? 0 : 1;
    posRef.current = startPos;
    dirRef.current = startPos === 0 ? 1 : -1;
    lastTimeRef.current = 0;
    runningRef.current = true;
    waitingRef.current = false;

    setPosition(startPos);
    setRunning(true);

    frameRef.current = requestAnimationFrame(animate);
  }, [animate]);

  const startGame = useCallback(() => {
    setStarted(true);
    startRound();
  }, [startRound]);

  const strike = useCallback(() => {
    if (!started || !runningRef.current || waitingRef.current) return;

    runningRef.current = false;
    setRunning(false);
    cancelAnimationFrame(frameRef.current);

    const distFromCenter = Math.abs(posRef.current - 0.5);

    let points = 0;
    let result;
    if (distFromCenter <= PERFECT_THRESHOLD) {
      result = 'perfect';
      points = PERFECT_POINTS;
    } else if (distFromCenter <= GOOD_THRESHOLD) {
      result = 'good';
      points = GOOD_POINTS;
    } else if (distFromCenter <= OK_THRESHOLD) {
      result = 'ok';
      points = OK_POINTS;
    } else {
      result = 'miss';
      points = 0;
    }

    setFeedback({ type: result, points });

    const newScores = [...scores];
    newScores[currentPlayer - 1] += points;
    setScores(newScores);

    const newRound = round + 1;

    if (round >= TOTAL_ROUNDS) {
      setTimeout(() => {
        if (newScores[0] === newScores[1]) {
          setWinner('tie');
        } else {
          setWinner(newScores[0] > newScores[1] ? 1 : 2);
        }
      }, 600);
      return;
    }

    waitingRef.current = true;
    setTimeout(() => {
      const nextPlayer = currentPlayer === 1 ? 2 : 1;
      setCurrentPlayer(nextPlayer);
      setRound(newRound);
      setFeedback(null);
      startRound();
    }, 900);
  }, [started, scores, currentPlayer, round, startRound]);

  const resetGame = useCallback(() => {
    cancelAnimationFrame(frameRef.current);
    runningRef.current = false;
    waitingRef.current = false;
    speedRef.current = BASE_SPEED;

    setScores([0, 0]);
    setCurrentPlayer(1);
    setRound(1);
    setSpeed(BASE_SPEED);
    setPosition(0);
    setFeedback(null);
    setWinner(null);
    setStarted(true);

    setTimeout(() => startRound(), 50);
  }, [startRound]);

  useEffect(() => {
    return () => cancelAnimationFrame(frameRef.current);
  }, []);

  return {
    scores,
    currentPlayer,
    round,
    speed,
    position,
    feedback,
    winner,
    started,
    running,
    startGame,
    strike,
    resetGame,
    TOTAL_ROUNDS,
    BASE_SPEED,
    MAX_SPEED,
  };
}
