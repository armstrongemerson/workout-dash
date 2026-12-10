// =============================================================
//  Circuit Coach — the "brain" of the timer.
//  You don't need to edit this file to change workouts (see workout.js).
// =============================================================

const GET_READY = 10; // seconds of "get ready" before the first exercise

const $ = (id) => document.getElementById(id);
const els = {
  menu: $("menu"), menuGroups: $("menuGroups"), menuBtn: $("menuBtn"), round: $("round"), stage: $("stage"), phaseLabel: $("phaseLabel"),
  exName: $("exName"), gif: $("gif"), cues: $("cues"), time: $("time"), bar: $("bar"),
  next: $("next"), list: $("list"), settings: $("settings"), stations: $("stations"),
  app: document.querySelector(".app"),
  start: $("startBtn"), skip: $("skipBtn"), reset: $("resetBtn"), sound: $("soundBtn")
};

const RING = 2 * Math.PI * 54; // circumference of the timer circle
els.bar.style.strokeDasharray = RING;

let currentIndex = 0, workout, steps, stepIndex, remainingMs, endsAt, running, ticker, lastBeep;
let soundOn = true, audio, wakeLock;

// ---------- build the list of steps (get ready, work, rest, ...) ----------
function buildSteps(w) {
  if (w.mode === "cards") {
    // Card game: one long game clock, then done
    return [{ type: "cards", dur: w.minutes * 60, ex: 0, round: 1 }, { type: "done", dur: 0, ex: 0, round: 1 }];
  }
  if (w.mode === "turns") {
    // Turns mode: no clock. One step per drill; the coach taps "Next drill".
    return [...w.exercises.map((_, i) => ({ type: "turn", dur: 0, ex: i, round: 1 })), { type: "done", dur: 0, ex: 0, round: 1 }];
  }
  if (w.mode === "reps") {
    // Reps mode: count reps (tap Next), timed holds (tap Start hold), auto-timed rest between rounds.
    const s = [];
    for (let r = 1; r <= w.rounds; r++) {
      w.exercises.forEach((e, i) => {
        if (e.seconds) {
          for (let side = 1; side <= (e.perSide ? 2 : 1); side++) s.push({ type: "hold", dur: e.seconds, ex: i, round: r, side: e.perSide ? side : 0 });
        } else s.push({ type: "rep", dur: 0, ex: i, round: r });
      });
      if (r < w.rounds && w.roundRest > 0) s.push({ type: "roundRest", dur: w.roundRest, ex: 0, round: r + 1 });
    }
    s.push({ type: "done", dur: 0, ex: 0, round: w.rounds });
    return s;
  }
  const s = [{ type: "ready", dur: GET_READY, ex: 0, round: 1 }];
  for (let r = 1; r <= w.rounds; r++) {
    w.exercises.forEach((_, i) => {
      s.push({ type: "work", dur: w.work, ex: i, round: r });
      const lastInRound = i === w.exercises.length - 1;
      if (!lastInRound && w.rest > 0) s.push({ type: "rest", dur: w.rest, ex: i + 1, round: r });
      if (lastInRound && r < w.rounds && w.roundRest > 0) s.push({ type: "roundRest", dur: w.roundRest, ex: 0, round: r + 1 });
    });
  }
  s.push({ type: "done", dur: 0, ex: 0, round: w.rounds });
  return s;
}

