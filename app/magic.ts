import * as T from "three";
import { makeGlass } from "./glass";

// A closed current of light. The haze, filaments and little sparks sample
// the same curve, with different depths and speeds.
const current = `
 uniform float time, power;
 vec3 path(float a,float lane){
  float wave=sin(a*3.+time*.43+lane*.6)*.06;
  float r=1.+wave+.085*cos(2.*a-time*.22)+.07*lane;
  return vec3(cos(a)*r, sin(a)*(.61+lane*.063)+.13*sin(2.*a+time*.31+lane*.44), .26*sin(a)+.21*lane);
 }
 vec3 tint(float t){
  return mix(vec3(.18,.77,1.),vec3(.67,.35,1.),.5+.5*sin(t+time*.15)) + vec3(.21,.12,.09)*power;
 }
`;
const glow = {
  transparent: true,
  depthTest: false,
  depthWrite: false,
  blending: T.AdditiveBlending,
};
function skyObjects(rand: () => number, compact: boolean) {
  const group = new T.Group();
  const uniforms = {
    time: { value: 0 },
    power: { value: 0 },
    pixel: { value: 1 },
    filament: { value: 0.0032 },
  };
  const strips = new T.BufferGeometry();
  const vertices: number[] = [],
    indices: number[] = [];
  const segments = 180;
  // Three diffused bands with hairline highlights along their edges.
  for (let band = 0; band < 15; band++) {
    const first = vertices.length / 3;
    for (let i = 0; i <= segments; i++) {
      for (const side of [-1, 1])
        vertices.push((i * Math.PI * 2) / segments, side, band);
      if (i < segments) {
        const k = first + i * 2;
        indices.push(k, k + 1, k + 2, k + 2, k + 1, k + 3);
      }
    }
  }
  strips.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  strips.setIndex(indices);
  const veil = new T.Mesh(
    strips,
    new T.ShaderMaterial({
      ...glow,
      uniforms,
      side: T.DoubleSide,
      forceSinglePass: true,
      vertexShader:
        current +
        `
 uniform float filament;
 varying vec3 data;
 void main(){
 float a=position.x;
 float id=position.z;
 float fine=step(2.5,id);
 float lane=mod(id,3.)-1.+.12*sin(id*1.2+a*2.+time*.33)*fine;
 vec3 p=path(a,lane);
 vec2 tangent=normalize(path(a+.01,lane).xy-p.xy);
 vec2 normal=vec2(tangent.y,-tangent.x);
 p.xy+=normal*position.y*mix(.13,filament,fine);
 data=position;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`,
      fragmentShader:
        current +
        `
 varying vec3 data;
 void main(){
 float t=data.x;
 float lane=mod(floor(data.z+.5),3.)-1.;
 float fine=step(2.5,data.z);
 float fade=.5+.5*cos(t*3.-time*.38+lane*2.);
 float strength=.07+.85*pow(fade,2.);
 float shine=pow(max(0.,cos(t-time*.32+lane*2.)),36.);
 vec3 color=tint(t+lane*.5)+.36*shine;
 float alpha=exp(-data.y*data.y*5.)*(strength+shine*.55)*mix(.17,.29,fine);
 gl_FragColor=vec4(color,alpha);
 }`,
    }),
  );
  veil.frustumCulled = false;
  group.add(veil);
  const dust = new T.BufferGeometry();
  const seeds: number[] = [];
  for (let i = 0; i < (compact ? 600 : 1250); i++)
    seeds.push(rand() * Math.PI * 2, rand() * 2 - 1, rand());
  dust.setAttribute("position", new T.Float32BufferAttribute(seeds, 3));
  const points = new T.Points(
    dust,
    new T.ShaderMaterial({
      ...glow,
      uniforms,
      vertexShader:
        current +
        `
 uniform float pixel;
 varying vec3 light;
 varying float star;
 void main(){
 float seed=position.z;
 float lane=position.y;
 float a=position.x+time*(.038+.083*seed);
 vec3 p=path(a,lane);
 float spread=pow(fract(seed*31.6),4.);
 p.xy+=spread*vec2(cos(seed*259.),sin(seed*178.))*.88;
 p.z+=sin(78.*seed)*.33;
 star=step(.986,seed);
 float blink=.55+.45*sin(time*(.64+seed)+position.x*35.);
 light=mix(tint(a),vec3(.9,.94,1.),star*.8)*(.22+.78*blink);
 float size=pixel*(1.+seed*2.45+star*(12.+12.*blink)+power*2.);
 gl_PointSize=max(2.,size);
 light*=min(1.,size*.5);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`,
      fragmentShader: `
 varying vec3 light;
 varying float star;
 void main(){
 vec2 p=abs(gl_PointCoord*2.-1.);
 float d=length(p);
 float flare=.33*exp(-d*4.)+exp(-d*13.)+max(0.,1.-d)*exp(-p.x*p.y*110.-d*1.4);
 gl_FragColor=vec4(light,mix(1.-smoothstep(.0,1.,d),flare,star));
 }`,
    }),
  );
  points.frustumCulled = false;
  group.add(points);
  // A single instanced mesh keeps the six crystal silhouettes inexpensive.
  const crystal = new T.OctahedronGeometry(1);
  const shards = new T.InstancedMesh(
    crystal,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms,
      vertexShader: `
 varying vec3 n,local;
 void main(){
 local=position;
 n=normalize(mat3(modelViewMatrix*instanceMatrix)*normal);
 gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
 }`,
      fragmentShader: `
 varying vec3 n,local;
 uniform float time;
 void main(){
 float spec=pow(max(dot(n,normalize(vec3(.45,.6,.7))),0.),6.);
 float rim=1.-smoothstep(0.,.05,min(min(abs(local.x),abs(local.y)),abs(local.z)));
 float shine=pow(max(cos(local.y*3.+time*.6),0.),12.);
 vec3 color=mix(vec3(.32,.3,.98),vec3(.56,.95,1.),.5+.5*n.x);
 gl_FragColor=vec4(color*(.48+.38*n.y)+spec*.7+.34*rim+shine*.1,.72+rim*.25);
 }`,
    }),
    6,
  );
  shards.frustumCulled = false;
  group.add(shards);
  const fragment = new T.Object3D();
  const cluster = [
    [-0.71, 0.62, 0.059],
    [0.82, 0.42, 0.077],
    [1.04, -0.03, 0.035],
    [-0.85, -0.33, 0.04],
    [-0.24, -0.72, 0.052],
    [0.54, 0.72, 0.032],
  ];
  function pose(t: number) {
    uniforms.time.value = t;
    cluster.forEach(([x, y, size], i) => {
      fragment.position.set(
        x + 0.03 * Math.cos(i + t * 0.3),
        y + 0.047 * Math.sin(t * 0.5 + i),
        0.24 * Math.sin(t * 0.28 + i),
      );
      fragment.rotation.set(
        0.27 * Math.sin(t * 0.5 + i),
        t * 0.52 + i,
        i * 2.7 + t * 0.09,
      );
      fragment.scale.set(size * 0.54, size, size * 0.58);
      fragment.updateMatrix();
      shards.setMatrixAt(i, fragment.matrix);
    });
    shards.instanceMatrix.needsUpdate = true;
  }
  return { group, uniforms, pose };
}

