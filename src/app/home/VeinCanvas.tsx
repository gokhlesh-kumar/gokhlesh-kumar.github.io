import { useEffect, useRef } from "react";

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }`;

const FRAG = `
precision highp float;
uniform vec2 uRes; uniform float uTime; uniform vec2 uMouse; uniform float uGain; uniform float uCalm;
vec2 hash(vec2 p){ p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))); return -1.+2.*fract(sin(p)*43758.5453); }
float noise(vec2 p){
  vec2 i=floor(p), f=fract(p), u=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(dot(hash(i),f),dot(hash(i+vec2(1,0)),f-vec2(1,0)),u.x),
             mix(dot(hash(i+vec2(0,1)),f-vec2(0,1)),dot(hash(i+vec2(1,1)),f-vec2(1,1)),u.x),u.y);
}
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<6;i++){ s+=a*noise(p); p=mat2(1.6,1.2,-1.2,1.6)*p; a*=.52; } return s; }
float crack(vec2 p,float w){ float n=abs(fbm(p)); return pow(clamp(1.-n/w,0.,1.),2.6); }
vec3 ramp(float t){
  vec3 c=mix(vec3(.48,.11,1.),vec3(1.,0.,.72),smoothstep(0.,.3,t));
  c=mix(c,vec3(1.,.12,.12),smoothstep(.3,.52,t));
  c=mix(c,vec3(1.,.42,0.),smoothstep(.52,.74,t));
  return mix(c,vec3(1.,.74,.04),smoothstep(.74,1.,t));
}
void main(){
  vec2 uv=gl_FragCoord.xy/uRes, p=(gl_FragCoord.xy-.5*uRes)/uRes.y;
  float t=uTime*.02;
  vec2 warp=vec2(fbm(p*3.+3.),fbm(p*3.+9.4));
  vec2 q=mat2(.86,.5,-.5,.86)*p*vec2(.8,1.25)+warp*.28;
  float patchy=smoothstep(-.1,.3,fbm(p*1.5+vec2(t*2.,-t)+20.));
  float swell=.35+1.3*smoothstep(-.1,.35,noise(p*2.6+30.));
  float v=crack(q*1.55+4.,.0085*swell)*1.7;
  v+=crack(q*2.9+11.,.011*swell)*.8*patchy;
  v+=crack(q*6.5+31.,.02)*.34*patchy;
  v+=crack(q*13.+47.,.05)*.12*patchy*patchy;
  float haze=crack(q*1.55+4.,.09)*.1;
  vec2 m=(uMouse-.5)*vec2(uRes.x/uRes.y,1.);
  float light=exp(-dot(p-m,p-m)*5.);
  float pulse=smoothstep(-.25,.35,noise(p*1.7+vec2(t*9.,-t*6.)));
  float hue=clamp(.5+uv.x*.35-.15+fbm(p*.9+vec2(-t*3.,t*2.)+7.)*1.5,0.,1.);
  float calm=1.-.55*exp(-dot(p*vec2(1.1,4.),p*vec2(1.1,4.))*2.2)*uCalm;
  vec3 col=calm*ramp(hue)*(v+haze)*(.18+.72*pulse+1.1*light)*uGain;
  col+=vec3(1.,.9,.75)*pow(v,3.)*.12*(pulse+light);
  gl_FragColor=vec4(col,1.);
}`;

export function VeinCanvas({ gain = 1, calmCenter = false }: { gain?: number; calmCenter?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false });
    if (!gl) return;

    const program = gl.createProgram()!;
    for (const [type, source] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "p");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    const uniform = (name: string) => gl.getUniformLocation(program, name);
    const uRes = uniform("uRes"), uTime = uniform("uTime"), uMouse = uniform("uMouse");
    gl.uniform1f(uniform("uGain"), gain);
    gl.uniform1f(uniform("uCalm"), calmCenter ? 1 : 0);

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const target = { x: 0.68, y: 0.4 };
    const mouse = { ...target };
    let frame = 0;

    const draw = (now: number) => {
      mouse.x += (target.x - mouse.x) * 0.05;
      mouse.y += (target.y - mouse.y) * 0.05;
      gl.uniform1f(uTime, 40 + now / 1000);
      gl.uniform2f(uMouse, mouse.x, mouse.y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const loop = (now: number) => {
      draw(now);
      frame = requestAnimationFrame(loop);
    };
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio, 1.5);
      canvas.width = Math.max(1, canvas.clientWidth * dpr);
      canvas.height = Math.max(1, canvas.clientHeight * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      draw(performance.now());
    };
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      target.x = (e.clientX - r.left) / r.width;
      target.y = 1 - (e.clientY - r.top) / r.height;
    };

    const resizer = new ResizeObserver(resize);
    resizer.observe(canvas);
    const visibility = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting && !still) frame = requestAnimationFrame(loop);
    });
    visibility.observe(canvas);
    if (!still) window.addEventListener("pointermove", onMove, { passive: true });

    return () => {
      cancelAnimationFrame(frame);
      resizer.disconnect();
      visibility.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, [gain, calmCenter]);

  return <canvas ref={ref} aria-hidden className="gk-veins" />;
}
