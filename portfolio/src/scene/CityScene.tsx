import { useEffect, useRef } from 'react';
import { FRAG, VERT } from './shader';

/**
 * Directs the opening sequence and drives the shader.
 * Timeline (seconds) — mapped to the brief's frames:
 *  F1 0.0  darkness, emblem (DOM)          F6 5.6  slow push toward the rooftop
 *  F2 1.2  city lights through fog         F7 6.4  rim light finds the figure
 *  F3 2.4  rain crosses the lens           F8 7.4  name
 *  F4 3.0  skyline revealed, camera settles F9 8.2 headline
 *  F5 4.6  searchlight ignites             F10 9.0 interface
 */
export const STAGES = [0, 0, 1.2, 2.4, 3.0, 4.6, 5.6, 6.4, 7.4, 8.2, 9.0];
const END = 9.4;

const clamp = (x: number, a = 0, b = 1) => Math.min(Math.max(x, a), b);
const ease = (x: number) => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const seg = (t: number, a: number, b: number) => ease((t - a) / (b - a));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

interface Props {
  mode: 'cinematic' | 'static';
  skip: boolean;
  startAt: number;
  onStage: (s: number) => void;
}

export default function CityScene({ mode, skip, startAt, onStage }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const skipRef = useRef(skip);
  skipRef.current = skip;
  const stageCb = useRef(onStage);
  stageCb.current = onStage;

  useEffect(() => {
    const canvas = ref.current!;
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: false, powerPreference: 'high-performance' });
    const fail = () => { canvas.classList.add('is-fallback'); stageCb.current(10); };
    if (!gl) return fail();
    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null; }
      return s;
    };
    const vs = compile(gl.VERTEX_SHADER, VERT), fs = compile(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return fail();
    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return fail();
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'a');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = (n: string) => gl.getUniformLocation(prog, n);
    const u = { R: U('R'), T: U('T'), C: U('C'), M: U('M'), exp: U('uExp'), lights: U('uLights'), rain: U('uRain'), sig: U('uSig'), fig: U('uFig'), flash: U('uFlash'), overlay: U('uOverlay') };

    const isStatic = mode === 'static';
    const dpr = Math.min(window.devicePixelRatio || 1, isStatic ? 2 : 1.5);
    let scale = isStatic ? 1 : 0.8;
    const resize = () => {
      canvas.width = Math.max(2, Math.round(canvas.clientWidth * dpr * scale));
      canvas.height = Math.max(2, Math.round(canvas.clientHeight * dpr * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();

    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    let scroll = 0, scrollS = 0;
    let raf = 0, visible = true;
    let stage = 0;
    let t0 = performance.now() - startAt * 1000;
    let skipped = false;
    let nextFlash = 11, flashT = -10;
    const frames: number[] = [];
    let lastNow = performance.now();

    const render = (now: number, tOverride?: number) => {
      let t = tOverride ?? (now - t0) / 1000;
      if (skipRef.current && !skipped && t < END) { skipped = true; t0 = now - END * 1000; t = END; }
      // stage callbacks for the DOM choreography
      let s = 0;
      for (let i = 1; i < STAGES.length; i++) if (t >= STAGES[i]) s = i;
      if (s !== stage) { stage = s; stageCb.current(s); }

      // ── choreography ──
      const exp = lerp(0, .38, seg(t, 1.0, 2.4)) + (1 - .38) * seg(t, 3.0, 5.0);
      const lights = seg(t, 1.2, 3.2);
      const rain = seg(t, 2.2, 3.6);
      const sigOn = seg(t, 4.6, 5.4);
      const flick = t < 5.4 && t > 4.6 ? (Math.sin(t * 61) > .2 ? 1 : .25) : 1;
      const sig = sigOn * flick;
      const fig = seg(t, 6.4, 8.0);
      // establishing → settle → push
      const reveal = seg(t, .8, 5.4);
      const push = seg(t, 5.2, 9.8);
      const idle = Math.max(t - 9.8, 0);
      let cy = lerp(4.6, 1.05, reveal) + Math.sin(idle * .07) * .04;
      let cz = lerp(-14, -3.2, reveal) + lerp(0, 4.4, push) + Math.sin(idle * .04) * .25;
      // keep the figure on the right third (centred-right on portrait screens); orbit settles into place
      const asp = canvas.width / canvas.height;
      const target = asp > 1 ? asp * .19 : asp * .12;
      let cx = 3.1 - target * (7.5 - cz) + lerp(-2.4, 0, reveal) + lerp(-.9, 0, push) + Math.sin(idle * .05) * .3;

      // scroll: continue the dolly toward the figure, ease exposure down
      scrollS += (scroll - scrollS) * .08;
      cz += scrollS * 3.2;
      cy -= scrollS * .18;
      cx += scrollS * .5;
      const expS = exp * (1 - scrollS * .5);

      // lightning: two-stroke envelope, irregular intervals
      if (tOverride === undefined && t > 6 && t > nextFlash) { flashT = t; nextFlash = t + 9 + Math.random() * 9; }
      const ft = t - flashT;
      const flash = ft >= 0 && ft < 1 ? Math.exp(-ft * 18) + .65 * Math.exp(-Math.max(ft - .16, 0) * 14) * (ft > .16 ? 1 : 0) : 0;

      mouse.x += (mouse.tx - mouse.x) * .03;
      mouse.y += (mouse.ty - mouse.y) * .03;

      gl.uniform2f(u.R, canvas.width, canvas.height);
      gl.uniform1f(u.T, t + 30);
      gl.uniform3f(u.C, cx + mouse.x * .25, cy + mouse.y * .08, cz);
      gl.uniform2f(u.M, mouse.x, mouse.y);
      gl.uniform1f(u.exp, expS);
      gl.uniform1f(u.lights, lights);
      gl.uniform1f(u.rain, rain);
      gl.uniform1f(u.sig, sig);
      gl.uniform1f(u.fig, fig);
      gl.uniform1f(u.flash, flash);
      gl.uniform1f(u.overlay, 1);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      // adaptive resolution: measure, then step down if frames run long
      const dt = now - lastNow; lastNow = now;
      if (dt < 200) frames.push(dt);
      if (frames.length >= 45) {
        const avg = frames.reduce((a, b) => a + b, 0) / frames.length;
        frames.length = 0;
        if (avg > 21 && scale > .45) { scale *= .82; resize(); }
        else if (avg < 13 && scale < .9) { scale = Math.min(scale * 1.08, .9); resize(); }
      }
      render(now);
    };

    const drawStatic = () => render(0, 24);
    const start = () => {
      cancelAnimationFrame(raf);
      if (isStatic) drawStatic();
      else if (visible && !document.hidden) { lastNow = performance.now(); raf = requestAnimationFrame(loop); }
    };
    const onScroll = () => { scroll = clamp(window.scrollY / window.innerHeight); };
    const onMove = (e: PointerEvent) => { mouse.tx = e.clientX / window.innerWidth - .5; mouse.ty = .5 - e.clientY / window.innerHeight; };
    const onResize = () => { resize(); if (isStatic) drawStatic(); };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; start(); });
    const onVis = () => start();

    io.observe(canvas);
    start();
    if (isStatic) stageCb.current(10);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [mode, startAt]);

  return <canvas ref={ref} className="city" aria-hidden="true" />;
}
