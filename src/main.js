import "./style.css";

document.querySelector("#app").innerHTML = `
  <header class="header">
    <div class="brand">survive<span>ZENO</span> STUDIO</div>
    <div class="status">VIDEO QUALITY ENGINE</div>
  </header>

  <main class="container">
    <section class="hero">
      <span class="tag">PRO VIDEO OPTIMIZER</span>
      <h1>Preserve Your <span>Quality.</span></h1>
      <p>Prepare your videos for TikTok with advanced export settings.</p>
    </section>

    <section class="upload-box" id="dropZone">
      <div class="upload-icon">↑</div>
      <h2>Upload Your Video</h2>
      <p>Choose or drag your video here</p>
      <input type="file" id="videoInput" accept="video/*" hidden>
      <button id="uploadBtn">SELECT VIDEO</button>
      <small>MP4, MOV, WEBM and other browser-supported formats</small>
    </section>

    <section id="editor" class="editor" hidden>
      <h2>Your Video</h2>
      <video id="preview" controls playsinline></video>
      <div class="video-info" id="videoInfo"></div>

      <h2>Export Settings</h2>

      <label>Resolution</label>
      <select id="resolution">
        <option value="original">Original resolution</option>
        <option value="1080">1080p</option>
        <option value="1440">1440p</option>
        <option value="2160">4K</option>
      </select>

      <label>Frame Rate</label>
      <select id="fps">
        <option value="original">Original FPS</option>
        <option value="30">30 FPS</option>
        <option value="60">60 FPS</option>
      </select>

      <label>Aspect Ratio</label>
      <select id="ratio">
        <option value="original">Keep original</option>
        <option value="9:16">9:16 Portrait</option>
        <option value="16:9">16:9 Landscape</option>
        <option value="1:1">1:1 Square</option>
      </select>

      <label>Quality</label>
      <select id="quality">
        <option value="high">High quality</option>
        <option value="maximum">Maximum quality</option>
        <option value="balanced">Balanced</option>
      </select>

      <button id="exportBtn">PREPARE VIDEO</button>
      <p id="message"></p>
    </section>
  </main>

  <footer>surviveZENO STUDIO © 2026</footer>
`;

const input = document.querySelector("#videoInput");
const uploadBtn = document.querySelector("#uploadBtn");
const dropZone = document.querySelector("#dropZone");
const editor = document.querySelector("#editor");
const preview = document.querySelector("#preview");
const info = document.querySelector("#videoInfo");
const message = document.querySelector("#message");

let selectedFile = null;
let videoURL = null;

uploadBtn.addEventListener("click", () => input.click());

function loadVideo(file) {
  if (!file || !file.type.startsWith("video/")) {
    message.textContent = "Please select a valid video.";
    return;
  }

  selectedFile = file;

  if (videoURL) URL.revokeObjectURL(videoURL);
  videoURL = URL.createObjectURL(file);

  preview.src = videoURL;
  editor.hidden = false;

  info.textContent =
    `${file.name} • ${(file.size / 1024 / 1024).toFixed(2)} MB`;

  message.textContent = "";
  editor.scrollIntoView({ behavior: "smooth" });
}

input.addEventListener("change", () => {
  loadVideo(input.files[0]);
});

dropZone.addEventListener("dragover", event => {
  event.preventDefault();
  dropZone.classList.add("dragging");
});

dropZone.addEventListener("dragleave", () => {
  dropZone.classList.remove("dragging");
});

dropZone.addEventListener("drop", event => {
  event.preventDefault();
  dropZone.classList.remove("dragging");
  loadVideo(event.dataTransfer.files[0]);
});

document.querySelector("#exportBtn").addEventListener("click", () => {
  if (!selectedFile) return;

  message.textContent =
    "Video loaded successfully. Export engine will be connected next.";
});
