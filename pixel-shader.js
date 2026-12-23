/**
 * WebGL 1.0 real-time 16-bit Pixel Art Video Renderer.
 * Converts any <video> frame into crisp nearest-neighbor pixels with
 * ordered Bayer 4x4 dithering, palette quantization, and FPS limiting.
 */

export const PALETTE_PRESETS = Object.freeze({
  christmas: 0,
  gameboy: 1,
  retro: 2,
});

export const VALID_FPS = Object.freeze([12, 15, 24]);

function hexToRgbNorm(hex) {
  const clean = hex.replace('#', '');
  return [
    parseInt(clean.slice(0, 2), 16) / 255,
    parseInt(clean.slice(2, 4), 16) / 255,
    parseInt(clean.slice(4, 6), 16) / 255,
  ];
}

// 20 nostalgic 1990s Home Alone Christmas tones normalized to [0, 1]
const CHRISTMAS_HEX = [
  '#0B1224', '#1A2847', '#334E78', '#7C98B8', '#C2D6E8', '#F2F6FA',
  '#6E1E20', '#A82C2C', '#D93829',
  '#133629', '#235C42', '#498C57',
  '#3B2218', '#704328', '#C29B6E', '#E8BE96',
  '#B86C25', '#E8A838', '#FCE078', '#5B667A',
];

const GAMEBOY_HEX = ['#0F380F', '#306230', '#8BAC0F', '#9BBC0F'];

export const CHRISTMAS_PALETTE_20 = Object.freeze(CHRISTMAS_HEX.map(hexToRgbNorm));
export const GAMEBOY_PALETTE_4 = Object.freeze(GAMEBOY_HEX.map(hexToRgbNorm));

const SUPPORTED_VIDEO_EXTS = ['.mp4', '.webm', '.mov', '.m4v'];

export function clampPixelSize(val) {
  const num = Math.round(Number(val));
  if (!Number.isFinite(num)) return 3;
  return Math.max(1, Math.min(8, num));
}

export function normalizeFps(val) {
  const num = Number(val);
  return VALID_FPS.includes(num) ? num : 24;
}

/**
 * Computes square-pixel grid dimensions preserving video aspect ratio.
 * At default pixelSize = 3, a 9:16 portrait video yields exactly 144 x 256.
 */
export function computeGridDimensions(videoWidth, videoHeight, pixelSize = 3) {
  const ps = clampPixelSize(pixelSize);
  const vw = Number(videoWidth) > 0 ? Number(videoWidth) : 720;
  const vh = Number(videoHeight) > 0 ? Number(videoHeight) : 1280;
  const aspect = vw / vh;
  const baseLong = 768 / ps;

  let width;
  let height;
  if (vh >= vw) {
    height = baseLong;
    width = height * aspect;
  } else {
    width = baseLong;
    height = width / aspect;
  }

  const maxDim = Math.max(width, height);
  if (maxDim > 640) {
    const scale = 640 / maxDim;
    width *= scale;
    height *= scale;
  }

  return {
    width: Math.max(24, Math.round(width)),
    height: Math.max(24, Math.round(height)),
  };
}

export function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function isSupportedVideoFile(file) {
  if (!file || typeof file !== 'object') return false;
  if (typeof file.type === 'string' && file.type.startsWith('video/')) return true;
  if (typeof file.name === 'string') {
    const lower = file.name.toLowerCase();
    return SUPPORTED_VIDEO_EXTS.some((ext) => lower.endsWith(ext));
  }
  return false;
}

