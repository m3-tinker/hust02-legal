(()=>{var _e="attribute vec2 aP;void main(){gl_Position=vec4(aP,0.,1.);}",We=`
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uRes;uniform float uDpr;
uniform vec3 uCam;uniform vec3 uCam2;
uniform float uTime;uniform vec2 uMouse;
uniform float uHead,uEnd,uBand,uFrame,uHeat;
uniform vec4 uEye;
const float TAU=6.2831853;
const vec3 NUIT=vec3(.0667,.0392,.0392);
const vec3 ROUGE=vec3(.702,.0706,.1059);
const vec3 BRAISE=vec3(.890,.192,.169);
const vec3 PAPIER=vec3(.937,.914,.875);
const vec3 ENCRE=vec3(.0863,.0706,.0706);
const vec3 SOMBRE=vec3(.478,.047,.071);

float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.55+vn(p*2.1)*.3+vn(p*4.3)*.15;}
vec2 r45(vec2 v){return vec2(v.x+v.y,v.y-v.x)*.70710678;}
vec2 r45i(vec2 v){return vec2(v.x-v.y,v.x+v.y)*.70710678;}
vec2 cellule(vec2 w,float P){return r45i((floor(r45(w)/P)+.5)*P);}

// trame : point de rayon \u221Aton\xB70,7 (en cellules) ; en dessous de 5 px de pas, aplat de m\xEAme densit\xE9
float trame(vec2 w,vec2 cc,float P,float t,float aa){
  t=clamp(t,0.,1.);
  float d=length(w-cc)/P,rr=sqrt(t)*.7,A=aa/P;
  float pt=1.-smoothstep(rr-A,rr+A,d);
  return mix(min(1.,1.539*t),pt,smoothstep(5.,8.,P/aa));
}

// fond de la DA : port de bg.js, la cam\xE9ra le fait glisser un peu
vec3 fond(vec2 sp,vec2 resc){
  float m=max(min(resc.x,resc.y),.6*max(resc.x,resc.y));
  float z=pow(max(uCam.z,.01)/.5,.15);
  vec2 dec=.5+uCam.xy/3000.;
  vec2 uv=(sp-.5*resc)/(m*z)+dec;
  vec2 mu=(uMouse-.5*resc)/(m*z)+dec;
  vec2 d=uv-mu;
  float pull=exp(-dot(d,d)*28.)*.35;
  float T=uTime*.06;
  float q=fbm(vec2(uv.x*3.2+T*3.,uv.y*3.2-T*2.));
  float n=fbm(vec2(uv.x*3.2+q*1.6-d.x*pull*4.+T,uv.y*3.2+q*1.6-d.y*pull*4.-T*1.3));
  n=(clamp((n-.38)*2.1,0.,1.)+pull*.9)*uHeat;
  return mix(NUIT,ROUGE,min(1.,n))+max(0.,n-1.)*2.*(BRAISE-ROUGE);
}
vec3 fondIcone(vec2 w){
  float r=sin((w.x+w.y)*.0247);
  return NUIT*1.1*(1.+.03*r);
}

// anneau : imprim\xE9 derri\xE8re la t\xEAte (uHead), fant\xF4me devant, plein \xE0 la fin (uEnd)
float tonAnneau(vec2 p){
  float a=atan(p.x,-p.y);if(a<0.)a+=TAU;
  float b=uHead-a+(vn(p/60.)-.5)*.04;
  float base=.6+(vn(p/160.)-.5)*.3+(vn(p/45.)-.5)*.12;
  float pr=smoothstep(-.004,.004,b);
  float t=mix(.1,base+.25*exp(-max(b,0.)*5.),pr);
  return mix(t,.97,uEnd);
}
vec4 anneau(vec2 w,float aa){
  float r=length(w);
  if(r<1130.||r>1670.)return vec4(0.);
  float ri=1170.+(vn(w/70.)-.5)*22.+(vn(w/23.+9.)-.5)*7.;
  float ro=1630.+(vn(w/70.+31.)-.5)*22.+(vn(w/23.+57.)-.5)*7.;
  float m=clamp((r-ri)/aa+.5,0.,1.)*clamp((ro-r)/aa+.5,0.,1.);
  if(m<=0.)return vec4(0.);
  vec2 cc=cellule(w,26.);
  float cov=trame(w,cc,26.,tonAnneau(cc),aa);
  float tint=.16*clamp(dot(w/r,vec2(-.70710678)),0.,1.);
  return vec4(mix(PAPIER,BRAISE,tint),cov*m);
}

// \u0153il : amande = intersection de deux disques ; ouverture uEye.z, dilatation uEye.w
float sdAmande(vec2 w,float ouv){
  float bb=max(6.,489.*ouv);
  float c=(774400.-bb*bb)/(2.*bb),rho=bb+c;
  return max(length(w-vec2(0.,c))-rho,length(w+vec2(0.,c))-rho);
}
vec4 oeil(vec2 w,float aa){
  float sd=sdAmande(w,uEye.z);
  if(sd>aa)return vec4(0.);
  float m=clamp(-sd/aa+.5,0.,1.);
  vec2 pc=uEye.xy;float rp=340.*uEye.w;
  vec2 cc=cellule(w,22.);
  float tw=.05+.3*smoothstep(-300.,0.,sdAmande(cc,uEye.z));
  tw+=.22*(1.-smoothstep(rp*.95,rp*1.45,length(cc-pc-vec2(0.,40.))));
  vec3 col=mix(PAPIER,ENCRE,.9*trame(w,cc,22.,tw,aa));
  col=mix(col,BRAISE,.35*(1.-smoothstep(0.,260.,length(w-vec2(-520.,-330.)))));
  vec2 dp=w-pc;float dd=length(dp);
  if(dd<rp+aa){
    float ang=atan(dp.y,dp.x);
    float st=.5+.5*sin(ang*46.+vn(dp/40.)*6.+vn(vec2(ang*7.,dd/55.))*3.);
    float edge=smoothstep(.78*rp,rp,dd);
    float ti=st*.8*(1.-.75*edge);
    vec3 ic=mix(ENCRE,ROUGE,trame(w,cellule(w,18.),18.,ti,aa));
    vec3 pcol=mix(ENCRE,ic,smoothstep(.55*rp-aa,.6*rp+aa,dd));
    float h1=1.-smoothstep(.2*rp-aa,.2*rp+aa,length(dp-vec2(-.36,-.4)*rp));
    float h2=1.-smoothstep(.07*rp-aa,.07*rp+aa,length(dp-vec2(.3,.3)*rp));
    pcol=mix(pcol,PAPIER,max(h1,h2));
    col=mix(col,pcol,1.-smoothstep(rp-aa,rp+aa,dd));
  }
  return vec4(col,m);
}

// bande : capsule rouge \xE0 bord papier, pos\xE9e comme un sticker (soulev\xE9e, tourn\xE9e, puis \xE0 plat)
float sdBande(vec2 w,float lift,out float al,out float ac){
  float an=radians(7.)*lift,sc=1.+.14*lift;
  vec2 q=w-vec2(0.,-140.*lift);
  float c=cos(an),s=sin(an);
  q=vec2(c*q.x+s*q.y,-s*q.x+c*q.y)/sc;
  al=dot(q,vec2(.70710678,-.70710678));ac=dot(q,vec2(.70710678));
  float base=length(vec2(max(abs(al)-1922.,0.),ac))-295.;
  if(base<40.)base+=(vn(q/40.)-.5)*10.;
  return base*sc;
}
void bande(vec2 w,float aa,inout vec3 col){
  float e=smoothstep(0.,.65,uBand),lift=1.-e,op=smoothstep(0.,.1,uBand);
  float th=mix(2300.,-2300.,e),al,ac;
  vec2 off=vec2(0.,30.)+lift*vec2(60.,120.);
  float bl=30.+140.*lift;
  float ss=sdBande(w-off,lift,al,ac);
  float sa=op*(.45-.2*lift)*(1.-smoothstep(-bl,bl,ss))*smoothstep(-bl,bl,al-th);
  col*=1.-sa;
  float sb=sdBande(w,lift,al,ac);
  if(sb>aa)return;
  float m=clamp(-sb/aa+.5,0.,1.)*clamp((al-th)/aa+.5,0.,1.)*op;
  vec2 cb=cellule(w,24.);
  vec3 bc=mix(ROUGE,SOMBRE,trame(w,cb,24.,smoothstep(-295.,295.,ac)*.45,aa));
  bc=mix(bc,PAPIER,smoothstep(-14.-aa,-14.+aa,sb));
  col=mix(col,bc,m);
}
`;var $e=`
float sdBoite(vec2 p,float b,float r){vec2 q=abs(p)-vec2(b-r);return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}

void cadre(vec2 w,float aa,float s,float sdc,float k,vec3 bg,inout vec3 col){
  float BW=150.*k;
  // A : la d\xE9coupe en pointill\xE9s avance autour du collage
  float da=smoothstep(0.,.04,uFrame)*(1.-smoothstep(.5,.72,uFrame));
  if(da>0.){
    float ang=atan(w.x,-w.y);if(ang<0.)ang+=TAU;
    float pa=smoothstep(0.,.45,uFrame)*TAU;
    float lw=max(18.,1.6/s);
    float ln=1.-smoothstep(lw*.5-aa,lw*.5+aa,abs(sdc));
    float dash=step(.45,fract(ang*3251.*s/10.));
    col=mix(col,PAPIER,ln*dash*step(ang,pa)*da);
  }
  // B : bord papier, table assombrie, ombre port\xE9e
  vec2 off=vec2(80.,140.)*k;
  float so=sdBoite(w-off,2800.,1150.)-BW;
  vec3 table=bg*mix(1.,.45,k)*(1.-.55*k*(1.-smoothstep(-60.,320.,so)));
  if(k>0.){
    float inb=clamp(-sdc/aa+.5,0.,1.);
    float inr=clamp((BW-sdc)/aa+.5,0.,1.);
    vec3 pap=PAPIER*(.955+.045*vn(w/7.));
    col=mix(table,mix(pap,col,inb),inr);
  }
  // C : le coin bas-droite se replie (on voit le dos du papier et son ombre)
  float f=420.*smoothstep(.75,1.,uFrame);
  if(f>0.){
    float K=2.*(2800.-1150.)+(1150.+BW)*1.41421356-f*1.41421356;
    float e=(w.x+w.y-K)*.70710678;
    if(e>-aa){
      col=mix(col,table,clamp(e/aa+.5,0.,1.));
    }
    if(e<aa){
      vec2 mm=w-2.*e*vec2(.70710678);
      float sm=sdBoite(mm,2800.,1150.)-BW;
      float fl=clamp(-sm/aa+.5,0.,1.)*clamp(-e/aa+.5,0.,1.);
      col*=1.-.35*(1.-smoothstep(0.,90.,max(sm,0.)))*(1.-fl)*step(e,0.);
      float t=clamp(-e/f,0.,1.);
      vec3 dos=PAPIER*mix(.78,.93,t);
      col=mix(col,dos,fl);
    }
  }
}

void main(){
  vec2 resc=uRes/uDpr;
  vec2 sp=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uDpr;
  float s=uCam.z,ph=uCam2.z,c=cos(ph),sn=sin(ph);
  vec2 v=(sp-uCam2.xy)/s;
  vec2 w=uCam.xy+vec2(c*v.x+sn*v.y,-sn*v.x+c*v.y);
  float aa=1./(s*uDpr);
  vec3 bg=fond(sp,resc);
  vec3 col=bg;
  float k=smoothstep(.4,.8,uFrame),sdc=1e4;
  if(uFrame>0.){
    sdc=sdBoite(w,2800.,1150.);
    if(sdc<0.)col=mix(col,fondIcone(w),k);
  }
  vec4 a=anneau(w,aa);col=mix(col,a.rgb,a.a);
  if(uBand>0.)bande(w,aa,col);
  vec4 e=oeil(w,aa);col=mix(col,e.rgb,e.a);
  if(uFrame>0.)cadre(w,aa,s,sdc,k,bg,col);
  vec2 vq=(sp-.5*resc)/(.5*resc);
  col*=1.-.22*smoothstep(.5,1.5,length(vq));
  col+=(h21(gl_FragCoord.xy)-.5)*.035;
  gl_FragColor=vec4(col,1.);
}
`;var ct="#110A0A",Ve="#B3121B",Q="#EFE9DF",lt="#161212",X=Math.PI*2;function je(e){let t=e.getContext("2d");if(!t)return null;let a=1,o=1,r=1,f=(n,s,i=0)=>{let c=n+i,u=s+i;t.beginPath(),t.moveTo(-c+u,-c),t.arcTo(c,-c,c,c,u),t.arcTo(c,c,-c,c,u),t.arcTo(-c,c,-c,-c,u),t.arcTo(-c,-c,c,-c,u),t.closePath()};return{ok:!0,kind:"2d",resize(n,s,i){a=n,o=s,r=i,e.width=Math.round(n*i),e.height=Math.round(s*i)},draw(n){let s=n.cam,i=Math.min(1,Math.max(0,(n.frame-.4)/.4));t.setTransform(r,0,0,r,0,0),t.fillStyle=ct,t.fillRect(0,0,a,o);let c=t.createRadialGradient(n.mouse.x,n.mouse.y,0,n.mouse.x,n.mouse.y,Math.max(a,o)*.7);c.addColorStop(0,"rgba(179,18,27,.55)"),c.addColorStop(1,"rgba(179,18,27,0)"),t.fillStyle=c,t.fillRect(0,0,a,o);let u=Math.cos(s.phi)*s.s,v=Math.sin(s.phi)*s.s;t.setTransform(r*u,r*v,-r*v,r*u,r*(s.ox-(u*s.cx-v*s.cy)),r*(s.oy-(v*s.cx+u*s.cy))),i>0&&(t.fillStyle=`rgba(17,10,10,${.55*i})`,t.fillRect(-1e5,-1e5,2e5,2e5),f(2800,1150,150*i),t.fillStyle=Q,t.fill(),f(2800,1150),t.fillStyle="#130b0b",t.fill()),t.lineWidth=460,t.strokeStyle=Q;let A=Math.min(n.head,X)-Math.PI/2;if(t.globalAlpha=.1+.87*n.end,t.beginPath(),t.arc(0,0,1400,0,X),t.stroke(),n.head>0&&(t.globalAlpha=.62+.35*n.end,t.beginPath(),t.arc(0,0,1400,-Math.PI/2,A),t.stroke()),t.globalAlpha=1,n.band>0){let B=Math.min(1,n.band/.65),L=1-B;t.save(),t.globalAlpha=Math.min(1,n.band/.1),t.translate(0,-140*L),t.rotate(7*Math.PI/180*L),t.scale(1+.14*L,1+.14*L),t.rotate(-Math.PI/4);let N=2300-4600*B;t.beginPath(),t.rect(N,-400,5e3,800),t.clip(),t.beginPath(),t.roundRect?t.roundRect(-2217,-295,4434,590,295):t.rect(-2217,-295,4434,590),t.fillStyle=Q,t.fill(),t.beginPath(),t.roundRect?t.roundRect(-2203,-281,4406,562,281):t.rect(-2203,-281,4406,562),t.fillStyle=Ve,t.fill(),t.restore()}let y=Math.max(6,489*n.eye[2]),g=(774400-y*y)/(2*y),w=y+g,p=Math.asin(880/w);t.save(),t.beginPath(),t.arc(0,g,w,-Math.PI/2-p,-Math.PI/2+p),t.arc(0,-g,w,Math.PI/2-p,Math.PI/2+p),t.closePath(),t.fillStyle=Q,t.fill(),t.clip();let E=340*n.eye[3];t.beginPath(),t.arc(n.eye[0],n.eye[1],E,0,X),t.fillStyle=lt,t.fill(),t.beginPath(),t.arc(n.eye[0],n.eye[1],E*.92,0,X),t.strokeStyle=Ve,t.lineWidth=E*.3,t.globalAlpha=.55,t.stroke(),t.globalAlpha=1,t.fillStyle=Q,t.beginPath(),t.arc(n.eye[0]-.36*E,n.eye[1]-.4*E,.2*E,0,X),t.fill(),t.restore()}}}var it=["uRes","uDpr","uCam","uCam2","uTime","uMouse","uHead","uEnd","uBand","uFrame","uHeat","uEye"];function ft(e,t){let a=null;try{a=e.getContext("webgl",{antialias:!1,alpha:!1,depth:!1,stencil:!1,premultipliedAlpha:!1,powerPreference:"high-performance",failIfMajorPerformanceCaveat:!t})}catch{a=null}if(!a)return null;if(!t){let s=a.getExtension("WEBGL_debug_renderer_info"),i=s?String(a.getParameter(s.UNMASKED_RENDERER_WEBGL)):"";if(/swiftshader|llvmpipe|software|basic render/i.test(i))return null}let o={},r=!1,f=1,n=()=>{let s=(v,A)=>{let y=a.createShader(v);return a.shaderSource(y,A),a.compileShader(y),!a.getShaderParameter(y,a.COMPILE_STATUS)&&!a.isContextLost()?(console.warn("glsl",a.getShaderInfoLog(y)),null):y},i=s(a.VERTEX_SHADER,_e),c=s(a.FRAGMENT_SHADER,We+$e);if(!i||!c)return!1;let u=a.createProgram();if(a.attachShader(u,i),a.attachShader(u,c),a.bindAttribLocation(u,0,"aP"),a.linkProgram(u),!a.getProgramParameter(u,a.LINK_STATUS)&&!a.isContextLost())return console.warn("glsl",a.getProgramInfoLog(u)),!1;a.useProgram(u),a.bindBuffer(a.ARRAY_BUFFER,a.createBuffer()),a.bufferData(a.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),a.STATIC_DRAW),a.enableVertexAttribArray(0),a.vertexAttribPointer(0,2,a.FLOAT,!1,0,0),o={};for(let v of it)o[v]=a.getUniformLocation(u,v);return a.viewport(0,0,e.width,e.height),!0};return n()?(e.addEventListener("webglcontextlost",s=>{s.preventDefault(),r=!0}),e.addEventListener("webglcontextrestored",()=>{r=!n()}),{ok:!0,kind:"gl",resize(s,i,c){f=s,e.width=Math.max(1,Math.round(s*c)),e.height=Math.max(1,Math.round(i*c)),a.viewport(0,0,e.width,e.height)},draw(s){if(r)return;let i=s.cam;a.uniform2f(o.uRes,e.width,e.height),a.uniform1f(o.uDpr,e.width/f),a.uniform3f(o.uCam,i.cx,i.cy,i.s),a.uniform3f(o.uCam2,i.ox,i.oy,i.phi),a.uniform1f(o.uTime,s.time),a.uniform2f(o.uMouse,s.mouse.x,s.mouse.y),a.uniform1f(o.uHead,s.head),a.uniform1f(o.uEnd,s.end),a.uniform1f(o.uBand,s.band),a.uniform1f(o.uFrame,s.frame),a.uniform1f(o.uHeat,s.heat),a.uniform4f(o.uEye,s.eye[0],s.eye[1],s.eye[2],s.eye[3]),a.drawArrays(a.TRIANGLES,0,3)}}):null}function Ye(e,t){let a=ft(e,t);if(a)return a;let o=e.cloneNode();return e.replaceWith(o),je(o)||{ok:!1}}var q=Math.PI/180,J=Math.PI*2,dt=[-3.5,3,-4,3.5,-3,4,-3.5,3],de=1400,R=dt.map((e,t)=>{let a=(22.5+45*t)*q;return{th:a,x:de*Math.sin(a),y:-de*Math.cos(a),tilt:e}}),ie=e=>e<0?0:e>1?1:e,T=e=>(e=ie(e),e*e*(3-2*e)),Ke=e=>e<.5?4*e*e*e:1-Math.pow(-2*e+2,3)/2,C=(e,t,a)=>e+(t-e)*a,U=[],fe=0,z=(e,t,a=-1)=>{U.push({k:e,a:fe,b:fe+t,i:a}),fe+=t};z("hero",.6);z("plonge",1);for(let e=0;e<8;e++)z("repos",1,e),e<7&&z("trajet",.7,e);z("recul",1.4);z("cadre",.8);z("fin",1);var Ze=fe,Ee=U.filter(e=>e.k==="repos"),Pe=U.find(e=>e.k==="recul"),Tt=U.find(e=>e.k==="cadre"),pe=U.find(e=>e.k==="fin"),H=(e,t,a,o,r,f)=>({cx:e,cy:t,s:a,ox:o,oy:r,phi:f});function ue(e,t,a){let o=Math.cos(e.phi),r=Math.sin(e.phi),f=t-e.cx,n=a-e.cy;return{x:e.ox+e.s*(o*f-r*n),y:e.oy+e.s*(r*f+o*n)}}function Qe(e,t,a){let o=Math.cos(e.phi),r=Math.sin(e.phi),f=(t-e.ox)/e.s,n=(a-e.oy)/e.s;return{x:e.cx+o*f+r*n,y:e.cy-r*f+o*n}}function me(e,t,a,o,r){let f=ue(a,e,t),n=ue(o,e,t),s=C(f.x,n.x,r),i=C(f.y,n.y,r),c=Math.exp(C(Math.log(a.s),Math.log(o.s),r)),u=C(a.phi,o.phi,r),v=C(a.ox,o.ox,r),A=C(a.oy,o.oy,r),y=Math.cos(u),g=Math.sin(u),w=(s-v)/c,p=(i-A)/c;return H(e-(y*w+g*p),t-(-g*w+y*p),c,v,A,u)}function Xe(e,t,a,o=360){let r=e>=760,f=Math.min(t*.8/560,e*.88/380,r?1.12:1);if(r){let s=Math.round(Math.min(460,.42*e)),i=Math.min(96,.065*e),c=Math.max(200,Math.min(.72*a,.9*e-s-i)),u=(e-c-i-s)/2;return{desk:r,sRest:f,hero:H(0,0,.8*a/3260,.64*e,a/2,0),fin:H(0,0,c/5900,u+c/2,a/2,0),carte:{x:Math.round(u+c+i),w:s},rest:{x:e/2,y:a/2}}}let n=Math.max(120,Math.min(.86*e,a-o-96));return{desk:r,sRest:f,hero:H(0,0,.92*e/3260,e/2,t*.33,0),fin:H(0,0,n/5900,e/2,66+n/2,0),rest:{x:e/2,y:t*.5+10}}}var Me=(e,t,a)=>{let o=R[t];return H(o.x,o.y,e.sRest*(1+.04*a),e.rest.x,e.rest.y,-o.tilt*.6*q)};function Je(e,t){let a=U[U.length-1];for(let n of U)if(e<n.b){a=n;break}let o=ie((e-a.a)/(a.b-a.a)),r={seg:a,p:o,head:0,end:0,band:0,frame:0,cam:null},f=n=>n+18*q;switch(a.k){case"hero":r.cam=t.hero;break;case"plonge":r.cam=me(R[0].x,R[0].y,t.hero,Me(t,0,0),T(o)),r.head=f(R[0].th)*T(o);break;case"repos":r.cam=Me(t,a.i,o),r.head=f(R[a.i].th);break;case"trajet":{let n=T(o),s=R[a.i].th+45*q*n,i=t.sRest*C(1.04,1,o)*(1-.35*Math.sin(Math.PI*o)),c=C(-R[a.i].tilt,-R[a.i+1].tilt,n)*.6*q;r.cam=H(de*Math.sin(s),-de*Math.cos(s),i,t.rest.x,t.rest.y,c),r.head=f(s);break}case"recul":r.cam=me(R[7].x,R[7].y,Me(t,7,1),t.fin,T(o)),r.head=C(f(R[7].th),J+.2,T(o/.7)),r.end=T((o-.4)/.6);break;case"cadre":r.cam={...t.fin,phi:-3*q*T((o-.4)/.6)},r.head=J+.2,r.end=1,r.band=ie(o/.5),r.frame=ie((o-.4)/.6);break;default:r.cam={...t.fin,s:t.fin.s*(1+.03*o),phi:-3*q},r.head=J+.2,r.end=1,r.band=1,r.frame=1}return r}var ee=(e,t)=>{e&&e.textContent!==t&&(e.textContent=t)},S=(e,t,a)=>{e&&e.classList.contains(t)!==!!a&&e.classList.toggle(t,!!a)},tt=e=>e<0?0:e>1?1:e,et=e=>(e=Math.round(e),`${Math.floor(e/60)}\xA0h\xA0${String(e%60).padStart(2,"0")}`),ut=e=>String(Math.round(e)).replace(/\B(?=(\d{3})+(?!\d))/g,"\xA0");function mt(e,t){let a=tt((t-.7)/2.2),o=a*a*180;S(e,"nb",t>=.5&&t<3.1),ee(e.querySelector("[data-ecran]"),et(300-o));let r=e.querySelector(".barre-j"),f=((300-o)/300).toFixed(3);return r.style.getPropertyValue("--v")!==f&&r.style.setProperty("--v",f),ee(e.querySelector("[data-focus]"),et(o)),S(e.querySelector(".etat"),"ok",t>=3.1),S(e.querySelector(".note"),"on",t>=3.4),t<3.5}function pt(e,t){let a=tt((t-.3)/2.6),o=3e4*(1-Math.pow(1-a,3));ee(e.querySelector("[data-pas]"),ut(o));for(let r of e.querySelectorAll(".statuts li"))S(r,"ok",o>=+r.dataset.seuil);return S(e.querySelector(".note"),"on",t>=3.1),t<3.2}function ht(e,t){for(let a of e.querySelectorAll(".classement li")){a.dataset.a==null&&(a.dataset.a=a.style.getPropertyValue("--rang").trim());let o=String(t?a.dataset.a:a.dataset.de);a.style.getPropertyValue("--rang").trim()!==o&&a.style.setProperty("--rang",o),ee(a.querySelector("b"),String(+o+1))}}function xt(e,t){return S(e.querySelector(".toi .barre"),"on",t>=.6),S(e.querySelector(".toi .ecrit"),"on",t>=1.2),ht(e,t>=2.2),t<2.3}function vt(e,t){let a=e.querySelector(".post");return S(a.querySelector(".coeur .trace"),"on",t>=1.4),S(a,"aime",t>=2.1),ee(a.querySelector("[data-jm]"),t>=2.1?"13":"12"),t<2.2}var he=e=>({tick:e,reset:t=>{e(t,0)},fin:t=>{e(t,99)}}),te={z1:he(mt),z3:he(pt),z6:he(xt),z7:he(vt)};var xe=document.documentElement,rt=new URLSearchParams(location.search),at=rt.has("hq"),F=e=>document.querySelector(e),ae=e=>[...document.querySelectorAll(e)];function ot(){xe.classList.add("calme");for(let e of ae(".z"))e.classList.add("on"),te[e.id]?.fin(e)}function yt(){for(let e of ae(".ecrit")){let t=e.textContent,a=document.createElement("span");a.setAttribute("aria-hidden","true");let o=0;for(let f of t){if(f===" "){a.append(" ");continue}let n=document.createElement("span");n.className="l",n.style.setProperty("--i",o++),n.textContent=f,a.append(n)}let r=document.createElement("span");r.className="sr",r.textContent=t,e.textContent="",e.append(r,a),e.style.setProperty("--n",o)}}function bt(){if(matchMedia("(prefers-reduced-motion: reduce)").matches||rt.has("calme"))return ot();let e=Ye(F("#gl"),at);if(!e.ok)return ot();yt(),xe.classList.add("vol"),xe.dataset.rendu=e.kind;let t=F("#vol"),a=F(".monde"),o=F(".hero"),r=F(".ombre"),f=F(".nav"),n=F(".fin-pos"),s=ae(".sonde"),i=document.createElement("div");i.className="repere",i.setAttribute("aria-hidden","true"),F("#beta")?.removeAttribute("id"),i.id="beta",t.append(i);let c=ae(".z"),u=c.map(l=>l.querySelector(".stk")),v=c.map(()=>!1),A=c.map(()=>null),y=c.map(()=>!1),g=0,w=0,p=0,E=1,B=0,L=1,N=null,Re="",G=Math.min(2,window.devicePixelRatio||1);function ve(){g=xe.clientWidth,w=s[0].offsetHeight||innerHeight,p=s[1].offsetHeight||innerHeight,E=.8*p,L=Math.round(Ze*E+p),t.style.setProperty("--h",L+"px"),B=t.getBoundingClientRect().top+scrollY,i.style.top=Math.round((pe.a+.5)*E)+"px",n.style.left=n.style.width="",N=Xe(g,w,p,n.offsetHeight),N.carte&&(n.style.left=N.carte.x+"px",n.style.width=N.carte.w+"px");let l=`${g}x${p}@${G}`;l!==Re&&(Re=l,e.resize(g,p,G)),k=null}let D=[],Ae=0;function nt(l,d){v[l]=!0;let x=c[l];x.classList.add("on"),te[x.id]&&(A[l]=d),u[l]&&D.push({i:l,t:d+600})}function we(l){v[l]=!1,A[l]=null;let d=c[l];d.classList.add("instant"),d.classList.remove("on");for(let x of d.querySelectorAll(".on"))x.classList.remove("on");u[l]?.classList.remove("colle"),te[d.id]?.reset(d),d.offsetWidth,d.classList.remove("instant");for(let x=D.length-1;x>=0;x--)D[x].i===l&&D.splice(x,1)}let O=null,oe=matchMedia("(hover: none)").matches;addEventListener("pointermove",l=>{l.pointerType==="mouse"&&(O={x:l.clientX,y:l.clientY},oe=!1)},{passive:!0});let k=null,P=0,Te=performance.now(),Y=0,qe=0,ke=-1,_=scrollY<5&&location.hash!=="#beta"?0:1,re=16,Ie=0,I={x:0,y:0},h={x:0,y:0,gx:0,gy:0,regard:0,cl:-1,prochain:performance.now()+2600},Ce=(l,d,x,M)=>d>l?Math.min(d,l+x/M):Math.max(d,l-x/.4),Se=0,ye=0;function Fe(l){requestAnimationFrame(Fe);let d=Math.min(.05,Math.max(0,(l-Te)/1e3));Te=l,Y+=d;let x=(scrollY-B)/E;P+=(x-P)*(1-Math.exp(-7*d)),Math.abs(x-P)<1e-4&&(P=x);let M=Je(P,N);M.band=Se=Ce(Se,M.band,d,.8),M.frame=ye=Ce(ye,M.frame,d,1.8);let b=M.cam;if(_<1){_=Math.min(1,_+d/2.2*(scrollY>5?4:1));let m={cx:0,cy:0,s:1.1*Math.min(g,p)/680,ox:g/2,oy:(N.desk?p:w)/2,phi:-8*q};b=me(0,0,m,b,Ke(_)),_>.5&&o.classList.add("pret")}let Be=!k||Math.abs(b.cx-k.cx)+Math.abs(b.cy-k.cy)>.01||Math.abs(b.s/k.s-1)>1e-5||Math.abs(b.phi-k.phi)>1e-6||b.ox!==k.ox||b.oy!==k.oy;k=b,Be&&(qe=l+150),a.classList.toggle("bouge",l<qe);let Le=1-T((M.frame-.35)/.35),st=P>=Pe.a+.2;for(let m=0;m<8;m++){let $=R[m],ce=c[m],V=ue(b,$.x,$.y),le=b.s*340,j=Le>.001&&V.x>-le&&V.x<g+le&&V.y>-le&&V.y<p+le;j&&(Be||!y[m])&&(ce.style.transform=`translate3d(${(V.x-190).toFixed(2)}px,${(V.y-280).toFixed(2)}px,0) rotate(${(b.phi/q+$.tilt).toFixed(3)}deg) scale(${b.s.toFixed(5)})`),j!==y[m]&&(y[m]=j,ce.classList.toggle("vu",j));let Ge=Ee[m],Oe=st||P>=Ge.a-.25&&P<=Ge.b+.25;Oe&&!v[m]?nt(m,l):!Oe&&v[m]&&!j&&we(m),A[m]!==null&&j&&te[ce.id].tick(ce,(l-A[m])/1e3)===!1&&(A[m]=null)}let Ne=Le.toFixed(3);if(a.style.opacity!==Ne&&(a.style.opacity=Ne),D.length&&l>=Ae&&l>=D[0].t){let{i:m}=D.shift();v[m]&&(u[m].classList.add("colle"),Ae=l+(P>=Pe.a?250:700))}let ne=+(1-T((P-.1)/.5)).toFixed(3);ne!==ke&&(ke=ne,o.style.opacity=r.style.opacity=ne,o.style.visibility=ne<.01?"hidden":""),f.classList.toggle("vu",P>.6),n.classList.toggle("vu",ye>.4);let W=M.seg.k,K,Z;if(W==="repos"||W==="trajet"||W==="plonge"&&M.p>.4)K=b.cx,Z=b.cy;else if(!oe&&O){let m=Qe(b,O.x,O.y);K=m.x,Z=m.y}else{if(l>h.regard){h.regard=l+1300+Math.random()*2400;let m=Math.random()*J,$=Math.random()<.35?0:900+Math.random()*2e3;h.gx=Math.cos(m)*$,h.gy=Math.sin(m)*$}K=h.gx,Z=h.gy}let ge=Math.hypot(K,Z)||1,Ue=Math.min(1,ge/2500),De=1-Math.exp(-10*d);h.x+=(K/ge*Ue*300-h.x)*De,h.y+=(Z/ge*Ue*90-h.y)*De;let He=1;if(h.cl<0&&(W==="hero"||W==="cadre"||W==="fin")&&l>h.prochain&&(h.cl=l),h.cl>=0){let m=(l-h.cl)/180;m>=1?(h.cl=-1,h.prochain=l+4e3+Math.random()*3e3):He=1-.92*Math.sin(Math.PI*m)}let se=O&&!oe?O:oe?{x:g*(.5+.3*Math.sin(Y*.23)),y:p*(.4+.22*Math.sin(Y*.17+1))}:{x:g*.7,y:p*.35};!I.x&&!I.y&&(I.x=se.x,I.y=se.y);let ze=1-Math.exp(-3.7*d);I.x+=(se.x-I.x)*ze,I.y+=(se.y-I.y)*ze,!(scrollY>=B+L)&&(e.draw({cam:b,time:Y,mouse:I,head:M.head,end:M.end,band:M.band,frame:M.frame,heat:1,eye:[h.x,h.y,He,1+.03*Math.sin(Y*.9)]}),!at&&d>0&&(re+=(d*1e3-re)*.05,++Ie>90&&G>1&&re>(G>1.25?24:30)&&(G=G>1.25?1.25:1,Ie=0,re=16,ve())))}let be=(l,d=!0)=>scrollTo({top:B+l*E,behavior:d?"smooth":"auto"});for(let l of ae('a[href="#beta"]'))l.addEventListener("click",d=>{d.preventDefault(),be(pe.a+.5)});F(".nav .mot")?.addEventListener("click",l=>{l.preventDefault(),scrollTo({top:0,behavior:"smooth"})}),c.forEach((l,d)=>l.addEventListener("focusin",()=>{let x=Ee[d].a+.5;Math.abs(P-x)>.3&&be(x,!1)})),addEventListener("resize",ve),ve(),c.forEach((l,d)=>we(d)),location.hash==="#beta"&&be(pe.a+.5,!1),P=(scrollY-B)/E,_>=1&&o.classList.add("pret"),Fe(performance.now())}bt();})();
