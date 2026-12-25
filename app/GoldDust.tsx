import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { BufferAttribute, ShaderMaterial, MathUtils } from "three";
import { useLightTheme } from "./ThemeToggle";
import type { Vec } from "./kit";

// Each grain has a stable size, drift and lifetime. The opaque part spans
// about one CSS pixel, with a soft edge to stop fine dust flickering.
const grains = Float32Array.from({ length: 3 * 1490 }, (_, i) =>
  i % 3 === 0 ? i / 3 : ((i * 163 + i * i * 29) % 2003) / 2003,
);
const penGrains = grains.subarray(0, 3 * 415);

// Keep the attribute attached until Fiber disposes the geometry. A child
// <bufferAttribute> detaches first, leaving its WebGL buffer behind.
export function PositionGeometry({ points }: { points: Float32Array }) {
  const attributes = useMemo(
    () => ({ position: new BufferAttribute(points, 3) }),
    [points],
  );
  return <bufferGeometry attributes={attributes} />;
}

// A narrow current of the same dust for travelling ink, signals and transfers.
// Keep the seeds fixed. Only time changes per frame, even on a 144 Hz display.
const threadVertex = `
uniform vec3 start,bend,end;
uniform float time,pixel,rate;
varying float brightness,metal;
void main(){
 float id=position.x, seed=position.y, lane=position.z;
 float phase=time*rate;
 float u=fract(id/415.+phase*(.13+.24*seed));
 float edge=smoothstep(0.,.075,min(u,1.-u));
 float head=fract(phase*.59);
 float tail=fract(head-u);
 float current=exp(-9.*tail);
 vec3 a=mix(start,bend,u), b=mix(bend,end,u);
 vec3 p=mix(a,b,u);
 float wave=sin(12.*u-phase*3.);
 float swirl=phase*1.86+u*19.+lane*31.;
 vec2 normal=vec2(a.y-b.y,b.x-a.x)/max(length(b.xy-a.xy),.01);
 p.xy+=normal*edge*(wave*mix(-.042,.042,step(.5,lane))+cos(swirl)*seed*seed*(.065+.16*current));
 p.z+=.032*sin(swirl);
 metal=fract(seed*13.+lane*5.);
 brightness=edge*(.48+.52*pow(.5+.5*sin(3.*time+id),4.))*(.69+.67*current);
 gl_PointSize=(1.55+metal*1.64+.48*current)*pixel;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`;
const vertex = `
uniform float time,pixel,nib,writing;
uniform vec2 extent;
varying float brightness,metal;
void main(){
 float id=position.x, seed=position.y, lane=position.z;
 float t=time;
 float a=id*2.39996+t*(.035+seed*.112);
 float flicker=.5+.5*sin(t*(1.7+seed*2.4)+id*13.1);
 float sparkle=pow(flicker,5.);
 vec2 p;
 float size;
 metal=fract(seed*64.32+lane*13.);
 if(nib>.5){
   float age=fract(lane+t*(.42+seed*.36));
   float travel=age*(.19+2.49*seed);
   float curl=sin(travel*5.3-t*1.16)*.055;
   vec2 drift=vec2(cos(a),sin(a))*(.022+age*age*.42);
   p=vec2(-travel,age*(.11+curl)-sin(travel*3.)*.073)+drift;
   brightness=(1.-smoothstep(.19,1.,age))*(.52+.52*sparkle);
   size=(2.+2.35*metal+sparkle)*(1.-age*.48);
 }else{
   float age=fract(lane+t*(.064+.11*seed));
   float stream=id*.25+seed*5.;
   float radius=.36+.047*sin(a*3.+t*.35)+.036*sin(t*.4+stream);
   float spread=(lane-.5)*(.12+seed*.11);
   p=vec2(cos(a)*(radius+spread),sin(a)*(.32+spread+.042*sin(a*2.-t*.36)));
   p.y+=.066*(age-.5);
   brightness=sin(age*3.14159)*(.32+.65*sparkle);
   size=1.8+2.*metal+.68*sparkle;
   if(id>=950.){
     float burst=clamp((t-.26*seed)/1.43,0.,1.);
     float r=(.23+lane*.23)*(1.-pow(1.-burst,3.));
     p=vec2(cos(a),sin(a)*.82)*r;
     p.y+=burst*(seed-.46)*.115;
     brightness=sin(burst*3.14159)*(.45+.53*flicker);
   }
   if(writing>.5){
     float letters=(1.-smoothstep(.18,.235,abs(p.x+.166)))*(1.-smoothstep(.29,.38,abs(p.y)));
     brightness*=1.-.96*letters;
   }
   p*=extent;
 }
 gl_PointSize=max(1.25,min(size,3.45)*pixel);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,0.,1.);
}`;

