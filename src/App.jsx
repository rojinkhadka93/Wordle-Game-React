import { useState, useEffect, useCallback } from "react";

import GameBoard from "./components/GameBoard";
import Keyboard from "./components/Keyboard";
import Modal from "./components/Modal";

import "./App.css";

const WORDS = [
  "APPLE",
  "BRAVE",
  "CHAIR",
  "DREAM",
  "FLAME",
  "GRAPE",
  "HOUSE",
  "MONEY",
  "PLANT",
  "SMILE",
  "WORLD",
  "BRAIN",
];

function App() {
  const [solutionWord, setSolutionWord] = useState(
    () => WORDS[Math.floor(Math.random() * WORDS.length)],
  );

  const [currentGuess, setCurrentGuess] = useState("");
  const [pastGuesses, setPastGuesses] = useState([]);
  const [gameStatus, setGameStatus] = useState("IN_PROGRESS");

  // Evaluate letters using a two-pass algorithm.
  const evaluateGuess = (guess) => {
    const result = Array(5).fill("absent");
    const remaining = {};

    // First pass: identify correct positions.
    for (let i = 0; i < 5; i++) {
      if (guess[i] === solutionWord[i]) {
        result[i] = "correct";
      } else {
        remaining[solutionWord[i]] = (remaining[solutionWord[i]] || 0) + 1;
      }
    }

    // Second pass: identify misplaced letters.
    for (let i = 0; i < 5; i++) {
      if (result[i] === "correct") continue;

      if (remaining[guess[i]] > 0) {
        result[i] = "present";
        remaining[guess[i]]--;
      }
    }

    return result;
  };

  // Submit the current guess.
  const submitGuess = useCallback(() => {
    if (gameStatus !== "IN_PROGRESS") return;
    if (currentGuess.length !== 5) return;

    const newGuess = {
      word: currentGuess,
      colors: evaluateGuess(currentGuess),
    };

    const updatedGuesses = [...pastGuesses, newGuess];

    setPastGuesses(updatedGuesses);
    setCurrentGuess("");

    if (currentGuess === solutionWord) {
      setGameStatus("WON");
    } else if (updatedGuesses.length === 6) {
      setGameStatus("LOST");
    }
  }, [currentGuess, pastGuesses, gameStatus, solutionWord]);

  // Handle physical and virtual keyboard input.
  const handleKeyPress = useCallback(
    (key) => {
      if (gameStatus !== "IN_PROGRESS") return;

      if (key === "ENTER") {
        submitGuess();
      } else if (key === "BACKSPACE") {
        setCurrentGuess((prev) => prev.slice(0, -1));
      } else if (/^[A-Z]$/.test(key) && currentGuess.length < 5) {
        setCurrentGuess((prev) => prev + key);
      }
    },
    [gameStatus, currentGuess, submitGuess],
  );

  // Physical keyboard listener.
  useEffect(() => {
    const handleKeyDown = (event) => {
      const key = event.key.toUpperCase();

      if (event.key === "Enter") {
        handleKeyPress("ENTER");
      } else if (event.key === "Backspace") {
        handleKeyPress("BACKSPACE");
      } else if (/^[A-Z]$/.test(key)) {
        handleKeyPress(key);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [handleKeyPress]);

  // Determine the keyboard colors.
  const getKeyboardColors = () => {
    const keyColors = {};

    const priority = {
      absent: 1,
      present: 2,
      correct: 3,
    };

    pastGuesses.forEach(({ word, colors }) => {
      word.split("").forEach((letter, index) => {
        const color = colors[index];

        if (
          !keyColors[letter] ||
          priority[color] > priority[keyColors[letter]]
        ) {
          keyColors[letter] = color;
        }
      });
    });

    return keyColors;
  };

  // Restart game.
  const restartGame = () => {
    let newWord;

    do {
      newWord = WORDS[Math.floor(Math.random() * WORDS.length)];
    } while (newWord === solutionWord);

    setSolutionWord(newWord);
    setCurrentGuess("");
    setPastGuesses([]);
    setGameStatus("IN_PROGRESS");
  };

  return (
    <div className="app">
      <header className="header">
        <h1>WORDLE</h1>
        <p>Guess the hidden 5-letter word!</p>
      </header>

      <GameBoard pastGuesses={pastGuesses} currentGuess={currentGuess} />

      <Keyboard onKeyPress={handleKeyPress} keyColors={getKeyboardColors()} />

      {gameStatus !== "IN_PROGRESS" && (
        <Modal
          status={gameStatus}
          solution={solutionWord}
          onRestart={restartGame}
        />
      )}
    </div>
  );
}

export default App;
