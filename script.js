const API_BASE = "http://127.0.0.1:8000";
const chatBox = document.getElementById("chat-box");
const recordBtn = document.getElementById("recordBtn");

let mediaRecorder;
let audioChunks = [];

// ---------- UI HELPERS ----------
function addTextMessage(text, sender) {
  const div = document.createElement("div");
  div.className = `message ${sender}`;
  div.textContent = text;
  chatBox.appendChild(div);
  chatBox.scrollTop = chatBox.scrollHeight;
}

function addAudioMessage(audioPath, sender) {
  const div = document.createElement("div");
  div.className = `message ${sender}`;

  const audio = document.createElement("audio");
  audio.controls = true;
  audio.src = `${API_BASE}/${audioPath}`;

  div.appendChild(audio);
  chatBox.appendChild(div);
  chatBox.scrollTop = chatBox.scrollHeight;
}

// ---------- TEXT CHAT ----------
async function sendText() {
  const textInput = document.getElementById("textInput");
  const language = document.getElementById("language").value;
  const text = textInput.value.trim();
  if (!text) return;

  addTextMessage(text, "user");
  textInput.value = "";

  const res = await fetch(`${API_BASE}/text-chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, language })
  });

  const data = await res.json();
  addTextMessage(data.reply_text, "bot");
}

// ---------- VOICE CHAT ----------
recordBtn.onclick = async () => {
  if (!mediaRecorder) {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    mediaRecorder = new MediaRecorder(stream);
    mediaRecorder.ondataavailable = e => audioChunks.push(e.data);
    mediaRecorder.onstop = sendAudio;
  }

  if (mediaRecorder.state === "inactive") {
    audioChunks = [];
    mediaRecorder.start();
    recordBtn.textContent = "⏹";
  } else {
    mediaRecorder.stop();
    recordBtn.textContent = "🎤";
  }
};

async function sendAudio() {
  const blob = new Blob(audioChunks, { type: "audio/webm" });
  const formData = new FormData();
  formData.append("audio", blob, "voice.webm");

  addTextMessage("🎙️ Voice message sent", "user");

  const res = await fetch(`${API_BASE}/voice-chat`, {
    method: "POST",
    body: formData
  });

  const data = await res.json();
  addAudioMessage(data.audio_file, "bot");
}
