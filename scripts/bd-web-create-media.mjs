/** P0 FIXTURE — NOT CANONICAL GAME CONTENT.
 * Reproducible, locally synthesized audio. No voices or expedition clues. */
import { mkdir, writeFile } from "node:fs/promises";
const rate = 22050,
  duration = 3,
  count = rate * duration;
const pcm = Buffer.alloc(count * 2);
for (let i = 0; i < count; i++) {
  const time = i / rate;
  const fade = Math.min(1, time / 0.2, (duration - time) / 0.4);
  const tone =
    Math.sin(2 * Math.PI * 220 * time) +
    0.35 * Math.sin(2 * Math.PI * 330 * time);
  pcm.writeInt16LE(Math.round(tone * fade * 2400), i * 2);
}
const header = Buffer.alloc(44);
header.write("RIFF", 0);
header.writeUInt32LE(36 + pcm.length, 4);
header.write("WAVEfmt ", 8);
header.writeUInt32LE(16, 16);
header.writeUInt16LE(1, 20);
header.writeUInt16LE(1, 22);
header.writeUInt32LE(rate, 24);
header.writeUInt32LE(rate * 2, 28);
header.writeUInt16LE(2, 32);
header.writeUInt16LE(16, 34);
header.write("data", 36);
header.writeUInt32LE(pcm.length, 40);
await mkdir("public/beyond-discovery", { recursive: true });
await writeFile(
  "public/beyond-discovery/test-record-01.wav",
  Buffer.concat([header, pcm]),
);
