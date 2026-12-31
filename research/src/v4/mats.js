/* ===== 4. GROUND AND OCEAN MATERIALS ================================================
   Cel shading: light falls in flat steps instead of a smooth gradient, shadows are solid,
   and everything standing on the sand gets an ink outline (see INK further down).      */
const uTime = { value: 0 };
const GLSL_NOISE = `
  float h21(vec2 p){ p = fract(p*vec2(.1031,.1030)); p += dot(p, p.yx+33.33); return fract((p.x+p.y)*p.x); }
  float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x), mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x), f.y); }`;
const SWASH = `float swash(float s,float t){ return .12*sin(t*.62+s*${(K * 7).toFixed(8)})+.05*sin(t*1.03-s*${(K * 19).toFixed(8)}); }`;
// Replaces the usual smooth light falloff with steps. soft = width of the blend between two steps
const cel = soft => `vec3 getGradientIrradiance(vec3 normal, vec3 lightDirection){ float d = dot(normal, lightDirection);
  return vec3(.03 + .23*smoothstep(-${soft}, ${soft}, d-.06) + .25*smoothstep(-${soft}, ${soft}, d-.30) + .30*smoothstep(-${soft}, ${soft}, d-.62)); }`;

const sandMat = new THREE.MeshToonMaterial({ vertexColors: true });
sandMat.onBeforeCompile = sh => {
  sh.uniforms.uTime = uTime;
  sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
    attribute vec4 aInfo; varying vec4 vInfo; varying vec3 vWp;`)
    .replace('#include <begin_vertex>', `#include <begin_vertex>
    vInfo = aInfo; vWp = (modelMatrix*vec4(position,1.)).xyz;`);
  sh.fragmentShader = sh.fragmentShader.replace('#include <gradientmap_pars_fragment>', cel('.045')).replace('#include <common>', `#include <common>
    uniform float uTime; varying vec4 vInfo; varying vec3 vWp; ${GLSL_NOISE} ${SWASH}
    float line(float x, float w){ float f = fwidth(x); return (1.-smoothstep(w-f, w+f, abs(x)))*(1.-smoothstep(.5, 1.6, f/w*.5)); }
    // a bundle of old, broken, parallel wheel marks running in direction a
    float marks(vec2 p, float a, float s){
      vec2 d = vec2(sin(a), cos(a)); float l = dot(p, d), u = dot(p, vec2(d.y, -d.x)) + 7.*sin(l*.011 + s) + s*31.;
      float here = smoothstep(.60, .70, vn(vec2(u*.045, l*.008) + s*17.)), id = floor(u/1.55), q = fract(u/1.55) - .5;
      float broken = smoothstep(.36, .50, vn(vec2(l*.055 + id*7.3, id*3.1 + s)));
      return here*broken*line(q*1.55, .05 + .05*h21(vec2(id, s)));
    }`)
    .replace('#include <color_fragment>', `#include <color_fragment>
    { // vInfo = (distance inland, signed and plain distance to the trail, sand ripples)
      vec2 P = vWp.xz; float n = vn(P*.5), dry = smoothstep(.5, 1., vWp.y);
      vec3 c = diffuseColor.rgb; c *= .97 + .06*vn(P*.09);
      float w = (P.x*1.2 + P.y*1.5)*1.7 + n*5. + vn(P*.05)*30., fw = fwidth(w), rip = smoothstep(.55, .85, sin(w)*.5+.5);
      c *= 1. - .055*rip*(1.-smoothstep(.5,2.2,fw))*dry*vInfo.w*smoothstep(.35,.6,vn(P*.021));       // patches of wind ripples
      vec3 ink = vec3(.62,.47,.33);
      float m = max(max(marks(P, .62, 1.), marks(P, 2.05, 2.)), marks(P, 1.35, 3.))*dry;
      c *= mix(vec3(1.), ink*1.12, m*.62);
      // the trail: packed, slightly darker sand with ruts worn into it
      float e = vInfo.z + (n-.5)*2.2, hw = 1.-smoothstep(3.4, 5.6, e), y = vInfo.y + (vn(vec2(P.x+P.y, P.x-P.y)*.05)-.5)*1.6;
      c *= mix(vec3(1.), vec3(.90,.84,.76), hw*.75);
      float rut = max(max(line(y-.95, .16), line(y+.95, .16)), max(line(y-2.3, .09), line(y+.35, .07))*.7), wear = smoothstep(.22,.5,vn(P*.12+4.));
      rut = max(rut, max(line(y+2.75, .08), line(y-3.6,.07))*.7); c *= mix(vec3(1.), ink, rut*wear*(1.-smoothstep(4.,7.,vInfo.z))*.75);
      // grit
      vec2 gp = P*1.3, gi = floor(gp); float gh = h21(gi+3.7), gr = length(fract(gp)-.5-(vec2(h21(gi+1.),h21(gi+2.))-.5)*.6);
      c *= 1. - .30*step(.93, gh)*(1.-smoothstep(.05,.09, gr))*(1.-smoothstep(.05,.14,fwidth(gp.x)))*dry;
      float lvl = swash((P.x+P.y)*.7, uTime), sea = 1. - smoothstep(60., 90., vInfo.x);
      float damp = (1. - smoothstep(.24, .34, vWp.y + (n-.5)*.10))*sea, soaked = (1. - smoothstep(.02, .09, vWp.y - lvl))*sea;
      c *= mix(vec3(1.), vec3(.76,.69,.63), damp); c = mix(c, c*.72 + vec3(.05,.08,.09), soaked*.8);
      diffuseColor.rgb = c;
    }`);
};