// ---------- load a workout ----------
function loadWorkout(i) {
  currentIndex = Number(i);
  workout = WORKOUTS[currentIndex];
  steps = buildSteps(workout);
  stopTicker();
  running = false;
  stepIndex = 0;
  remainingMs = steps[0].dur * 1000;
  const mins = totalMinutes(workout);
  const isTurns = workout.mode === "turns";
  const isCards = workout.mode === "cards";
  if (isCards) card = { deck: newDeck(workout), i: -1, tally: workout.exercises.map(() => 0), key: null, saved: false };
  els.gif.classList.remove("tappable");
  els.time.classList.toggle("clocktext", isCards);
  els.skip.textContent = isCards ? "Pause" : "Skip";
  els.skip.disabled = false;
  const summary = isCards
    ? `${workout.minutes}-minute game · ${workout.exercises.length} exercise cards`
    : isTurns
    ? `${workout.exercises.length} drills · tap Next drill when everyone's done`
    : workout.mode === "reps"
    ? `${workout.rounds} rounds · ${workout.roundRest}s rest between rounds · tap Next after each move`
    : `${workout.work}s work · ${workout.rest}s rest · ${workout.rounds} rounds · about ${mins} min`;
  els.settings.innerHTML = summary + (workout.note ? `<span class="note">${workout.note}</span>` : "");
  els.skip.hidden = isTurns;
  els.list.innerHTML = workout.exercises.map((e, n) =>
    `<li data-i="${n}"><img src="${e.gif}" alt=""><span class="n">${e.name}</span><span class="tick" aria-hidden="true">✓</span></li>`
  ).join("");

  // Station mode: show every station at once
  const isStations = workout.mode === "stations";
  els.app.classList.toggle("is-stations", isStations);
  els.stations.hidden = !isStations;
  els.stations.innerHTML = isStations ? workout.exercises.map((e, n) =>
    `<li><span class="num">${n + 1}</span><span class="sname">${e.name}</span>` +
    `<span class="stip">${(e.cues || []).join(" · ")}</span>` +
    `<img src="${e.gif}" alt="${e.name} demo">` +
    (e.why ? `<span class="why">★ ${e.why}</span>` : "") + `</li>`
  ).join("") : "";
  render();
}

function totalMinutes(w) { return Math.round(buildSteps(w).reduce((t, s) => t + s.dur, 0) / 60); }

// ---------- workout menu (big cards instead of a dropdown) ----------
// Each workout gets its own link, like #w-speed-ladder, so you can text it to the team.
const slug = (w) => "w-" + w.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const TYPE = { stations: "Stations", turns: "Take turns", reps: "Reps", cards: "Game" };

function buildMenu() {
  const groups = [];
  WORKOUTS.forEach((w, i) => {
    const name = w.group || "Workouts";
    let g = groups.find((x) => x.name === name);
    if (!g) groups.push((g = { name, items: [] }));
    g.items.push({ w, i });
  });
  els.menuGroups.innerHTML = groups.map((g) => `
    <h3 class="menu-group">${g.name}</h3>
    <div class="cards">${g.items.map(({ w }) => {
      const length = w.mode === "cards" ? `${w.minutes} min`
        : w.mode === "turns" ? `${w.exercises.length} drills`
        : w.mode === "reps" ? `${w.rounds} rounds · ${w.exercises.length} moves`
        : `about ${totalMinutes(w)} min`;
      const gear = (w.equipment || []).length
        ? w.equipment.map((e) => `<span class="chip">${e}</span>`).join("")
        : `<span class="chip ok">No equipment</span>`;
      return `<a class="card" href="#${slug(w)}">
        <span class="card-type">${TYPE[w.mode] || "Timed circuit"} · ${length}</span>
        <span class="card-name">${w.name}</span>
        <span class="card-moves">${w.mode === "cards" ? `${w.exercises.length} exercise cards · flip one, do it, flip the next` : w.exercises.map((e) => e.name).join(" · ")}</span>
        <span class="card-gear">${gear}</span>
      </a>`;
    }).join("")}</div>`).join("");
}

function showMenu() {
  stopTicker(); running = false; releaseWake();
  els.app.classList.add("show-menu");
  els.menu.hidden = false;
  document.title = "Streator Sparks Workout Dash";
  window.scrollTo(0, 0);
}

function route() {
  const i = WORKOUTS.findIndex((w) => "#" + slug(w) === location.hash);
  if (i < 0) return showMenu();
  els.app.classList.remove("show-menu");
  els.menu.hidden = true;
  document.title = `${WORKOUTS[i].name} · Streator Sparks Workout Dash`;
  loadWorkout(i);
  window.scrollTo(0, 0);
}

