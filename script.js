const wordDisplay = document.querySelector(".word-display");
const guessesText = document.querySelector(".guesses-text b");
const keyboardDiv = document.querySelector(".keyboard");
const hangmanImage = document.querySelector(".hangman-box img");
const gameModal = document.querySelector(".game-modal");
const [playAgainBtn, nextBtn] = gameModal.querySelectorAll("button");

const difficultyScreen = document.querySelector(".difficulty-screen");
const gameScreen = document.getElementById("game-container");
const backButton = document.querySelector(".back-button");
const startScreen = document.getElementById("start-screen"); // Start screen

let currentWord, correctLetters, wrongGuessCount;
let maxGuesses;

// Get difficulty from localStorage or fallback
const difficulty = localStorage.getItem("difficulty") || "normal";
switch (difficulty.toUpperCase()) {
  case "normal":
    maxGuesses = 6;
    break;
  default:
    maxGuesses = 6;
}

// Reset the game UI
const resetGame = () => {
  correctLetters = [];
  wrongGuessCount = 0;
  hangmanImage.src = "images/hangman-0.svg";
  guessesText.innerText = `${wrongGuessCount} / ${maxGuesses}`;
  wordDisplay.innerHTML = currentWord
    .split("")
    .map(() => `<li class="letter"></li>`)
    .join("");
  keyboardDiv.querySelectorAll("button").forEach((btn) => (btn.disabled = false));
  gameModal.classList.remove("show");
};

// Get a new word
const getRandomWord = () => {
  const { word, hint } = wordList[Math.floor(Math.random() * wordList.length)];
  currentWord = word;
  document.querySelector(".hint-text b").innerText = hint;
  resetGame();
};

// Show game result
const gameOver = (isVictory) => {
  const modalText = isVictory ? "You found the word:" : "The correct word was:";
  gameModal.querySelector("img").src = `images/${isVictory ? "victory" : "lost"}.gif`;
  gameModal.querySelector("h4").innerText = isVictory ? "Congrats!" : "Game Over!";
  gameModal.querySelector("p").innerHTML = `${modalText} <b>${currentWord}</b>`;
  gameModal.classList.add("show");

  nextBtn.style.display = isVictory ? "inline-block" : "none";
  playAgainBtn.style.display = isVictory ? "none" : "inline-block";
};

// Letter click logic
const initGame = (button, clickedLetter) => {
  if (currentWord.includes(clickedLetter)) {
    [...currentWord].forEach((letter, index) => {
      if (letter === clickedLetter) {
        const letterEls = wordDisplay.querySelectorAll("li");
        letterEls[index].innerText = letter;
        letterEls[index].classList.add("guessed");
      }
    });
    if (!correctLetters.includes(clickedLetter)) {
      correctLetters.push(clickedLetter);
    }
  } else {
    wrongGuessCount++;
    hangmanImage.src = `images/hangman-${wrongGuessCount}.svg`;
  }

  button.disabled = true;
  guessesText.innerText = `${wrongGuessCount} / ${maxGuesses}`;

  const uniqueLetters = [...new Set(currentWord)];
  if (wrongGuessCount === maxGuesses) return gameOver(false);
  if (correctLetters.length === uniqueLetters.length) return gameOver(true);
};

// QWERTY keyboard layout
const qwertyKeys = [
  ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
  ["a", "s", "d", "f", "g", "h", "j", "k", "l"],
  ["z", "x", "c", "v", "b", "n", "m"]
];

// Create the keyboard once
const createKeyboard = () => {
  keyboardDiv.innerHTML = ""; // Clear any existing buttons first

  qwertyKeys.forEach((row) => {
    const rowDiv = document.createElement("div");
    rowDiv.classList.add("keyboard-row");

    row.forEach((key) => {
      const button = document.createElement("button");
      button.innerText = key;
      button.addEventListener("click", (e) => initGame(e.target, key));
      rowDiv.appendChild(button);
    });

    keyboardDiv.appendChild(rowDiv);
  });
};

createKeyboard(); // Initialize the keyboard when the page loads

// Start/replay event
playAgainBtn.addEventListener("click", getRandomWord);
nextBtn.addEventListener("click", getRandomWord);

// Start initial round
getRandomWord();

// Back button logic
if (backButton) {
  backButton.addEventListener("click", () => {
    gameScreen.classList.add("hidden");
    difficultyScreen.classList.remove("hidden");
    resetGame();
  });
}

// Show difficulty screen after clicking start
document.getElementById("start-btn").addEventListener("click", () => {
  startScreen.classList.add("hidden"); // Hide the start screen
  difficultyScreen.classList.remove("hidden"); // Show the difficulty screen
});

// Difficulty selection
const difficultyButtons = document.querySelectorAll(".level-btn");
difficultyButtons.forEach((button) => {
  button.addEventListener("click", (e) => {
    const selectedDifficulty = e.target.getAttribute("data-level");
    localStorage.setItem("difficulty", selectedDifficulty);

    difficultyButtons.forEach((btn) => btn.classList.remove("selected"));
    e.target.classList.add("selected");

    difficultyScreen.classList.add("hidden");
    gameScreen.classList.remove("hidden");

    resetGame();
  });
});

// Highlight selected difficulty on load
const currentDifficulty = localStorage.getItem("difficulty") || "normal";
document
  .querySelector(`.level-btn[data-level="${currentDifficulty}"]`)
  ?.classList.add("selected");
