import { execFile } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

export type ExtractFirstFrameOptions = {
  /** Override ffmpeg binary (defaults to `ffmpeg` on PATH). */
  ffmpegPath?: string;
  /** Injectable for tests. */
  run?: (
    file: string,
    args: readonly string[],
  ) => Promise<{ stdout: string | Buffer; stderr: string | Buffer }>;
};

/**
 * Extract the first video frame as JPEG via system `ffmpeg`.
 * Returns null when ffmpeg is missing or extraction fails (v1: best-effort).
 *
 * Pragmatic v1: no sharp/ffmpeg-static in the repo — production installs `ffmpeg`
 * on the API host. Callers treat null as "no thumb yet".
 */
export async function extractFirstFrameJpeg(
  videoBytes: Uint8Array,
  options: ExtractFirstFrameOptions = {},
): Promise<Uint8Array | null> {
  const ffmpegPath = options.ffmpegPath ?? "ffmpeg";
  const run = options.run ?? ((file, args) => execFileAsync(file, [...args], { maxBuffer: 8 * 1024 * 1024 }));

  const dir = await mkdtemp(join(tmpdir(), "denser-rec-thumb-"));
  const inputPath = join(dir, "input.bin");
  const outputPath = join(dir, "frame.jpg");

  try {
    await writeFile(inputPath, videoBytes);
    await run(ffmpegPath, [
      "-y",
      "-i",
      inputPath,
      "-frames:v",
      "1",
      "-q:v",
      "2",
      outputPath,
    ]);
    const jpeg = await readFile(outputPath);
    return jpeg.length > 0 ? new Uint8Array(jpeg) : null;
  } catch {
    return null;
  } finally {
    await rm(dir, { recursive: true, force: true }).catch(() => undefined);
  }
}
