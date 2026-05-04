"use client";

import { useEffect, useRef, useState } from "react";

/** Width breakpoint */
const NARROW_QUERY = "(max-width: 896px)";
const MOBILE_SPEED_MULT = 2.05;
const MOBILE_OPACITY_BONUS = 0.12;
const MOBILE_OPACITY_CAP = 0.92;

/** Also treat “phone landscape” as compact when the shorter side is phone-like */
const COMPACT_SHORT_SIDE_PX = 850;

const BASE_WEBGL_OPTS: WebGLContextAttributes = {
  alpha: true,
  antialias: false,
  depth: false,
  stencil: false,
  premultipliedAlpha: true,
  preserveDrawingBuffer: false,
  powerPreference: "default",
};

export type NeuralNoiseProps = {
  color?: [number, number, number];
  opacity?: number;
  speed?: number;
};

function viewportCssSize() {
  const vv = typeof window !== "undefined" ? window.visualViewport : null;
  const w = Math.max(1, Math.floor(vv?.width ?? window.innerWidth));
  const h = Math.max(1, Math.floor(vv?.height ?? window.innerHeight));
  return { w, h };
}

function isCompactLayout() {
  if (typeof window === "undefined") return false;
  const { w, h } = viewportCssSize();
  return (
    window.matchMedia(NARROW_QUERY).matches ||
    Math.min(w, h) <= COMPACT_SHORT_SIDE_PX
  );
}

function isLocalhostHost(): boolean {
  if (typeof window === "undefined") return false;
  const h = window.location.hostname;
  return h === "localhost" || h === "127.0.0.1" || h === "[::1]";
}

/** WebGL is only available in a [secure context](https://developer.mozilla.org/en-US/docs/Web/Security/Secure_Contexts). Plain http:// on a LAN IP is usually not secure; http://localhost is an exception. */
function warnIfWebGLLikelyBlockedByInsecureContext(): void {
  if (typeof window === "undefined") return;
  if (window.isSecureContext) return;
  if (isLocalhostHost()) return;
  console.warn(
    "[NeuralNoise] WebGL is unavailable because this origin is not a secure context. " +
      "http://192.168.x.x (and other LAN URLs) block WebGL in Chrome/Safari/Firefox while http://localhost still works. " +
      'Fix: run `npm run dev:https`, open https://YOUR_IP:3000, and accept the dev certificate (or use a tunnel with HTTPS).',
  );
}

function acquireWebGLContext(
  canvas: HTMLCanvasElement,
): WebGLRenderingContext | null {
  const tryOnce = (opts?: WebGLContextAttributes) => {
    const ctx =
      canvas.getContext("webgl", opts) ??
      canvas.getContext("experimental-webgl", opts);
    return ctx && typeof (ctx as WebGLRenderingContext).getShaderParameter === "function"
      ? (ctx as WebGLRenderingContext)
      : null;
  };

  const attempts: (WebGLContextAttributes | undefined)[] = [
    BASE_WEBGL_OPTS,
    { ...BASE_WEBGL_OPTS, premultipliedAlpha: false },
    { alpha: true, antialias: false, depth: false, stencil: false },
    undefined,
  ];

  for (const opts of attempts) {
    const ctx = tryOnce(opts);
    if (ctx) return ctx;
  }
  warnIfWebGLLikelyBlockedByInsecureContext();
  return null;
}

