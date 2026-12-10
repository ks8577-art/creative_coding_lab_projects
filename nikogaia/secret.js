// SECRET PATH + TRUE ENDING
// 5 fragments are hidden around the site. each one lights a dot in the bottom right corner.
// with all 5 found, typing your own name at identity starts the true ending.
//
// 1. shell            press ` (above tab) to open a hidden command line, type remember
// 2. page source      a comment in index.html says to type "rebuild"
// 3. right click      the 3rd right click on the page
// 4. link             add #origin to the link, then follow the logs to #9814
// 5. broadcast        smile while the NikoGaia broadcast is playing in the hub

// one hidden piece of the founder's memory
class Fragment {
  constructor(num, text) {
    this.num = num;
    this.text = text;
    this.found = false;
    this.glow = 0;      // bright right after it's found, then fades
  }

  // returns true only the first time it's found
  find() {
    if (this.found) return false;
    this.found = true;
    this.glow = 255;
    return true;
  }

  drawDot(x, y) {
    noStroke();
    if (this.found) {
      if (this.glow > 0) {
        fill(207, 232, 255, this.glow * 0.4);
        circle(x, y, 22);
        this.glow -= 2;
      }
      fill(207, 232, 255);
      circle(x, y, 6);
    } else {
      fill(255, 25);
      circle(x, y, 5);
    }
  }
}

let fragments = [];
let foundOrder = [];     // fragments in the order the player found them
let typedKeys = "";      // the last few letters typed, to catch "rebuild"
let rightClicks = 0;
let broadcast = null;    // the broadcast playing right now, or null
let trueEnd = false;

function setupSecret() {
  for (let i = 0; i < FRAGMENTS.length; i++) {
    fragments.push(new Fragment(i, FRAGMENTS[i]));
  }

  // 1. the hidden command line. ` opens and closes it
  document.addEventListener("keydown", function (e) {
    if (e.key !== "`" && e.key !== "~") return;
    let box = el("shell");
    if (box.style.display === "block") {
      e.preventDefault();
      closeShell();
      return;
    }
    if (document.activeElement && document.activeElement.tagName === "INPUT") return;
    if (!secretReady()) return;
    e.preventDefault();
    box.style.display = "block";
    el("shellOut").textContent = "";
    el("shellInput").value = "";
    el("shellInput").focus();
  });
  el("shellInput").addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeShell();
    if (e.key !== "Enter") return;
    let cmd = el("shellInput").value.trim().toLowerCase();
    el("shellInput").value = "";
    if (cmd === "remember" || cmd === "remember()") {
      el("shellOut").textContent = "";
      closeShell();
      findFragment(0);
    } else if (cmd !== "") {
      el("shellOut").textContent = "unknown command.";
    }
  });

  // 2. typing "rebuild" anywhere, but not inside an input box
  document.addEventListener("keydown", function (e) {
    if (document.activeElement && document.activeElement.tagName === "INPUT") return;
    if (e.key.length !== 1) return;
    typedKeys = (typedKeys + e.key.toLowerCase()).slice(-10);
    if (typedKeys.endsWith("rebuild")) findFragment(1);
  });

  // 3. the third right click
  document.addEventListener("contextmenu", function (e) {
    if (!secretReady()) return;
    rightClicks++;
    if (rightClicks === 1) whisper("again.");
    if (rightClicks === 2) whisper("once more.");
    if (rightClicks === 3) {
      e.preventDefault();
      findFragment(2);
    }
  });

  // 4. the logs
  window.addEventListener("hashchange", checkHash);
}

// fragments only count once the game has really started
function secretReady() {
  return integrityOn && !attack && scene !== "gameover" && scene !== "gameoverText";
}

function closeShell() {
  el("shell").style.display = "none";
  el("shellInput").blur();
}

function findFragment(i) {
  if (!secretReady()) return;
  if (!fragments[i].find()) return;
  foundOrder.push(fragments[i]);
  showFragment(fragments[i].text);
  fragmentTone();
  checkF09();
}

// F09 (the way into the logs) opens once the other 4 fragments are found
function f09Ready() {
  return fragments[0].found && fragments[1].found && fragments[2].found && fragments[4].found;
}

// file.html asks this from the other tab ("let" variables can't be read from another tab, functions can)
function f09Open() {
  return unlocked["09"] === true;
}

function checkF09() {
  if (!f09Ready() || unlocked["09"]) return;
  unlocked["09"] = true;
  newFiles.push("09");
  setTimeout(function () { showFragment("NEW FILE RECOVERED: F09"); }, 5000);
}

function allFound() {
  for (let i = 0; i < fragments.length; i++) {
    if (!fragments[i].found) return false;
  }
  return true;
}

// the line shows up in the bottom left for a few seconds
function showFragment(text) {
  let old = document.querySelector(".fragText");
  if (old) old.remove(); // only one at a time
  let d = document.createElement("div");
  d.className = "fragText";
  d.textContent = text;
  document.body.appendChild(d);
  setTimeout(function () { d.style.opacity = 0; }, 4000);
  setTimeout(function () { d.remove(); }, 7000);
}

// a low soft note, different from every other sound in the game
function fragmentTone() {
  let o = new p5.Oscillator("triangle");
  o.freq(220);
  o.amp(0);
  o.start();
  o.amp(0.12, 0.3);
  o.freq(110, 2);
  setTimeout(function () {
    o.amp(0, 1.2);
    setTimeout(function () { o.stop(); }, 1400);
  }, 900);
}

