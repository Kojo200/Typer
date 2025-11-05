// CONSTANTS ------------------------------------------------------------------
const FPS = 1000 / 60;

// Game variables -------------------------------------------------------------
const scene = document.getElementById("scene");
const brush = getBrush();

let centerX = scene.width * 0.5;
let padding = 10;
let top = padding;
let bottom = scene.height - padding;

let interval;
let points = 0;
let mistakes = 0;

let previusTs = null

let langauge = "en"
let allWords = [];
let availableWords = [];

let activeWords = [];

let minTimeBeforeNewWord = 2500;
let timeSinceLastWord = 0;

// Game engine ----------------------------------------------------------------

async function init() {
  // Do any initialization that is needed before the game starts.

  allWords = await loadWords(langauge);
  availableWords = shuffle([...allWords]);
  addActiveWord();
  previusTs = document.timeline.currentTime;
  requestAnimationFrame(update);

}

function addActiveWord() {
  let x = Math.floor(Math.random() * scene.width - 20) + 10;
  let y = Math.floor(Math.random() * scene.height - 20) + 10;
  activeWords.push({ word: getWord(), x, y });
}

function getWord() {
  if (availableWords.length == 0) {
    availableWords = shuffle([...allWords]);
  }
  return availableWords.pop();
}

function update(ts) {
  // Update to game logic.

  let dt = ts - previusTs;
  console.log(dt);

  timeSinceLastWord += dt;
  if (timeSinceLastWord >= minTimeBeforeNewWord) {
    addActiveWord();
    timeSinceLastWord = 0;
  }

  let isCorrect = false;
  let stillActive = [];
  for (let w of activeWords) {
    if (w.word.toLowerCase().includes(state)) {
      isCorrect = true;
      if (w.word.toLowerCase() == state) {
        points++;
      } else {
        stillActive.push(w);
      }
    } else {
      stillActive.push(w);
    }
  }

  activeWords = stillActive;

  if (isCorrect == false) {
    state = "";
    mistakes++;
  }

  draw();
  previusTs = ts;
  requestAnimationFrame(update);
}

function draw() {
  clearScreen();

  for (let w of activeWords) {
    brush.fillText(w.word, w.x, w.y);
  }



  brush.fillText(points, centerX, top);

  brush.fillText(state, centerX, bottom);
  // Draw the current game state.
}

await init(); // Start the game

// IO -------------------------------------------------------------------------

let state = ""

window.addEventListener("keydown", onKeyDown);

function onKeyDown(e) {
  state += e.key;
}

// Utility functions ----------------------------------------------------------

function getBrush() {
  return scene.getContext("2d");
}

function clearScreen() {
  if (brush) {
    brush.clearRect(0, 0, scene.width, scene.height);
  }
}

async function loadWords(langauge) {
  let rawWords = await (await fetch(`/words_${langauge}.txt`)).text()
  return rawWords.split("\n");
}

function shuffle(list) {

  for (let i = 0; i < list.length; i++) {
    let j = Math.floor(Math.random() * list.length);
    [list[i], list[j]] = [list[j], list[i]];
  }

  return list;
}