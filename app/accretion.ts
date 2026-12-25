import * as T from "three";

// The near side of the disc sweeps below the focal point. The far side
// bends up into a much brighter arch. Grains and light share the same warp.
const warp = `
uniform float time,day,power,footer,pixel,reveal;
uniform vec3 clearZone;
varying float heat,energy;
// Fade behind the intro copy and keyboard shortcuts, including on phones.
vec4 project(vec3 p) {
  vec4 pos=projectionMatrix*modelViewMatrix*vec4(p,1.);
  vec2 ndc=pos.xy/pos.w;
  energy*=reveal;
  energy*=smoothstep(clearZone.x,clearZone.x+.16,ndc.x);
  energy*=1.-smoothstep(.79,1.,abs(ndc.y-clearZone.y)/clearZone.z);
  return pos;
}
vec3 disc(float x, float side, float lane, float spread) {
  float t=time;
  float direction=side*sign(x);
  float width=1.03+.066*side*sin(.43*t)+.055*lane;
  float q=x/width+.085*side*cos(t*.39);
  float s=1.-q*q;
  float curve=sqrt(.5*(s+sqrt(s*s+.024)));
  float curl=sin(x*4.2-side*t*.84+lane*1.8);
  float wave=sin(2.8*x+side*t*.6)*.056+.033*curl;
  float height=side>0.? .98 : .845;
  float lift=curve*(height+.08*lane+wave+power*.062);
  float fall=1.-smoothstep(.84,2.24,abs(x));
  float tail=sin(3.8*x+lane*2.-side*.54*t)*.046;
  float y=side*(lift+.03*lane)+tail*(1.-curve);
  y+=x*(.044*sin(.34*t)-.145);
  y+=spread*(.51+.35*curve+.27*curl+.28*power);
  float phase=2.7*x-side*t*.65+lane*.77;
  float streak=pow(.5+.5*sin(phase),3.);
  heat=.25+.46*streak+.22*curl+.23*power;
  energy=fall*(.46+.62*streak+.38*power)*(.93+.25*side-.14*direction);
  return vec3(x+.06*lane*curve,y,.04*lane);
}`;
const palette = `
varying float heat,energy;
uniform float day;
vec3 foil(float v) {
  vec3 night=mix(vec3(1.,.45,.105),vec3(1.,.92,.67),v);
  vec3 sun=mix(vec3(.57,.23,.018),vec3(.98,.66,.19),v);
  return mix(night,sun,day);
}`;

