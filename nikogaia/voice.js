// VOICE browser speech
// modes: "normal", "deep", "glitch", "whisper"

let speakId = 0; // stops old line chains when a new one starts

function speak(line, mode, onDone) {
  speakId++;
  let myId = speakId;
  let said = line;
  if (mode === "glitch") said = glitchWords(line);

  let finished = false;
  function done() {
    if (finished || myId !== speakId) return;
    finished = true;
    if (onDone) onDone();
  }

  if (!window.speechSynthesis) {
    setTimeout(done, 1500 + line.length * 60);
    return;
  }
  speechSynthesis.cancel();
  let u = new SpeechSynthesisUtterance(said);
  u.lang = "en-US";
  u.pitch = 1;
  u.rate = 0.9;
  if (mode === "deep")    { u.pitch = 0.1; u.rate = 0.6; }
  if (mode === "glitch")  { u.pitch = random(0.2, 1.6); u.rate = random(0.7, 1.3); }
  if (mode === "whisper") { u.pitch = 0.4; u.rate = 0.8; u.volume = 0.4; }
  u.onend = done;
  // backup in case the browser never fires onend
  setTimeout(done, 1500 + said.length * 110);
  speechSynthesis.speak(u);
}

// speak a list of lines one after another and show each as a caption
// lines look like: [["text", "mode"], ["text"]]
function sayLines(lines, onDone) {
  if (lines.length === 0) {
    if (onDone) onDone();
    return;
  }
  let text = lines[0][0];
  let mode = lines[0][1] || "normal";
  showCaption(text);
  speak(text, mode, function () {
    sayLines(lines.slice(1), onDone);
  });
}

function sayLine(text, mode, onDone) {
  sayLines([[text, mode]], onDone);
}

// whispers never cut off a line that is already playing
// whispers don't touch speakId, so they never break a chain of lines
function whisper(text) {
  if (!window.speechSynthesis || speechSynthesis.speaking || speechSynthesis.pending) return;
  showCaption(text);
  let u = new SpeechSynthesisUtterance(text);
  u.lang = "en-US";
  u.pitch = 0.4;
  u.rate = 0.8;
  u.volume = 0.4;
  speechSynthesis.speak(u);
}

// cut and repeat random words: "someone before y, someone"
function glitchWords(line) {
  let words = line.split(" ");
  let out = [];
  for (let i = 0; i < words.length; i++) {
    out.push(words[i]);
    if (random() < 0.25) out.push(words[i]);
    if (random() < 0.1) out.push(words[i].slice(0, 2));
  }
  return out.join(" ");
}

function showCaption(text) {
  document.getElementById("caption").textContent = text;
}