// ---------- draw the screen ----------
function render() {
  const step = steps[stepIndex];
  const ex = workout.exercises[step.ex];
  const colors = { cards: "--work", rep: "--work", hold: "--work", turn: "--work", ready: "--ready", work: "--work", rest: "--rest", roundRest: "--rest", done: "--rest" };
  document.documentElement.style.setProperty("--phase", `var(${colors[step.type]})`);

  els.round.innerHTML = workout.mode === "turns"
    ? `<small>Drill</small>${step.type === "done" ? workout.exercises.length : step.ex + 1} / ${workout.exercises.length}`
    : `<small>${workout.mode === "stations" ? "Lap" : "Round"}</small>${step.round} / ${workout.rounds}`;
  els.start.textContent = running ? "Pause" : (stepIndex === 0 && remainingMs === step.dur * 1000 ? "Start" : "Go");
  els.start.classList.toggle("pause", running);

  if (step.type === "done" && workout.mode === "cards") { renderCardsDone(); return; }
  if (step.type === "done") {
    els.phaseLabel.textContent = "Finished";
    els.exName.textContent = "Great work, team!";
    els.time.textContent = "✓";
    els.bar.style.strokeDashoffset = 0;
    els.next.innerHTML = workout.finish ? `<b class="finish">${workout.finish}</b>` : "Get some water and stretch.";
    els.cues.innerHTML = "";
    els.start.textContent = "Again";
    markList(-1, true);
    return;
  }

  if (workout.mode === "cards") { renderCards(step); return; }
  if (workout.mode === "stations") { renderStations(step); return; }
  if (workout.mode === "turns") { renderTurns(step, ex); return; }
  if (workout.mode === "reps") { renderReps(step, ex); return; }

  const labels = { ready: "Get ready", work: "Work", rest: "Rest · up next", roundRest: `Water break · round ${step.round} next` };
  els.phaseLabel.textContent = labels[step.type];
  els.exName.textContent = ex.name;
  els.exName.classList.toggle("long", ex.name.length > 16); // long names get a smaller title so they fit
  if (els.gif.getAttribute("src") !== ex.gif) { els.gif.src = ex.gif; els.gif.alt = `${ex.name} demo`; }
  els.cues.innerHTML = (ex.cues || []).map((c) => `<li>${c}</li>`).join("") + (ex.why ? `<li class="why">★ ${ex.why}</li>` : "");

  const secs = Math.ceil(remainingMs / 1000);
  els.time.textContent = secs;
  els.bar.style.strokeDashoffset = RING * (1 - remainingMs / (step.dur * 1000));

  // "Up next" line during work
  const nextWork = steps.slice(stepIndex + 1).find((s) => s.type === "work");
  els.next.innerHTML = step.type === "work"
    ? (nextWork ? `Next: <b>${workout.exercises[nextWork.ex].name}</b>` : "Last one — finish strong!")
    : "Get in position.";

  markList(step.ex, false, step);
}

// Turns mode screen: show how many turns each girl takes, no countdown
function renderTurns(step, ex) {
  const total = workout.exercises.length;
  els.round.innerHTML = `<small>Drill</small>${step.ex + 1} / ${total}`;
  els.phaseLabel.textContent = workout.how || "Take turns";
  els.exName.textContent = ex.name;
  els.exName.classList.toggle("long", ex.name.length > 16); // long names get a smaller title so they fit
  if (els.gif.getAttribute("src") !== ex.gif) { els.gif.src = ex.gif; els.gif.alt = `${ex.name} demo`; }
  els.cues.innerHTML = (ex.cues || []).map((c) => `<li>${c}</li>`).join("") + (ex.why ? `<li class="why">★ ${ex.why}</li>` : "");
  els.time.textContent = ex.turns;
  els.bar.style.strokeDashoffset = 0;
  const nextEx = workout.exercises[step.ex + 1];
  els.next.innerHTML = `<b class="turns">turns each${ex.turnsNote ? " · " + ex.turnsNote : ""}</b>` +
    (nextEx ? `Next: <b>${nextEx.name}</b>` : "Last drill!");
  els.start.textContent = step.ex + 1 === total ? "Finish" : "Next drill";
  els.start.classList.remove("pause");
  markList(step.ex, false, { ...step, type: "work" });
}

// Reps mode screen: rep count to tap through, countdown for holds and rest
function renderReps(step, ex) {
  const isRest = step.type === "roundRest";
  els.phaseLabel.textContent = isRest ? `Rest · round ${step.round} next` : step.type === "hold" ? "Hold" : "Reps";
  els.exName.textContent = ex.name;
  els.exName.classList.toggle("long", ex.name.length > 16);
  if (els.gif.getAttribute("src") !== ex.gif) { els.gif.src = ex.gif; els.gif.alt = `${ex.name} demo`; }
  els.cues.innerHTML = (ex.cues || []).map((c) => `<li>${c}</li>`).join("") + (ex.why ? `<li class="why">★ ${ex.why}</li>` : "");
  const after = steps[stepIndex + 1];
  const upNext = after && after.type !== "done" && after.ex !== step.ex ? `Next: <b>${workout.exercises[after.ex].name}</b>` : "";

  if (step.type === "rep") {
    els.time.textContent = ex.reps;
    els.bar.style.strokeDashoffset = 0;
    els.next.innerHTML = `<b class="turns">${ex.unit || "reps"}</b>${upNext}`;
    els.start.textContent = after.type === "done" ? "Finish" : "Next";
  } else {
    els.time.textContent = Math.ceil(remainingMs / 1000);
    els.bar.style.strokeDashoffset = RING * (1 - remainingMs / (step.dur * 1000));
    const label = isRest ? "Get some water"
      : step.side === 1 ? "seconds · side 1" : step.side === 2 ? "seconds · side 2" : "seconds";
    els.next.innerHTML = `<b class="turns">${label}</b>${isRest ? "Up next: <b>" + ex.name + "</b>" : upNext}`;
    const fresh = remainingMs === step.dur * 1000;
    els.start.textContent = running ? "Pause" : step.type === "hold" && fresh ? "Start hold" : "Go";
  }
  els.start.classList.toggle("pause", running);
  markList(step.ex, false, step);
}

