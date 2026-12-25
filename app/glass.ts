import * as T from "three";

// Shared boundaries keep the sheet watertight until the impact travels through it.
// Each face carries its own pivot, so all the glass can fly apart in one draw.
export function makeGlass(aspect: number, rand: () => number) {
  const pos: number[] = [],
    edge: number[] = [],
    pivot: number[] = [],
    spin: number[] = [];
  const count = 26;
  const rays = Array.from(
    { length: count },
    (_, i) => ((i + rand() * 0.72) * Math.PI * 2) / count,
  );
  const rings = [
    0,
    0.09,
    0.22,
    0.46,
    0.79,
    1.22,
    1.82,
    Math.max(2.55, Math.hypot(aspect, 1) * 1.5),
  ].map((radius, i) =>
    rays.map((angle) => {
      const t = angle + (rand() - 0.5) * 0.075;
      const r = radius * (0.84 + rand() * 0.32);
      return new T.Vector2(Math.cos(t) * r, Math.sin(t) * r);
    }),
  );
  function piece(corners: T.Vector2[]) {
    const center = new T.Vector2();
    corners.forEach((p) => center.add(p));
    center.divideScalar(corners.length);
    if (Math.abs(center.x) > aspect + 1.35) return;
    const seed = rand(),
      start = Math.min(0.32, center.length() * 0.14) + rand() * 0.055;
    const axis = new T.Vector2(rand() - 0.5, rand() - 0.5).normalize();
    corners.forEach((a, i) => {
      const b = corners[(i + 1) % corners.length];
      for (const point of [center, a, b]) {
        pos.push(point.x, point.y, 0);
        edge.push(point === center ? 1 : 0);
        pivot.push(center.x, center.y, start);
        spin.push(axis.x, axis.y, seed);
      }
    });
  }
  for (let row = 1; row < rings.length; row++) {
    const inner = rings[row - 1],
      outer = rings[row];
    for (let i = 0; i < count; i++) {
      const j = (i + 1) % count;
      if (row === 1) piece([inner[i], outer[i], outer[j]]);
      else if (rand() < 0.38) {
        piece([inner[i], outer[i], outer[j]]);
        piece([inner[i], outer[j], inner[j]]);
      } else piece([inner[i], outer[i], outer[j], inner[j]]);
    }
  }
  const geometry = new T.BufferGeometry();
  for (const [name, arr, n] of [
    ["position", pos, 3],
    ["pivot", pivot, 3],
    ["spin", spin, 3],
    ["edge", edge, 1],
  ] as const)
    geometry.setAttribute(name, new T.Float32BufferAttribute(arr, n));
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: false,
    side: T.DoubleSide,
    forceSinglePass: true,
    uniforms: {
      time: { value: 0 },
      day: {
        value: document.documentElement.dataset.theme === "light" ? 1 : 0,
      },
    },
    vertexShader: `
 uniform float time;
 attribute vec3 pivot,spin;
 attribute float edge;
 varying float rim,shine,open,seed;
 varying vec3 surface;
 varying vec2 original;
 vec3 turn(vec3 p,vec3 n,float a){
 return p*cos(a)+cross(n,p)*sin(a)+n*dot(n,p)*(1.-cos(a));
 }
 void main(){
 original=position.xy;
 seed=spin.z;
 rim=edge;
 vec2 center=pivot.xy;
 float age=max(0.,time-pivot.z);
 shine=smoothstep(0.,.1,age);
 // Ease into separation so the reflected highlights do not snap on.
 float flight=max(age-.085,0.);
 float k=flight*flight/(flight+.045);
 open=k;
 vec3 axis=normalize(vec3(spin.xy,.32));
 float angle=k*(1.2+seed*4.7);
 vec3 pos=turn(position-vec3(center,0.),axis,angle);
 surface=turn(vec3(0.,0.,1.),axis,angle);
 vec2 dir=normalize(center+spin.xy*.023);
 vec2 travel=dir*k*(.21+seed*.34+k*1.8);
 pos.xy+=center+travel+vec2(spin.x*.09*k,-.33*k*k);
 pos.z+=k*(1.+seed*3.);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);
 }`,
    fragmentShader: `
 uniform float time,day;
 varying float rim,shine,open,seed;
 varying vec3 surface;
 varying vec2 original;
 void main(){
 float px=rim/max(.00001,fwidth(rim));
 float line=1.-smoothstep(.0,1.65,px);
 float incident=dot(original,vec2(.53,.8))+.62*surface.x+surface.y;
 float gloss=max(0.,cos(incident*6.+.9));
 gloss*=gloss; gloss=gloss*gloss*gloss; gloss*=gloss;
 float glint=max(0.,cos(incident*14.-.45));
 glint*=glint; glint*=glint; glint*=glint; glint*=glint; glint*=glint;
 float fresnel=1.-abs(surface.z);
 fresnel*=fresnel;
 float lift=smoothstep(.0,.32,open);
 vec3 ice=mix(vec3(1.,.79,.54),vec3(.94,.88,.76),smoothstep(-.6,.6,original.x));
 vec3 col=vec3(.04,.043,.069)+ice*(.12*exp(-length(original)*1.9)+.026*gloss);
 col+=ice*(lift*(.1+seed*.15+.38*gloss+.38*glint+fresnel*.9)+shine*exp(-px*.19)*.16);
 col+=line*shine*(.44+.56*seed)*vec3(1.,.89,.70);
 vec3 ivory=vec3(.87,.814,.716)+ice*(.15*exp(-length(original)*1.9)+.052*gloss);
 ivory-=vec3(.42,.49,.54)*(line*shine*.84+lift*(.17+seed*.21));
 ivory+=ice*lift*(.62*glint+fresnel*.8);
 col=mix(col,ivory,day);
 // Intact pieces remain opaque. The page appears first through the cracks,
 // then through the rotating glass as each shard leaves its original plane.
 float alpha=mix(1.,.29+.42*fresnel+.17*gloss+line*.37,smoothstep(.025,.46,open));
 gl_FragColor=vec4(col,alpha*(1.-smoothstep(.6,.96,time))*(1.-smoothstep(.48,.94,open)));
 }`,
  });
  const glass = new T.Mesh(geometry, material);
  glass.frustumCulled = false;
  glass.renderOrder = 20;
  return glass;
}
