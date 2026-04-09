import { useRef, useState, useCallback, useEffect } from 'react';

const WINNING_SCORE = 5;
const BASE_SPEED = 2.5;
const SPEED_INCREMENT_MISS = 0.4;
const SPEED_INCREMENT_TIME = 0.02;
const MAX_SPEED = 12;
const PERFECT_THRESHOLD = 0.04;
const GOOD_THRESHOLD = 0.1;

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

    let newScores;
    if (distFromCenter <= PERFECT_THRESHOLD) {
      setFeedback('perfect');
      newScores = [...scores];
      newScores[currentPlayer - 1] += 1;
      setScores(newScores);
      speedRef.current = Math.max(speedRef.current - 0.3, BASE_SPEED);
      setSpeed(speedRef.current);
    } else if (distFromCenter <= GOOD_THRESHOLD) {
      setFeedback('good');
      newScores = [...scores];
      newScores[currentPlayer - 1] += 1;
      setScores(newScores);
    } else {
      setFeedback('miss');
      newScores = scores;
      speedRef.current = Math.min(speedRef.current + SPEED_INCREMENT_MISS, MAX_SPEED);
      setSpeed(speedRef.current);
    }

    if (newScores[0] >= WINNING_SCORE || newScores[1] >= WINNING_SCORE) {
      setTimeout(() => {
        setWinner(newScores[0] >= WINNING_SCORE ? 1 : 2);
      }, 600);
      return;
    }

    waitingRef.current = true;
    setTimeout(() => {
      const nextPlayer = currentPlayer === 1 ? 2 : 1;
      setCurrentPlayer(nextPlayer);
      setRound((r) => r + 1);
      setFeedback(null);
      startRound();
    }, 900);
  }, [started, scores, currentPlayer, startRound]);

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
    BASE_SPEED,
    MAX_SPEED,
  };
}
