import { useState, useEffect } from "react";
import "./DartGame.css";

const DartGame = () => {
  // Player setup
  const [player1Name, setPlayer1Name] = useState("");
  const [player2Name, setPlayer2Name] = useState("");
  const [gameStarted, setGameStarted] = useState(false);
  const [currentPlayer, setCurrentPlayer] = useState(0); // 0 for player 1, 1 for player 2
  const [scores, setScores] = useState({ player1: 0, player2: 0 });
  const [winner, setWinner] = useState(null);

  // Game state
  const [dart1, setDart1] = useState(null);
  const [dart2, setDart2] = useState(null);
  const [question, setQuestion] = useState(null);
  const [userAnswer, setUserAnswer] = useState("");
  const [showAnswer, setShowAnswer] = useState(false);
  const [isCorrect, setIsCorrect] = useState(null);
  const [shooting, setShooting] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const [options, setOptions] = useState([]);
  const [animation, setAnimation] = useState("");

  // Generate random number between 1-12
  const generateDartNumber = () => {
    return Math.floor(Math.random() * 12) + 1;
  };

  // Generate multiple choice options
  const generateOptions = (correctAnswer) => {
    const opts = [correctAnswer];
    while (opts.length < 4) {
      const wrong = correctAnswer + Math.floor(Math.random() * 20) - 10;
      if (wrong > 0 && wrong !== correctAnswer && !opts.includes(wrong)) {
        opts.push(wrong);
      }
    }
    return opts.sort(() => Math.random() - 0.5);
  };

  // Shoot first dart
  const shootFirstDart = () => {
    if (shooting) return;
    setShooting(true);
    setAnimation("shoot");
    playSound("shoot");

    setTimeout(() => {
      const num = generateDartNumber();
      setDart1(num);
      setShooting(false);
      setAnimation("");
    }, 800);
  };

  // Shoot second dart
  const shootSecondDart = () => {
    if (shooting || dart1 === null) return;
    setShooting(true);
    setAnimation("shoot");
    playSound("shoot");

    setTimeout(() => {
      const num = generateDartNumber();
      setDart2(num);
      setShooting(false);
      setAnimation("");

      // Generate question
      const correctAnswer = dart1 * num;
      setQuestion({ num1: dart1, num2: num, answer: correctAnswer });
      setOptions(generateOptions(correctAnswer));
      setShowOptions(true);
      setUserAnswer("");
      setShowAnswer(false);
      setIsCorrect(null);
    }, 800);
  };

  // Check answer
  const checkAnswer = (answer) => {
    if (showAnswer) return;

    const userAns = typeof answer === "number" ? answer : parseInt(userAnswer);
    const correct = userAns === question.answer;

    setIsCorrect(correct);
    setShowAnswer(true);
    setAnimation(correct ? "correct" : "incorrect");

    if (correct) {
      setScores((prev) => {
        const newScores = {
          ...prev,
          [currentPlayer === 0 ? "player1" : "player2"]:
            prev[currentPlayer === 0 ? "player1" : "player2"] + 1
        };

        // Check for winner
        if (newScores.player1 >= 10) {
          setWinner(player1Name);
        } else if (newScores.player2 >= 10) {
          setWinner(player2Name);
        }

        return newScores;
      });
      playSound("correct");
    } else {
      playSound("incorrect");
    }
  };

  // Reset for new round
  const resetRound = () => {
    if (winner) return; // Don't reset if game is over

    setDart1(null);
    setDart2(null);
    setQuestion(null);
    setUserAnswer("");
    setShowAnswer(false);
    setIsCorrect(null);
    setShowOptions(false);
    setOptions([]);
    setAnimation("");

    // Switch to next player
    setCurrentPlayer((prev) => (prev === 0 ? 1 : 0));
  };

  // Start game
  const startGame = () => {
    if (!player1Name.trim() || !player2Name.trim()) {
      alert("Zəhmət olmasa hər iki oyunçunun adını daxil edin!");
      return;
    }
    setGameStarted(true);
    setCurrentPlayer(0);
  };

  // Reset game
  const resetGame = () => {
    setGameStarted(false);
    setCurrentPlayer(0);
    setScores({ player1: 0, player2: 0 });
    setWinner(null);
    resetRound();
  };

  // Scroll to question when it appears
  useEffect(() => {
    if (question) {
      // Small delay to ensure DOM is rendered
      setTimeout(() => {
        const questionElement = document.getElementById("question");
        if (questionElement) {
          questionElement.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }, 100);
    }
  }, [question]);

  // Scroll to result when answer is shown
  useEffect(() => {
    if (showAnswer) {
      const resultElement = document.getElementById("result");
      if (resultElement) {
        resultElement.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
  }, [showAnswer]);

  // Simple sound effects using Web Audio API
  const playSound = (type) => {
    try {
      const audioContext = new (window.AudioContext ||
        window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      switch (type) {
        case "shoot":
          oscillator.frequency.value = 300;
          oscillator.type = "sine";
          gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
          gainNode.gain.exponentialRampToValueAtTime(
            0.01,
            audioContext.currentTime + 0.2
          );
          oscillator.start(audioContext.currentTime);
          oscillator.stop(audioContext.currentTime + 0.2);
          break;
        case "correct":
          oscillator.frequency.value = 523.25; // C5
          oscillator.type = "sine";
          gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
          gainNode.gain.exponentialRampToValueAtTime(
            0.01,
            audioContext.currentTime + 0.3
          );
          oscillator.start(audioContext.currentTime);
          oscillator.stop(audioContext.currentTime + 0.3);
          break;
        case "incorrect":
          oscillator.frequency.value = 200;
          oscillator.type = "sawtooth";
          gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
          gainNode.gain.exponentialRampToValueAtTime(
            0.01,
            audioContext.currentTime + 0.3
          );
          oscillator.start(audioContext.currentTime);
          oscillator.stop(audioContext.currentTime + 0.3);
          break;
      }
    } catch (e) {
      // Sound not available, continue silently
    }
  };

  // Player name input screen
  if (!gameStarted) {
    return (
      <div className="dart-game">
        <div className="player-setup">
          <h1>🎯 MateDart 🌟</h1>
          <div className="player-inputs">
            <div className="player-input-group">
              <label htmlFor="player1">1-ci Oyunçu adı:</label>
              <input
                id="player1"
                type="text"
                className="player-name-input"
                placeholder="1-ci oyunçunun adını daxil edin"
                value={player1Name}
                onChange={(e) => setPlayer1Name(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && startGame()}
              />
            </div>
            <div className="player-input-group">
              <label htmlFor="player2">2-ci Oyunçu adı:</label>
              <input
                id="player2"
                type="text"
                className="player-name-input"
                placeholder="2-ci oyunçunun adını daxil edin"
                value={player2Name}
                onChange={(e) => setPlayer2Name(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && startGame()}
              />
            </div>
          </div>
          <button className="start-game-btn" onClick={startGame}>
            Oyuna Başla 🎯
          </button>
        </div>
      </div>
    );
  }

  // Winner screen
  if (winner) {
    return (
      <div className="dart-game">
        <div className="winner-screen">
          <div className="winner-icon">🏆</div>
          <h1>Təbriklər!</h1>
          <h2 className="winner-name">{winner} Qalib Gəldi! 🎉</h2>
          <div className="final-scores">
            <div className="final-score-item">
              <span className="final-score-name">{player1Name}:</span>
              <span className="final-score-value">{scores.player1}</span>
            </div>
            <div className="final-score-item">
              <span className="final-score-name">{player2Name}:</span>
              <span className="final-score-value">{scores.player2}</span>
            </div>
          </div>
          <button className="play-again-btn" onClick={resetGame}>
            Yenidən Oyna 🎯
          </button>
        </div>
      </div>
    );
  }

  const currentPlayerName = currentPlayer === 0 ? player1Name : player2Name;

  return (
    <div className="dart-game">
      <div className="game-header">
        <h1>🎯 MateDart 🌟</h1>
        <div className="scores-container">
          <div className={`player-score ${currentPlayer === 0 ? "active" : ""}`}>
            <span className="player-name">{player1Name}</span>
            <span className="score-value">{scores.player1}</span>
          </div>
          <div className="vs-divider">VS</div>
          <div className={`player-score ${currentPlayer === 1 ? "active" : ""}`}>
            <span className="player-name">{player2Name}</span>
            <span className="score-value">{scores.player2}</span>
          </div>
        </div>
        <div className="current-player-indicator">
          <span>Cari Növbə: <strong>{currentPlayerName}</strong></span>
        </div>
      </div>

      <div className="dart-board-container">
        <div className={`dart-board ${animation}`}>
          <div className="dart-numbers">
            <div
              className={`dart-number ${dart1 ? "visible" : ""} ${shooting && !dart1 ? "shooting" : ""
                }`}
            >
              {dart1 || "?"}
            </div>
            <div className="multiply-sign"></div>
            <div
              className={`dart-number ${dart2 ? "visible" : ""} ${shooting && dart1 && !dart2 ? "shooting" : ""
                }`}
            >
              {dart2 || "?"}
            </div>
          </div>
        </div>
      </div>

      <div className="controls">
        {!dart1 && (
          <button
            className="shoot-btn"
            onClick={shootFirstDart}
            disabled={shooting}
          >
            🎯 Birinci Oxu At
          </button>
        )}
        {dart1 && !dart2 && (
          <button
            className="shoot-btn"
            onClick={shootSecondDart}
            disabled={shooting}
          >
            🎯 İkinci Oxu At
          </button>
        )}
      </div>

      {question && (
        <div id="question" className="question-section">
          <div className="question">
            <h2>
              {question.num1} x {question.num2} = ?
            </h2>
          </div>

          {!showAnswer && (
            <>
              <div className="options-section">
                <div className="options-grid">
                  {options.map((opt, idx) => (
                    <button
                      key={idx}
                      className="option-btn"
                      onClick={() => checkAnswer(opt)}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {showAnswer && (
            <div id="result" className={`result ${isCorrect ? "correct" : "incorrect"}`}>
              {isCorrect ? (
                <>
                  <div className="result-icon">✅</div>
                  <div className="result-text">Təbriklər! Doğru cavab! 🌟</div>
                  <div className="result-points">+1 xal</div>
                </>
              ) : (
                <>
                  <div className="result-icon">❌</div>
                  <div className="result-text">
                    Düzgün deyil! Düzgün cavab:{" "}
                    <strong>{question.answer}</strong>
                  </div>
                </>
              )}
              <button className="next-btn" onClick={resetRound}>
                {currentPlayer === 0 ? `${player2Name} Növbəsi` : `${player1Name}ın Növbəsi`} 🎯
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default DartGame;
