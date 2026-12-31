"use client";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { Component, ReactNode, Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useTheme } from "next-themes";

/**
 * The head turn is stored as 16 frames (side view -> facing the camera) in a
 * 4x4 sheet, with a matching sheet of depth maps. The shader ray-marches the
 * depth so the face has real relief, and the cursor picks the frame.
 */
const COLOR_SHEET = "/assets/face/turn.webp";
const COLOR_SHEET_SMALL = "/assets/face/turn-sm.webp";
const DEPTH_SHEET = "/assets/face/turn-depth.webp";
// Pencil version of the same frames for the light theme: contour lines and shading
const LINES_SHEET = "/assets/face/turn-lines.webp";
const TONE_SHEET = "/assets/face/turn-tone.webp";

const LAST_FRAME = 15;
const LOADER_MS = 1200; // the site loader covers the page until about here
const TURN_SECONDS = 2.2;

// Keep in sync with .face-poster in globals.css
const FRAME_ASPECT = 720 / 544;
const framing = (cardAspect: number) =>
  cardAspect > 1.9 ? { height: 1.3, center: 0.72 } : { height: 1.15, center: 0.68 };

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy * 2.0, 0.0, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uColor;
  uniform sampler2D uDepth;
  uniform sampler2D uLines;
  uniform sampler2D uTone;
  uniform float uHatch;     // pencil strokes per frame height
  uniform vec2 uView;       // smoothed pointer, -1..1
  uniform float uFrame;     // 0..15
  uniform float uCardAspect;
  uniform float uHeight;    // frame height / card height
  uniform float uCenter;    // horizontal centre of the frame in the card
  uniform float uTime;
  uniform float uSpeed;     // how fast the pointer is moving, 0..1
  uniform float uLight;     // 0 = dark theme, 1 = light theme

  const float FRAME_ASPECT = ${FRAME_ASPECT.toFixed(5)};
  const float FOCUS = 0.62;
  const int STEPS = 20;

  vec2 cell(vec2 p, float frame) {
    p = clamp(p, 0.004, 0.996);
    float col = mod(frame, 4.0);
    float row = floor(frame / 4.0);
    return vec2((col + p.x) / 4.0, (3.0 - row + p.y) / 4.0);
  }

  float depthAt(vec2 p, float a, float b, float k) {
    return mix(texture2D(uDepth, cell(p, a)).r, texture2D(uDepth, cell(p, b)).r, k);
  }

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 u = fract(p);
    u = u * u * (3.0 - 2.0 * u);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  // One layer of parallel pencil strokes; darker areas get wider strokes
  float strokes(vec2 p, float angle, float dark, float seed) {
    float c = cos(angle);
    float s = sin(angle);
    vec2 q = vec2(c * p.x + s * p.y, c * p.y - s * p.x) * uHatch;
    q.y += (noise(q * vec2(0.05, 0.12) + seed) - 0.5) * 2.2;
    float row = floor(q.y);
    float pressure = 0.55 + 0.45 * noise(vec2(q.x * 0.10 + hash(vec2(row, seed)) * 40.0, row));
    float width = clamp(dark, 0.0, 1.0) * pressure;
    float aa = fwidth(q.y) * 1.2;
    float line = 1.0 - smoothstep(width - aa, width + aa, abs(fract(q.y) - 0.5) * 2.0);
    return line * smoothstep(0.02, 0.15, width);
  }

  // Light theme: the same frames as a pencil drawing on paper
  vec3 sketch(vec2 f, vec2 shift) {
    // Whole frames only, like the pages of a flipbook
    float n = floor(uFrame + 0.5);
    vec2 aspect = vec2(FRAME_ASPECT, 1.0);
    vec2 p = f + shift * 0.15; // paper is flat, so the drawing moves in one piece
    vec2 hand = vec2(noise(p * 26.0 + n * 3.0), noise(p * 26.0 + n * 3.0 + 50.0)) - 0.5;

    float grain = noise(gl_FragCoord.xy * 0.75);
    vec3 paper = vec3(0.984, 0.974, 0.955) - (noise(gl_FragCoord.xy * 0.4) - 0.5) * 0.018;

    // The drawing is left unfinished towards the frame's edges
    float fade = smoothstep(0.02, 0.24, p.x) * (1.0 - smoothstep(0.80, 0.98, p.x)) * smoothstep(-0.02, 0.24, p.y);
    float dark = (1.0 - texture2D(uTone, cell(p, n)).r) * fade;
    float line = (1.0 - texture2D(uLines, cell(p + hand * 0.003, n)).r) * 0.75;
    line = max(line, (1.0 - texture2D(uLines, cell(p + hand * 0.007, n)).r) * 0.35);
    line *= mix(0.35, 1.0, fade) * smoothstep(0.0, 0.08, p.x) * (1.0 - smoothstep(0.92, 1.0, p.x));

    // Shading is built up in crossing layers, as you would by hand
    vec2 h = p * aspect;
    float shade = strokes(h, 0.85, dark * 0.95 - 0.06, 1.0) * 0.42;
    shade = max(shade, strokes(h, 0.35, (dark - 0.42) * 1.5, 2.0) * 0.66);
    shade = max(shade, strokes(h, -0.55, (dark - 0.58) * 2.1, 3.0) * 0.86);
    // Soft graphite underneath carries the fine detail, above all the eyes
    float soft = smoothstep(0.12, 0.95, dark) * 0.90;
    float ink = 1.0 - (1.0 - soft) * (1.0 - shade * 0.55);
    ink = clamp(ink + line * 0.85, 0.0, 1.0) * mix(0.82, 1.0, grain);

    // Loose amber and teal pencil behind the head, dragged by the pointer
    vec2 fromHead = (f - vec2(0.50, 0.60)) * aspect;
    float empty = 1.0 - smoothstep(0.30, 0.55, texture2D(uDepth, cell(p, n)).r);
    vec2 toLeft = (fromHead + vec2(0.42, 0.04)) * vec2(1.0, 1.9);
    vec2 toRight = (fromHead - vec2(0.42, -0.02)) * vec2(1.3, 1.5);
    float reach = 7.5 - 2.5 * uSpeed;
    vec2 wash = f * aspect * 0.8;
    float patchy = 0.55 + 0.9 * noise(wash * vec2(5.0, 9.0));
    float amber = strokes(wash, 0.62, 0.62 * patchy * exp(-dot(toLeft, toLeft) * reach), 4.0) * empty;
    float teal = strokes(wash, 0.78, 0.62 * patchy * exp(-dot(toRight, toRight) * 7.0), 5.0) * empty;

    vec3 color = paper;
    color *= mix(vec3(1.0), vec3(0.99, 0.74, 0.44), amber * mix(0.35, 0.85, grain));
    color *= mix(vec3(1.0), vec3(0.50, 0.82, 0.84), teal * mix(0.35, 0.85, grain));
    // Graphite, warmed on the lit side of the face and cooled on the other
    vec3 pencil = mix(vec3(0.30, 0.17, 0.10), vec3(0.09, 0.18, 0.24), smoothstep(0.35, 0.65, p.x));
    return mix(color, pencil, ink * 0.93);
  }

  // The photo, with a light that follows the pointer
  vec3 litPhoto(vec2 p, float a, float b, float k) {
    vec3 color = mix(
      texture2D(uColor, cell(p, a)).rgb,
      texture2D(uColor, cell(p, b)).rgb,
      k
    );

    // Light that follows the pointer, shaded with normals from the depth map
    vec2 e = vec2(0.009, 0.0);
    vec2 slope = vec2(
      depthAt(p + e.xy, a, b, k) - depthAt(p - e.xy, a, b, k),
      depthAt(p + e.yx, a, b, k) - depthAt(p - e.yx, a, b, k)
    );
    vec3 normal = normalize(vec3(-clamp(slope, -0.12, 0.12) * 7.0, 1.0));
    vec3 light = normalize(vec3(uView * 0.9, 0.9));
    // Skip the light on the outline, where the depth drops to the background
    float subject = smoothstep(0.5, 0.65, depthAt(p, a, b, k)) * (1.0 - smoothstep(0.06, 0.16, length(slope)));
    float shade = dot(normal, light) - light.z;
    color *= 1.0 + shade * 0.55 * subject;
    return color;
  }

  void main() {
    float a = floor(uFrame);
    float b = min(a + 1.0, 15.0);
    float k = uFrame - a;

    // Card space -> frame space (frame is pinned to the top of the card)
    float frameWidth = uHeight * FRAME_ASPECT / uCardAspect;
    vec2 f = vec2((vUv.x - uCenter) / frameWidth + 0.5, 1.0 - (1.0 - vUv.y) / uHeight);

    // March from the nearest layer to the farthest until the surface is hit
    vec2 shift = uView * vec2(0.055, 0.04);
    float h = 1.0;
    float stepSize = 1.0 / float(STEPS);
    vec2 p = f + shift * (h - FOCUS);
    float d = depthAt(p, a, b, k);
    float prevGap = 0.0;
    for (int i = 0; i < STEPS; i++) {
      if (d >= h) break;
      prevGap = h - d;
      h -= stepSize;
      p = f + shift * (h - FOCUS);
      d = depthAt(p, a, b, k);
    }
    float over = max(d - h, 0.0);
    float refine = over / max(over + prevGap, 0.0001);
    p = f + shift * (h + stepSize * refine - FOCUS);

    vec3 color = litPhoto(p, a, b, k);

    // Long-exposure trails: the light on the face is dragged sideways behind it,
    // the way the original photo was shot. The face itself is left alone.
    float outside = 1.0 - smoothstep(0.38, 0.55, depthAt(p, a, b, k));
    float grain = hash(gl_FragCoord.xy + 7.0);
    vec3 trail = vec3(0.0);
    for (int i = 0; i < 16; i++) {
      float reach = (float(i) + grain) / 16.0 * 0.85;
      vec2 q = vec2(f.x + reach, f.y + sin(f.y * 22.0 + uTime * 0.35) * 0.012 * reach);
      if (q.x > 0.99) break;
      float lit = smoothstep(0.5, 0.62, depthAt(q, a, b, k));
      vec3 c = mix(texture2D(uColor, cell(q, a)).rgb, texture2D(uColor, cell(q, b)).rgb, k);
      trail += c * c * lit * exp(-reach * 3.4);
    }
    trail *= (0.10 + 0.22 * uSpeed) * smoothstep(-0.62, 0.1, f.x);

    // Fade the frame into a matching backdrop so there is room for the name
    vec3 backdrop = mix(vec3(0.045, 0.085, 0.10), vec3(0.055, 0.085, 0.15), smoothstep(0.0, 1.0, vUv.y));
    backdrop += vec3(0.0, 0.05, 0.055) * exp(-pow((vUv.x - uCenter + 0.3) * 2.6, 2.0)) * (1.0 - vUv.y);
    float edge = smoothstep(0.0, 0.3, f.x) * (1.0 - smoothstep(0.93, 1.0, f.x));
    vec3 night = mix(backdrop, color, edge) + trail * outside;

    color = uLight > 0.001 ? mix(night, sketch(f, shift), uLight) : night;

    color += (hash(gl_FragCoord.xy + fract(uTime) * 60.0) - 0.5) * 0.035 * (1.0 - uLight);
    gl_FragColor = vec4(color, 1.0);
  }