const VERTEX_SHADER_SRC = `
  attribute vec2 a_pos;
  varying vec2 v_uv;
  void main() {
    // Flip Y once in vertex shader (do NOT enable UNPACK_FLIP_Y_WEBGL)
    v_uv = vec2(a_pos.x * 0.5 + 0.5, 0.5 - a_pos.y * 0.5);
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER_SRC = `
  precision mediump float;

  varying vec2 v_uv;
  uniform sampler2D u_video;
  uniform vec2 u_gridSize;
  uniform float u_pixelSize;
  uniform float u_dither;
  uniform int u_paletteMode;
  uniform vec3 u_palette[20];
  uniform vec3 u_gameboy[4];

  // WebGL 1.0-safe 4x4 ordered Bayer threshold in [0, 15/16]
  float bayer4x4(vec2 cellPos) {
    float x = floor(mod(cellPos.x, 4.0));
    float y = floor(mod(cellPos.y, 4.0));
    float idx = 0.0;

    if (y < 0.5) {
      if (x < 0.5) idx = 0.0;
      else if (x < 1.5) idx = 8.0;
      else if (x < 2.5) idx = 2.0;
      else idx = 10.0;
    } else if (y < 1.5) {
      if (x < 0.5) idx = 12.0;
      else if (x < 1.5) idx = 4.0;
      else if (x < 2.5) idx = 14.0;
      else idx = 6.0;
    } else if (y < 2.5) {
      if (x < 0.5) idx = 3.0;
      else if (x < 1.5) idx = 11.0;
      else if (x < 2.5) idx = 1.0;
      else idx = 9.0;
    } else {
      if (x < 0.5) idx = 15.0;
      else if (x < 1.5) idx = 7.0;
      else if (x < 2.5) idx = 13.0;
      else idx = 5.0;
    }

    return idx / 16.0;
  }

  void main() {
    vec2 cell = floor(v_uv * u_gridSize);
    vec2 snappedUv = (cell + 0.5) / u_gridSize;
    vec3 col = texture2D(u_video, snappedUv).rgb;
    float bayer = bayer4x4(cell) - 0.5;

    if (u_paletteMode == 1) {
      float luma = dot(col, vec3(0.299, 0.587, 0.114));
      if (u_dither > 0.5) {
        luma += bayer * 0.18;
      }
      luma = clamp(luma, 0.0, 1.0);
      vec3 outCol = u_gameboy[0];
      if (luma >= 0.75) outCol = u_gameboy[3];
      else if (luma >= 0.50) outCol = u_gameboy[2];
      else if (luma >= 0.25) outCol = u_gameboy[1];
      gl_FragColor = vec4(outCol, 1.0);
      return;
    }

    if (u_paletteMode == 2) {
      if (u_dither > 0.5) {
        col += bayer * 0.14;
      }
      col = clamp(col, 0.0, 1.0);
      vec3 poster = floor(col * 5.0 + 0.5) / 5.0;
      gl_FragColor = vec4(clamp(poster, 0.0, 1.0), 1.0);
      return;
    }

    // Mode 0: Christmas 16-bit (nearest perceptual color in 20-color palette)
    if (u_dither > 0.5) {
      col += bayer * 0.09;
    }
    col = clamp(col, 0.0, 1.0);

    vec3 bestColor = u_palette[0];
    float bestDist = 1000.0;
    vec3 weights = vec3(0.299, 0.587, 0.114);
    for (int i = 0; i < 20; i++) {
      vec3 diff = col - u_palette[i];
      float dist = dot(diff * diff, weights);
      if (dist < bestDist) {
        bestDist = dist;
        bestColor = u_palette[i];
      }
    }

    gl_FragColor = vec4(bestColor, 1.0);
  }
