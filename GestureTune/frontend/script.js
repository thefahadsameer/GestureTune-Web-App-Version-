const videoElement = document.getElementById('video');
const canvasElement = document.getElementById('canvas');
const canvasCtx = canvasElement.getContext('2d');

// Setup MediaPipe Hands
const hands = new Hands({
  locateFile: (file) => {
    return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
  }
});

hands.setOptions({
  maxNumHands: 1,
  modelComplexity: 1,
  minDetectionConfidence: 0.7,
  minTrackingConfidence: 0.6
});

hands.onResults(onResults);

// Frame processor
function onResults(results) {
  // Match canvas to video size dynamically
  canvasElement.width = videoElement.videoWidth;
  canvasElement.height = videoElement.videoHeight;

  canvasCtx.save();
  canvasCtx.clearRect(0, 0, canvasElement.width, canvasElement.height);
  canvasCtx.drawImage(results.image, 0, 0, canvasElement.width, canvasElement.height);

  if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
    const landmarks = results.multiHandLandmarks[0];
    drawConnectors(canvasCtx, landmarks, HAND_CONNECTIONS, { color: '#00FF00', lineWidth: 2 });
    drawLandmarks(canvasCtx, landmarks, { color: '#FF0000', lineWidth: 1 });

    const gesture = detectCustomGesture(landmarks);
    displayGestureAction(gesture);
  }

  canvasCtx.restore();
}

// Detect specific gestures by finger combination
function detectCustomGesture(landmarks) {
  const fingers = {
    thumb: landmarks[4].x > landmarks[3].x,
    index: landmarks[8].y < landmarks[6].y,
    middle: landmarks[12].y < landmarks[10].y,
    ring: landmarks[16].y < landmarks[14].y,
    pinky: landmarks[20].y < landmarks[18].y
  };

  if (fingers.index && fingers.middle && !fingers.ring && !fingers.pinky && !fingers.thumb) {
    return "↑ Volume Up";
  }
  if (fingers.index && fingers.pinky && !fingers.middle && !fingers.ring && !fingers.thumb) {
    return "↓ Volume Down";
  }
  if (fingers.index && !fingers.middle && !fingers.ring && !fingers.pinky && !fingers.thumb) {
    return "↑ Brightness Up";
  }
  if (!fingers.index && !fingers.middle && !fingers.ring && !fingers.pinky && !fingers.thumb) {
    return "↓ Brightness Down";
  }

  return "";
}

// Display gesture & send to backend
function displayGestureAction(action) {
  if (action) {
    const centerX = canvasElement.width / 2;

    canvasCtx.save();

    // flip horizontally back for text only
    canvasCtx.translate(canvasElement.width, 0);
    canvasCtx.scale(-1, 1);

    canvasCtx.font = "30px Arial";
    canvasCtx.fillStyle = "blue";
    canvasCtx.textAlign = "center";
    canvasCtx.fillText(action, centerX, 50);

    canvasCtx.restore();

    console.log("Detected Gesture:", action);

    fetch('http://localhost:5000/gesture', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ gesture: action })
    }).catch(err => console.error("Backend fetch failed:", err));
  }
}



// Camera Setup
const camera = new Camera(videoElement, {
  onFrame: async () => {
    await hands.send({ image: videoElement });
  },
  width: 1280,
  height: 720
});

camera.start().catch(err => {
  console.error("Camera start error:", err);
});
