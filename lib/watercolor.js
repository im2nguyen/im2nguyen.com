/**
 * A tiny watercolor simulation, drawn with WebGL2.
 *
 * Every texel of the wash holds premultiplied pigment (rgb, as the light it absorbs) and how much paint covers
 * that spot (a). So rgb / a is how strong the paint still is: fresh paint spreads through the paper, and as it
 * dries it stops spreading and fades, while its outline stays put.
 */

const CELL = 3 // CSS pixels per simulation texel
const STEP = 1 / 60
const FADE = 2.8 // seconds for the color to fall to about a third
const COVER_FADE = 11 // the outline outlives the color, so washes fade in place and do not shrink
const DRY_AFTER = 15 // seconds after the last brushstroke when nothing is visible any more
const BLOOM_STEPS = 34

// Seaside colors: sea, shallows, sand, coral, dusk, moss.
// The number thins the colors that would otherwise be too dark behind small text.
const PALETTE = [['#1f9fd0', 1], ['#35bdb2', 1], ['#e0a93b', 1], ['#e8735a', .88], ['#7d6bb5', .7], ['#8fae4a', 1]]
  .map(([hex, strength]) => absorbance(hex).map(v => v * strength))

/** The light a color absorbs, scaled so that its strongest channel is 1. */
function absorbance(hex) {
  const rgb = [1, 3, 5].map(i => -Math.log(parseInt(hex.slice(i, i + 2), 16) / 255))
  const max = Math.max(...rgb)
  return rgb.map(v => v / max)
}

function paletteAt(t) {
  const i = Math.floor(t), f = t - i
  const from = PALETTE[i % PALETTE.length], to = PALETTE[(i + 1) % PALETTE.length]
  // Hold each color for a while, then turn into the next one.
  const mix = Math.min(1, Math.max(0, (f - .6) / .4))
  return from.map((v, c) => v + (to[c] - v) * mix)
}

const VERTEX = `#version 300 es
in vec2 corner;
void main() { gl_Position = vec4(corner, 0., 1.); }`

const HEAD = `#version 300 es
precision highp float;
uniform sampler2D paper;
out vec4 result;
`

const SPLAT = HEAD + `
uniform vec2 from, to;
uniform float radius, strength;
uniform vec3 color;
void main() {
  vec2 p = gl_FragCoord.xy, line = to - from;
  float along = clamp(dot(p - from, line) / max(dot(line, line), 1e-4), 0., 1.);
  float ragged = texture(paper, p / 190.).r - .5;
  float d = distance(p, from + line * along) + ragged * radius * 1.1;
  float brush = strength * (1. - smoothstep(radius * .45, radius, d));
  result = vec4(color * brush, brush);
}`

const SPREAD = HEAD + `
uniform sampler2D wash;
uniform vec2 decay;
float wet(vec4 s) { return max(s.r, max(s.g, s.b)) / max(s.a, .02); }
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy), last = textureSize(wash, 0) - 1;
  vec4 here = texelFetch(wash, p, 0);
  float hereWet = wet(here);
  // Paper soaks unevenly, which is what makes the edges feather.
  float soak = smoothstep(.3, .7, texture(paper, gl_FragCoord.xy / 120.).r);
  vec4 sum = vec4(0.);
  ivec2 sides[4] = ivec2[4](ivec2(1, 0), ivec2(-1, 0), ivec2(0, 1), ivec2(0, -1));
  for (int i = 0; i < 4; i++) {
    vec4 there = texelFetch(wash, clamp(p + sides[i], ivec2(0), last), 0);
    float w = min(1., max(hereWet, wet(there)));
    sum += (there - here) * w * w;
  }
  result = (here + sum * mix(.02, .22, soak)) * decay.xxxy;
}`

const PAINT = HEAD + `
uniform sampler2D wash;
uniform vec2 size;     // of the wash, in drawing buffer pixels
uniform float below;   // how far the wash reaches past the bottom of the canvas
uniform float scale;   // drawing buffer pixels per CSS pixel
uniform bool dark;
void main() {
  vec2 css = gl_FragCoord.xy / scale;
  vec2 rough = texture(paper, css / 210.).rg - .5;
  vec4 s = texture(wash, (gl_FragCoord.xy + vec2(0., below)) / size + rough * 5. / (size / scale));
  float cover = s.a + rough.x * .16 * smoothstep(0., .1, s.a);
  float inside = smoothstep(.15, .23, cover);
  float rim = inside * (1. - smoothstep(.2, .42, cover));
  float grain = texture(paper, css / 256.).b - .5;
  float mottle = texture(paper, css / 700.).r - .5;
  vec3 pigment = min(s.rgb / max(s.a, .02), vec3(1.));
  float depth = inside * (.6 + .4 * rim + .28 * grain + .5 * mottle);
  if (dark) {
    // Paint that absorbs light would vanish on a dark page, so there it covers the page with its own color.
    float strength = max(pigment.r, max(pigment.g, pigment.b));
    float opacity = clamp(strength * depth * .55, 0., 1.);
    result = vec4(exp(-pigment / max(strength, .001) * 1.1) * opacity, opacity);
  } else result = vec4(exp(-pigment * depth * .62), 1.);
}`