`;

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(`Shader compile error: ${log}`);
  }
  return shader;
}

export class PixelVideoRenderer {
  constructor(canvas, video, options = {}) {
    this.canvas = canvas;
    this.video = video;
    this.onError = typeof options.onError === 'function' ? options.onError : null;
    this.reportedError = false;

    this.pixelSize = clampPixelSize(options.pixelSize ?? 3);
    this.palette = options.palette in PALETTE_PRESETS ? options.palette : 'christmas';
    this.fps = normalizeFps(options.fps ?? 24);
    this.dither = options.dither !== false;

    this.gridWidth = 144;
    this.gridHeight = 256;
    this.rafId = null;
    this.lastDraw = 0;
    this.forceDraw = true;
    this.contextLost = false;

    this.gl = null;
    this.ctx2d = null;
    this.isWebGL = false;
    this.uniforms = {};
    this.texture = null;

    this._init();
    this.syncGrid();
    this.start();
  }

  _init() {
    const attrs = { alpha: false, antialias: false, preserveDrawingBuffer: true };
    let gl = null;
    try {
      gl = this.canvas.getContext('webgl', attrs) || this.canvas.getContext('experimental-webgl', attrs);
    } catch {
      gl = null;
    }

    if (!gl) {
      this.ctx2d = this.canvas.getContext('2d', { alpha: false });
      this.isWebGL = false;
      return;
    }

    try {
      const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SRC);
      const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SRC);
      const program = gl.createProgram();
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        throw new Error(`Program link error: ${gl.getProgramInfoLog(program)}`);
      }
      gl.useProgram(program);

      const quad = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]);
      const buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, quad, gl.STATIC_DRAW);

      const aPos = gl.getAttribLocation(program, 'a_pos');
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

      const texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      // Seed 1x1 dark pixel to keep texture complete before video frames arrive
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        1,
        1,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        new Uint8Array([11, 15, 26, 255]),
      );

      this.uniforms = {
        u_video: gl.getUniformLocation(program, 'u_video'),
        u_gridSize: gl.getUniformLocation(program, 'u_gridSize'),
        u_pixelSize: gl.getUniformLocation(program, 'u_pixelSize'),
        u_dither: gl.getUniformLocation(program, 'u_dither'),
        u_paletteMode: gl.getUniformLocation(program, 'u_paletteMode'),
        u_palette: gl.getUniformLocation(program, 'u_palette[0]'),
        u_gameboy: gl.getUniformLocation(program, 'u_gameboy[0]'),
      };

      gl.uniform1i(this.uniforms.u_video, 0);
      gl.uniform3fv(this.uniforms.u_palette, new Float32Array(CHRISTMAS_PALETTE_20.flat()));
      gl.uniform3fv(this.uniforms.u_gameboy, new Float32Array(GAMEBOY_PALETTE_4.flat()));

      this.gl = gl;
      this.texture = texture;
      this.isWebGL = true;

      this.canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        this.contextLost = true;
      });
      this.canvas.addEventListener('webglcontextrestored', () => {
        this.contextLost = false;
        this._init();
        this.syncGrid();
        this.renderNow();
      });
    } catch (err) {
      this._notifyError(err);
      this.gl = null;
      this.ctx2d = this.canvas.getContext('2d', { alpha: false });
      this.isWebGL = false;
    }
  }

  _notifyError(err) {
    if (this.reportedError || !this.onError) return;
    this.reportedError = true;
    this.onError(err);
  }

  syncGrid() {
    const grid = computeGridDimensions(
      this.video.videoWidth,
      this.video.videoHeight,
      this.pixelSize,
    );
    this.gridWidth = grid.width;
    this.gridHeight = grid.height;
    if (this.canvas.width !== grid.width || this.canvas.height !== grid.height) {
      this.canvas.width = grid.width;
      this.canvas.height = grid.height;
    }
    if (this.gl && !this.contextLost) {
      this.gl.viewport(0, 0, grid.width, grid.height);
    }
    return { gridWidth: this.gridWidth, gridHeight: this.gridHeight };
  }

  setOptions(next = {}) {
    if (next.pixelSize !== undefined) this.pixelSize = clampPixelSize(next.pixelSize);
    if (next.palette !== undefined && next.palette in PALETTE_PRESETS) {
      this.palette = next.palette;
    }
    if (next.fps !== undefined) this.fps = normalizeFps(next.fps);
    if (next.dither !== undefined) this.dither = Boolean(next.dither);
    const size = this.syncGrid();
    this.renderNow();
    return size;
  }

  resetErrorFlag() {
    this.reportedError = false;
  }

  renderNow() {
    this.forceDraw = true;
    this._drawFrame();
  }

  start() {
    if (this.rafId !== null) return;
    const tick = (now) => {
      this.rafId = window.requestAnimationFrame(tick);
      if (this.contextLost) return;
      const interval = 1000 / this.fps;
      if (this.forceDraw || now - this.lastDraw >= interval) {
        if (this.video.readyState >= 2) {
          this.lastDraw = now;
          this.forceDraw = false;
          this._drawFrame();
        }
      }
    };
    this.rafId = window.requestAnimationFrame(tick);
  }

  stop() {
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  _drawFrame() {
    if (this.video.readyState < 2 || this.contextLost) return;

    if (this.isWebGL && this.gl) {
      const gl = this.gl;
      try {
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, this.texture);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, this.video);
      } catch (err) {
        this._notifyError(err);
        return;
      }

      gl.uniform2f(this.uniforms.u_gridSize, this.gridWidth, this.gridHeight);
      gl.uniform1f(this.uniforms.u_pixelSize, this.pixelSize);
      gl.uniform1f(this.uniforms.u_dither, this.dither ? 1.0 : 0.0);
      gl.uniform1i(this.uniforms.u_paletteMode, PALETTE_PRESETS[this.palette] ?? 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      return;
    }

    if (this.ctx2d) {
      this.ctx2d.imageSmoothingEnabled = false;
      this.ctx2d.drawImage(this.video, 0, 0, this.gridWidth, this.gridHeight);
    }
  }
}