`;

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function FacePlane({
  small,
  light,
  onReady,
}: {
  small: boolean;
  light: boolean;
  onReady: () => void;
}) {
  const [color, depth, lines, tone] = useLoader(THREE.TextureLoader, [
    small ? COLOR_SHEET_SMALL : COLOR_SHEET,
    DEPTH_SHEET,
    LINES_SHEET,
    TONE_SHEET,
  ]);
  const size = useThree((s) => s.size);
  const gl = useThree((s) => s.gl);
  const startLight = useRef(light ? 1 : 0);

  const pointer = useRef({ x: 0, y: 0, seen: false });
  const intro = useRef(0);
  const reported = useRef(false);

  const uniforms = useMemo(() => {
    [color, depth, lines, tone].forEach((t) => {
      // The shader outputs the sampled values as they are
      t.colorSpace = THREE.NoColorSpace;
      t.generateMipmaps = false;
      t.minFilter = THREE.LinearFilter;
      t.magFilter = THREE.LinearFilter;
      t.needsUpdate = true;
    });
    return {
      uColor: { value: color },
      uDepth: { value: depth },
      uLines: { value: lines },
      uTone: { value: tone },
      uHatch: { value: 100 },
      uView: { value: new THREE.Vector2() },
      uFrame: { value: 0 },
      uCardAspect: { value: 1 },
      uHeight: { value: 1 },
      uCenter: { value: 0.5 },
      uTime: { value: 0 },
      uSpeed: { value: 0 },
      uLight: { value: startLight.current },
    };
  }, [color, depth, lines, tone]);

  // Built by hand: newer @react-three/fiber versions copy a `uniforms` prop,
  // and the values set in useFrame would never reach the shader
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms,
        vertexShader,
        fragmentShader,
        depthTest: false,
        depthWrite: false,
      }),
    [uniforms]
  );
  useEffect(() => () => material.dispose(), [material]);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const card = gl.domElement.getBoundingClientRect();
      const faceX = card.left + card.width * framing(card.width / card.height).center;
      const faceY = card.top + card.height * 0.45;
      const clamp = (v: number) => Math.max(-1, Math.min(1, v));
      // Measured from the face, so it looks at the pointer on both sides
      const dx = e.clientX - faceX;
      pointer.current.x = clamp(dx / Math.max(1, dx > 0 ? window.innerWidth - faceX : faceX));
      pointer.current.y = clamp((faceY - e.clientY) / (window.innerHeight * 0.6));
      pointer.current.seen = true;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [gl]);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const time = state.clock.elapsedTime;
    const { height, center } = framing(size.width / size.height);
    uniforms.uCardAspect.value = size.width / size.height;
    uniforms.uHeight.value = height;
    uniforms.uCenter.value = center;
    uniforms.uHatch.value = THREE.MathUtils.clamp((size.height * height) / 4.5, 60, 130);
    uniforms.uTime.value = time;
    uniforms.uLight.value = THREE.MathUtils.damp(uniforms.uLight.value, light ? 1 : 0, 7, delta);

    if (performance.now() > LOADER_MS) {
      intro.current = Math.min(1, intro.current + delta / TURN_SECONDS);
    }

    // Without a pointer (phones) the head sways slowly by itself
    const { seen } = pointer.current;
    const x = seen ? pointer.current.x : Math.sin(time * 0.55) * 0.55;
    const y = seen ? pointer.current.y : Math.sin(time * 0.4) * 0.3;

    // Facing forward up to the face, then turning to follow the pointer right
    const away = THREE.MathUtils.smoothstep(x, 0.05, 0.95);
    const target =
      intro.current < 1 ? easeInOut(intro.current) * LAST_FRAME : (1 - away) * LAST_FRAME;

    const follow = 1 - Math.exp(-delta * 5);
    uniforms.uFrame.value += (target - uniforms.uFrame.value) * (intro.current < 1 ? 1 : follow);
    const view = uniforms.uView.value;
    const speed = Math.min(1, Math.abs(x - view.x) * 1.6);
    uniforms.uSpeed.value += (speed - uniforms.uSpeed.value) * (1 - Math.exp(-delta * 3));
    view.x += (x - view.x) * follow;
    view.y += (y - view.y) * follow;

    if (!reported.current) {
      reported.current = true;
      onReady();
    }
  });

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[1, 1]} />
      <primitive object={material} attach="material" />
    </mesh>
  );
}

// If WebGL or an image fails, the still photo underneath stays visible
class KeepPoster extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setMatches(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [query]);
  return matches;
}

export default function Face3D() {
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const small = useMediaQuery("(max-width: 798px)");
  const [ready, setReady] = useState(false);
  const { resolvedTheme } = useTheme();

  return (
    <div className="face-stage absolute inset-0 z-0 overflow-hidden rounded-3xl" aria-hidden>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/assets/face/poster.webp" alt="" className="face-poster hidden dark:block" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/assets/face/poster-sketch.webp" alt="" className="face-poster dark:hidden" />
      {!reducedMotion && (
        <KeepPoster>
          <div
            className="absolute inset-0 transition-opacity duration-500"
            style={{ opacity: ready ? 1 : 0 }}
          >
            <Canvas dpr={small ? [1, 1.5] : [1, 2]} gl={{ antialias: false, alpha: false }}>
              <Suspense fallback={null}>
                {/* three.js keeps the first uniforms it compiles, so remount for the other sheet */}
                <FacePlane key={small ? "small" : "large"} small={small} light={resolvedTheme !== "dark"} onReady={() => setReady(true)} />
              </Suspense>
            </Canvas>
          </div>
        </KeepPoster>
      )}
    </div>
  );
}
