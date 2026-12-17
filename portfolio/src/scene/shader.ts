// ─────────────────────────────────────────────────────────────────────────────
// NOIR CITY — single-pass fragment shader.
// A layered-depth world: every layer lives at a real distance from a moving
// camera, so dolly / orbit / mouse produce true perspective parallax.
//   sky + volumetric clouds + lightning
//   4 skyline layers (procedural gothic / deco / mansard / spire profiles)
//   suspension bridge with gothic towers, catenary cables, deck lights
//   searchlight with volumetric beam projecting the MM emblem onto clouds
//   rooftop smoke, a lamp-lit figure, a rooftop watcher, a walker on the bridge
//   foreground: wet roof in perspective (puddle reflections, ripples, splashes),
//   parapet, vent stack, mast with red warning light
//   the vigilante: long-coat silhouette with wind-driven hem and rim light
//   rain in four depths lit by the scene's light sources
//   grade: filmic tonemap, anamorphic flares, vignette, grain
// ─────────────────────────────────────────────────────────────────────────────
export const VERT = 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }';

export const FRAG = /* glsl */ `
precision highp float;
uniform vec2 R;
uniform float T;
uniform vec3 C;        // camera x, eye height, dolly z
uniform vec2 M;        // mouse (small)
uniform float uExp, uLights, uRain, uSig, uFig, uFlash, uVig, uOverlay;

#define FIGX 3.1
#define EDGE 7.5

float h11(float p){ p = fract(p * .1031); p *= p + 33.33; p *= p + p; return fract(p); }
float h21(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+1.), f.x), f.y); }
float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 5; i++){ v += a*noise(p); p = p*2.02 + 17.1; a *= .5; } return v; }
float fbm3(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 3; i++){ v += a*noise(p); p = p*2.03 + 7.3; a *= .5; } return v; }
float sdSeg(vec2 p, vec2 a, vec2 b){ vec2 pa = p-a, ba = b-a; float h = clamp(dot(pa,ba)/dot(ba,ba), 0., 1.); return length(pa - ba*h); }
float sdBox(vec2 p, vec2 b){ vec2 d = abs(p) - b; return length(max(d, 0.)) + min(max(d.x, d.y), 0.); }
float smin(float a, float b, float k){ float h = clamp(.5 + .5*(b-a)/k, 0., 1.); return mix(b, a, h) - k*h*(1.-h); }

float kD(float D){ return max(D - C.z, .6); }
vec2 toW(vec2 p, float D){ float k = kD(D); return vec2(p.x*k + C.x, p.y*k + C.y); }
vec2 toS(vec2 w, float D){ float k = kD(D); return vec2((w.x - C.x)/k, (w.y - C.y)/k); }

// ── emblem: interlocked double M, unit scale ───────────────────────────────
float emblem(vec2 q){
  // shield insignia: faceted shield outline, descending chevrons, crown slit, keystone core
  vec2 P0 = vec2(0., 1.2), P1 = vec2(1., .72), P2 = vec2(1., -.28), P3 = vec2(0., -1.2), P4 = vec2(-1., -.28), P5 = vec2(-1., .72);
  float d = min(min(sdSeg(q, P0, P1), sdSeg(q, P1, P2)), min(sdSeg(q, P2, P3), sdSeg(q, P3, P4)));
  d = min(d, min(sdSeg(q, P4, P5), sdSeg(q, P5, P0)));
  d = min(d, min(sdSeg(q, vec2(-.62, .42), vec2(0., -.3)), sdSeg(q, vec2(0., -.3), vec2(.62, .42))));
  d = min(d, min(sdSeg(q, vec2(-.62, -.02), vec2(0., -.72)), sdSeg(q, vec2(0., -.72), vec2(.62, -.02))));
  d = min(d, sdSeg(q, vec2(0., 1.02), vec2(0., .58)));
  return d - .06;
}

// ── generic human silhouette, feet at origin, height 1 ─────────────────────
float person(vec2 q, float coat){
  float head = length((q - vec2(0., .925)) * vec2(1., .82)) - .062;
  float torso = sdBox(q - vec2(0., .67), vec2(.095 + coat*.02, .17)) - .03;
  float skirt = sdBox(q - vec2(0., .38), vec2(.085 + coat*.05, .14 + coat*.1));
  float legs = sdBox(vec2(abs(q.x) - .04, q.y - .2), vec2(.032, .2));
  return smin(smin(head, torso, .03), min(skirt*mix(10., 1., coat), legs), .02);
}

// ── skyline profile for one layer. returns top height (or -1e4 in a gap) ───
float skyline(float wx, float seed, float cw, float hmin, float hmax, out float id, out float u, out float H, out float typ){
  float x = wx / cw;
  id = floor(x);
  float fx = fract(x) - .5;
  float r = h11(id*1.37 + seed), r2 = h11(id*7.13 + seed*3.1), r3 = h11(id*2.31 + seed*5.7);
  float hw = .34 + .16*r2;
  H = mix(hmin, hmax, pow(r, 1.7));
  typ = floor(r3 * 7.);
  // forced lots (story elements)
  if (seed == 3. && id == -5.) { H = 1.5; typ = 5.; hw = .46; }   // searchlight roof
  if (seed == 3. && id == 2.)  { H = -1.5; typ = 5.; hw = .44; }   // watcher roof
  if (seed == 4. && id == 1.)  { H = -4.2; typ = 5.; hw = .47; }   // lamp roof
  u = fx / hw;
  float au = abs(u);
  if (au > 1.) return -1e4;
  float top = H;
  // tiered setbacks
  top -= step(.72, au) * cw * (.5 + r2);
  top -= step(.9, au) * cw * .45 * step(.5, r3);
  // cornice notch
  top -= step(abs(au - .72), .015) * cw * .08;
  if (typ < 1.) {                          // gothic spire + corner pinnacles
    top = max(top, H + cw*3.4*max(0., 1. - au/.3));
    float pin = 1. - smoothstep(.0, .045, abs(au - .62));
    top = max(top, H - cw*.25 + pin*cw*1.25);
  } else if (typ < 2.) {                   // stepped deco crown + mast
    top = max(top, H + cw*(.55*step(au, .62) + .5*step(au, .42) + .45*step(au, .24)));
    top = max(top, H + cw*2.4*step(au, .025) * step(.6, r2));
  } else if (typ < 3.) {                   // mansard
    top = max(top, H + cw*.9*(1. - au));
    top = max(top, H + cw*1.1*step(abs(au - .45), .05));
  } else if (typ < 4.) {                   // flat, water tower + antenna
    float wt = step(abs(u - .35), .17) * cw * .75 + step(abs(u - .35), .2) * step(.7, (top + cw*.75 - H) / cw) * 0.;
    top = max(top, H + wt);
    top = max(top, H + cw*1.6*step(abs(u + .3), .018) * step(.5, r));
  } else if (typ < 5.) {                   // twin gothic turrets
    float t1 = max(0., 1. - abs(au - .6)/.16);
    top = max(top, H + cw*1.6*t1);
  }
  return top;
}

// fog colour at a world height (city glow pooled low, faint crimson)
vec3 fogCol(float wy){
  float low = smoothstep(4., -26., wy);
  return mix(vec3(.045, .047, .05), vec3(.12, .115, .11), low) + vec3(.04, .03, .02) * low * low;
}

// ── one skyline layer composited over col ──────────────────────────────────
void layer(inout vec3 col, vec2 p, float D, float seed, float cw, float hmin, float hmax, float soft){
  vec2 w = toW(p, D);
  float id, u, H, typ;
  float top = skyline(w.x, seed, cw, hmin, hmax, id, u, H, typ);
  float id2, u2, H2, typ2;
  float top2 = skyline(w.x + cw * .37, seed + 40., cw * 1.63, hmin - 4., hmax * .8 + hmin * .2, id2, u2, H2, typ2);
  if (top2 > top) { top = top2; id = id2 + 500.; u = u2; H = H2; typ = typ2; cw *= 1.63; }
  float px = kD(D) / R.y * (1.5 + soft);
  float m = smoothstep(-px, px, top - w.y);
  if (m <= 0.) return;
  // facade: base value, subtle vertical structure (piers), edge light
  float pier = step(.5, fract(u * (3. + mod(id, 3.)) + .25));
  vec3 bc = vec3(.014, .015, .016) + vec3(.004) * pier;
  bc += vec3(.07, .072, .075) * smoothstep(.86, 1., abs(u)) * step(0., -u) * .6;   // rim from glow side
  // windows: clustered by floor bands, sparse, slight warm/neutral variation
  float fl = (H - w.y) / (cw * .19);
  vec2 cell = vec2(floor((u * .5 + .5) * (8. + mod(id, 4.) * 2.)), floor(fl));
  vec2 cf = vec2(fract((u * .5 + .5) * (8. + mod(id, 4.) * 2.)), fract(fl));
  float frame = step(.28, cf.x) * step(cf.x, .72) * step(.32, cf.y) * step(cf.y, .78);
  float band = step(.3, h21(vec2(cell.y, id + seed)));
  float hc = h21(cell + id * 31.7 + seed);
  float lit = step(.55, hc) * band * frame * step(.5, fl) * step(abs(u), .9) * step(w.y, H - cw*.15);
  lit *= .55 + .45 * step(.06, fract(hc * 73. + T * .03));
  vec3 wc = mix(vec3(.96, .84, .66), vec3(.88, .89, .9), step(.55, h21(cell + 3.)));
  float redFloor = step(.93, h11(id * 3.3 + seed)) * step(abs(cell.y - 4. - mod(id, 6.)), .5);
  wc = mix(wc, vec3(.9, .07, .05), redFloor);
  bc += wc * lit * uLights * (.5 + .5 * redFloor) * .8;
  // atmospheric perspective + height fog
  float fogA = 1. - exp(-D * .024) + smoothstep(-2., -22., w.y) * .5;
  fogA = clamp(fogA, 0., .93);
  bc = mix(bc, fogCol(w.y), fogA);
  bc += vec3(.35, .35, .37) * uFlash * .12 * smoothstep(-20., 10., w.y);
  col = mix(col, bc, m);
  // red aviation beacon on tall spires
  if (H > hmin + (hmax - hmin) * .55) {
    vec2 bw = vec2((floor(w.x / cw) + .5) * cw, H + cw * (typ < 1. ? 3.4 : (typ < 2. ? 3.2 : .9)));
    vec2 bs = toS(bw, D);
    float d = length((p - bs) * vec2(1., 1.));
    float blink = step(fract(T * .5 + h11(id) * 5.), .5);
    col += vec3(1., .05, .03) * blink * uLights * (exp(-d * R.y * .35) * .9 + exp(-d * 60.) * .06);
  }
}

// ── suspension bridge ───────────────────────────────────────────────────────
void bridge(inout vec3 col, vec2 p, float D){
  vec2 w = toW(p, D);
  float px = kD(D) / R.y * 2.;
  float deck = -6.;
  float t0 = -40., t1 = -4., th = 19.;
  float m = 0.;
  // deck + truss
  m = max(m, smoothstep(px, -px, abs(w.y - deck) - .45));
  float truss = abs(fract((w.x) * .6) - .5) * 1.4;
  m = max(m, smoothstep(px, -px, abs(w.y - deck - .9 + truss) - .08) * step(abs(w.y - deck - .5), .7));
  // gothic towers with pointed arch opening
  for (int i = 0; i < 2; i++){
    float tx = i == 0 ? t0 : t1;
    vec2 q = w - vec2(tx, deck);
    float tower = sdBox(q - vec2(0., th*.5), vec2(1.5, th*.5));
    float spire = sdBox(vec2(abs(q.x) - 1.15, q.y - th - 1.2), vec2(.22, 1.2));
    float arch = max(sdBox(q - vec2(0., 5.), vec2(.7, 5.)), length(vec2(q.x * 1.3, max(q.y - 9., 0.))) - .9);
    float arch2 = max(sdBox(q - vec2(0., 13.), vec2(.55, 2.2)), length(vec2(q.x * 1.3, max(q.y - 14.5, 0.))) - .6);
    float d = max(min(tower, spire), -min(arch, arch2));
    m = max(m, smoothstep(px, -px, d));
  }
  // main cables (catenary) + suspenders
  float mid = (t0 + t1) * .5, hspan = (t1 - t0) * .5;
  float xx = clamp(w.x, t0, t1);
  float cy = deck + th - 1. - (th - 3.) * (1. - pow((xx - mid) / hspan, 2.));
  float onSpan = step(t0, w.x) * step(w.x, t1);
  m = max(m, smoothstep(px * 1.2, 0., abs(w.y - cy) - .07) * onSpan);
  float susp = smoothstep(px, 0., abs(fract(w.x * .5) - .5) * 2. - .04) * step(w.y, cy) * step(deck, w.y) * onSpan;
  m = max(m, susp * .45);
  // side spans
  float ls = step(w.x, t0) * step(t0 - 22., w.x);
  float ly = deck + th - 1. - (w.x - t0) / -22. * (th - 1.);
  m = max(m, smoothstep(px * 1.2, 0., abs(w.y - ly) - .07) * ls);
  vec3 bc = mix(vec3(.02), fogCol(w.y), clamp(1. - exp(-D * .02), 0., .9));
  col = mix(col, bc, m);
  // deck lamps
  float lampx = fract(w.x * .25);
  float ld = length(vec2((lampx - .5) * 4., w.y - deck - .7));
  col += vec3(1., .85, .6) * uLights * smoothstep(.22, 0., ld) * .5 * step(t0 - 22., w.x);
  // moving traffic: headlights one way, tail-lights the other
  float onDeck = step(t0 - 22., w.x) * step(w.x, t1 + 2.);
  float hx = fract(w.x * .07 - T * .09), hy = abs(w.y - deck - .25);
  col += vec3(1., .93, .78) * smoothstep(.03, 0., abs(hx - .5) - .004) * smoothstep(.25, 0., hy) * step(.5, h11(floor(w.x * .07 - T * .09))) * uLights * onDeck * .9;
  float tx = fract(w.x * .06 + T * .07);
  col += vec3(.9, .12, .1) * smoothstep(.03, 0., abs(tx - .5) - .004) * smoothstep(.25, 0., abs(w.y - deck - .1)) * step(.55, h11(floor(w.x * .06 + T * .07) + 7.)) * uLights * onDeck * .6;
  // walker on the bridge deck
  float wx = mix(t0 + 4., t1 - 4., fract(T * .006 + .3));
  vec2 q = (w - vec2(wx, deck + .45)) / 1.8;
  float step_ = sin(T * 3.) * .02;
  float dp = person(q + vec2(step_ * (q.y < .35 ? 1. : 0.), 0.), .6);
  col = mix(col, vec3(.012), smoothstep(px / 1.8, -px / 1.8, dp) * .9);
}

// ── sky ─────────────────────────────────────────────────────────────────────
vec3 sky(vec2 p, out float cloud){
  vec2 cp = vec2(p.x * .9 + C.x * .004, p.y) ;
  vec2 warp = vec2(fbm3(cp * 1.6 + T * .01), fbm3(cp * 1.6 + 9.2 - T * .008));
  cloud = fbm(cp * vec2(1.8, 3.4) + warp * 1.4 + vec2(T * .012, 0.));
  float hor = smoothstep(.55, -.1, p.y);
  vec3 c = mix(vec3(.012, .013, .015), vec3(.09, .085, .082), hor);
  // clouds lit from below by the city
  float body = smoothstep(.35, .85, cloud);
  c += vec3(.13, .13, .135) * body * (.35 + hor * .9);
  c += vec3(.16, .11, .07) * body * hor * hor * .8;
  c += vec3(.1, .07, .045) * exp(-abs(p.y - .02) * 9.) * .5;
  // moon: fixed high on the right, cratered, partly veiled by the moving cloud deck
  vec2 mc = vec2(R.x / R.y * .27, .4);
  vec2 mq = (vec2(p.x, p.y) - mc) / .075;
  float md = length(mq);
  float disc = smoothstep(1.02, .97, md);
  float crater = fbm(mq * 2.6 + 4.) * .55 + fbm(mq * 7. + 9.) * .25;
  vec3 moon = vec3(1.25, 1.23, 1.2) * (.5 + .5 * smoothstep(.25, .75, crater)) * (1. - .35 * smoothstep(.3, 1., md));
  float veil = smoothstep(.45, .8, cloud);
  c = mix(c, moon, disc * (1. - veil * .6));
  c += vec3(.55, .55, .56) * exp(-max(md - 1., 0.) * 2.2) * .14 * (1. - veil * .6);
  c += vec3(.25, .25, .26) * body * exp(-max(md - 1., 0.) * .9) * .35;
  // lightning: internal cloud illumination
  c += vec3(.6, .56, .5) * uFlash * (.12 + body * .9) * smoothstep(-.1, .5, p.y);
  return c;
}

// searchlight: world source on the searchlight roof, target in screen space
vec2 slSrc(){ return toS(vec2((-5. + .5) * 3.4, 1.5 + .9), 42.); }
float aspK(){ return clamp(R.x / R.y / 1.5, .55, 1.); }
vec2 slTgt(){ return vec2((-.05 + .28 * sin(T * .09)) * aspK(), .3 + .05 * sin(T * .13)); }

vec3 searchlight(vec2 p, float cloud, out float beamOut){
  vec2 s = slSrc(), e = slTgt();
  vec2 ba = e - s;
  float t = clamp(dot(p - s, ba) / dot(ba, ba), 0., 1.);
  float d = length(p - s - ba * t);
  float w = mix(.004, .12, t);
  float beam = smoothstep(w, w * .1, d) * step(.0, dot(p - s, ba));
  beam *= (.55 + .9 * fbm3(p * vec2(6., 3.) + vec2(-T * .15, T * .05))) * mix(1., .6, t);
  beamOut = beam * uSig;
  vec3 c = vec3(.85, .86, .88) * beam * .32 * uSig;
  // the beam only lights the cloud deck where it lands — no projected symbol
  float spot = exp(-length((p - e) / vec2(.16, .07)) * 1.6) * (.35 + .9 * smoothstep(.3, .85, cloud));
  c += vec3(.8, .8, .8) * spot * .22 * uSig;
  return c;
}

// rooftop smoke from two chimneys on the near layer
vec3 smoke(vec2 p, vec3 col){
  for (int i = 0; i < 2; i++){
    float D = 24.;
    vec2 w = toW(p, D);
    vec2 base = i == 0 ? vec2(-8.6, -3.2) : vec2(14.2, -6.);
    float v = w.y - base.y;
    float u = w.x - base.x - v * .35 - sin(v * .4 + T * .3) * .4;
    float wid = .25 + v * .22;
    float n = fbm3(vec2(u * 1.1, v * .8 - T * .55) + float(i) * 7.);
    float a = smoothstep(wid, 0., abs(u)) * smoothstep(9., 0., v) * smoothstep(0., .4, v) * n * .9;
    col = mix(col, fogCol(w.y) * 1.35 + vec3(.02), clamp(a, 0., .7));
  }
  return col;
}

// lamp + figure beneath it on the near layer
vec3 lamp(vec2 p, vec3 col, out float lampLight){
  float D = 24.;
  vec2 w = toW(p, D);
  float px = kD(D) / R.y * 1.5;
  vec2 base = vec2(1. * 2.9 + 1.0, -4.2);        // lamp roof (seed 4, id 1, cw 2.9)
  vec2 lp = base + vec2(.9, 0.);
  float post = sdBox(w - lp - vec2(0., 1.3), vec2(.04, 1.3));
  float arm = sdSeg(w, lp + vec2(0., 2.6), lp + vec2(-.45, 2.55)) - .03;
  float m = smoothstep(px, -px, min(post, arm));
  col = mix(col, vec3(.01), m);
  vec2 bulb = lp + vec2(-.45, 2.48);
  vec2 bs = toS(bulb, D);
  float bd = length(p - bs);
  // cone of light onto the roof
  vec2 rel = w - bulb;
  float cone = smoothstep(.0, -2.6, rel.y) * smoothstep(.15 + -rel.y * .42, 0., abs(rel.x)) * step(base.y, w.y);
  lampLight = exp(-bd * 25.) * .8 + cone * .5;
  col += vec3(1., .86, .62) * (cone * .1 + exp(-bd * R.y * .12) * .9 + exp(-bd * 40.) * .12) * uLights;
  // figure standing in the pool of light
  vec2 q = (w - (base + vec2(-.15, 0.))) / 1.82;
  float d = person(q, .9);
  float fm = smoothstep(px / 1.82, -px / 1.82, d);
  col = mix(col, vec3(.008), fm * uLights);
  return col;
}

// rooftop watcher on the mid layer
vec3 watcher(vec2 p, vec3 col){
  float D = 42.;
  vec2 w = toW(p, D);
  float px = kD(D) / R.y * 1.5;
  vec2 base = vec2((2. + .3) * 3.4, -1.5);
  vec2 q = (w - base) / 1.85;
  float d = person(q, .7);
  col = mix(col, vec3(.01), smoothstep(px / 1.85, -px / 1.85, d));
  return col;
}

// ── background (everything beyond the parapet), reused for reflections ─────
vec3 world(vec2 p, out float beam, out float lampL){
  float cloud;
  vec3 col = sky(p, cloud);
  col += searchlight(p, cloud, beam);
  layer(col, p, 120., 1., 6.2, -26., 26., 1.5);
  layer(col, p, 78., 2., 4.6, -28., 18., 1.0);
  bridge(col, p, 58.);
  layer(col, p, 42., 3., 3.4, -30., 6., .5);
  col = watcher(p, col);
  // searchlight housing glow at source
  vec2 s = slSrc();
  float sd = length(p - s);
  col += vec3(.95, .95, .96) * uSig * (exp(-sd * R.y * .25) + exp(-sd * 30.) * .15);
  layer(col, p, 24., 4., 2.9, -18., 3.5, .0);
  col = lamp(p, col, lampL);
  col = smoke(p, col);
  // low drifting fog bank between layers
  float fb = fbm3(vec2(p.x * 2.2 + T * .025, p.y * 7. - T * .01));
  col = mix(col, vec3(.1, .1, .1), smoothstep(-.02, -.2, p.y) * (.25 + .45 * fb));
  return col;
}

// ── the vigilante: long coat, back to camera, on the parapet ──────────────
float vigilante(vec2 q){
  // q: feet at origin, units of body height (1 = 1.9 m)
  float wind = sin(T * 1.1) * .5 + sin(T * 2.3 + 1.) * .3 + sin(T * .37) * .4;
  float y = q.y;
  float head = length((q - vec2(.0, .936)) * vec2(1., .86)) - .056;
  float neck = sdBox(q - vec2(0., .865), vec2(.028, .03));
  // raised collar: flares outward from neck to shoulders
  float collarW = mix(.06, .085, smoothstep(.9, .8, y));
  float collar = max(abs(q.x) - collarW, max(y - .905, .79 - y));
  // shoulders + upper coat
  float shoulders = min(sdSeg(q, vec2(-.1, .74), vec2(-.03, .8)), sdSeg(q, vec2(.1, .74), vec2(.03, .8))) - .05;
  shoulders = smin(shoulders, sdBox(q - vec2(0., .72), vec2(.1, .04)) - .03, .03);
  // coat body: tapers at waist, flares to a long hem, hem trails in the wind
  float t = clamp((.76 - y) / .64, 0., 1.);          // 0 at shoulders → 1 at hem
  float halfw = mix(.132, .092, smoothstep(0., .4, t)) + .085 * smoothstep(.35, 1., t);
  float sway = (wind * .018 + .012) * t * t + sin(T * 2.6 + y * 9.) * .004 * t;
  float hem = .12 + .018 * sin(q.x * 38. + T * 2.4) + .01 * sin(q.x * 71. - T * 3.1) - sway * .6;
  float coatL = -(halfw + sway * .4) - q.x + sway;
  float coatR = q.x - sway - (halfw + sway * 1.3);
  float coat = max(max(coatL, coatR), max(y - .76, hem - y));
  // rear vent: a thin slit that lets backlight through
  float vent = max(abs(q.x - sway - .004) - .0035, max(y - .36, hem - .01 - y));
  coat = max(coat, -vent);
  // arms hanging inside sleeves, slightly away from body
  float armL = sdBox(q - vec2(-.135 - sway * .2, .55), vec2(.026, .17)) - .01;
  float armR = sdBox(q - vec2(.135 + sway * .2, .55), vec2(.026, .17)) - .01;
  // legs + boots below the hem
  float legs = sdBox(vec2(abs(q.x) - .046, y - .09), vec2(.034, .1));
  float d = smin(head, neck, .02);
  d = smin(d, collar, .015);
  d = smin(d, shoulders, .03);
  d = smin(d, coat, .02);
  d = min(d, min(armL, armR));
  d = min(d, legs);
  return d;
}

void main(){
  vec2 uv = gl_FragCoord.xy / R;
  float asp = R.x / R.y;
  vec2 p = vec2((uv.x - .5) * asp, uv.y - .5) + M * vec2(.012, .008);
  float beam = 0., lampL = 0.;
  vec3 col;

  col = vec3(0.);
  if (uOverlay < .5) {
  // where does the roof plane start? plane y = 0, camera at height C.y
  float dd = C.y / max(-p.y, 1e-4) + C.z;           // depth of roof hit
  float roofX = p.x * (dd - C.z) + C.x;
  bool onRoof = p.y < 0. && dd < EDGE && roofX > -14.;

  // parapet front face (depth EDGE), height .38
  vec2 wp = toW(p, EDGE);
  float pxE = kD(EDGE) / R.y * 1.5;
  float parapet = smoothstep(pxE, -pxE, wp.y - .38) * step(-14., wp.x) * step(0., wp.y + .001);

  if (onRoof) {
    // ── wet roof ──
    vec2 rw = vec2(roofX, dd);
    float fw = max(dd - C.z, .5) / R.y;
    float puddle = smoothstep(.48, .62, fbm3(rw * vec2(.55, .9) + 3.));
    // rain ripples
    vec2 rc = rw * 2.6;
    vec2 ci = floor(rc);
    vec2 cf = fract(rc) - .5;
    float rt = fract(T * .9 + h21(ci) * 7.);
    float rr = length(cf * vec2(1., 2.)) ;
    float ring = sin((rr - rt * .5) * 60.) * smoothstep(.0, .05, rr) * smoothstep(rt * .5 + .04, rt * .5, rr) * (1. - rt);
    vec2 n = vec2(noise(rw * 3. + T * .5) - .5, 0.) * .02 + vec2(ring * .006, ring * .01);
    float horizonY = toS(vec2(0., .0), EDGE).y;
    vec2 rp = vec2(p.x, horizonY + (horizonY - p.y) * .55 + .045) + n * mix(2.5, 1., puddle);
    float b2, l2;
    vec3 refl = world(rp, b2, l2);
    // concrete: dark, with slab seams and grime
    float seam = smoothstep(fw * 3., 0., abs(fract(rw.x * .5) - .5) - .48) + smoothstep(fw * 3., 0., abs(fract(rw.y * .35) - .5) - .48);
    vec3 conc = vec3(.02, .018, .016) * (.7 + .6 * fbm3(rw * 1.7)) - seam * .006;
    float fres = mix(.25, .75, smoothstep(-.02, -.5, p.y) * 0. + 1. - smoothstep(0., .45, -p.y));
    float spec = mix(.3, .95, puddle) * fres;
    col = mix(conc, refl * .85, spec);
    // splashes
    vec2 si = floor(rw * vec2(6., 4.));
    float sh = h21(si + floor(T * 6.));
    col += vec3(.45) * step(.99, sh) * smoothstep(.12, .0, length(fract(rw * vec2(6., 4.)) - .5)) * uRain * .25;
    // lamp-less roof: faint crimson spill from the mast light at right
    col += vec3(.25, .0, .0) * exp(-length(rw - vec2(6.5, 4.5)) * .9) * .12 * (step(fract(T * .5), .5));
    col = mix(col, vec3(.07, .062, .052), smoothstep(EDGE - 3., EDGE, dd) * .2);
  } else {
    col = world(p, beam, lampL);
    // parapet with a lit cap edge
    vec3 pc = vec3(.014, .013, .014) + vec3(.09) * smoothstep(.06, .0, abs(wp.y - .37)) * .5;
    col = mix(col, pc, parapet);
    // void below the roof's side edge: falls into fog
    if (p.y < 0. && roofX <= -14. && dd < EDGE) col = mix(col, vec3(.07, .062, .052), .25);
  }

  // roof side ledge highlight
  {
    float ledge = (p.y < -.002 && dd < EDGE) ? smoothstep(2. / R.y, 0., abs(roofX + 14.) / max(dd - C.z, .5)) : 0.;
    col += vec3(.12) * ledge;
  }

  // foreground props: vent stack and mast (depth 4.2 / 5.2)
  {
    float D = 4.4;
    vec2 w = toW(p, D);
    float px = kD(D) / R.y * 3.;
    float stack = sdBox(w - vec2(6.2, .55), vec2(.38, .55));
    float cap = sdBox(w - vec2(6.2, 1.18), vec2(.5, .06));
    float d = min(stack, cap);
    float m = smoothstep(px, -px, d);
    vec3 sc = vec3(.01) + vec3(.06) * smoothstep(.02, 0., abs(w.x - 5.82)) * step(w.y, 1.2);
    col = mix(col, sc, m);
    float D2 = 6.4;
    vec2 w2 = toW(p, D2);
    float px2 = kD(D2) / R.y * 2.;
    float mast = sdBox(w2 - vec2(5.4, 1.4), vec2(.025, 1.4));
    col = mix(col, vec3(.008), smoothstep(px2, -px2, mast));
    vec2 cq = w2 - vec2(5.12, 2.5);
    float ca = -.25; cq = mat2(cos(ca), -sin(ca), sin(ca), cos(ca)) * cq;
    float cam = min(sdBox(cq, vec2(.24, .075)) - .02, sdBox(cq - vec2(-.27, 0.), vec2(.04, .055)));
    cam = min(cam, sdSeg(w2, vec2(5.4, 2.62), vec2(5.25, 2.55)) - .02);
    col = mix(col, vec3(.014, .012, .01) + vec3(.2, .16, .1) * smoothstep(.04, 0., abs(cq.y - .07)) * step(abs(cq.x), .24) * .5, smoothstep(px2, -px2, cam));
    vec2 cl = toS(vec2(5.0, 2.47), D2);
    col += vec3(1., .75, .35) * step(fract(T * .8), .15) * exp(-length(p - cl) * R.y * .3) * uLights;
    vec2 ls = toS(vec2(5.4, 2.85), D2);
    float lb = step(fract(T * .5), .5);
    float ld = length(p - ls);
    col += vec3(1., .06, .04) * lb * (exp(-ld * R.y * .18) * 1.1 + exp(-ld * 18.) * .1) * uLights;
  }

  // ── the vigilante ──
  {
    vec2 w = toW(p, EDGE);
    vec2 q = (w - vec2(FIGX, .38)) / 1.9;
    if (uVig > .01 && abs(q.x) < .4 && q.y > -.05 && q.y < 1.08) {
      float px = kD(EDGE) / R.y / 1.9 * 1.4;
      float d = vigilante(q);
      float m = smoothstep(px, -px, d);
      // normal for rim lighting
      float e = .004;
      vec2 n = normalize(vec2(vigilante(q + vec2(e, 0.)) - vigilante(q - vec2(e, 0.)), vigilante(q + vec2(0., e)) - vigilante(q - vec2(0., e))) + 1e-5);
      float inner = smoothstep(-.009, 0., d) * m;
      vec2 L1 = normalize(vec2(-.75, .55));     // cool backlight from the city / beam side
      vec2 L2 = normalize(vec2(1., .1));        // crimson kicker from the mast
      float rim = inner * pow(max(dot(n, L1), 0.), 3.);
      float rim2 = inner * pow(max(dot(n, L2), 0.), 2.) * step(fract(T * .5), .5);
      vec3 fc = vec3(.008, .007, .006);
      // wet sheen streaks on the coat
      fc += vec3(.025) * smoothstep(.6, 1., noise(vec2(q.x * 60., q.y * 6. + T * 2.))) * step(q.y, .76) * uFig;
      fc += vec3(1., .86, .6) * rim * uFig * (.55 + .45 * uSig) * 1.3;
      fc += vec3(.55, .05, .05) * rim2 * .35 * uFig;
      col = mix(col, fc, m);
      // lightning silhouettes him sharply
      col += vec3(.5) * uFlash * rim * .8;
    }
  }

  }
  // ── rain: four depths, lit by the scene's light ──
  {
    float light = .18 + beam * 3.5 + lampL * 1.5 + uFlash * 1.5;
    vec3 rainC = mix(vec3(.8, .81, .83), vec3(.95, .95, .96), clamp(beam * 2., 0., 1.));
    float acc = 0.;
    for (int k = 0; k < 4; k++){
      float fk = float(k);
      float sc = mix(120., 22., fk / 3.);              // far → near
      float spd = mix(2.2, 4.2, fk / 3.);
      vec2 q = p * sc;
      q.x += q.y * .16 + sin(T * .2 + fk) * .5;
      q.y += T * spd * sc * .12;
      vec2 cell = vec2(1., 5.);
      vec2 id = floor(q / cell);
      vec2 f = fract(q / cell) * cell;
      float r = h21(id + fk * 19.);
      float r2 = h21(id + fk * 7. + 3.);
      vec2 o = vec2(.2 + .6 * r, 5. * r2);
      float len = mix(1.6, 3.2, h21(id + 9.)) ;
      float th = mix(.035, .1, fk / 3.) ;
      float dy = f.y - o.y;
      float dx = f.x - o.x;
      float s = smoothstep(th, 0., abs(dx)) * smoothstep(len, 0., dy) * step(0., dy) * step(1. - mix(.75, .35, fk / 3.), r);
      acc += s * mix(.35, 1., fk / 3.) * mix(.6, .3, fk / 3.);
    }
    col += rainC * acc * light * uRain * .55;
    // haze of rain mist catching the light
    col += vec3(.075, .065, .05) * uRain * (beam * .8 + lampL * .3);
  }

  // ── anamorphic flares on hot sources ──
  if (uOverlay < .5) {
    vec2 s = slSrc();
    float f = exp(-abs(p.y - s.y) * 300.) * exp(-abs(p.x - s.x) * 6.) * uSig;
    vec2 e = slTgt();
    float f2 = exp(-abs(p.y - e.y) * 90.) * exp(-abs(p.x - e.x) * 4.) * uSig * .25;
    col += vec3(.75, .76, .78) * (f * .22 + f2 * .14);
  }

  if (uOverlay > .5) {
    float mist = fbm3(vec2(p.x * 1.6 + T * .02, p.y * 4. - T * .01));
    col += vec3(.07, .068, .064) * smoothstep(.15, -.35, p.y) * smoothstep(.35, .8, mist);
    col += vec3(.5, .5, .52) * uFlash * smoothstep(-.1, .45, p.y) * .35;
  }
  // ── grade ──
  col *= uExp;
  col = 1. - exp(-col * 1.55);                                  // filmic shoulder
  float lum = dot(col, vec3(.299, .587, .114));
  col = mix(vec3(lum), col, .62);                                // restrained saturation
  col += vec3(.006, .006, .007) * (1. - smoothstep(0., .15, lum)); // neutral-lifted blacks
  vec2 vq = (uv - .5) * vec2(asp * .7, 1.);
  col *= smoothstep(1.15, .25, length(vq));
  col += (h21(gl_FragCoord.xy + fract(T * 7.) * 113.) - .5) * .035;
  gl_FragColor = vec4(max(col, 0.), 1.);
}
`;
