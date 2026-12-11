// FACE TRACKING face-api.js
// face-api.js gives us a global called "faceapi" don't make a variable with that name
const MODEL_URL = "https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/";

let video;
let modelReady = false;
let faceBusy = false;     // true while a detection is running
let faceFound = false;
let emotion = "neutral";  // "neutral" or the strongest emotion above 0.75
let expressions = null;   // the 7 raw scores

function setupFace() {
  video = createCapture(VIDEO);
  video.size(320, 240);
  video.hide();
  video.elt.muted = true;
  video.elt.setAttribute("playsinline", "");
  setTimeout(function () { video.elt.play().catch(function () {}); }, 500);
  loadFaceModels();
}

async function loadFaceModels() {
  try {
    await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL);
    await faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL);
    modelReady = true;
    console.log("face model ready");
  } catch (err) {
    console.log("face model failed to load", err);
  }
}

// call this every frame from draw
async function updateFace() {
  if (!modelReady || faceBusy) return;
  if (video.elt.readyState < 2) return; // camera not giving frames yet
  faceBusy = true;
  try {
    let result = await faceapi
      .detectSingleFace(video.elt, new faceapi.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.2 }))
      .withFaceExpressions();
    if (result) {
      faceFound = true;
      expressions = result.expressions;
      emotion = readEmotion(expressions);
    } else {
      faceFound = false;
      expressions = null;
      emotion = "neutral";
    }
  } catch (err) {
    console.log(err);
  }
  faceBusy = false;
}

function readEmotion(expr) {
  let names = ["happy", "angry", "sad", "disgusted", "surprised", "fearful"];
  let best = "neutral";
  let bestScore = 0.75; // how sure it has to be. higher = less sensitive
  for (let i = 0; i < names.length; i++) {
    if (expr[names[i]] > bestScore) {
      best = names[i];
      bestScore = expr[names[i]];
    }
  }
  return best;
}

// true when the player is showing any emotion, even a quick flicker
function showingEmotion() {
  return modelReady && faceFound && emotion !== "neutral";
}