// hint for the command line: "> remember" flashes for a moment every so often
let commandFlash = 0;
let commandPos = [0, 0];
function drawCommandHint() {
  if (!integrityOn || stage < 1 || fragments[0].found || attack) return;
  if (commandFlash === 0 && random() < 0.0006) {   // about every 30 seconds
    commandFlash = 18;                             // about a third of a second
    commandPos = [random(40, width - 240), random(120, height - 80)];
  }
  if (commandFlash > 0) {
    noStroke();
    fill(sysColor(220));
    textAlign(LEFT, CENTER);
    textFont("Courier New");
    textSize(20);
    text("> remember", commandPos[0], commandPos[1]);
    commandFlash--;
  }
}

// five dim dots in the bottom right corner. called from draw
// they fill left to right in the order found, so any order looks the same
function drawFragmentDots() {
  if (el("hud").style.display !== "block") return;
  for (let i = 0; i < fragments.length; i++) {
    let x = width - 84 + i * 14;
    if (i < foundOrder.length) {
      foundOrder[i].drawDot(x, height - 22);
    } else {
      noStroke();
      fill(255, 25);
      circle(x, height - 22, 5);
    }
  }
}

// logs: #origin -> #cells -> #will -> #9814
function checkHash() {
  let key = location.hash.slice(1).toLowerCase();
  if (!LOGS[key] || !secretReady() || !unlocked["09"]) return;
  let log = LOGS[key];

  let html = '<div class="panel"><div class="head" style="color:#ff2a2a">' + log.title + "</div>";
  for (let i = 0; i < log.lines.length; i++) {
    html += '<div class="logLine">' + log.lines[i] + "</div>";
  }
  if (log.next) html += '<div class="faint">#' + log.next + "</div>";
  html += '</div><button id="logClose">[ close ]</button>';

  let box = el("archive");
  box.innerHTML = html;
  box.style.display = "flex";
  onClick("logClose", function () {
    closeArchive();
    // take the word off the link so it can be typed again
    history.replaceState(null, "", location.pathname + location.search);
  });

  if (key === "9814") findFragment(3);
}

// 5. the broadcast. plays in the hub after module 2 until the fragment is found
function maybeBroadcast() {
  if (scene !== "hub" || stage < 2 || fragments[4].found || attack || broadcast) return;
  if (el("archive").style.display === "flex") return;

  broadcast = { start: millis(), smileTime: 0, won: false };
  let box = el("broadcast");
  box.innerHTML = '<img src="assets/logo.png">' +
    '<div class="bHead">' + BROADCAST[0] + "</div>" +
    '<div id="bText"></div>';
  box.style.display = "flex";
  typeLines(el("bText"), [
    { text: BROADCAST[1], voice: true, mode: "deep", pause: 800 },
    { text: BROADCAST[2], voice: true, mode: "deep" }
  ]);
}

// called from draw
function updateBroadcast() {
  if (!broadcast) return;
  if (attack || scene !== "hub") {
    endBroadcast();
    return;
  }
  let t = millis() - broadcast.start;

  // the converted can't smile. you can.
  if (!broadcast.won && modelReady && faceFound && emotion === "happy") {
    broadcast.smileTime += deltaTime;
    if (broadcast.smileTime > 1200) {
      broadcast.won = true;
      broadcast.start = millis() - 12000; // ends 2 seconds from now
      el("bText").innerHTML = '<div class="red">...you still can.</div>';
      findFragment(4);
    }
  }

  if (t > 14000) endBroadcast();
}

function endBroadcast() {
  broadcast = null;
  el("broadcast").style.display = "none";
  el("broadcast").innerHTML = "";
}

// true ending. starts when you type your own name at identity with all 5 fragments
function startTrueEnding() {
  scene = "trueReveal";
  showCaption("");
  integrityOn = false; // let them read
  stage = 4;
  el("mods").textContent = "MODULES REPAIRED 4/4";

  let photo = "";
  if (snapshot) photo = '<img src="' + snapshot.canvas.toDataURL() + '" class="founderPhoto">';
  setUI(
    '<div class="panel">' +
    '<div class="head" style="color:#ff2a2a">NIKOGAIA // PERSONNEL FILE // 0001</div>' +
    '<div style="display:flex;gap:24px;align-items:flex-start">' + photo + '<div id="founderInfo"></div></div>' +
    '<div id="futureText"></div>' +
    "</div>"
  );

  let info = [{ text: "NAME: " + playerName.toUpperCase(), speed: 60, pause: 600 }];
  for (let i = 0; i < FOUNDER_FILE.length; i++) {
    info.push({ text: FOUNDER_FILE[i], speed: 40, pause: 500 });
  }

  typeLines(el("founderInfo"), info, function () {
    setTimeout(function () {
      // this time the sender name doesn't flicker back
      let lines = [{ text: "INCOMING // SENDER: " + playerName.toUpperCase(), cls: "msghead", speed: 20, pause: 600 }];
      for (let i = 0; i < FUTURE_SELF.length; i++) {
        lines.push({ text: FUTURE_SELF[i], cls: "msg", speed: 40, pause: 900 });
      }
      typeLines(el("futureText"), lines, function () {
        setTimeout(founderLocated, 2500);
      });
    }, 1500);
  });
}

function founderLocated() {
  setUI('<div class="big red">FOUNDER. LOCATED.</div>');
  setCorruption(4);
  flashFace = 10;
  playScream();
  sayLine("founder. located.", "deep", function () {
    integrityOn = true;
    trueEnd = true;
    startAttack("tabs", function () {
      goTo("jump");
    });
  });
}
