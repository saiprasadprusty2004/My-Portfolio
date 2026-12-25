import * as T from "three";
import { modestDevice } from "./quality";
import { onAmbientFrame } from "./timeline";

// The mist moves slowly enough for a small, independently paced buffer.
// Keep glass, keyboard and gold at full speed on their own canvases.
export function createSky(canvas: HTMLCanvasElement) {
  const modest = modestDevice();
  const renderer = new T.WebGLRenderer({
    canvas,
    powerPreference: "low-power",
    alpha: false,
    antialias: false,
    depth: false,
  });
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 5);
  camera.position.z = 1;
  const uniforms = {
    t: { value: 0 },
    day: { value: 0 },
    aspect: { value: 1 },
    pixel: { value: 1 },
  };
  const sky = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms,
      depthWrite: false,
      depthTest: false,
      vertexShader: `
    varying vec2 xy;
    void main(){xy=uv;gl_Position=vec4(position.xy,0.,1.);}
  `,
      fragmentShader: `
    varying vec2 xy;
    uniform float t,day,aspect;
    float hash(vec2 p){
      vec3 v=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
      v+=dot(v,v.yzx+33.33);
      return fract((v.x+v.y)*v.z);
    }
    float field(vec2 p){
      vec2 cell=floor(p),f=fract(p);
      f=f*f*(3.-2.*f);
      return mix(mix(hash(cell),hash(cell+vec2(1,0)),f.x),mix(hash(cell+vec2(0,1)),hash(cell+1.),f.x),f.y);
    }
    float fog(vec2 p){
      mat2 q=mat2(1.31,-1.68,1.68,1.31);
      return .59*field(p)+.27*field(q*p+2.)+.14*field(q*q*p-9.);
    }
    float gauze(float d,float softness){
      return exp(-d*d/softness);
    }
    void main(){
      vec2 p=xy;float x=p.x,y=p.y;
      float s=t*.071;
      vec2 v=p*vec2(min(2.,aspect),1.);
      float wind=fog(v*2.6+vec2(s*.25,-s*.13));
      float tide=fog(v*4.+vec2(wind-.08*s,s*.2));
      float low=.095+.128*sin(5.42*x+.96+s*.52)+.068*cos(9.76*x-.8-s*.62);
      float ridge=low+.24*(tide-.5);
      float high=.88+.25*sin(3.97*x+2.2-s*.51)+.07*sin(11.4*x+s*.25);
      float b=y-ridge;
      float a=y-high-.18*(wind-.46);
      float veil=gauze(b,.023)*(.25+1.12*wind);
      float haze=gauze(a,.064)*(.13+1.13*tide);
      float ink=1.-.84*gauze(y-.53,.091)*(1.-smoothstep(.07,.61,x));
      float rim=0.;
      for(int i=0;i<4;i++){
        float k=float(i);
        float fold=b+.055*k-.09*sin(4.*x+s*.77+k*.85);
        rim+=.18*gauze(fold,.0025)+.15*gauze(fold,.00009);
      }
      float silk=gauze(a+.076*sin(7.*x-s*.46),.006)*.44;
      float cool=.5+.5*sin(x*5.6+1.42+wind+s*.59);
      vec3 deep=vec3(.042,.048,.094)+.024*wind;
      vec3 indigo=vec3(.16,.071,.34);
      vec3 lagoon=vec3(.011,.204,.217);
      vec3 glow=mix(indigo,lagoon,cool)*(veil*.68+rim*.36);
      glow+=mix(lagoon,indigo,cool)*(.67*haze+.38*silk);
      glow+=vec3(.106,.076,.145)*gauze(x-.76,.086)*tide;
      vec3 night=deep+glow*ink;
      vec3 ivory=vec3(1.,.988,.958);
      vec3 lilac=vec3(.114,.167,.018);
      vec3 sage=vec3(.198,.034,.045);
      vec3 tint=mix(lilac,sage,cool)*(.81*veil+rim*.29)+mix(sage,lilac,cool)*(.96*haze+.27*silk);
      tint+=vec3(0.,.086,.152)*gauze(x-.56,.072)*(.51+wind);
      vec3 light=ivory-ink*tint;
      gl_FragColor=vec4(mix(night,light,day)+(hash(gl_FragCoord.xy)-.5)*.014,1.);
    }`,
    }),
  );
  scene.add(sky);
  const dust = new T.BufferGeometry(),
    seeds = new Float32Array(3 * 1750);
  let random = 823;
  for (let i = 0; i < seeds.length; i++)
    seeds[i] =
      (random = (Math.imul(random, 1664525) + 1013904223) >>> 0) / 4294967296;
  dust.setAttribute("position", new T.BufferAttribute(seeds, 3));
  const specks = new T.Points(
    dust,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      uniforms,
      vertexShader: `
    varying float a,m;
    uniform float t,day,pixel;
    void main(){
      float q=position.z;
      float age=fract(position.y+t*(.002+.005*q));
      float drift=.015*cos(t*.089+q*63.+age*3.);
      vec2 p=vec2(position.x+drift,age);
      float strength=.12+.88*pow(q,3.);
      m=fract(q*273.1);
      float sheltered=1.-.73*(1.-smoothstep(.02,.41,abs(age-.51)))*(1.-smoothstep(.04,.51,p.x));
      a=sheltered*strength*(.5+.37*sin(t*(.46+.3*q)+position.y*246.))*(1.-smoothstep(.425,.5,abs(age-.5)));
      gl_Position=vec4(2.*p-1.,0.,1.);
      gl_PointSize=max(1.,pixel*(1.4+q*q*2.6));
    }`,
      fragmentShader: `
    uniform float day;
    varying float a,m;
    void main(){
      float d=length(gl_PointCoord-.5);
      vec3 tint=mix(mix(vec3(.69,.86,1.),vec3(1.,.82,.45),m),mix(vec3(.24,.38,.5),vec3(.75,.4,.054),m),day);
      gl_FragColor=vec4(tint,a*(1.-smoothstep(.025,.42,d)));
    }`,
    }),
  );
  specks.frustumCulled = false;
  scene.add(specks);

  let elapsed = 0;
  function paint() {
    uniforms.day.value =
      document.documentElement.dataset.theme === "light" ? 1 : 0;
    uniforms.t.value = elapsed;
    renderer.render(scene, camera);
  }
  function resize() {
    const w = innerWidth,
      h = innerHeight;
    const dpr = Math.min(
      0.8,
      devicePixelRatio,
      Math.sqrt((modest ? 90000 : 185000) / (w * h)),
    );
    uniforms.aspect.value = w / h;
    uniforms.pixel.value = dpr;
    renderer.setSize(w * dpr, h * dpr, false);
    dust.setDrawRange(
      0,
      Math.min(modest ? 680 : 1750, Math.ceil((w * h) / 800)),
    );
    paint();
  }
  const reader = document.querySelector("dialog.reader");
  let stop: (() => void) | undefined;
  function sync() {
    stop?.();
    if (reader?.hasAttribute("open")) return;
    let since = 0;
    stop = onAmbientFrame((dt) => {
      since += dt;
      if (since < (modest ? 1 / 15 : 1 / 24) - 0.001) return;
      elapsed += since;
      since = 0;
      paint();
    });
  }
  const observer = new MutationObserver(sync);
  if (reader)
    observer.observe(reader, { attributes: true, attributeFilter: ["open"] });
  resize();
  sync();
  // Collapsing mobile browser chrome can fire a resize every scroll frame.
  // Stretch the existing mist until the viewport settles.
  let timer = 0;
  function queueResize() {
    window.clearTimeout(timer);
    timer = window.setTimeout(resize, modest ? 150 : 65);
  }
  window.addEventListener("resize", queueResize);
  window.addEventListener("themechange", paint);
  return () => {
    stop?.();
    observer.disconnect();
    window.clearTimeout(timer);
    window.removeEventListener("resize", queueResize);
    window.removeEventListener("themechange", paint);
    sky.geometry.dispose();
    sky.material.dispose();
    specks.geometry.dispose();
    specks.material.dispose();
    renderer.dispose();
  };
}