// Station mode screen: everyone is working at once, so show the rotation instead of one exercise
function renderStations(step) {
  const total = workout.exercises.length;
  const rotation = step.type === "work" ? step.ex + 1 : null;
  els.round.innerHTML = `<small>Lap</small>${step.round} / ${workout.rounds}`;
  els.phaseLabel.textContent = { ready: "Get ready", work: "Work", rest: "Rotate ↻", roundRest: "Rotate ↻" }[step.type];
  els.exName.textContent = step.type === "ready" ? "Go to your station"
    : rotation ? `Rotation ${rotation} of ${total}`
    : "Move to the next number";
  els.time.textContent = Math.ceil(remainingMs / 1000);
  els.bar.style.strokeDashoffset = RING * (1 - remainingMs / (step.dur * 1000));
  els.next.innerHTML = step.type === "work"
    ? "Quality reps! When it beeps, rotate."
    : `Station ${total} goes to station 1.`;
}

// ---------- Card Deck Challenge ----------
// A deck of exercise cards. Tap to flip one: it shows a random exercise and how many to do.
let card = null;

function shuffled(n, avoidFirst) {
  const d = [...Array(n).keys()];
  for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
  if (n > 1 && d[0] === avoidFirst) d.push(d.shift());   // never the same card twice in a row
  return d;
}
function newDeck(w) { return shuffled(w.exercises.length); }
// What the card says: "15 reps", "10 reps per leg", "30 seconds"
function cardAmount(e) {
  if (e.free) return { n: "★", unit: "Free pass" };
  if (e.seconds) return { n: e.seconds, unit: "seconds" };
  return { n: e.reps, unit: e.unit ? "reps " + e.unit : "reps" };
}
const bestKey = () => "sparks-best-" + slug(workout);
function getBest() { try { return Number(localStorage.getItem(bestKey())) || 0; } catch (e) { return 0; } }
function setBest(n) { try { localStorage.setItem(bestKey(), String(n)); } catch (e) {} }
const clock = (ms) => { const t = Math.ceil(ms / 1000); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`; };

function drawCard() {
  card.i++;
  // Used every card? Shuffle the deck again and keep going until time runs out
  if (card.i >= card.deck.length) card.deck.push(...shuffled(workout.exercises.length, card.deck[card.deck.length - 1]));
  const e = workout.exercises[card.deck[card.i]];
  if (!e.free) card.tally[card.deck[card.i]] += e.seconds || e.reps;
  beep(1200, 0.06);
  render();
}

function renderCards(step) {
  const exI = card.i >= 0 ? card.deck[card.i] : -1;
  const ex = exI >= 0 ? workout.exercises[exI] : null;
  els.round.innerHTML = `<small>Cards</small>${card.i + 1}`;
  els.phaseLabel.textContent = ex ? (ex.free ? "Lucky you!" : `Card ${card.i + 1}`) : "Shuffle up";
  const title = ex ? ex.name : "Ready to play?";
  els.exName.textContent = title;
  els.exName.classList.toggle("long", title.length > 16);
  const gif = ex ? ex.gif : "gifs/card-deck.svg";
  if (els.gif.getAttribute("src") !== gif) { els.gif.src = gif; els.gif.alt = ex ? `${ex.name} demo` : "Deck of cards"; }
  els.gif.classList.toggle("tappable", !ex);
  els.cues.innerHTML = ex
    ? (ex.cues || []).map((t) => `<li>${t}</li>`).join("")
    : `<li>Tap the deck to flip your first card</li><li>Do it, then flip the next one</li>`;
  els.time.textContent = clock(remainingMs);
  els.bar.style.strokeDashoffset = RING * (1 - remainingMs / (step.dur * 1000));

  // Only redraw the card when it changes, so the flip animation plays once
  if (card.key !== card.i) {
    card.key = card.i;
    const best = getBest();
    const amt = ex && cardAmount(ex);
    els.next.innerHTML = ex
      ? `<button type="button" class="playcard${ex.free ? " joker" : ""}" aria-label="Flip the next card"><span class="r">${amt.n}</span><span class="s">${ex.free ? "FREE" : ex.seconds ? "SEC" : "REPS"}</span></button>` +
        (ex.free ? `<b class="turns">Take a break!</b>` : ex.unit ? `<b class="turns">${ex.unit}</b>` : "")
      : `<b class="turns">${workout.minutes} minutes</b>How many cards can you get through?` +
        (best ? `<br>Your best: <b>${best} cards</b>` : "");
  }
  els.start.textContent = running ? "Next card" : card.i < 0 ? "Start" : "Go";
  els.start.classList.remove("pause");
  els.skip.textContent = "Pause";
  els.skip.disabled = !running;
  markList(ex ? exI : -1, false);
}

function renderCardsDone() {
  const n = card.i + 1;
  const best = getBest();
  if (!card.saved) { card.saved = true; card.newBest = n > best; if (card.newBest) setBest(n); }
  els.phaseLabel.textContent = "Time!";
  els.exName.textContent = `${n} cards!`;
  els.exName.classList.remove("long");
  els.gif.classList.remove("tappable");
  els.time.classList.remove("clocktext");
  els.time.textContent = "✓";
  els.bar.style.strokeDashoffset = 0;
  els.cues.innerHTML = workout.exercises.map((e, i) => card.tally[i]
    ? `<li>${card.tally[i]}${e.seconds ? " sec" : ""} ${e.name}</li>` : "").join("");
  els.next.innerHTML = card.newBest && n > 0 ? `<b class="finish">New personal best! 🎉</b>`
    : `<b class="finish">Your best: ${Math.max(best, n)} cards. Beat it next time!</b>`;
  els.start.textContent = "Again";
  els.start.classList.remove("pause");
  els.skip.disabled = true;
  els.round.innerHTML = `<small>Cards</small>${n}`;
  card.key = null;
  markList(-1, true);
}

function markList(current, allDone, step) {
  els.list.querySelectorAll("li").forEach((li) => {
    const i = Number(li.dataset.i);
    li.classList.toggle("now", i === current);
    let done = allDone;
    if (step && !allDone) {
      // done = this exercise's "work" step for the current round is already behind us
      done = steps.slice(0, stepIndex).some((s) => ["work", "turn", "rep", "hold"].includes(s.type) && s.ex === i && s.round === step.round) && i !== current;
    }
    li.classList.toggle("done", done);
  });
}

// ---------- the timer ----------
function tick() {
  remainingMs = Math.max(0, endsAt - Date.now());
  const secs = Math.ceil(remainingMs / 1000);
  if (secs <= 3 && secs > 0 && secs !== lastBeep) { beep(660, 0.12); lastBeep = secs; }
  if (remainingMs <= 0) nextStep(true);
  else render();
}

function nextStep(fromTimer) {
  stepIndex = Math.min(stepIndex + 1, steps.length - 1);
  const step = steps[stepIndex];
  remainingMs = step.dur * 1000;
  lastBeep = null;
  if (step.type === "done") { stopTicker(); running = false; if (fromTimer) beep(880, 0.8); releaseWake(); }
  else if (step.dur === 0 || (step.type === "hold" && steps[stepIndex - 1].type !== "hold")) {
    // A step with no clock (reps), or a new hold: stop the timer and wait for a tap
    // (side 2 of a side plank keeps going on its own)
    if (fromTimer) beep(990, 0.45);
    stopTicker(); running = false;
  }
  else {
    if (fromTimer) beep(step.type === "work" ? 990 : 520, 0.45);
    if (running) endsAt = Date.now() + remainingMs;
  }
  render();
}

function start() {
  if (steps[stepIndex].type === "done") { loadWorkout(currentIndex); }
  unlockAudio();
  running = true;
  endsAt = Date.now() + remainingMs;
  stopTicker();
  ticker = setInterval(tick, 100);
  keepAwake();
  render();
}
function pause() { running = false; stopTicker(); remainingMs = Math.max(0, endsAt - Date.now()); render(); }
function stopTicker() { clearInterval(ticker); ticker = null; }

// ---------- sound ----------
// iPhones and iPads only allow sound after someone taps the screen, so every tap "unlocks" it.
// They also put sound to sleep when the screen locks or you switch apps, so we wake it back up.

// Play beeps even when the iPhone's ring/silent switch is on silent (newer iPhones and iPads).
try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) {}

function unlockAudio() {
  try {
    if (!audio) {
      audio = new (window.AudioContext || window.webkitAudioContext)();
      // A tiny silent sound inside the tap fully unlocks sound on older iPhones
      const src = audio.createBufferSource();
      src.buffer = audio.createBuffer(1, 1, 22050);
      src.connect(audio.destination);
      src.start(0);
    }
    if (audio.state !== "running") audio.resume();
  } catch (e) { audio = null; }
}

function beep(freq, seconds) {
  if (!soundOn || !audio) return;
  try {
    if (audio.state !== "running") audio.resume();   // wake up sound if it fell asleep
    const t = audio.currentTime;
    const o = audio.createOscillator(), g = audio.createGain();
    o.frequency.value = freq; o.type = "square";
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.35, t + 0.01);  // louder, for a noisy gym
    g.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
    o.connect(g).connect(audio.destination);
    o.start(t); o.stop(t + seconds + 0.05);
  } catch (e) { /* no sound available */ }
}

// Unlock sound on ANY tap (a workout card, Start, Next, the Sound button...)
["pointerdown", "touchend", "click", "keydown"].forEach((evt) =>
  document.addEventListener(evt, unlockAudio, { capture: true, passive: true }));

// ---------- keep the iPad screen on while the timer runs ----------
async function keepAwake() {
  try { if ("wakeLock" in navigator && !wakeLock) wakeLock = await navigator.wakeLock.request("screen"); wakeLock?.addEventListener?.("release", () => (wakeLock = null)); }
  catch (e) { wakeLock = null; }
}
function releaseWake() { try { wakeLock?.release(); } catch (e) {} wakeLock = null; }
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState !== "visible") return;
  if (audio && audio.state !== "running") audio.resume();   // wake sound back up after a lock screen
  if (running) keepAwake();
});

// ---------- buttons ----------
// In reps mode, tapping Next on the last move of a round starts the rest timer by itself
function autoStartRest() { if (workout.mode === "reps" && steps[stepIndex].type === "roundRest") start(); }

els.start.addEventListener("click", () => {
  if (workout.mode === "cards") {
    unlockAudio();
    if (steps[stepIndex].type === "done") { loadWorkout(currentIndex); return; }
    if (!running && card.i < 0) { start(); drawCard(); return; }   // first tap: start the clock and flip
    if (!running) { start(); return; }                            // paused: keep going
    drawCard();
    return;
  }
  if (workout.mode === "reps") {
    const st = steps[stepIndex];
    unlockAudio(); keepAwake();
    if (st.type === "done") { loadWorkout(currentIndex); return; }
    if (st.dur === 0) { nextStep(false); autoStartRest(); return; }
    running ? pause() : start();
    return;
  }
  if (workout.mode === "turns") {
    if (steps[stepIndex].type === "done") { loadWorkout(currentIndex); return; }
    else nextStep(false);
    return;
  }
  running ? pause() : start();
});
function tapCard() { if (workout.mode === "cards" && steps[stepIndex].type !== "done") els.start.click(); }
els.gif.addEventListener("click", () => { if (workout.mode === "cards" && card.i < 0) tapCard(); });
els.next.addEventListener("click", (e) => { if (e.target.closest(".playcard") && running) tapCard(); });
els.skip.addEventListener("click", () => {
  if (workout.mode === "cards") { if (running) pause(); return; }
  if (steps[stepIndex].type !== "done") { nextStep(false); autoStartRest(); }
});
els.reset.addEventListener("click", () => { releaseWake(); loadWorkout(currentIndex); });
els.sound.addEventListener("click", () => {
  soundOn = !soundOn;
  els.sound.textContent = soundOn ? "Sound on" : "Sound off";
  els.sound.setAttribute("aria-pressed", String(soundOn));
  if (soundOn) { unlockAudio(); beep(880, 0.25); }   // test beep so you know it works
});
els.menuBtn.addEventListener("click", () => { location.hash = "workouts"; });
window.addEventListener("hashchange", route);
buildMenu();

loadWorkout(0);
route();
