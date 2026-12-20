// Draws the revealed part of the face on one transparent WebGL canvas above the mask image.
// Coordinates are in image widths: x runs 0..1 and y runs 0..height/width, from the top left.

export const MAX_POINTS = 24;

const VERTEX = `
attribute vec2 corner;
varying vec2 at;
uniform float aspect;
void main() {
  at = vec2(corner.x, (1. - corner.y) * aspect);
  gl_Position = vec4(corner * 2. - 1., 0., 1.);
}`;

const FRAGMENT = `
precision highp float;
varying vec2 at;
uniform sampler2D face;
uniform vec3 points[${MAX_POINTS}];
uniform int count;
uniform float aspect, time, size, feather;
uniform vec3 offset;

vec2 hash(vec2 p) {
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return fract(sin(p) * 43758.5453) * 2. - 1.;
}
vec2 noise(vec2 p) {
  vec2 i = floor(p), f = fract(p), u = f * f * f * (f * (f * 6. - 15.) + 10.);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), u.x), u.y);
}

void main() {
  // Bend space a little and slowly, so every edge below ripples like liquid.
  float calm = size / .18;
  vec2 flow = noise(at * 7. / calm + vec2(time * .55, -time * .4)) * .2
            + noise(at * 15. / calm + vec2(-time * .7, time * .6)) * .07;
  vec2 p = at + flow * size;

  // Distance to the spotlight and to the tapering trail behind it.
  float d = distance(p, points[0].xy) - points[0].z;
  for (int i = 1; i < ${MAX_POINTS}; i++) {
    if (i >= count) break;
    vec3 a = points[i - 1], b = points[i];
    vec2 ab = b.xy - a.xy;
    float h = clamp(dot(p - a.xy, ab) / max(dot(ab, ab), 1e-6), 0., 1.);
    d = min(d, distance(p, a.xy + ab * h) - mix(a.z, b.z, h));
  }

  float shown = 1. - smoothstep(-feather, feather * .35, d);

  // Refract slightly where the edge is steep, like the rim of a drop.
  float rim = shown * (1. - shown) * 4.;
  vec2 uv = vec2(at.x, at.y / aspect) + flow * rim * .02;
  uv = (uv - .5 - offset.xy) / offset.z + .5;
  vec2 edge = step(vec2(0), uv) * step(uv, vec2(1));
  shown *= edge.x * edge.y;
  vec4 color = texture2D(face, uv) * shown;

  // Additive glow ring in #7541dc.
  float ring = d / (size * .2);
  float glow = exp(-ring * ring) * .3 * smoothstep(-feather, size * .4, size * .5 - abs(d));
  gl_FragColor = vec4(color.rgb + vec3(.459, .255, .863) * glow, color.a);
}`;

function compile(gl) {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

/** Returns null when WebGL is not available; the caller then falls back to a plain fade. */
export function createRevealRenderer(canvas) {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: false, depth: false, stencil: false });
  if (!gl || gl.isContextLost()) return null;
  const program = compile(gl);
  if (!program) return null;

  const uniform = Object.fromEntries(
    ["aspect", "time", "size", "feather", "offset", "points", "count"].map((name) => [name, gl.getUniformLocation(program, name)]),
  );
  const quad = gl.createBuffer();
  const texture = gl.createTexture();
  const data = new Float32Array(MAX_POINTS * 3);
  let aspect = 1.5;

  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, "corner");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  for (const [name, value] of [["WRAP_S", "CLAMP_TO_EDGE"], ["WRAP_T", "CLAMP_TO_EDGE"], ["MIN_FILTER", "LINEAR"], ["MAG_FILTER", "LINEAR"]]) {
    gl.texParameteri(gl.TEXTURE_2D, gl[`TEXTURE_${name}`], gl[value]);
  }

  return {
    /** Uploads the face at exactly the size it is shown, so it is as sharp as the mask image. */
    setImage(image, width, height) {
      if (!width || !height) return false;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.round(width * ratio);
      const h = Math.round(height * ratio);
      const scaled = document.createElement("canvas");
      scaled.width = w;
      scaled.height = h;
      const context = scaled.getContext("2d");
      context.imageSmoothingQuality = "high";
      context.drawImage(image, 0, 0, w, h);
      canvas.width = w;
      canvas.height = h;
      aspect = h / w;
      gl.viewport(0, 0, w, h);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, scaled);
      return gl.getError() === gl.NO_ERROR;
    },

    draw(points, { time, size, feather, offset }) {
      gl.disable(gl.SCISSOR_TEST);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (!points.length) return;

      // Shade only the box around the spotlight and its trail.
      let [left, top, right, bottom] = [Infinity, Infinity, -Infinity, -Infinity];
      points.forEach(([x, y, r], i) => {
        data.set([x, y, r], i * 3);
        const reach = Math.max(r, 0) + size * 0.8;
        left = Math.min(left, x - reach);
        right = Math.max(right, x + reach);
        top = Math.min(top, y - reach);
        bottom = Math.max(bottom, y + reach);
      });
      const unit = canvas.width;
      const x0 = Math.max(0, Math.floor(left * unit));
      const x1 = Math.min(unit, Math.ceil(right * unit));
      const y0 = Math.max(0, Math.floor(canvas.height - bottom * unit));
      const y1 = Math.min(canvas.height, Math.ceil(canvas.height - top * unit));
      if (x1 <= x0 || y1 <= y0) return;
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(x0, y0, x1 - x0, y1 - y0);

      gl.uniform1f(uniform.aspect, aspect);
      gl.uniform1f(uniform.time, time % 1000);
      gl.uniform1f(uniform.size, size);
      gl.uniform1f(uniform.feather, feather);
      gl.uniform3f(uniform.offset, offset.x / 100, offset.y / 100, offset.scale || 1);
      gl.uniform3fv(uniform.points, data);
      gl.uniform1i(uniform.count, points.length);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },

    dispose() {
      gl.deleteTexture(texture);
      gl.deleteBuffer(quad);
      gl.deleteProgram(program);
    },
  };
}