export function startMagic(
  canvas: HTMLCanvasElement,
  finish: () => void,
  skipIntro: boolean,
) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: false,
    powerPreference: "low-power",
  });
  renderer.setClearColor(0, 0);
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(
    (2 * Math.atan(1 / 6) * 180) / Math.PI,
    1,
    0.1,
    20,
  );
  camera.position.z = 6;
  let seed = 46;
  const random = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const compact = matchMedia("(max-width:740px)").matches;
  const { group, uniforms, pose } = skyObjects(random, compact);
  scene.add(group);
  let glass = skipIntro ? null : makeGlass(innerWidth / innerHeight, random);
  if (glass) scene.add(glass);
  const board = document.querySelector<HTMLElement>(".board")!;
  const contact = document.getElementById("Contact")!;
  let slow = 0,
    w = 0,
    h = 0,
    ratio = 1,
    last = 0,
    time = 0,
    frame = 0,
    fracture = 0,
    armed = skipIntro,
    closed = false,
    cleared = false;
  let active = true,
    dirty = true,
    tilt = 0,
    impulse = 0,
    energy = 0,
    scroll = window.scrollY;
  const pointer = new T.Vector2(),
    target = new T.Vector2();
  let anchorX = 0,
    anchorY = 0,
    radius = 1,
    scale = 1,
    atEnd = false;
  const schedule = () => {
    if (!frame && !closed && !document.hidden)
      frame = requestAnimationFrame(tick);
  };
  function measure() {
    const rect = board.getBoundingClientRect();
    const end = contact.getBoundingClientRect();
    atEnd = end.top < h + 80;
    active = (rect.bottom > -100 && rect.top < h + 100) || atEnd;
    const box = atEnd ? end : rect;
    anchorX = ((box.x + box.width * 0.5 - w * 0.5) * 2) / h;
    anchorY = 1 - ((box.y + box.height * (atEnd ? 0.64 : 0.5)) * 2) / h;
    radius = (atEnd ? Math.min(w * 0.81, 980) : box.width * 0.94) / h;
    scale = atEnd ? 0.56 : 1;
    // Feather thin strands over at least three physical pixels. Otherwise
    // sub-pixel motion makes the narrow highlights blink on and off.
    uniforms.filament.value = Math.max(
      0.0032,
      3.3 / Math.max(1, radius * h * ratio),
    );
    dirty = false;
  }
  function resolution(next: number) {
    ratio = next;
    uniforms.pixel.value = ratio * (w < 740 ? 0.8 : 1);
    const width = Math.round(w * ratio),
      height = Math.round(h * ratio);
    if (canvas.width !== width || canvas.height !== height)
      renderer.setSize(width, height, false);
    dirty = true;
  }
  function resize() {
    w = canvas.clientWidth || innerWidth;
    h = canvas.clientHeight || innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    resolution(Math.min(devicePixelRatio, 1.3, Math.sqrt(1200000 / (w * h))));
    schedule();
  }
  function clearGlass() {
    if (!glass) return;
    scene.remove(glass);
    glass.geometry.dispose();
    glass.material.dispose();
    glass = null;
  }
  function tick(now: number) {
    frame = 0;
    if (dirty) measure();
    if (!glass && !active) {
      if (!cleared) renderer.clear();
      cleared = true;
      last = 0;
      return;
    }
    cleared = false;
    // One draw per display frame. Loading, tab suspension and the time spent
    // off screen must never advance the shatter or fling the orbit forward.
    const elapsed = last ? Math.max(0, now - last) : 0;
    const dt = Math.min(0.034, elapsed / 1000);
    last = now;
    if (glass && armed) {
      fracture += dt / 1.28;
      glass.material.uniforms.time.value = fracture;
      if (fracture >= 0.96) {
        clearGlass();
        finish();
      }
    }
    if (!glass && active && elapsed > 26 && elapsed < 250) slow++;
    else slow = Math.max(0, slow - 1);
    if (slow >= 16 && ratio > 0.76) {
      resolution(Math.max(0.75, ratio * 0.82));
      slow = 0;
    }
    // The first opaque frame warms the orbit shaders under the glass.
    group.visible = active && (!glass || !armed);
    if (group.visible) {
      time += dt;
      pointer.lerp(target, 1 - Math.exp(-dt * 4.5));
      tilt = T.MathUtils.damp(tilt, impulse, 13, dt);
      impulse *= Math.exp(-dt * 5);
      uniforms.power.value = T.MathUtils.damp(
        uniforms.power.value,
        energy,
        18,
        dt,
      );
      energy *= Math.exp(-dt * 3);
      group.position.set(
        anchorX + pointer.x * 0.035,
        anchorY + pointer.y * 0.04,
        0,
      );
      group.rotation.set(
        0.16 + pointer.y * 0.1,
        0.12 * pointer.x + Math.sin(time * 0.17) * 0.1,
        (atEnd ? 0 : 0.35) + tilt + 0.05 * Math.sin(time * 0.16),
      );
      group.scale.set(radius, radius * scale, radius * 0.8);
      pose(time);
    }
    renderer.render(scene, camera);
    if (glass ? armed : active) schedule();
  }
  function onScroll() {
    impulse = T.MathUtils.clamp(
      impulse + (scroll - window.scrollY) * 0.00026,
      -0.11,
      0.11,
    );
    scroll = window.scrollY;
    dirty = true;
    schedule();
  }
  function aim(e: PointerEvent) {
    target.set((e.clientX / w) * 2 - 1, 1 - (e.clientY / h) * 2);
  }
  function center() {
    target.set(0, 0);
  }
  function pulse() {
    energy = 1;
    schedule();
  }
  function visibility() {
    last = 0;
    if (document.hidden) {
      cancelAnimationFrame(frame);
      frame = 0;
    } else schedule();
  }
  const observer = new ResizeObserver(() => {
    dirty = true;
    schedule();
  });
  observer.observe(document.body);
  observer.observe(board);
  window.addEventListener("resize", resize);
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("pointermove", aim, { passive: true });
  document.addEventListener("pointerleave", center);
  window.addEventListener("skillpulse", pulse);
  document.addEventListener("visibilitychange", visibility);
  resize();
  return {
    reveal() {
      if (armed) return;
      armed = true;
      last = 0;
      schedule();
    },
    dispose() {
      closed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", aim);
      document.removeEventListener("pointerleave", center);
      window.removeEventListener("skillpulse", pulse);
      document.removeEventListener("visibilitychange", visibility);
      clearGlass();
      group.traverse((obj) => {
        if (obj instanceof T.Mesh || obj instanceof T.Points) {
          obj.geometry.dispose();
          obj.material.dispose();
          if (obj instanceof T.InstancedMesh) obj.dispose();
        }
      });
      renderer.dispose();
    },
  };
}
