// TEMPORAL RETURN SYSTEM v0.3 NikoGaia horror game
// story.js = all story text + archive files
// face.js = webcam + emotions
// voice.js = speech
// this file = scenes, hub, archive, attacks, endings

// game state
let scene = "start";      // which screen we are on
let sceneStart = 0;       // millis when the scene started
let playerName = "";
let snapshot = null;      // webcam photo from boot used in the true ending
let lastSafe = "hub";     // where you go back to after dying
let stage = 0;            // modules repaired 0 to 4

let integrity = 100;
let integrityOn = false;
let nextThreshold = 75;   // surprise attack at 75, 50, 25
const DRAIN_PER_SEC = 0.12; // about 14 minutes from 100 to 0 if you stay neutral

let corruption = 0;       // 0 to 4
const SYS_COLORS = ["#33ff33", "#a6ff33", "#ffcc33", "#ff8833", "#ff3333"];

const MODULES = ["POWER", "COORDINATES", "STABILIZER", "IDENTITY"];
const MODULE_SCENES = ["power", "coords", "stab", "identity"];

let unlocked = {};        // archive files the player can open
let newFiles = [];        // files unlocked since the last hub visit
let openedTabs = [];      // archive tabs the site opened

let attack = null;        // the attack happening right now, or null
let faces = [];           // cyborg face images
let logoImg;
let scareFace = null;

let emotionStart = 0;
let faceLostStart = 0;
let lastWhisper = 0;
let lastFlash = 0;
let flashFace = 0;        // frames left to flash a cyborg face
let flashLogo = 0;        // frames left to flash the NikoGaia logo
let uiGlitchFrames = 0;

let stabTimer = 0;
let lastBreakLine = 0;
let lastMouseX = 0;
let lastMouseY = 0;

let jumpProgress = 0;
let jumpHideDone = false;

let parkG;
let parkBlocks = [];
let parkIndex = 0;
let parkStart = 0;
let birdTimer = 0;

let drone = null;
let typeJob = 0;
let showCam = false;

const EMOTION_LINES = ["felt that.", "careful.", "again?", "closer. when you do that.", "keep it in."];

// setup
function preload() {
  for (let i = 1; i <= 9; i++) {
    faces.push(loadImage("assets/creature" + i + ".jpg"));
  }
  logoImg = loadImage("assets/logo.png");
}

