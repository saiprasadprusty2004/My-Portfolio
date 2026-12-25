import { Color, Vector3 } from "three";
import { useMemo } from "react";
import type { Vec } from "./kit";

// Carve the gold borders directly into the local faces, including the
// turning backs of the study cards. Sub-pixel details fade at small scales.
const vertex = `
varying vec3 local,n;
void main(){
 local=position;
 n=normalize(normalMatrix*normal);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`;
const fragment = `
uniform vec3 tone, size;
uniform float roundel;
varying vec3 local,n;
float stroke(float d,float w,float pixel){
 return 1.-smoothstep(w,w+pixel,abs(d));
}
void main(){
 vec3 N=normalize(n);
 vec2 face=mix(local.xy,local.xz,roundel);
 vec2 edge=.5*size.xy-abs(face);
 float thick=min(size.x,size.y);
 float d=mix(min(edge.x,edge.y),.5*size.x-length(face),roundel);
 float width=max(.004,fwidth(d));
 float z=mix(abs(local.z),abs(local.y),roundel);
 float top=smoothstep(.44,.49,z/size.z);
 float s=clamp(thick*.049,.024,.087);
 float line=stroke(d-s,.003,width);
 float filigree=stroke(d-s*1.54,0.,width)*.65;
 vec2 corner=edge-s;
 float curl=abs(length(corner)-s*2.7);
 float point=abs(corner.x)+abs(corner.y);
 float bays=cos(atan(face.y,face.x)*40.);
 float ray=step(.37,bays)*smoothstep(s*1.6,s*2.,d)*(1.-smoothstep(s*2.,s*2.9,d));
 float detail=mix(max(stroke(curl,.002,width),step(point,s*1.75)),ray,roundel);
 float enabled=smoothstep(.32,.65,thick);
 float trim=top*max(line,max(filigree,detail*smoothstep(.45,1.,thick)))*enabled;
 float lit=.64+.26*max(dot(N,normalize(vec3(-.45,.61,.83))),0.);
 float rim=pow(max(0.,1.-abs(N.z)),3.);
 float etch=sin((face.x+face.y*.67)*144.);
 float sheen=.5+.5*sin(5.*face.x+4.*face.y+N.x*5.);
 vec3 gold=mix(vec3(.52,.214,.053),vec3(1.,.824,.429),sheen);
 vec3 base=tone*lit*(.88+.12*sheen+.042*etch)+.003;
 vec3 color=mix(base,gold,clamp(trim+rim*.56,0.,1.));
 gl_FragColor=vec4(color,1.);
 #include <colorspace_fragment>
}`;
export default function Inlay({
  size,
  color,
  disc = false,
}: {
  size: Vec;
  color: string;
  disc?: boolean;
}) {
  const [x, y, z] = size;
  const uniforms = useMemo(
    () => ({
      tone: { value: new Color(color) },
      size: { value: new Vector3(x, y, z) },
      roundel: { value: disc ? 1 : 0 },
    }),
    [x, y, z, color, disc],
  );
  return (
    <shaderMaterial
      uniforms={uniforms}
      vertexShader={vertex}
      fragmentShader={fragment}
    />
  );
}