/** Tiling noise: r and g are soft clouds, b is fine grain. */
function paperPixels(size) {
  const pixels = new Uint8Array(size * size * 4)
  for (let channel = 0; channel < 3; channel++) {
    const octaves = (channel < 2 ? [8, 16, 32, 64] : [64, 128]).map((cells, i) => ({
      cells, weight: channel < 2 ? .5 ** i : 1, lattice: Float32Array.from({ length: cells * cells }, Math.random),
    }))
    const total = octaves.reduce((sum, o) => sum + o.weight, 0)
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      let value = 0
      for (const { cells, weight, lattice } of octaves) {
        const u = x / size * cells, v = y / size * cells
        const i = Math.floor(u), j = Math.floor(v)
        const fu = (u - i) ** 2 * (3 - 2 * (u - i)), fv = (v - j) ** 2 * (3 - 2 * (v - j))
        const at = (a, b) => lattice[(b % cells) * cells + a % cells]
        const top = at(i, j) + (at(i + 1, j) - at(i, j)) * fu
        const bottom = at(i, j + 1) + (at(i + 1, j + 1) - at(i, j + 1)) * fu
        value += (top + (bottom - top) * fv) * weight
      }
      pixels[(y * size + x) * 4 + channel] = value / total * 255
    }
  }
  return pixels
}

function createProgram(gl, fragment) {
  const program = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.bindAttribLocation(program, 0, 'corner')
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  const uniforms = {}
  for (let i = 0; i < gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS); i++) {
    const { name } = gl.getActiveUniform(program, i)
    uniforms[name] = gl.getUniformLocation(program, name)
  }
  return { program, uniforms }
}

/**
 * Paints on `canvas`. Returns null where the browser cannot run it.
 * Positions are CSS pixels from the canvas's top left. `dark` picks paint that shows on a dark page.
 */
