import * as T from "three";

const ember = `
  uniform float phase, time, day, pixel, aperture;
  varying float alpha, tone;
  const float tau = 6.2831853;
  float alive() {
    return smoothstep(0.,.075,phase)*(1.-smoothstep(.64,.99,phase));
  }
  vec3 gild(float shine) {
    vec3 lit=mix(vec3(1.,.36,.028),vec3(1.,.94,.66),shine);
    vec3 dusk=mix(vec3(.68,.21,.016),vec3(1.,.69,.11),shine);
    return mix(lit,dusk,day);
  }
`;

// A single travelling front draws the gateway. Fine sparks leave tangentially
// before falling with gravity. Phase runs backwards on the return journey.
export function rankPortal(slot: HTMLElement) {
  const group = new T.Group();
  const uniforms = {
    phase: { value: 0 },
    time: { value: 0 },
    day: { value: 0 },
    pixel: { value: 1 },
    aperture: { value: 1 },
  };
  const hoop = new T.RingGeometry(0.71, 1.34, 160);
  const flame = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: `
      varying vec2 pos;
      void main(){
        pos=position.xy;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:
      ember +
      `
      varying vec2 pos;
      void main(){
        float a=atan(pos.y,pos.x);
        float u=fract(.25-a/tau);
        float fill=1.-smoothstep(phase*3.6-.06,phase*3.6,u);
        float r=length(pos)-1.;
        float bend=.013*sin(5.*a-phase*32.)+.01*sin(8.*a+phase*35.);
        float thread=1.-smoothstep(.001,.017,abs(r-bend));
        float inner=1.-smoothstep(.0,.012,abs(r+.033+.01*cos(7.*a-phase*29.)));
        float w=.67+.33*cos(a*5.+phase*27.);
        float glow=exp(-abs(r)*13.);
        float brightness=glow*.4+thread*.94+w*inner*.54;
        gl_FragColor=vec4(gild(.18+.79*thread),fill*alive()*brightness);
      }`,
  });
  const rim = new T.Mesh(hoop, flame);
  group.add(rim);

  function sparks(count: number, streaks: boolean) {
    const geometry = new T.BufferGeometry();
    const data: number[] = [];
    const wake: number[] = [];
    let seed = 73;
    const random = () =>
      (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    for (let i = 0; i < count; i++) {
      const a = random(),
        age = random(),
        speed = random();
      if (!streaks && a < 0.23) wake.push(a, age, speed);
      else data.push(a, age, speed);
      if (streaks) data.push(a, age, speed + 1);
    }
    geometry.setAttribute(
      "position",
      new T.Float32BufferAttribute(wake.concat(data), 3),
    );
    const mat = new T.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      defines: streaks ? { STREAK: 1 } : {},
      vertexShader:
        ember +
        `
        void main(){
          float seed=position.x, speed=fract(position.z);
          float age=fract(position.y+phase*(2.7+speed));
          float u=fract(seed+phase*.68);
          float fill=1.-smoothstep(phase*3.6-.05,phase*3.6,u);
          float a=(.25-u)*tau;
          vec2 outward=vec2(cos(a),sin(a)),tangent=vec2(outward.y,-outward.x);
          float flight=age;
          #ifdef STREAK
            flight=max(0.,age-floor(position.z)*(.035+.107*speed));
          #endif
          float scatter=flight*speed*speed;
          vec2 p=outward*(1.+.034*sin(seed*514.)+.31*scatter)+tangent*scatter*.75;
          p.y-=.19*flight*flight*speed;
          p*=aperture;
          tone=fract(seed*577.);
          alpha=fill*alive()*(1.-age*age)*(.37+.59*tone);
          #ifndef STREAK
            // A faint wake lingers outside the text after the gate closes.
            if(seed<.23){
              float b=seed*27.318+time*.055;
              p=vec2(cos(b)*1.99,sin(b)*.78)*(1.+(speed-.45)*.48);
              alpha=smoothstep(.54,1.,phase)*(.28+.19*sin(time*1.14+seed*921.));
            }
            gl_PointSize=max(1.3,pixel*(1.58+1.66*tone));
          #endif
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,0.,1.);
        }`,
      fragmentShader:
        ember +
        `
        void main(){
          float opacity=alpha;
          #ifndef STREAK
            opacity*=1.-smoothstep(.05,.47,length(gl_PointCoord-.5));
          #endif
          gl_FragColor=vec4(gild(tone),opacity);
        }`,
    });
    const cloud = streaks
      ? new T.LineSegments(geometry, mat)
      : new T.Points(geometry, mat);
    cloud.frustumCulled = false;
    group.add(cloud);
    return {
      show(phase: number) {
        // After arrival only the small wake is visible. Skip all other sparks.
        cloud.visible = phase > 0 && (!streaks || phase < 1);
        geometry.setDrawRange(0, phase === 1 ? wake.length / 3 : Infinity);
      },
      dispose() {
        geometry.dispose();
        mat.dispose();
      },
    };
  }
  const dust = sparks(5700, false);
  const rays = sparks(410, true);
  const rank = slot.querySelector<HTMLElement>(".rank")!;
  const gem = slot.querySelector<HTMLElement>(".gem")!;
  const { smoothstep, lerp, clamp } = T.MathUtils;
  let phase = 0,
    target = 0,
    radius = 0,
    scale = 1,
    time = 0;
  function present() {
    const appear = smoothstep(phase, 0.23, 0.7);
    const open = smoothstep(phase, 0, 0.4);
    const close = smoothstep(phase, 0.68, 0.975);
    const size = 0.14 + 0.86 * open - 0.64 * close;
    uniforms.aperture.value = size;
    rim.scale.setScalar(size);
    rim.visible = phase > 0 && phase < 1;
    dust.show(phase);
    rays.show(phase);
    group.scale.setScalar(scale);
    uniforms.phase.value = phase;
    slot.style.setProperty("--arrival", String(smoothstep(phase, 0.215, 0.47)));
    rank.style.transform =
      phase === 1 ? "" : "scale(" + lerp(0.12, 1, appear) + ")";
    rank.style.clipPath =
      phase >= 0.7
        ? ""
        : "circle(" + radius * (0.42 + appear * 2.6) + "px at 50% 50%)";
  }
  return {
    group,
    get moving() {
      return phase !== target;
    },
    get visible() {
      return group.visible && (phase > 0 || target > 0);
    },
    measure(rect: DOMRect, height: number, pixel: number) {
      const center = rect.top + rect.height / 2;
      // Hysteresis lets the whole passage finish if scrolling stops at the edge.
      if (center < height * 0.745) target = 1;
      if (center > height * 0.815) target = 0;
      const previous = phase;
      if (!group.visible) phase = target;
      const oldScale = scale;
      radius = Math.min(rect.height * 0.386, rect.width * 0.29);
      scale = (2 * radius) / height;
      uniforms.pixel.value = pixel;
      if (oldScale !== scale || phase !== previous) present();
    },
    update(dt: number, day: number) {
      time += dt;
      if (phase !== target) {
        phase = clamp(
          phase + ((target ? 1 : -1) * dt) / (target ? 1.45 : 1.07),
          0,
          1,
        );
        present();
      }
      uniforms.time.value = time;
      uniforms.day.value = day;
      gem.style.setProperty("--glint", String(0.7 + 0.38 * Math.cos(time * 2)));
      gem.style.setProperty(
        "--shine",
        (smoothstep(time % 4, 1.4, 2.8) - 0.5) * 220 + "%",
      );
    },
    dispose() {
      hoop.dispose();
      flame.dispose();
      dust.dispose();
      rays.dispose();
      slot.style.removeProperty("--arrival");
      rank.style.transform = rank.style.clipPath = "";
      gem.style.removeProperty("--glint");
      gem.style.removeProperty("--shine");
    },
  };
}
