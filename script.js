const syllables = [
  "PA", "TRA", "BLE", "QUE", "TOR", "SOL", "RIO", "MAR", "LUZ", "PAN", "CHA", "BRI"
];

const roundEl = document.getElementById("round");
const scoreEl = document.getElementById("score");
const livesEl = document.getElementById("lives");
const timerEl = document.getElementById("timer");
const syllableEl = document.getElementById("syllable");
const bombEl = document.getElementById("bomb");
const feedbackEl = document.getElementById("feedback");
const formEl = document.getElementById("word-form");
const inputEl = document.getElementById("word-input");
const restartEl = document.getElementById("restart-btn");

let round = 1;
let score = 0;
let lives = 3;
let timer = 12;
let currentSyllable = "PA";
let usedWords = new Set();
let intervalId;

function randomSyllable() {
  return syllables[Math.floor(Math.random() * syllables.length)];
}

function setFeedback(message, type = "") {
  feedbackEl.textContent = message;
  feedbackEl.classList.remove("ok", "bad");
  if (type) feedbackEl.classList.add(type);
}

function syncHUD() {
  roundEl.textContent = String(round);
  scoreEl.textContent = String(score);
  livesEl.textContent = String(lives);
  timerEl.textContent = String(timer);
  syllableEl.textContent = currentSyllable;

  bombEl.classList.toggle("danger", timer <= 4);
}

function nextRound(success) {
  if (success) {
    score += 10;
    round += 1;
    setFeedback("¡Bien! Siguiente sílaba.", "ok");
  }

  timer = Math.max(6, 12 - Math.floor(round / 3));
  currentSyllable = randomSyllable();
  syncHUD();
}

function loseLife() {
  lives -= 1;
  if (lives <= 0) {
    stopGame();
    setFeedback("💥 Fin de la partida. Presiona Reiniciar para volver a jugar.", "bad");
    return;
  }

  setFeedback("Se acabó el tiempo. Pierdes una vida.", "bad");
  nextRound(false);
}

function stopGame() {
  clearInterval(intervalId);
  formEl.querySelector("button").disabled = true;
  inputEl.disabled = true;
}

function startTimer() {
  clearInterval(intervalId);
  intervalId = setInterval(() => {
    timer -= 1;
    bombEl.classList.toggle("shake");
    syncHUD();

    if (timer <= 0) {
      loseLife();
    }
  }, 1000);
}

function resetGame() {
  round = 1;
  score = 0;
  lives = 3;
  timer = 12;
  usedWords = new Set();
  currentSyllable = randomSyllable();
  formEl.querySelector("button").disabled = false;
  inputEl.disabled = false;
  inputEl.value = "";
  inputEl.focus();
  setFeedback("¡Nueva partida iniciada!");
  syncHUD();
  startTimer();
}

formEl.addEventListener("submit", (event) => {
  event.preventDefault();

  if (lives <= 0) return;

  const word = inputEl.value.trim().toLowerCase();
  const syllable = currentSyllable.toLowerCase();

  if (word.length < 3) {
    setFeedback("La palabra es demasiado corta.", "bad");
    return;
  }

  if (!word.includes(syllable)) {
    setFeedback(`La palabra debe contener \"${currentSyllable}\".`, "bad");
    return;
  }

  if (usedWords.has(word)) {
    setFeedback("Esa palabra ya fue usada.", "bad");
    return;
  }

  usedWords.add(word);
  inputEl.value = "";
  nextRound(true);
});

restartEl.addEventListener("click", resetGame);

resetGame();