function setup() {
  pixelDensity(1);
  createCanvas(windowWidth, windowHeight);
  setupFace();
  el("logo").addEventListener("click", logoClicked);
  el("archBtn").addEventListener("click", openArchive);
  document.addEventListener("visibilitychange", tabChanged);
  setCorruption(0);
  setupSecret();
  goTo("start");
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

// small helpers
function el(id) {
  return document.getElementById(id);
}

function setUI(html) {
  typeJob++; // stop any text that is still typing
  el("ui").innerHTML = html;
}

function addUI(html) {
  el("ui").insertAdjacentHTML("beforeend", html);
}

// runs fn with the text when Enter is pressed in an input box
function onEnter(id, fn) {
  let box = el(id);
  box.focus();
  box.addEventListener("keydown", function (e) {
    if (e.key === "Enter") fn(box.value.trim());
  });
}

function onClick(id, fn) {
  el(id).addEventListener("click", fn);
}

function sceneTime() {
  return millis() - sceneStart;
}

function setCorruption(n) {
  corruption = n;
  document.body.style.setProperty("--sys", SYS_COLORS[n]);
}

function goTo(name) {
  scene = name;
  sceneStart = millis();
  showCaption("");
  if (name === "start") enterStart();
  if (name === "briefing") enterBriefing();
  if (name === "intro") enterIntro();
  if (name === "boot") enterBoot();
  if (name === "hub") enterHub();
  if (name === "power") enterPower();
  if (name === "coords") enterCoords();
  if (name === "stab") enterStab();
  if (name === "identity") enterIdentity();
  if (name === "jump") enterJump();
}

// typewriter
// types lines one by one into a box. each line: { text, cls, voice, mode, speed, pause }
function typeLines(box, lines, onDone) {
  typeJob++;
  let job = typeJob;
  let i = 0;

  function next() {
    if (job !== typeJob) return;
    if (i >= lines.length) {
      if (onDone) onDone();
      return;
    }
    let line = lines[i];
    i++;
    let div = document.createElement("div");
    if (line.cls) div.className = line.cls;
    box.appendChild(div);

    let typed = false;
    let spoken = !line.voice;
    function check() {
      if (typed && spoken) setTimeout(next, line.pause || 350);
    }
    if (line.voice) {
      speak(line.text, line.mode || "normal", function () {
        spoken = true;
        check();
      });
    }
    typeText(div, line.text, line.speed || 35, job, function () {
      typed = true;
      check();
    });
  }
  next();
}

function typeText(div, text, speed, job, done) {
  let k = 0;
  function step() {
    if (job !== typeJob) return;
    div.textContent = text.slice(0, k);
    k++;
    if (k <= text.length) setTimeout(step, speed);
    else done();
  }
  step();
}

// shortcut: type + speak lines into the main area. strings become spoken lines
function say(lines, onDone) {
  let list = [];
  for (let i = 0; i < lines.length; i++) {
    if (typeof lines[i] === "string") list.push({ text: lines[i], voice: true });
    else list.push(lines[i]);
  }
  typeLines(el("ui"), list, onDone);
}

// main loop
function draw() {
  updateFace();
  updateDrone();
  // keep the camera image moving. press V to see what the camera sees
  if (showCam) image(video, 20, height - 200, 240, 180);
  else image(video, 0, 0, 1, 1);

  // the park ending draws on top of itself, so no background
  if (scene === "park") {
    drawPark();
    return;
  }

  // after 99%: pure black, then the park grows out of the middle
  if (scene === "black") {
    background(0);
    if (sceneTime() > 4000) startPark();
    return;
  }

  background(0);
  drawVignette();
  drawScanlines();

  if (attack) {
    updateAttack();
  } else {
    updateScene();
  }

  updateIntegrity();
  updateEmotionFX();
  drawNoiseBars(corruption * 2 + (showingEmotion() ? 10 : 0));
  glitchUI();
  updateBroadcast();
  drawFragmentDots();
  drawCommandHint();
  if (scene === "jump") drawJump();

  // random NikoGaia logo flashes once things get corrupted
  if (corruption >= 2 && random() < 0.002) flashLogo = 3;
  if (flashLogo > 0) {
    tint(255, 140);
    image(logoImg, width / 2 - 300, height / 2 - 90, 600, 180);
    noTint();
    flashLogo--;
  }

  if (flashFace > 0 && faces.length > 0) {
    drawCyborg(random(faces), 0, 0, width, height);
    flashFace--;
  }

  lastMouseX = mouseX;
  lastMouseY = mouseY;
}

function updateScene() {
  if (scene === "stab") updateStab();
  if (scene === "jump") updateJump();
  if (scene === "gameover") drawScare();
}

// scenes

// start screen. a click is needed before sound can play
function enterStart() {
  setUI(
    '<div class="big">TEMPORAL RETURN SYSTEM v0.3</div>' +
    '<div class="dim">webcam and sound required. do not play in full screen.</div>' +
    '<button id="startBtn">[ begin test jump ]</button>'
  );
  onClick("startBtn", function () {
    userStartAudio();
    startDrone();
    goTo("briefing");
  });
}

// test briefing. the player has to tick "I understand" before the jump
function enterBriefing() {
  setUI('<div class="panel" id="brief" style="text-align:left;max-width:720px"></div>');
  let lines = [];
  for (let i = 0; i < BRIEFING.length; i++) {
    let cls = i === 0 ? "head" : "bline";
    lines.push({ text: BRIEFING[i], cls: cls, speed: 22, pause: 450 });
  }
  typeLines(el("brief"), lines, function () {
    if (scene !== "briefing") return;
    addUI('<label style="display:block;margin-top:22px;cursor:pointer">' +
          '<input type="checkbox" id="agreeBox" style="width:auto;margin:0 10px 0 0;vertical-align:middle"> I understand.</label>' +
          '<button id="testBtn" disabled style="opacity:0.3">[ start the test ]</button>');
    el("agreeBox").addEventListener("change", function () {
      el("testBtn").disabled = !this.checked;
      el("testBtn").style.opacity = this.checked ? 1 : 0.3;
    });
    onClick("testBtn", function () {
      if (!el("agreeBox").checked) return;
      goTo("intro");
    });
  });
}

// opening
function enterIntro() {
  setUI("");
  let lines = [];
  for (let i = 0; i < OPENING.length; i++) {
    let t = OPENING[i].replace("[now]", nowText());
    lines.push({ text: t, voice: i >= 4, speed: 45, pause: 600 });
  }
  typeLines(el("ui"), lines, function () {
    // the jump goes wrong
    flashFace = 8;
    playScream();
    setCorruption(1);
    setUI("");
    setTimeout(function () {
      setCorruption(0);
      say([{ text: "ERROR. ERROR. RETURN MODULE DAMAGED.", cls: "red big", voice: true, mode: "glitch" }], function () {
        setTimeout(function () { goTo("boot"); }, 1200);
      });
    }, 1200);
  });
}

// the real date and time, like "DECEMBER 11, 2026. 16:37."
function nowText() {
  let months = ["JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE", "JULY",
                "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER"];
  let d = new Date();
  return months[d.getMonth()] + " " + d.getDate() + ", " + d.getFullYear() + ". " +
         nf(d.getHours(), 2) + ":" + nf(d.getMinutes(), 2) + ".";
}

// [ back to hub ] button inside a module, so players can reread the hub message
function addBackButton() {
  addUI('<div><button id="backBtn">[ back to hub ]</button></div>');
  onClick("backBtn", function () {
    if (attack) return;
    el("logo").style.opacity = 1;
    document.title = "TRS v0.3";
    goTo("hub");
  });
}

// boot
function enterBoot() {
  setUI("");
  say(["jump interrupted. 3026. approximately.", "someone there. name."], function () {
    if (scene !== "boot") return;
    addUI('<input id="nameInput" maxlength="20" placeholder="name">');
    onEnter("nameInput", function (text) {
      if (text === "" || playerName !== "") return;
      playerName = text;
      bootScan();
    });
  });
}

function bootScan() {
  setUI("");
  say(["look. the light. hold still."], function () {
    setTimeout(function () {
      snapshot = video.get(); // save the player's face for the true ending
      try { localStorage.setItem("trs_name", playerName); } catch (e) {}
      integrityOn = true;
      el("hud").style.display = "block";
      el("archBtn").style.display = "block";
      unlockFiles("boot");
      // hint: it recognizes you for a split second, then corrects itself
      setUI('<div class="big" id="scanRes">WELCOME BACK</div>');
      setTimeout(function () { if (el("scanRes")) el("scanRes").textContent = "VISITOR. UNREGISTERED."; }, 90);
      setTimeout(function () {
      setUI("");
      say([
        playerName + ". four modules in the software. damaged.",
        "no way back. not like this.",
        { text: "someone before you. someone before y—", voice: true, mode: "glitch" }
      ], function () {
        goTo("hub");
      });
      }, 1600);
    }, 1500);
  });
}

// repair hub
function enterHub() {
  lastSafe = "hub";
  el("mods").textContent = "MODULES REPAIRED " + stage + "/4";

  let rows = "";
  for (let i = 0; i < MODULES.length; i++) {
    let status = '<span class="lock">[ LOCKED ]</span>';
    if (i < stage) status = "<span>[ REPAIRED ]</span>";
    if (i === stage) status = '<span class="dmg">[ DAMAGED ]</span>';
    rows += '<div class="mod"><span>0' + (i + 1) + "  " + MODULES[i] + "</span>" + status + "</div>";
  }
  setUI(
    '<div class="panel">' +
    '<div class="head">TRS v0.3 // REPAIR STATUS // ' + stage + "/4</div>" +
    rows +
    '<div id="hubText"></div>' +
    '<div id="hubBtns"></div>' +
    "</div>"
  );

  let lines = [];
  if (newFiles.length > 0) {
    lines.push({ text: "NEW FILES RECOVERED: F" + newFiles.join(", F") + ". open the archive.", cls: "notice", speed: 20, pause: 500 });
  }
  if (stage < MESSAGES.length) {
    lines.push({ text: "INCOMING // SENDER: UNKNOWN", cls: "msghead senderLine", speed: 20, pause: 400 });
    // hint: at some point while you read, the sender name flickers to your own name
    setTimeout(function () {
      let s = document.querySelector(".senderLine");
      if (!s || scene !== "hub") return;
      s.textContent = "INCOMING // SENDER: " + playerName.toUpperCase();
      setTimeout(function () { if (s) s.textContent = "INCOMING // SENDER: UNKNOWN"; }, 110);
    }, random(4000, 9000));
    for (let i = 0; i < MESSAGES[stage].length; i++) {
      lines.push({ text: MESSAGES[stage][i], cls: "msg", speed: 30, pause: 500 });
    }
  }

  typeLines(el("hubText"), lines, function () {
    if (scene !== "hub") return;
    el("hubBtns").innerHTML =
      '<button id="repairBtn">[ repair: ' + MODULES[stage] + " ]</button>" +
      '<button id="hubArch">[ archive ]</button>';
    onClick("repairBtn", function () {
      goTo(MODULE_SCENES[stage]);
    });
    onClick("hubArch", openArchive);
    setTimeout(maybeBroadcast, 2500);
  });
}

// called when a module is fixed
function moduleDone(unlockName) {
  stage++;
  setCorruption(stage);
  unlockFiles(unlockName);
  el("mods").textContent = "MODULES REPAIRED " + stage + "/4";
  goTo("hub");
}

// module 1: power
function enterPower() {
  lastSafe = "power";
  el("logo").style.opacity = 0.25;
  setUI("");
  say([{ text: "NO POWER", cls: "big", voice: false }, "no power. dark in here."], function () {
    if (scene !== "power") return;
    addUI('<div class="faint">light. only what\'s chosen.</div><div class="hidden">behind the logo</div>');
    addBackButton();
  });
}

function logoClicked() {
  if (scene !== "power" || attack) return;
  scene = "powerDone";
  el("logo").style.opacity = 1;
  setUI("");
  say([{ text: "POWER RESTORED", cls: "big", voice: false }, "bright now. they can see it too."], function () {
    moduleDone("power");
  });
}

// module 2: coordinates
function enterCoords() {
  lastSafe = "coords";
  setUI("");
  say(["origin. where."], function () {
    if (scene !== "coords") return;
    addUI('<input id="yearInput" maxlength="4" placeholder="____">' +
          '<div class="faint">leave. come back. the tab remembers.</div>');
    addBackButton();
    onEnter("yearInput", function (text) {
      if (scene !== "coords") return;
      let year = String(new Date().getFullYear()); // the year in the opening
      if (text === year) {
        scene = "coordsDone";
        document.title = "TRS v0.3";
        setUI("");
        say([{ text: "COORDINATES LOCKED", cls: "big", voice: false }, year + ". a quiet year. opening files. they aren't for you."], function () {
          moduleDone("coords");
        });
      } else {
        el("yearInput").value = "";
        sayLine("no.", "glitch");
      }
    });
  });
}

// the tab title changes when the player leaves the tab
function tabChanged() {
  if (document.hidden) {
    if (scene === "coords") document.title = "..." + new Date().getFullYear() + "...";
    else if (scene !== "start" && scene !== "briefing" && scene !== "intro") document.title = "come back.";
  } else {
    if (scene !== "coords") {
      // hint: sometimes it greets you like it knows you
      if (random() < 0.3 && scene !== "start" && scene !== "briefing" && scene !== "intro") {
        document.title = "welcome back.";
        setTimeout(function () { document.title = "TRS v0.3"; }, 1200);
      } else {
        document.title = "TRS v0.3";
      }
    }
  }
}

// module 3: stabilizer
function enterStab() {
  lastSafe = "stab";
  stabTimer = 0;
  setUI("");
  say(["shaking. not the signal."], function () {
    if (scene !== "stab") return;
    addUI('<div id="stabText" style="margin-top:20px">stability 0%</div><div class="faint">feel nothing.</div>');
    addBackButton();
  });
}

function updateStab() {
  if (!el("stabText")) return; // wait until the text is typed

  // with a face: stay neutral. without a face: don't move the mouse
  let calm;
  if (modelReady && faceFound) {
    calm = emotion === "neutral";
  } else {
    calm = mouseX === lastMouseX && mouseY === lastMouseY;
  }

  if (calm) {
    stabTimer += deltaTime;
  } else {
    if (stabTimer > 500 && millis() - lastBreakLine > 4000) {
      sayLine("there. you felt that. so did they.", "deep");
      lastBreakLine = millis();
    }
    stabTimer = 0;
  }

  // random flashes to make it hard to stay calm
  if (random() < 0.006) flashFace = 2;

  let pct = floor(min(stabTimer / 5000, 1) * 100);
  el("stabText").textContent = "stability " + pct + "%";
  drawWave(1 - pct / 100);

  if (stabTimer >= 5000) {
    scene = "stabDone";
    setUI('<div class="big">STABILIZED</div>');
    sayLine("quiet. good. stay.", "normal", function () {
      // attack 2: don't move
      startAttack("still", function () {
        moduleDone("stab");
      });
    });
  }
}

// module 4: identity
function enterIdentity() {
  lastSafe = "identity";
  unlockFiles("identity");
  setUI('<div class="big" id="scan">SCANNING</div>');
  sayLine("again. your face.", "normal", function () {
    if (scene !== "identity" || !el("scan")) return;
    el("scan").innerHTML = '<span class="red">MATCH: FOUNDER</span>';
    setTimeout(function () {
      if (!el("scan")) return;
      el("scan").textContent = "UNKNOWN";
      sayLine("unknown. unknown. we kn—", "glitch", function () {
        if (scene !== "identity") return;
        setUI('<div class="big">UNKNOWN</div>');
        say([
          { text: "NEW FILE RECOVERED: F08", cls: "notice", voice: false, speed: 20 },
          "say the word that wakes it."
        ], function () {
          if (scene !== "identity") return;
          addUI('<input id="codeInput" maxlength="30"><div><button id="idArch">[ archive ]</button></div>');
          onClick("idArch", openArchive);
          addBackButton();
          onEnter("codeInput", checkCode);
          // only with all 5 fragments found
          if (allFound()) setTimeout(function () { whisper("or say who you are."); }, 1500);
        });
      });
    }, 180);
  });
}

function checkCode(text) {
  if (scene !== "identity") return;
  let answer = text.toLowerCase();
  // secret: your own name, but only with all 5 fragments
  if (answer === playerName.toLowerCase()) {
    if (allFound()) {
      startTrueEnding();
    } else {
      el("codeInput").value = "";
      sayLine("not all of you. not yet.", "glitch");
    }
    return;
  }
  if (answer === "wake") {
    scene = "identityDone";
    stage = 4;
    el("mods").textContent = "MODULES REPAIRED 4/4";
    setUI("");
    say([{ text: "ACCEPTED", cls: "big", voice: false }, "accepted. something is coming through the files."], function () {
      // attack 1: close every tab
      startAttack("tabs", function () {
        goTo("jump");
      });
    });
  } else {
    el("codeInput").value = "";
    sayLine("no.", "glitch");
  }
}

// return jump
// a wave of glitches closes in from the edges and deletes the screen
// block by block. it reaches the middle exactly at 99%, then everything is black.
const BLOCK = 12;
let delBlocks = [];   // [x, y, threshold] for every block on screen

function enterJump() {
  lastSafe = "jump";
  setCorruption(4);
  jumpProgress = 0;
  jumpHideDone = false;
  el("archBtn").style.display = "none";
  setUI("");
  // the canvas goes on top of everything so the deletion covers the whole page
  document.querySelector("canvas").style.zIndex = 4;

  // each block gets deleted when progress passes its threshold.
  // edges have low thresholds, the middle has the highest. noise makes the edge ragged.
  delBlocks = [];
  let maxD = dist(0, 0, width / 2, height / 2);
  for (let y = 0; y < height; y += BLOCK) {
    for (let x = 0; x < width; x += BLOCK) {
      let d = dist(x + BLOCK / 2, y + BLOCK / 2, width / 2, height / 2) / maxD; // 0 middle, 1 corner
      let wobble = (noise(x * 0.01, y * 0.01) - 0.5) * 0.25 + random(-0.03, 0.03);
      delBlocks.push([x, y, d + wobble]);
    }
  }
  // outer blocks first. each block's threshold = its place in line, so the
  // deleted area matches the percentage 50% = half the screen is gone
  delBlocks.sort(function (a, b) { return b[2] - a[2]; });
  for (let i = 0; i < delBlocks.length; i++) {
    delBlocks[i][2] = (i / delBlocks.length) * 98;
  }
  // move attack text up so it doesn't cover the percentage
  el("alert").style.alignItems = "flex-start";
  el("alert").style.paddingTop = "16vh";
  el("alert").style.boxSizing = "border-box";
  sayLine("charging.");
}

function updateJump() {
  jumpProgress += (deltaTime / 1000) * 4; // about 25 seconds to 99%

  // attack 3 happens halfway through progress pauses during it
  if (jumpProgress >= 45 && !jumpHideDone) {
    jumpHideDone = true;
    startAttack("hide", null);
    return;
  }

  if (jumpProgress >= 99) {
    jumpProgress = 99;
    scene = "black";
    sceneStart = millis();
    integrityOn = false;
    el("hud").style.display = "none";
    el("logo").style.display = "none";
    showCaption("");
    if (window.speechSynthesis) speechSynthesis.cancel();
  }
}

// drawn every frame during the jump, even during the hide attack
function drawJump() {
  let p = min(jumpProgress, 99);

  // the percentage in the middle, always the same size
  noStroke();
  fill(sysColor(255));
  textAlign(CENTER, CENTER);
  textFont("Courier New");
  textSize(18);
  text("RETURN JUMP", width / 2, height / 2 - 40);
  textSize(48);
  text(floor(p) + "%", width / 2, height / 2 + 10);

  // the deletion wave
  for (let i = 0; i < delBlocks.length; i++) {
    let b = delBlocks[i];
    let gap = b[2] - p;
    if (gap <= 0) {
      fill(0);                       // deleted
      rect(b[0], b[1], BLOCK, BLOCK);
    } else if (gap < 4) {
      // the glitching front of the wave
      let r = random();
      if (r < 0.35) fill(0);
      else if (r < 0.55) fill(255, random(150, 255));
      else if (r < 0.75) fill(sysColor(random(120, 255)));
      else if (r < 0.88) fill(255, 0, 40, random(120, 255));
      else fill(0, 255, 255, random(80, 200));
      rect(b[0], b[1], BLOCK, BLOCK);
    }
  }

  // torn strips along the wave
  for (let i = 0; i < 6; i++) {
    let sy = random(height);
    let sh = random(2, 14);
    copy(0, sy, width, sh, random(-30, 30), sy, width, sh);
  }
}

// normal ending: the park
function startPark() {
  scene = "park";
  showCaption("");
  background(0);
  parkG = createGraphics(width, height);
  drawParkScene(parkG);

  // blocks appear starting from one pixel in the middle and grow outward
  parkBlocks = [];
  for (let y = 0; y < height; y += BLOCK) {
    for (let x = 0; x < width; x += BLOCK) {
      let d = dist(x, y, width / 2, height / 2) + random(0, 70);
      parkBlocks.push([x, y, d]);
    }
  }
  parkBlocks.sort(function (a, b) { return a[2] - b[2]; });
  parkIndex = 0;
  parkStart = millis();
  birdTimer = millis() + 4000;
}

function drawPark() {
  // slow at first a single pixel, then faster as it grows
  let perFrame = constrain(floor(1 + parkIndex * 0.03), 1, 140);
  for (let i = 0; i < perFrame && parkIndex < parkBlocks.length; i++) {
    let b = parkBlocks[parkIndex];
    image(parkG, b[0], b[1], BLOCK, BLOCK, b[0], b[1], BLOCK, BLOCK);
    parkIndex++;
  }

  let t = millis() - parkStart;

  // once the park is fully back: "you made it back."
  if (parkIndex >= parkBlocks.length && !el("endText")) {
    let d = document.createElement("div");
    d.id = "endText";
    d.style.cssText = "position:fixed;left:0;right:0;bottom:18%;text-align:center;z-index:7;" +
      "font-family:'Courier New',monospace;font-size:30px;letter-spacing:4px;color:#fff;" +
      "text-shadow:0 0 12px rgba(0,0,0,0.6);transition:opacity 4s;";
    document.body.appendChild(d);
    setTimeout(function () {
      typeText(d, "you made it back.", 90, typeJob, function () {});
    }, 1500);
  }
  if (t > 38000 && el("endText")) el("endText").style.opacity = 0;

  if (millis() > birdTimer && t < 40000 && parkIndex > parkBlocks.length * 0.15) {
    chirpSeries();
    birdTimer = millis() + random(700, 2500);
  }

  // slow fade out at the end
  if (t > 38000) {
    noStroke();
    fill(0, 6);
    rect(0, 0, width, height);
  }
}

function drawParkScene(g) {
  randomSeed(7);
  let w = g.width;
  let h = g.height;

  // sky
  for (let y = 0; y < h * 0.62; y++) {
    g.stroke(lerpColor(color(150, 205, 255), color(228, 244, 255), y / (h * 0.62)));
    g.line(0, y, w, y);
  }
  g.noStroke();
  g.fill(255, 250, 220);
  g.circle(w * 0.8, h * 0.15, h * 0.12);

  // hills
  g.fill(120, 180, 110);
  g.beginShape();
  g.vertex(0, h);
  for (let x = 0; x <= w; x += 20) {
    g.vertex(x, h * 0.55 + noise(x * 0.003) * h * 0.08);
  }
  g.vertex(w, h);
  g.endShape(CLOSE);

  // grass
  g.fill(90, 170, 70);
  g.rect(0, h * 0.62, w, h * 0.38);
  for (let i = 0; i < 3000; i++) {
    let x = random(w);
    let y = random(h * 0.62, h);
    g.stroke(60 + random(40), 140 + random(60), 50);
    g.line(x, y, x + random(-2, 2), y - random(4, 10));
  }

  // path
  g.noStroke();
  g.fill(210, 190, 150);
  g.beginShape();
  g.vertex(w * 0.47, h * 0.62);
  g.vertex(w * 0.53, h * 0.62);
  g.vertex(w * 0.72, h);
  g.vertex(w * 0.28, h);
  g.endShape(CLOSE);

  // trees
  for (let i = 0; i < 9; i++) {
    let x = random(w);
    let y = random(h * 0.62, h * 0.85);
    let size = random(120, 260) * (y / h);
    g.fill(100, 70, 40);
    g.rect(x - size * 0.08, y - size * 0.9, size * 0.16, size * 0.9);
    for (let j = 0; j < 8; j++) {
      g.fill(40 + random(40), 120 + random(60), 40 + random(30));
      g.circle(x + random(-size * 0.4, size * 0.4), y - size * 0.9 + random(-size * 0.4, size * 0.2), size * random(0.5, 0.8));
    }
  }
  randomSeed(millis()); // back to normal randomness
}

// short bird chirps made with an oscillator
function chirpSeries() {
  let count = floor(random(2, 5));
  for (let i = 0; i < count; i++) {
    setTimeout(chirp, i * 140);
  }
}

function chirp() {
  let o = new p5.Oscillator("sine");
  let f = random(2500, 4200);
  o.freq(f);
  o.amp(0);
  o.start();
  o.amp(0.06, 0.02);
  o.freq(f * 1.3, 0.08);
  setTimeout(function () {
    o.amp(0, 0.05);
    setTimeout(function () { o.stop(); }, 100);
  }, 110);
}

// archive
function unlockFiles(stageName) {
  let ids = Object.keys(FILES).sort();
  for (let i = 0; i < ids.length; i++) {
    let id = ids[i];
    if (FILES[id].unlock === stageName && !unlocked[id]) {
      unlocked[id] = true;
      newFiles.push(id);
    }
  }
}

function openArchive() {
  if (attack) return;
  newFiles = [];
  let ids = Object.keys(FILES).sort();
  let html = '<div class="head" style="width:660px;max-width:90vw">TRS v0.3 // RECOVERED ARCHIVE // NIKOGAIA NETWORK</div>';
  for (let i = 0; i < ids.length; i++) {
    let id = ids[i];
    let f = FILES[id];
    if (unlocked[id]) {
      html += '<div class="row"><span>F' + id + "  " + f.name + '</span><button data-file="' + id + '">[ open ]</button></div>';
    } else if (f.unlock === "never" || f.unlock === "fragments") {
      html += '<div class="row locked"><span>F' + id + "  ██████████</span><span>[ ENCRYPTED ]</span></div>";
    } else {
      html += '<div class="row locked"><span>F' + id + "  ██████████████</span><span>[ LOCKED ]</span></div>";
    }
  }
  html += '<button id="archClose">[ close ]</button>';
  let box = el("archive");
  box.innerHTML = html;
  box.style.display = "flex";

  let buttons = box.querySelectorAll("button[data-file]");
  for (let i = 0; i < buttons.length; i++) {
    buttons[i].addEventListener("click", function () {
      openFile(this.getAttribute("data-file"));
    });
  }
  onClick("archClose", closeArchive);
}

function closeArchive() {
  el("archive").style.display = "none";
}

function openFile(id) {
  let w = window.open("file.html?f=" + id, "_blank");
  if (w) openedTabs.push(w);
}

function openTabCount() {
  let count = 0;
  for (let i = 0; i < openedTabs.length; i++) {
    if (openedTabs[i] && !openedTabs[i].closed) count++;
  }
  return count;
}

// attacks
// "tabs" = close every archive tab in 15 s
// "still" = don't touch mouse or keyboard for 6 s
// "hide" = hide your face from the webcam
function startAttack(type, onWin) {
  closeArchive();
  attack = { type: type, start: millis(), onWin: onWin, hiddenTime: 0, mx: mouseX, my: mouseY };
  let box = el("alert");
  box.style.display = "flex";
  flashFace = 6;

  if (type === "tabs") {
    if (openTabCount() === 0) { endAttack(true); return; }
    box.textContent = "C L O S E  T H E M";
    sayLine("other windows. inside.", "deep");
  }
  if (type === "still") {
    box.textContent = "D O N T  M O V E";
    sayLine("movement.", "deep");
  }
  if (type === "hide") {
    if (!modelReady) { endAttack(true); return; }
    box.textContent = "H I D E";
    sayLine("your face. found.", "deep");
  }
}

function updateAttack() {
  let t = millis() - attack.start;

  // red pulse
  noStroke();
  fill(255, 0, 0, 30 + sin(frameCount * 0.3) * 25);
  rect(0, 0, width, height);

  if (attack.type === "tabs") {
    let left = openTabCount();
    el("alert").textContent = "C L O S E  T H E M  (" + left + ")";
    // glitch spreading in from the edges
    let edge = map(t, 0, 15000, 0, min(width, height) / 2);
    fill(random(60, 200), 0, 0, 200);
    rect(0, 0, width, edge);
    rect(0, height - edge, width, edge);
    rect(0, 0, edge, height);
    rect(width - edge, 0, edge, height);
    drawNoiseBars(floor(t / 400));
    if (left === 0) endAttack(true);
    else if (t > 15000) endAttack(false);
    return;
  }

  if (attack.type === "still") {
    let grace = 1500; // time to read the warning
    if (t < grace) {
      attack.mx = mouseX;
      attack.my = mouseY;
    } else if (abs(mouseX - attack.mx) > 3 || abs(mouseY - attack.my) > 3) {
      endAttack(false);
      return;
    }
    if (t > grace + 6000) endAttack(true);
    return;
  }

  if (attack.type === "hide") {
    if (t > 3000) {
      if (faceFound) {
        endAttack(false);
        return;
      }
      attack.hiddenTime += deltaTime;
      el("alert").textContent = "H I D E  " + max(0, ceil((4000 - attack.hiddenTime) / 1000));
      if (attack.hiddenTime > 4000) endAttack(true);
    }
  }
}

function endAttack(won) {
  let a = attack;
  attack = null;
  el("alert").style.display = "none";
  if (won) {
    showCaption("");
    if (a && a.onWin) a.onWin();
  } else {
    gameOver();
  }
}

// any key during "don't move" = fail
function keyPressed() {
  let typing = document.activeElement && document.activeElement.tagName === "INPUT";
  if ((key === "v" || key === "V") && !typing && !attack) showCam = !showCam;
  if (attack && attack.type === "still" && millis() - attack.start > 1500) {
    endAttack(false);
  }
}

// integrity bar + emotion rule
function updateIntegrity() {
  if (!integrityOn || attack || scene === "gameover" || scene === "gameoverText") return;

  // normal: slow drain. emotion: 10x faster. face gone: 5x faster
  let rate = DRAIN_PER_SEC;
  let fast = false;
  if (showingEmotion()) {
    rate = rate * 10;
    fast = true;
  } else if (modelReady && !faceFound) {
    rate = rate * 5;
    fast = true;
    if (faceLostStart === 0) faceLostStart = millis();
    if (millis() - faceLostStart > 2500 && millis() - lastWhisper > 6000) {
      whisper("where did you go.");
      lastWhisper = millis();
    }
  }
  if (faceFound) faceLostStart = 0;
  integrity -= (rate * deltaTime) / 1000;

  let shown = max(integrity, 0);
  el("barFill").style.width = shown + "%";
  // bar flashes red while it drains fast
  let red = shown < 25 || (fast && frameCount % 16 < 8);
  el("barFill").style.background = red ? "#ff2a2a" : "";
  el("pct").textContent = floor(shown) + "%";

  // live status under the bar
  let stat = "SUBJECT: SCANNING...";
  if (modelReady) {
    if (!faceFound) stat = "SUBJECT: NOT FOUND";
    else stat = "SUBJECT: VISIBLE // " + (emotion === "neutral" ? "CALM" : emotion.toUpperCase());
  }
  el("faceStat").textContent = stat;
  el("faceStat").style.color = fast ? "#ff2a2a" : "";

  if (integrity <= 0) {
    integrity = 0;
    gameOver();
    return;
  }
  if (integrity <= nextThreshold && nextThreshold > 0) {
    nextThreshold -= 25;
    surpriseAttack();
  }
}

// surprise attacks only happen in the hub and inside the modules
function surpriseAttack() {
  let ok = ["hub", "power", "coords", "stab", "identity"];
  if (!ok.includes(scene)) return;
  let type = "still";
  if (modelReady && random() < 0.5) type = "hide";
  startAttack(type, null);
}

function updateEmotionFX() {
  if (!integrityOn) return;
  if (showingEmotion()) {
    if (emotionStart === 0) emotionStart = millis();
    el("emo").style.visibility = frameCount % 20 < 12 ? "visible" : "hidden";
    el("ui").style.transform = "translate(" + random(-4, 4) + "px," + random(-4, 4) + "px)";
    if (millis() - lastWhisper > 5000) {
      // hint: once in a while they whisper something else
      whisper(random() < 0.12 ? "we remember you." : random(EMOTION_LINES));
      lastWhisper = millis();
    }
    if (millis() - emotionStart > 3000 && millis() - lastFlash > 3000) {
      flashFace = 2;
      lastFlash = millis();
    }
  } else {
    emotionStart = 0;
    el("emo").style.visibility = "hidden";
    el("ui").style.transform = "";
  }
}

// death / jump scare
function gameOver() {
  attack = null;
  closeArchive();
  el("alert").style.display = "none";
  scene = "gameover";
  sceneStart = millis();
  scareFace = random(faces);
  setUI("");
  playScream();
  setTimeout(function () {
    scene = "gameoverText";
    sayLine("...again. back to the last safe place.", "deep", function () {
      integrity = max(integrity, 50);
      nextThreshold = floor((integrity - 1) / 25) * 25;
      goTo(lastSafe);
    });
  }, 1600);
}

function drawScare() {
  if (!scareFace) return;
  let shakeX = random(-30, 30);
  let shakeY = random(-30, 30);
  drawCyborg(scareFace, shakeX - 40, shakeY - 40, width + 80, height + 80);
  if (frameCount % 6 < 2) {
    noStroke();
    fill(255);
    rect(0, 0, width, height);
  }
}

// sound
function playScream() {
  let n = new p5.Noise("white");
  let o = new p5.Oscillator("sawtooth");
  n.amp(0);
  o.amp(0);
  o.freq(90);
  n.start();
  o.start();
  n.amp(0.5, 0.02);
  o.amp(0.4, 0.02);
  o.freq(40, 1.2);
  setTimeout(function () {
    n.amp(0, 0.2);
    o.amp(0, 0.2);
    setTimeout(function () { n.stop(); o.stop(); }, 300);
  }, 1300);
}

// low humming drone that gets louder with corruption and emotion
function startDrone() {
  let o1 = new p5.Oscillator("sine");
  let o2 = new p5.Oscillator("sine");
  let nz = new p5.Noise("brown");
  o1.freq(55);
  o2.freq(58.5); // slightly off, so it wobbles
  o1.amp(0);
  o2.amp(0);
  nz.amp(0);
  o1.start();
  o2.start();
  nz.start();
  drone = { o1: o1, o2: o2, nz: nz };
}

function updateDrone() {
  if (!drone || frameCount % 30 !== 0) return;
  let target = 0.04 + corruption * 0.025;
  if (showingEmotion()) target += 0.05;
  if (scene === "park" || scene === "black") target = 0;
  drone.o1.amp(target, 0.8);
  drone.o2.amp(target, 0.8);
  drone.nz.amp(target * 0.5, 0.8);
}

// visual effects
function sysColor(alpha) {
  let c = color(SYS_COLORS[corruption]);
  c.setAlpha(alpha);
  return c;
}

// dark red glow at the edges, stronger as things get corrupted
function drawVignette() {
  let pulse = 0.04 * sin(frameCount * 0.03);
  let strength = 0.12 + corruption * 0.1 + pulse;
  let g = drawingContext.createRadialGradient(
    width / 2, height / 2, min(width, height) * 0.25,
    width / 2, height / 2, max(width, height) * 0.75
  );
  g.addColorStop(0, "rgba(0,0,0,0)");
  g.addColorStop(1, "rgba(130,0,10," + strength + ")");
  // save and restore so the gradient doesn't stay as the fill color for later shapes
  drawingContext.save();
  drawingContext.fillStyle = g;
  drawingContext.fillRect(0, 0, width, height);
  drawingContext.restore();
}

function drawScanlines() {
  stroke(sysColor(12));
  strokeWeight(1);
  for (let y = 0; y < height; y += 4) {
    line(0, y, width, y);
  }
}

function drawNoiseBars(count) {
  noStroke();
  for (let i = 0; i < count; i++) {
    let r = random();
    if (r < 0.4) fill(sysColor(random(20, 90)));
    else if (r < 0.7) fill(255, 0, 30, random(20, 80));
    else fill(255, random(10, 60));
    rect(random(-50, width), random(height), random(20, width / 2), random(1, 6));
  }
}

// text on the page jumps and splits colors sometimes
function glitchUI() {
  if (corruption > 0 && random() < 0.008 * corruption) {
    el("ui").style.textShadow =
      random(-5, 5) + "px 0 rgba(255,0,0,.8), " + random(-5, 5) + "px 0 rgba(0,255,255,.8)";
    uiGlitchFrames = floor(random(2, 6));
  } else if (uiGlitchFrames > 0) {
    uiGlitchFrames--;
    if (uiGlitchFrames === 0) el("ui").style.textShadow = "";
  }
}

// shaking waveform for the stabilizer amount 0 to 1
function drawWave(amount) {
  stroke(sysColor(255));
  strokeWeight(2);
  noFill();
  beginShape();
  for (let x = 0; x <= width; x += 8) {
    let y = height * 0.72 + sin(x * 0.02 + frameCount * 0.2) * amount * 80 + random(-1, 1) * amount * 40;
    vertex(x, y);
  }
  endShape();
}

// glitchy full-screen flash of a cyborg creature
function drawCyborg(img, x, y, w, h) {
  push();
  image(img, x, y, w, h);

  // color split
  tint(255, 0, 0, 90);
  image(img, x + 12, y, w, h);
  tint(0, 255, 255, 70);
  image(img, x - 12, y, w, h);
  noTint();

  // sliced and shifted strips
  for (let i = 0; i < 10; i++) {
    let sy = random(height);
    let sh = random(5, 40);
    copy(0, sy, width, sh, random(-40, 40), sy, width, sh);
  }
  pop();
}
