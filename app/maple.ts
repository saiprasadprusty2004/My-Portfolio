// Grain follows each part in local coordinates, including the vertical edge
// of the case. A different cut is exposed on each cap.
export const woodVertex = `
varying vec3 p,n;
void main(){
  p=position;n=normalize(normalMatrix*normal);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`;
export const woodFragment = `
varying vec3 p,n;
uniform vec3 base;
uniform float weight,offset,press;
#ifdef PRINTED_KEY
uniform sampler2D keyPrint;
uniform vec3 ink;
#endif
float knots(vec2 v){
  return fract(sin(dot(v,vec2(115.71,43.17)))*17821.354);
}
float grain(vec2 pt){
  vec2 k=floor(pt),f=fract(pt);
  f=f*f*(3.-2.*f);
  return mix(mix(knots(k),knots(k+vec2(1,0)),f.x),mix(knots(k+vec2(0,1)),knots(k+vec2(1,1)),f.x),f.y);
}
void main(){
 vec3 norm=normalize(n);
 if(norm.z<0.)norm=-norm;
 float t=p.x+offset;
 float v=p.z-.7*p.y+.046*sin(t*1.8)+.024*sin(t*3.3+p.z*2.)+.022*grain(vec2(t*2.,p.z*4.));
 float g=grain(vec2(t*.88,18.*v+offset));
 float strand=grain(vec2(t*4.1,v*53.));
 float ring=pow(.5+.5*sin(v*89.+g*6.),6.);
 vec3 wood=base*(1.+weight*((g-.5)*.36+(strand-.5)*.28-.155*ring));
 float lit=max(0.,dot(norm,normalize(vec3(-.35,.85,.48))));
 float bounce=max(0.,dot(norm,normalize(vec3(.9,.15,.27))));
 float occlusion=smoothstep(-.53,.1,p.y);
 vec3 side=mix(vec3(.6,.42,.33),vec3(1.),occlusion);
 vec3 tint=wood*side*(.32+.66*lit+.18*bounce);
 tint+=.09*pow(max(dot(norm,normalize(vec3(-.16,.56,.9))),0.),18.);
 tint=mix(tint,vec3(1.,.32,.056),press*.53);
 #ifdef PRINTED_KEY
 // Print in the mould's own coordinates, so the legend follows the dish
 // of the cap and never floats above it as the board turns or a key moves.
 vec2 face = vec2(p.x,-p.z)/.82 + .5;
 float mark = texture2D(keyPrint,face).a * smoothstep(.06,.1,p.y);
 tint = mix(tint,ink,mark);
 #endif
 gl_FragColor=vec4(tint,1.);
 #include <colorspace_fragment>
}`;