export function createWatercolor(canvas, { maxScale, dark }) {
  const gl = canvas.getContext('webgl2', { antialias: false, depth: false, powerPreference: 'low-power' })
  if (!gl || gl.isContextLost()) return null
  if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) return null
  const programs = [SPLAT, SPREAD, PAINT].map(source => createProgram(gl, source))
  if (programs.includes(null)) return null
  const [splatting, spreading, painting] = programs

  const corners = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, corners)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)

  const paper = gl.createTexture()
  gl.activeTexture(gl.TEXTURE1)
  gl.bindTexture(gl.TEXTURE_2D, paper)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, paperPixels(256))
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.activeTexture(gl.TEXTURE0)

  const decay = [Math.exp(-STEP * (1 / FADE + 1 / COVER_FADE)), Math.exp(-STEP / COVER_FADE)]
  let layers = []
  let width = 0, height = 0, cols = 0, rows = 0, scale = 1, ratio = 1
  let blooms = []
  let frame = 0, lastTime = 0, owed = 0, wetFor = 0
  let hue = Math.random() * PALETTE.length

  function use({ program, uniforms }) {
    gl.useProgram(program)
    gl.uniform1i(uniforms.paper, 1)
    if (uniforms.wash) gl.uniform1i(uniforms.wash, 0)
    return uniforms
  }

  function freeLayers(stale) {
    for (const { texture, target } of stale) { gl.deleteTexture(texture); gl.deleteFramebuffer(target) }
  }

  function clear() {
    gl.clearColor(0, 0, 0, 0)
    for (const { target } of layers) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, target)
      gl.clear(gl.COLOR_BUFFER_BIT)
    }
  }

  /** Fit the canvas to the page, keeping the paint where it is on screen. */
  function resize() {
    const old = { layers, width, cols, rows, ratio }
    width = canvas.clientWidth
    height = canvas.clientHeight
    ratio = window.devicePixelRatio || 1
    // Zooming the browser changes the size of a CSS pixel. Resizing the window does not, and nor does moving
    // it to another screen, which also changes the ratio but leaves the width alone.
    const zoom = old.ratio / ratio
    const shrink = old.width && Math.abs(width / old.width / zoom - 1) < .05 ? zoom : 1
    scale = Math.min(ratio, maxScale)
    canvas.width = Math.max(1, Math.round(width * scale))
    canvas.height = Math.max(1, Math.round(height * scale))
    // Never smaller than the paint already there, so it is still whole when the window grows back.
    const oldCols = Math.round(old.cols * shrink), oldRows = Math.round(old.rows * shrink)
    cols = Math.max(1, Math.ceil(width / CELL), oldCols)
    rows = Math.max(1, Math.ceil(height / CELL), oldRows)
    layers = [0, 1].map(() => {
      const texture = gl.createTexture()
      gl.bindTexture(gl.TEXTURE_2D, texture)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, cols, rows, 0, gl.RGBA, gl.HALF_FLOAT, null)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      const target = gl.createFramebuffer()
      gl.bindFramebuffer(gl.FRAMEBUFFER, target)
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0)
      return { texture, target }
    })
    clear()
    if (old.layers.length) {
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, old.layers[0].target)
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, layers[0].target)
      // Rows count up from the bottom, and the paint hangs from the top.
      gl.blitFramebuffer(0, 0, old.cols, old.rows, 0, rows - oldRows, oldCols, rows,
        gl.COLOR_BUFFER_BIT, shrink === 1 ? gl.NEAREST : gl.LINEAR)
      freeLayers(old.layers)
    }
    blooms = blooms.map(bloom => ({
      ...bloom, x: bloom.x * shrink, y: bloom.y * shrink, radius: bloom.radius * shrink,
    }))
    draw()
  }

  function splat(x0, y0, x1, y1, radius, color, strength) {
    const u = use(splatting)
    gl.bindFramebuffer(gl.FRAMEBUFFER, layers[0].target)
    gl.viewport(0, 0, cols, rows)
    gl.uniform2f(u.from, x0 / CELL, rows - y0 / CELL)
    gl.uniform2f(u.to, x1 / CELL, rows - y1 / CELL)
    gl.uniform1f(u.radius, radius / CELL)
    gl.uniform1f(u.strength, strength)
    gl.uniform3fv(u.color, color)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    gl.disable(gl.BLEND)
  }

  function step() {
    for (const bloom of blooms) {
      const t = ++bloom.age / BLOOM_STEPS
      if (t <= 0) continue
      const reach = bloom.radius * (1 - (1 - t) ** 3)
      splat(bloom.x, bloom.y, bloom.x, bloom.y, reach, bloom.color, .16)
      // Clean water dropped in the middle pushes the pigment out to the rim.
      if (t > .5) splat(bloom.x, bloom.y, bloom.x, bloom.y, reach * .7, bloom.color.map(v => v * .3), .05)
    }
    blooms = blooms.filter(bloom => bloom.age < BLOOM_STEPS)

    const u = use(spreading)
    gl.bindTexture(gl.TEXTURE_2D, layers[0].texture)
    gl.bindFramebuffer(gl.FRAMEBUFFER, layers[1].target)
    gl.viewport(0, 0, cols, rows)
    gl.uniform2fv(u.decay, decay)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    layers.reverse()
  }

  function draw() {
    const u = use(painting)
    gl.bindTexture(gl.TEXTURE_2D, layers[0].texture)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.uniform2f(u.size, cols * CELL * scale, rows * CELL * scale)
    gl.uniform1f(u.below, rows * CELL * scale - canvas.height)
    gl.uniform1f(u.scale, scale)
    gl.uniform1i(u.dark, dark ? 1 : 0)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  function tick(time) {
    const elapsed = Math.min(.05, (time - lastTime) / 1000)
    lastTime = time
    owed += elapsed
    wetFor -= elapsed
    for (; owed >= STEP; owed -= STEP) step()
    if (wetFor <= 0) clear()
    draw()
    frame = wetFor > 0 ? requestAnimationFrame(tick) : 0
  }

  /** Keep animating until this paint is dry. With no paint on the page, nothing runs. */
  function wake() {
    wetFor = DRY_AFTER
    if (!frame) {
      lastTime = performance.now()
      owed = 0
      frame = requestAnimationFrame(tick)
    }
  }

  function addBloom(x, y, size) {
    const color = paletteAt(Math.floor(hue += 1))
    blooms.push({ x, y, radius: size, color, age: 0 })
    for (let i = 0; i < 6; i++) {
      const angle = Math.random() * Math.PI * 2
      const distance = size * (1.05 + Math.random() * .75)
      blooms.push({
        x: x + Math.cos(angle) * distance, y: y + Math.sin(angle) * distance,
        radius: size * (.07 + Math.random() * .13), color, age: -Math.round(Math.random() * 8),
      })
    }
    // Two clicks in quick succession are fine; a hundred would only cost frames.
    blooms = blooms.slice(-70)
  }

  resize()

  return {
    resize,
    setDark(value) {
      dark = value
      draw()
    },
    stroke(x0, y0, x1, y1) {
      const distance = Math.hypot(x1 - x0, y1 - y0)
      hue += distance / 900
      // A slow brush leaves more water behind than a quick one.
      const radius = 28 - Math.min(13, distance * .2)
      splat(x0, y0, x1, y1, radius, paletteAt(hue), .5)
      wake()
    },
    bloom(x, y, size) {
      addBloom(x, y, size)
      wake()
    },
    /** One finished wash that never moves or fades. */
    still(places) {
      clear()
      blooms = []
      for (const [x, y, size] of places) addBloom(x, y, size)
      for (let i = 0; i < 80; i++) step()
      draw()
    },
    destroy() {
      cancelAnimationFrame(frame)
      frame = 0
      freeLayers(layers)
      gl.deleteTexture(paper)
      gl.deleteBuffer(corners)
      for (const { program } of programs) gl.deleteProgram(program)
    },
  }
}
