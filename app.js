// ====== Konfiguration ======
const MAX_FAILS = 8; // stage0.png ... stage8.png (stage8 = verloren)
const WIN_STAGE = 9; // stage9.png (gewonnen)
const POST_STAGE_1 = 10; // stage10.png (nach 4s, immer)
const POST_STAGE_2 = 11; // stage11.png (nach weiteren 10s, immer)

// ====== Spiel-Status ======
let secret = "";
let guessed = new Set();
let fails = 0;
let gameOver = false;

// Endsequenz-Timer merken, damit "Neu" sie stoppen kann
let postGameTimers = [];

// ====== DOM ======
const stageImg = document.getElementById("stageImg");
const wordDisplay = document.getElementById("wordDisplay");
const keyboard = document.getElementById("keyboard");
const message = document.getElementById("message");
const failsText = document.getElementById("failsText");
const newBtn = document.getElementById("newBtn");

// ====== Helpers ======
function pickWord() {
  const w = WORDS[Math.floor(Math.random() * WORDS.length)];
  return w.toUpperCase();
}

function showStageNumber(n) {
  stageImg.src = `assets/stage${n}.png`;
}

function setStageByFails() {
  showStageNumber(fails);
  failsText.textContent = `Fehler: ${fails}/${MAX_FAILS}`;
}

function renderWord() {
  const shown = secret
    .split("")
    .map(ch => (guessed.has(ch) ? ch : "•"))
    .join(" ");
  wordDisplay.textContent = shown;
}

function disableAllKeys() {
  keyboard.querySelectorAll("button").forEach(b => (b.disabled = true));
}

function clearPostGameTimers() {
  postGameTimers.forEach(id => clearTimeout(id));
  postGameTimers = [];
}

function schedulePostGameStages() {
  // nach 4s -> stage10
  postGameTimers.push(
    setTimeout(() => {
      showStageNumber(POST_STAGE_1);
    }, 4000)
  );

  // nach weiteren 10s (also 14s nach Spielende) -> stage11
  postGameTimers.push(
    setTimeout(() => {
      showStageNumber(POST_STAGE_2);
    }, 14000)
  );
}

// ====== Spielende prüfen ======
function endIfNeeded() {
  const won = secret.split("").every(ch => guessed.has(ch));

  if (won) {
    gameOver = true;
    message.textContent = "🎉 Gewonnen!";
    disableAllKeys();

    // Sofort Gewinnbild
    showStageNumber(WIN_STAGE);

    // Egal ob Win/Lose: Endsequenz
    schedulePostGameStages();
    return;
  }

  if (fails >= MAX_FAILS) {
    gameOver = true;
    message.textContent = `💥 Verloren. Wort war: ${secret}`;
    disableAllKeys();

    // Verlustbild (stage7) erzwingen
    showStageNumber(MAX_FAILS);

    // Egal ob Win/Lose: Endsequenz
    schedulePostGameStages();
  }
}

// ====== Guess-Handling ======
function onGuess(letter) {
  if (gameOver) return;

  if (guessed.has(letter)) return;
  guessed.add(letter);

  const btn = keyboard.querySelector(`button[data-letter="${letter}"]`);
  if (btn) btn.disabled = true;

  if (!secret.includes(letter)) {
    fails++;
    setStageByFails();
  }

  renderWord();
  endIfNeeded();
}

// ====== Tastatur bauen ======
function buildKeyboard() {
  keyboard.innerHTML = "";
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜ".split("");

  letters.forEach(l => {
    const b = document.createElement("button");
    b.className = "key";
    b.textContent = l;
    b.dataset.letter = l;
    b.addEventListener("click", () => onGuess(l));
    keyboard.appendChild(b);
  });
}

// ====== Reset ======
function resetGame() {
  clearPostGameTimers(); // wichtig: Endsequenz stoppen, falls noch aktiv

  secret = pickWord();
  guessed = new Set();
  fails = 0;
  gameOver = false;

  message.textContent = "";

  buildKeyboard();
  setStageByFails(); // lädt stage0 und setzt Fehlertext
  renderWord();
}

// ====== Events ======
newBtn.addEventListener("click", resetGame);

// Optional: Hardware-Tastatur support (Tablet/Laptop)
document.addEventListener("keydown", (e) => {
  const key = e.key.toUpperCase();
  const allowed = "ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜ";
  if (allowed.includes(key)) onGuess(key);
});

// ====== Start ======
resetGame();
