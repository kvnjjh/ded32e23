const syllables = ["RA", "TA", "PA", "CA", "RE", "TRA", "BLE", "MAR", "SOL", "LUZ"];

// Diccionario explícito de palabras válidas (puedes ampliarlo fácilmente)
const validWordsDictionary = [
  "rata", "raton", "correr", "carro", "parar", "paramo", "trampa", "trabajo", "cable",
  "estable", "marino", "amar", "solido", "girasol", "luz", "peluza", "catarata", "carreta",
  "patata", "camara", "barato", "trazo", "cabra", "calamar", "palabra", "tractor", "brillo"
];

const validWordsSet = new Set(validWordsDictionary.map((word) => word.toLowerCase()));
const usedWords = new Set();

const joinBtn = document.getElementById("join-btn");
const answerForm = document.getElementById("answer-form");
const answerInput = document.getElementById("answer-input");
const syllableEl = document.getElementById("syllable");
const timerEl = document.getElementById("timer");
const waitingText = document.getElementById("waiting-text");
const winnerView = document.getElementById("winner-view");
const playView = document.getElementById("play-view");
const bombEl = document.getElementById("bomb");
const chatMessages = document.getElementById("chat-messages");

let currentSyllable = "RA";
let timer = 12;
let timerId;
let playing = false;

function randomSyllable() {
  return syllables[Math.floor(Math.random() * syllables.length)];
}

function appendChat(message, tone = "normal") {
  const p = document.createElement("p");
  p.textContent = message;
  p.style.color = tone === "ok" ? "#7bf592" : tone === "bad" ? "#ff6d6d" : "#e6e06d";
  chatMessages.appendChild(p);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function updateHUD() {
  syllableEl.textContent = currentSyllable;
  timerEl.textContent = `${timer}s`;
  bombEl.classList.toggle("danger", timer <= 4);
}

function setPlayState() {
  playing = true;
  winnerView.classList.add("hidden");
  playView.classList.remove("hidden");
  joinBtn.classList.add("hidden");
  answerForm.classList.remove("hidden");
  waitingText.textContent = "🎮 Partida en curso";
  usedWords.clear();
  currentSyllable = randomSyllable();
  timer = 12;
  updateHUD();
  clearInterval(timerId);
  timerId = setInterval(() => {
    timer -= 1;
    updateHUD();

    if (timer <= 0) {
      appendChat("⏰ Tiempo agotado. Ronda perdida.", "bad");
      currentSyllable = randomSyllable();
      timer = 12;
      updateHUD();
    }
  }, 1000);
}

function endRoundWithWinner() {
  playing = false;
  clearInterval(timerId);
  playView.classList.add("hidden");
  winnerView.classList.remove("hidden");
  joinBtn.classList.remove("hidden");
  answerForm.classList.add("hidden");
  waitingText.textContent = "⏳ Esperando a 1 jugadores más...";
}

joinBtn.addEventListener("click", () => {
  appendChat("🟢 Te uniste a la partida.", "ok");
  setPlayState();
  answerInput.focus();
});

answerForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!playing) return;

  const word = answerInput.value.trim().toLowerCase();
  if (word.length < 3) {
    appendChat("❌ La palabra es demasiado corta.", "bad");
    return;
  }

  if (!word.includes(currentSyllable.toLowerCase())) {
    appendChat(`❌ Debe contener la sílaba ${currentSyllable}.`, "bad");
    return;
  }

  if (!validWordsSet.has(word)) {
    appendChat("❌ Esa palabra no está en el diccionario válido.", "bad");
    return;
  }

  if (usedWords.has(word)) {
    appendChat("❌ Esa palabra ya se usó en esta partida.", "bad");
    return;
  }

  usedWords.add(word);
  appendChat(`✅ Válida: ${word}`, "ok");
  currentSyllable = randomSyllable();
  timer = 12;
  updateHUD();
  answerInput.value = "";

  // demo: tras varias palabras, se vuelve a pantalla de ganador como en la captura
  if (usedWords.size >= 5) {
    appendChat("🏆 GigaBot ganó la última ronda.");
    endRoundWithWinner();
  }
});

updateHUD();
