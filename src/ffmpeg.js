import { FFmpeg } from "@ffmpeg/ffmpeg";
import { toBlobURL } from "@ffmpeg/util";

let ffmpeg;
let loadingPromise;

async function loadEngine(onProgress) {
  if (ffmpeg) return ffmpeg;

  if (!loadingPromise) {
    loadingPromise = (async () => {
      const engine = new FFmpeg();

      engine.on("progress", ({ progress }) => {
        if (onProgress) {
          onProgress(Math.min(100, Math.round(progress * 100)));
        }
      });

      const baseURL =
        "https://unpkg.com/@ffmpeg/core@0.12.10/dist/umd";

      await engine.load({
        coreURL: await toBlobURL(
          `${baseURL}/ffmpeg-core.js`,
          "text/javascript"
        ),
        wasmURL: await toBlobURL(
          `${baseURL}/ffmpeg-core.wasm`,
          "application/wasm"
        )
      });

      ffmpeg = engine;
      return engine;
    })();
  }

  try {
    return await loadingPromise;
  } catch (error) {
    loadingPromise = null;
    throw error;
  }
}

function getDimensions(width, height, resolution, ratio) {
  if (resolution === "original" && ratio === "original") {
    return null;
  }

  const longEdge = {
    "1080": 1920,
    "1440": 2560,
    "2160": 3840
  }[resolution] || Math.max(width, height);

  let w;
  let h;

  if (ratio === "9:16") {
    h = longEdge;
    w = Math.round(h * 9 / 16);
  } else if (ratio === "16:9") {
    w = longEdge;
    h = Math.round(w * 9 / 16);
  } else if (ratio === "1:1") {
    w = longEdge;
    h = longEdge;
  } else {
    const scale = longEdge / Math.max(width, height);
    w = Math.round(width * scale);
    h = Math.round(height * scale);
  }

  w = Math.max(2, Math.round(w / 2) * 2);
  h = Math.max(2, Math.round(h / 2) * 2);

  return { width: w, height: h };
}

export async function processVideo(file, settings, onProgress) {
  const engine = await loadEngine(onProgress);

  const inputName = "input_video";
  const outputName = "zeno_output.mp4";

  try {
    onProgress?.(0);

    await engine.writeFile(
      inputName,
      new Uint8Array(await file.arrayBuffer())
    );

    const args = ["-i", inputName, "-map", "0:v:0", "-map", "0:a?"];

    const dimensions = getDimensions(
      settings.width,
      settings.height,
      settings.resolution,
      settings.ratio
    );

    if (dimensions) {
      const filter =
        settings.ratio === "original"
          ? `scale=${dimensions.width}:${dimensions.height}`
          : `scale=${dimensions.width}:${dimensions.height}:force_original_aspect_ratio=increase,crop=${dimensions.width}:${dimensions.height}`;

      args.push("-vf", filter);
    }

    if (settings.fps !== "original") {
      args.push("-r", settings.fps);
    }

    const quality = {
      high: "18",
      maximum: "16",
      balanced: "22"
    }[settings.quality] || "18";

    args.push(
      "-c:v", "libx264",
      "-preset", "veryfast",
      "-crf", quality,
      "-pix_fmt", "yuv420p",
      "-c:a", "aac",
      "-b:a", "192k",
      "-movflags", "+faststart",
      "-f", "mp4",
      outputName
    );

    const result = await engine.exec(args);

    if (result !== 0) {
      throw new Error("Video processing failed.");
    }

    const data = await engine.readFile(outputName);

    onProgress?.(100);

    return new Blob([data], { type: "video/mp4" });

  } finally {
    try {
      await engine.deleteFile(inputName);
      await engine.deleteFile(outputName);
    } catch {
      // Temporary files may already be removed.
    }
  }
}