export function accretion(modest: boolean) {
  const uniforms = {
    time: { value: 0 },
    power: { value: 0 },
    reveal: { value: 1 },
    day: { value: 0 },
    footer: { value: 0 },
    pixel: { value: 1 },
    bufferSize: { value: new T.Vector2() },
    clearZone: { value: new T.Vector3() },
  };
  const group = new T.Group();
  // Draw the faint amber light and the fine filaments in one indexed mesh.
  const bands = new T.BufferGeometry();
  const vertices: number[] = [],
    indices: number[] = [];
  const segments = modest ? 96 : 192;
  for (const side of [-1, 1]) {
    for (let lane = 0; lane < 9; lane++) {
      for (let i = 0; i <= segments; i++) {
        const v = vertices.length / 3;
        const x = ((2 * i) / segments - 1) * 2.25;
        vertices.push(x, side, -(lane + 1), x, side, lane + 1);
        if (i) indices.push(v - 2, v - 1, v, v, v - 1, v + 1);
      }
    }
  }
  bands.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  bands.setIndex(indices);
  const glow = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    side: T.DoubleSide,
    forceSinglePass: true,
    depthWrite: false,
    vertexShader:
      warp +
      `
      varying float edge,veil;
      void main(){
        float id=abs(position.z)-1.;
        edge=sign(position.z);
        veil=1.-step(.5,id);
        float lane=veil>.5?0.:sin(id*17.8)*(.16+id*.17);
        float w=veil>.5?.337:.006+.007*fract(id*.37);
        vec3 p=disc(position.x,position.y,lane,w*edge);
        energy*=veil>.5?.32:.79/(.95+abs(lane));
        gl_Position=project(p);
      }`,
    fragmentShader:
      palette +
      `
      varying float edge,veil;
      void main(){
        float fade=1.-abs(edge);
        vec3 hue=foil(clamp(heat+.35-.64*veil,0.,1.));
        gl_FragColor=vec4(hue,energy*fade*fade*(1.-day*.27));
      }`,
  });
  const light = new T.Mesh(bands, glow);
  light.frustumCulled = false;
  group.add(light);
  const dust = new T.BufferGeometry();
  const seeds = new Float32Array((modest ? 18000 : 36000) * 3);
  let state = 858;
  for (let i = 0; i < seeds.length; i++) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    seeds[i] = state / 4294967296;
  }
  dust.setAttribute("position", new T.BufferAttribute(seeds, 3));
  const particles = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader:
      warp +
      `
      varying float fleck;
      varying vec3 grain;
      uniform vec2 bufferSize;
      void main(){
        grain=vec3(0.);
        float seed=position.x, stream=position.y, h=position.z;
        fleck=fract(seed*735.3);
        if(footer>.5){
          // A steady belt with faster inner orbits. Keep the centre fixed.
          float lane=2.*stream-1.;
          float a=seed*6.2831853-time*(.086+h*.045-.02*lane);
          float r=1.+lane*(.0105+.058*lane*lane*lane*lane);
          float density=.52-.26*abs(lane);
          if(h>.65){
            // Narrow streams of dust spiral towards the belt and accelerate
            // as they approach. Fade both ends so recycling is invisible.
            float arm=floor((h-.65)/.07);
            float age=fract(seed+time*(.061+.022*stream));
            float tail=1.-age;
            float scatter=fract(h*128.3)-.5;
            float side=mod(arm,2.)<1.?1.:-.62;
            a=arm*2.4-time*.059+.15*sin(time*.1+arm)+tail*(1.04+.5*age);
            a+=lane*(.07+.24*tail)+scatter*.08;
            r=1.+side*tail*tail*(.176+.064*lane);
            r+=scatter*(.022+.073*tail)+lane*.012;
            density=(.23+.28*age)*smoothstep(0.,.22,age)*smoothstep(0.,.22,tail);
          }
          vec2 p=vec2(cos(a),sin(a))*r;
          float glint=.5+.5*cos(time*(.94+fleck)+seed*223.);
          heat=.54+.32*cos(a*3.+time*.235)+.14*glint;
          energy=density*(.68+.48*glint)*(.88+.24*heat);
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,0.,1.);
          // Retain fractional pixel positions along the orbit. The larger
          // point only supplies enough raster area for a crisp, round grain.
          grain.xy = (.5 * gl_Position.xy / gl_Position.w + .5) * bufferSize;
          grain.z = pixel * (.36 + .46 * fleck + .08 * glint);
          gl_PointSize = ceil(grain.z * 2.) + 2.;
          energy*=1.-smoothstep(.96,1.,abs(gl_Position.x/gl_Position.w));
          return;
        }
        float side=stream<.5?-1.:1.;
        float lane=fract(2.*stream)*2.-1.;
        float age=fract(seed+time*(.041+.056*h+.018*abs(lane)));
        float x=side*(age*2.-1.)*2.25;
        float spin=seed*821.+time*(.87+stream*1.21)+age*14.;
        float spray=h*h*h;
        float width=.046+.6*spray;
        float scatter=width*(sin(spin)+.26*sin(2.7*spin));
        vec3 p=disc(x,side,lane,scatter);
        p.x+=cos(spin)*.19*spray;
        float gleam=.5+.5*sin(144.*stream+time*(1.3+fleck*2.));
        energy*=(.38+gleam*.74+.17*fleck)*(1.-.44*spray);
        gl_PointSize=max(1.1,pixel*(1.32+1.87*fleck+.52*gleam));
        gl_Position=project(p);
      }`,
    fragmentShader:
      palette +
      `
      varying float fleck;
      varying vec3 grain;
      void main(){
        if(grain.z > 0.){
          float d = length(gl_FragCoord.xy - grain.xy);
          float coverage = 1. - smoothstep(grain.z - .55, grain.z + .55, d);
          vec3 gold = foil(clamp(.38*heat+.62*fleck+.1,0.,1.));
          gl_FragColor = vec4(gold, coverage * min(1.,energy*1.16));
          return;
        }
        vec2 d=gl_PointCoord*2.-1.;
        float r2=dot(d,d);
        float core=1.-smoothstep(.0,.46,r2);
        vec3 hue=foil(clamp(.28*heat+.72*fleck+.16*core,0.,1.));
        gl_FragColor=vec4(hue,energy*(core+.16*(1.-smoothstep(.0,1.,r2))));
      }`,
  });
  const swarm = new T.Points(dust, particles);
  swarm.frustumCulled = false;
  swarm.renderOrder = 1;
  group.add(swarm);
  return {
    group,
    light,
    uniforms,
    dust,
    dispose() {
      bands.dispose();
      glow.dispose();
      dust.dispose();
      particles.dispose();
    },
  };
}
