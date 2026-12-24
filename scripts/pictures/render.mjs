/**
 * Draws evig's pictures: a small path tracer (scenes.frag) on the graphics chip
 * of this computer, then Intel's denoiser. Only for making pictures; the site
 * serves the finished files in public/home.
 *
 *   node scripts/pictures/render.mjs <machine | hand> <out dir> [--from 0 --to 95] [--size 1440x900] [--spp 24]
 *   node scripts/pictures/render.mjs <scene: 0…6, bench, tower, stick, robots, reach> <out file> [--size …] [--spp …] [--exposure 1]
 *
 * Needs OIDN (path of oidnDenoise), BROWSER (a Chromium) and SCREEN (the
 * picture on the laptop's screen, a PNG).
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { chromium } from '@playwright/test';
import sharp from 'sharp';
import { FRAMES, handAt, machineAt, STILLS } from './machine-timeline.mjs';

const [scene, out, ...rest] = process.argv.slice(2);
const option = (name, fallback) => {
  const at = rest.indexOf(`--${name}`);
  return at < 0 ? fallback : rest[at + 1];
};
const [width, height] = option('size', '1440x900').split('x').map(Number);
const spp = Number(option('spp', 24));
const exposure = Number(option('exposure', 1));
const { OIDN, BROWSER, SCREEN } = process.env;
if (!scene || !out || !OIDN || !BROWSER || !SCREEN) {
  console.error('Usage: see the comment at the top of this file.');
  process.exit(1);
}

const work = path.join(tmpdir(), `evig-pictures-${process.pid}`);
mkdirSync(work, { recursive: true });

const browser = await chromium.launch({
  executablePath: BROWSER,
  headless: true,
  args: ['--use-angle=gl-egl', '--ignore-gpu-blocklist', '--enable-gpu'],
});
const page = await browser.newPage();
page.on('console', (message) => console.log(message.text().slice(0, 900)));
page.setDefaultTimeout(0);
await page.setContent('<canvas></canvas>');
await page.evaluate(
  async ([source, w, h, picture]) => {
    const image = new Image();
    image.src = picture;
    await image.decode();
    const canvas = document.querySelector('canvas');
    canvas.width = w;
    canvas.height = h;
    const gl = canvas.getContext('webgl2');
    gl.getExtension('EXT_color_buffer_float');
    gl.getExtension('EXT_float_blend');
    const program = gl.createProgram();
    for (const [type, text] of [
      [
        gl.VERTEX_SHADER,
        '#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0,1);}',
      ],
      [gl.FRAGMENT_SHADER, source],
    ]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, text);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
        console.log(gl.getShaderInfoLog(shader));
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    gl.useProgram(program);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, gl.createFramebuffer());
    const attachments = [0, 1, 2].map((i) => {
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, w, h);
      const point = gl.COLOR_ATTACHMENT0 + i;
      const texture = gl.getParameter(gl.TEXTURE_BINDING_2D);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, point, gl.TEXTURE_2D, texture, 0);
      return point;
    });
    gl.drawBuffers(attachments);
    gl.viewport(0, 0, w, h);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.enable(gl.SCISSOR_TEST);
    const at = (name) => gl.getUniformLocation(program, name);

    window.draw = async (uniforms, samples) => {
      gl.scissor(0, 0, w, h);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1i(at('uPic'), 1);
      for (const [name, value] of Object.entries({ uSize: [w, h], ...uniforms })) {
        const list = [value].flat();
        gl[`uniform${list.length}f`](at(name), ...list);
      }
      const tile = 240;
      const pixel = new Float32Array(4);
      for (let n = 0; n < samples; n++) {
        gl.uniform1f(at('uSeed'), n + 1);
        for (let y = 0; y < h; y += tile)
          for (let x = 0; x < w; x += tile) {
            gl.scissor(x, y, tile, tile);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
          }
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.FLOAT, pixel);
        // The screen of whoever is working here comes first.
        await new Promise((resolve) => setTimeout(resolve, 3));
      }
      const layers = [];
      for (const point of attachments) {
        gl.readBuffer(point);
        const all = new Float32Array(w * h * 4);
        gl.readPixels(0, 0, w, h, gl.RGBA, gl.FLOAT, all);
        const rgb = new Float32Array(w * h * 3);
        for (let i = 0; i < w * h; i++)
          for (let c = 0; c < 3; c++) rgb[i * 3 + c] = all[i * 4 + c] / samples;
        const url = await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.readAsDataURL(new Blob([rgb]));
        });
        layers.push(url.slice(url.indexOf(',') + 1));
      }
      return layers;
    };
  },
  [
    readFileSync(new URL('./scenes.frag', import.meta.url), 'utf8'),
    width,
    height,
    `data:image/png;base64,${readFileSync(SCREEN).toString('base64')}`,
  ],
);

/** Float pictures from the graphics chip → denoised → film curve → 8 bit. */
async function picture(uniforms, file) {
  const started = Date.now();
  const layers = await page.evaluate(([u, n]) => window.draw(u, n), [uniforms, spp]);
  const names = ['hdr', 'alb', 'nrm'].map((name) => path.join(work, `${name}.pfm`));
  layers.forEach((layer, i) =>
    writeFileSync(
      names[i],
      Buffer.concat([Buffer.from(`PF\n${width} ${height}\n-1.0\n`), Buffer.from(layer, 'base64')]),
    ),
  );
  const drawn = Date.now();
  const clean = path.join(work, 'out.pfm');
  execFileSync(OIDN, [
    ...['--hdr', names[0], '--alb', names[1], '--nrm', names[2], '-o', clean],
    ...['--threads', '3', '--device', 'cpu'],
  ]);
  const raw = readFileSync(clean);
  const start = raw.length - width * height * 12;
  const data = new Float32Array(
    raw.buffer.slice(raw.byteOffset + start, raw.byteOffset + raw.length),
  );
  const pixels = Buffer.alloc(width * height * 3);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width * 3; x++) {
      const c = Math.max(0, data[(height - 1 - y) * width * 3 + x] * exposure);
      const film = (c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14);
      // Half a step of noise keeps dark gradients from showing bands.
      pixels[y * width * 3 + x] = Math.max(
        0,
        Math.min(255, 255 * Math.min(1, film) ** (1 / 2.2) + Math.random() - 0.5),
      );
    }
  await sharp(pixels, { raw: { width, height, channels: 3 } })
    .png()
    .toFile(file);
  console.log(path.basename(file), `${drawn - started} ms drawn, ${Date.now() - drawn} ms cleaned`);
}

const SEQUENCES = { machine: machineAt, hand: handAt };
if (SEQUENCES[scene]) {
  mkdirSync(out, { recursive: true });
  const step = Number(option('step', 1));
  for (let i = Number(option('from', 0)); i <= Number(option('to', FRAMES - 1)); i += step)
    await picture(
      SEQUENCES[scene](i / (FRAMES - 1)),
      path.join(out, `${String(i).padStart(3, '0')}.png`),
    );
} else {
  await picture(STILLS[scene] ?? { uScene: Number(scene) }, out);
}
await browser.close();
rmSync(work, { recursive: true });