export function GoldThread({
  start,
  bend,
  end,
  rate = 1,
}: {
  start: Vec;
  bend: Vec;
  end: Vec;
  rate?: number;
}) {
  const shader = useRef<ShaderMaterial>(null);
  const light = useLightTheme();
  const uniforms = useMemo(
    () => ({
      start: { value: start },
      bend: { value: bend },
      end: { value: end },
      rate: { value: rate },
      time: { value: 0 },
      pixel: { value: 1 },
      day: { value: light ? 1 : 0 },
    }),
    [start, bend, end, rate, light],
  );
  useFrame(({ gl, viewport }, dt) => {
    const u = shader.current!.uniforms;
    u.time.value += Math.min(dt, 0.05);
    u.pixel.value =
      gl.getPixelRatio() * MathUtils.clamp(viewport.width / 7, 0.77, 1.1);
  });
  return (
    <points frustumCulled={false} renderOrder={2} raycast={() => {}}>
      <PositionGeometry points={penGrains} />
      <shaderMaterial
        ref={shader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        vertexShader={threadVertex}
        fragmentShader={fragment}
      />
    </points>
  );
}
const fragment = `
uniform float day;
varying float brightness,metal;
void main(){
 float r=2.*length(gl_PointCoord-.5);
 float core=1.-smoothstep(.06,.59,r);
 float halo=.18*exp(-3.8*r*r);
 vec3 gold=mix(vec3(1.,.54,.08),vec3(1.,.84,.32),metal);
 gold=mix(gold,vec3(1.,.952,.72),core*brightness);
 vec3 bronze=mix(vec3(.63,.286,.022),vec3(.97,.65,.075),metal);
 gl_FragColor=vec4(mix(gold,bronze,day),brightness*(core+halo));
}`;

export default function GoldDust({
  nib = false,
  step = 0,
  take = 0,
  writing = false,
}: {
  nib?: boolean;
  step?: number;
  take?: number;
  writing?: boolean;
}) {
  const shader = useRef<ShaderMaterial>(null);
  const last = useRef({ step, take });
  const light = useLightTheme();
  const defaults = useMemo(
    () => ({
      writing: { value: writing ? 1 : 0 },
      time: { value: 0 },
      pixel: { value: 1 },
      extent: { value: [1, 1] },
      nib: { value: nib ? 1 : 0 },
      day: { value: light ? 1 : 0 },
    }),
    [light, nib, writing],
  );
  useFrame(({ viewport, gl }, dt) => {
    const u = shader.current!.uniforms;
    if (last.current.step !== step || last.current.take !== take) {
      last.current = { step, take };
      u.time.value = 0;
    }
    u.time.value += Math.min(dt, 0.05);
    u.pixel.value =
      gl.getPixelRatio() * MathUtils.clamp(viewport.width / 7, 0.77, 1.1);
    u.extent.value[0] = viewport.width;
    u.extent.value[1] = viewport.height;
  });
  return (
    <points
      frustumCulled={false}
      renderOrder={nib ? 9 : 1}
      position-z={nib ? 0.02 : -2.7}
    >
      <PositionGeometry points={nib ? penGrains : grains} />
      <shaderMaterial
        ref={shader}
        uniforms={defaults}
        transparent
        depthWrite={false}
        vertexShader={vertex}
        fragmentShader={fragment}
      />
    </points>
  );
}