export function NeuralNoise({
  color = [0.33, 0.045, 0.058],
  opacity = 0.78,
  speed = 0.00024,
}: NeuralNoiseProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isNarrow, setIsNarrow] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(NARROW_QUERY);
    const sync = () => setIsNarrow(mq.matches || isCompactLayout());
    sync();
    mq.addEventListener("change", sync);
    window.addEventListener("resize", sync);
    window.visualViewport?.addEventListener("resize", sync);
    return () => {
      mq.removeEventListener("change", sync);
      window.removeEventListener("resize", sync);
      window.visualViewport?.removeEventListener("resize", sync);
    };
  }, []);

  const canvasOpacity = isNarrow
    ? Math.min(MOBILE_OPACITY_CAP, opacity + MOBILE_OPACITY_BONUS)
    : opacity;

  useEffect(() => {
    if (webglFailed) return;

    const canvasEl = canvasRef.current;
    if (!canvasEl) return;
    const el = canvasEl;

    let alive = true;
    let gl: WebGLRenderingContext | null = null;
    let uniforms: Record<string, WebGLUniformLocation | null> = {};
    let rafId = 0;

    const narrowRef = { current: isCompactLayout() };
    const onMq = () => {
      narrowRef.current = isCompactLayout();
    };
    const mq = window.matchMedia(NARROW_QUERY);
    mq.addEventListener("change", onMq);
    window.addEventListener("orientationchange", onMq);
    window.addEventListener("resize", onMq);
    window.visualViewport?.addEventListener("resize", onMq);

    const pointer = { x: 0, y: 0, tX: 0, tY: 0 };

    function seedPointerCenter() {
      const { w, h } = viewportCssSize();
      pointer.tX = pointer.x = w / 2;
      pointer.tY = pointer.y = h / 2;
    }

    function initShader(): WebGLRenderingContext | null {
      const vsSource = `
      attribute vec2 a_position;
      varying vec2 vUv;
      void main() {
        vUv = 0.5 * (a_position + 1.0);
        gl_Position = vec4(a_position, 0.0, 1.0);
      }
    `;
      const fsSource = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
      precision highp float;
#else
      precision mediump float;
#endif
      varying vec2 vUv;
      uniform float u_time;
      uniform float u_ratio;
      uniform vec2 u_pointer_position;
      uniform vec3 u_color;
      uniform float u_speed;
      uniform float u_edge_darken;
      uniform float u_pointer_min;
      uniform float u_noise_sub;
      vec2 rotate(vec2 uv, float th) {
        return mat2(cos(th), sin(th), -sin(th), cos(th)) * uv;
      }
      float neuro_shape(vec2 uv, float t, float p) {
        vec2 sine_acc = vec2(0.0);
        vec2 res = vec2(0.0);
        float scale = 8.0;
        for (int j = 0; j < 15; j++) {
          uv = rotate(uv, 1.0);
          sine_acc = rotate(sine_acc, 1.0);
          vec2 layer = uv * scale + float(j) + sine_acc - t;
          sine_acc += sin(layer) + 2.4 * p;
          res += (0.5 + 0.5 * cos(layer)) / scale;
          scale *= 1.2;
        }
        return res.x + res.y;
      }
      void main() {
        vec2 uv = 0.5 * vUv;
        uv.x *= u_ratio;
        vec2 pointer = vUv - u_pointer_position;
        pointer.x *= u_ratio;
        float p = clamp(length(pointer), 0.0, 1.0);
        p = 0.5 * pow(1.0 - p, 2.0);
        p = max(p, u_pointer_min);
        float t = u_speed * u_time;
        vec3 col = vec3(0.0);
        float noise = neuro_shape(uv, t, p);
        noise = 1.2 * pow(noise, 3.0);
        noise += pow(noise, 10.0);
        noise = max(0.0, noise - u_noise_sub);
        float edge = 1.0 - length(vUv - 0.5);
        noise *= mix(1.0, edge, u_edge_darken);
        col = u_color * noise;
        gl_FragColor = vec4(col, noise);
      }
    `;

      const context = acquireWebGLContext(el);
      if (!context) {
        console.error("NeuralNoise: WebGL context unavailable");
        return null;
      }
      gl = context;

      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.STENCIL_TEST);

      const vertexShader = createShader(gl, vsSource, gl.VERTEX_SHADER);
      const fragmentShader = createShader(gl, fsSource, gl.FRAGMENT_SHADER);
      if (!vertexShader || !fragmentShader) return null;
      const shaderProgram = createProgram(gl, vertexShader, fragmentShader);
      if (!shaderProgram) return null;
      uniforms = getUniforms(gl, shaderProgram);
      const vertices = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]);
      const vertexBuffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
      gl.useProgram(shaderProgram);
      const positionLocation = gl.getAttribLocation(shaderProgram, "a_position");
      gl.enableVertexAttribArray(positionLocation);
      gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);
      return gl;
    }

    function createShader(
      ctx: WebGLRenderingContext,
      source: string,
      type: number,
    ): WebGLShader | null {
      const shader = ctx.createShader(type);
      if (!shader) return null;
      ctx.shaderSource(shader, source);
      ctx.compileShader(shader);
      if (!ctx.getShaderParameter(shader, ctx.COMPILE_STATUS)) {
        console.error("Shader compile error:", ctx.getShaderInfoLog(shader));
        ctx.deleteShader(shader);
        return null;
      }
      return shader;
    }

    function createProgram(
      ctx: WebGLRenderingContext,
      vs: WebGLShader,
      fs: WebGLShader,
    ): WebGLProgram | null {
      const program = ctx.createProgram();
      if (!program) return null;
      ctx.attachShader(program, vs);
      ctx.attachShader(program, fs);
      ctx.linkProgram(program);
      if (!ctx.getProgramParameter(program, ctx.LINK_STATUS)) {
        console.error("Program link error:", ctx.getProgramInfoLog(program));
        return null;
      }
      return program;
    }

    function getUniforms(
      ctx: WebGLRenderingContext,
      program: WebGLProgram,
    ): Record<string, WebGLUniformLocation | null> {
      const result: Record<string, WebGLUniformLocation | null> = {};
      const uniformCount = ctx.getProgramParameter(program, ctx.ACTIVE_UNIFORMS) as number;
      for (let i = 0; i < uniformCount; i++) {
        const info = ctx.getActiveUniform(program, i);
        if (!info) continue;
        result[info.name] = ctx.getUniformLocation(program, info.name);
      }
      return result;
    }

    function renderFrame() {
      if (!gl || !alive) return;
      const currentTime = performance.now();
      narrowRef.current = isCompactLayout();
      const compact = narrowRef.current;
      pointer.x += (pointer.tX - pointer.x) * 0.2;
      pointer.y += (pointer.tY - pointer.y) * 0.2;
      const { w, h } = viewportCssSize();
      gl.uniform1f(uniforms.u_time!, currentTime);
      gl.uniform2f(
        uniforms.u_pointer_position!,
        pointer.x / w,
        1 - pointer.y / h,
      );
      const speedNow = compact ? speed * MOBILE_SPEED_MULT : speed;
      gl.uniform1f(uniforms.u_speed!, speedNow);
      gl.uniform1f(uniforms.u_edge_darken!, compact ? 0.28 : 1.0);
      gl.uniform1f(uniforms.u_pointer_min!, compact ? 0.22 : 0.0);
      gl.uniform1f(uniforms.u_noise_sub!, compact ? 0.28 : 0.5);
      const cm = compact ? 1.28 : 1.0;
      gl.uniform3f(
        uniforms.u_color!,
        Math.min(1, color[0] * cm),
        Math.min(1, color[1] * cm),
        Math.min(1, color[2] * cm),
      );
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      rafId = requestAnimationFrame(renderFrame);
    }

    function resizeCanvas() {
      if (!gl || !uniforms.u_ratio) return;
      const devicePixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      const { w, h } = viewportCssSize();
      const bw = Math.max(1, Math.floor(w * devicePixelRatio));
      const bh = Math.max(1, Math.floor(h * devicePixelRatio));
      el.width = bw;
      el.height = bh;
      gl.uniform1f(uniforms.u_ratio, bw / bh);
      gl.viewport(0, 0, bw, bh);
    }

    function setupEvents() {
      const updateMousePosition = (x: number, y: number) => {
        pointer.tX = x;
        pointer.tY = y;
      };
      const pointermove = (e: PointerEvent) =>
        updateMousePosition(e.clientX, e.clientY);
      const touchstart = (e: TouchEvent) => {
        const touch = e.targetTouches[0];
        if (touch) updateMousePosition(touch.clientX, touch.clientY);
      };
      const touchmove = (e: TouchEvent) => {
        const touch = e.targetTouches[0];
        if (touch) updateMousePosition(touch.clientX, touch.clientY);
      };
      const click = (e: MouseEvent) =>
        updateMousePosition(e.clientX, e.clientY);
      window.addEventListener("pointermove", pointermove);
      window.addEventListener("touchstart", touchstart, { passive: true });
      window.addEventListener("touchmove", touchmove, { passive: true });
      window.addEventListener("click", click);
      return () => {
        window.removeEventListener("pointermove", pointermove);
        window.removeEventListener("touchstart", touchstart);
        window.removeEventListener("touchmove", touchmove);
        window.removeEventListener("click", click);
      };
    }

    function bootstrap() {
      if (!alive) return undefined;
      narrowRef.current = isCompactLayout();
      seedPointerCenter();

      gl = initShader();
      if (!gl) {
        if (alive) {
          const likelyInsecureLan =
            typeof window !== "undefined" &&
            !window.isSecureContext &&
            !isLocalhostHost();
          if (likelyInsecureLan) setWebglFailed(true);
        }
        return undefined;
      }
      if (!alive) return undefined;

      const cleanupEvents = setupEvents();
      resizeCanvas();

      const resizeListener = () => {
        narrowRef.current = isCompactLayout();
        seedPointerCenter();
        resizeCanvas();
      };
      window.addEventListener("resize", resizeListener);
      window.addEventListener("orientationchange", resizeListener);
      const vv = window.visualViewport;
      vv?.addEventListener("resize", resizeListener);
      vv?.addEventListener("scroll", resizeListener);

      gl.uniform3f(uniforms.u_color!, color[0], color[1], color[2]);
      gl.uniform1f(uniforms.u_speed!, speed);
      const c0 = narrowRef.current;
      gl.uniform1f(uniforms.u_edge_darken!, c0 ? 0.28 : 1.0);
      gl.uniform1f(uniforms.u_pointer_min!, c0 ? 0.22 : 0.0);
      gl.uniform1f(uniforms.u_noise_sub!, c0 ? 0.28 : 0.5);
      renderFrame();

      return () => {
        alive = false;
        cancelAnimationFrame(rafId);
        window.removeEventListener("resize", resizeListener);
        window.removeEventListener("orientationchange", resizeListener);
        vv?.removeEventListener("resize", resizeListener);
        vv?.removeEventListener("scroll", resizeListener);
        cleanupEvents();
      };
    }

    let teardown: (() => void) | undefined;

    const startId = requestAnimationFrame(() => {
      if (!alive) return;
      teardown = bootstrap();
    });

    return () => {
      alive = false;
      cancelAnimationFrame(startId);
      cancelAnimationFrame(rafId);
      teardown?.();
      mq.removeEventListener("change", onMq);
      window.removeEventListener("orientationchange", onMq);
      window.removeEventListener("resize", onMq);
      window.visualViewport?.removeEventListener("resize", onMq);
    };
  }, [color, speed, webglFailed]);

  if (webglFailed) {
    return (
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-0 min-h-dvh w-full animate-pulse bg-gradient-to-br from-red-950/55 via-zinc-950 to-black"
        style={{
          opacity: canvasOpacity,
          width: "100vw",
          height: "100dvh",
          minHeight: "-webkit-fill-available",
        }}
      />
    );
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="fixed inset-0 z-0 block min-h-dvh w-full"
      style={{
        pointerEvents: "none",
        opacity: canvasOpacity,
        width: "100vw",
        height: "100dvh",
        minHeight: "-webkit-fill-available",
        backgroundColor: "transparent",
      }}
    />
  );
}
