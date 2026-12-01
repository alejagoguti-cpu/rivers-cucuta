var po=Object.defineProperty;var vo=(e,t,o)=>t in e?po(e,t,{enumerable:!0,configurable:!0,writable:!0,value:o}):e[t]=o;var b=(e,t,o)=>vo(e,typeof t!="symbol"?t+"":t,o);import{C as m,a as Je,T as ut,M as O,b as be,c as Se,H as go,P as ht,d as Pe,L as Jt,U as f,V as Q,e as ze,f as Qe,g as mt,h as ft,i as qe,j as yo,S as ce,I as Kt,k as xo,l as wo,m as ue,n as Ye,R as bo,o as $t,A as Ke,p as Co,q as Ht,J as Qt,r as ko,s as So,t as To,u as zo,v as Mo,w as Eo,x as Ao,y as Po,z as Lo}from"./cesium-Dvd0rG-U.js";(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))a(i);new MutationObserver(i=>{for(const s of i)if(s.type==="childList")for(const l of s.addedNodes)l.tagName==="LINK"&&l.rel==="modulepreload"&&a(l)}).observe(document,{childList:!0,subtree:!0});function o(i){const s={};return i.integrity&&(s.integrity=i.integrity),i.referrerPolicy&&(s.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?s.credentials="include":i.crossOrigin==="anonymous"?s.credentials="omit":s.credentials="same-origin",s}function a(i){if(i.ep)return;i.ep=!0;const s=o(i);fetch(i.href,s)}})();const it="/rivers-cucuta/",Io=it.endsWith("/")?it:it+"/",Fo=Io+"cesium/";window.CESIUM_BASE_URL=Fo;const _o=316.24,Nt=[[-50.689,-23.984],[-48.237,-20.448],[-45.458,-16.498],[-42.083,-11.638],[-40.147,-9.015],[-33.162,.792],[-30.785,4.228],[-28.168,7.995],[-27.272,9.321],[-24.712,12.868],[-12.676,29.775],[-10.697,32.669],[-5.263,40.486],[-3.136,43.46],[.816,40.666],[5.501,37.457],[23.324,24.978],[24.427,24.148],[26.682,22.594],[30.108,19.791],[31.356,18.756],[29.383,14.272],[28.497,10.452],[27.998,8.577],[27.462,5.469],[26.385,1.663],[26.232,.524],[25.198,-2.734],[24.891,-4.595],[24.089,-7.576],[23.927,-9.801],[24.363,-11.681],[24.269,-12.059],[23.971,-14.048],[21.581,-17.923],[20.88,-19.034],[19.539,-22.204],[19.006,-23.157],[17.914,-26.684],[16.911,-28.648],[16.262,-30.802],[9.471,-35.236],[5.461,-37.406],[-4.084,-47.225],[-9.187,-54.197],[-12.826,-57.124],[-15.103,-57.41],[-28.025,-47.943],[-35.775,-42.574],[-35.601,-40.884]],Me={longitude:-72.488668,latitude:7.880597,height:_o},Ne={lote:{name:"Rivers Mall",e:-8,n:-4,u:6}},Ce={general:{place:"lote",range:1300,pitch:-.5,heading:.35},aerial:{place:"lote",range:420,pitch:-.95,heading:0},lote:{place:"lote",range:260,pitch:-.42,heading:.55}},Ee={secciones:"secciones/",googleTiles:"https://tile.googleapis.com/v1/3dtiles/root.json?key=AIzaSyCF2MXjc0DYRFrHk7j_BCyxVpWOdYqDIC4",ionToken:"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJub25jZSI6ImF2ZnN2RnJVaUNyUzJBMUUiLCJqdGkiOiJjY2I2YjZkYy00MzVlLTRkN2QtOWE1OC1kYjc3ODgxNTIwZTMiLCJpZCI6NTE4MTQ4LCJzdWIiOiJhbGVqYW5kcmFnb21lemciLCJpc3MiOiJodHRwczovL2FwaS5jZXNpdW0uY29tIiwiYXVkIjoiVW50aXRsZWQiLCJpYXQiOjE3OTQxMDYyMjF9.ZiqV9XpE9kYg8-lutOYpMnZxhtiKBPlZHpv2Eg983ts",imageryAssetId:2},Ho=e=>e<.5?4*e*e*e:1-Math.pow(-2*e+2,3)/2,Rt=-1.5533,Dt=-.012,No=4200,Ro=6,Ot=1.7;class Do{constructor(t){b(this,"viewer");b(this,"canvas");b(this,"pivot",new m);b(this,"heading",.5);b(this,"pitch",-.6);b(this,"range",1200);b(this,"targetPivot",new m);b(this,"targetHeading",.5);b(this,"targetPitch",-.6);b(this,"targetRange",1200);b(this,"damping",9);b(this,"drag",null);b(this,"pointers",new Map);b(this,"pinch",null);b(this,"lastTap",0);b(this,"keys",new Set);b(this,"tween",null);b(this,"fov",Je.toRadians(48));b(this,"walking",!1);b(this,"eye",new m);b(this,"eyeTarget",new m);b(this,"wHeading",0);b(this,"wPitch",0);b(this,"wHeadingT",0);b(this,"wPitchT",0);b(this,"onPick",null);b(this,"onModeChange",null);b(this,"groundHeight",null);this.viewer=t,this.canvas=t.scene.canvas,t.scene.screenSpaceCameraController.enableInputs=!1,this.bind()}get isWalking(){return this.walking}get state(){return{heading:this.targetHeading,pitch:this.targetPitch,range:this.targetRange,pivot:m.clone(this.targetPivot)}}setPivot(t,o=!0){if(o){const a=m.clone(this.viewer.camera.positionWC),i=m.subtract(a,t,new m),s=m.magnitude(i),l=ut.eastNorthUpToFixedFrame(t),h=O.inverseTransformation(l,new O),u=O.multiplyByPointAsVector(h,i,new m);if(s>1){const v=-Math.asin(Math.max(-1,Math.min(1,u.z/s)));if(v<Dt&&v>Rt){let w=Math.atan2(-u.x,-u.y);for(;w-this.heading>Math.PI;)w-=Math.PI*2;for(;w-this.heading<-Math.PI;)w+=Math.PI*2;this.heading=this.targetHeading=w,this.pitch=this.targetPitch=v,this.range=this.targetRange=this.clamp(s),m.clone(t,this.pivot)}}}this.targetPivot=m.clone(t),this.tween=null}bind(){const t=this.canvas;t.style.touchAction="none",t.addEventListener("pointerdown",a=>{if(t.setPointerCapture(a.pointerId),this.pointers.set(a.pointerId,{x:a.offsetX,y:a.offsetY}),this.pointers.size===2){const[i,s]=[...this.pointers.values()];this.pinch={distance:Math.hypot(i.x-s.x,i.y-s.y),range:this.targetRange,cx:(i.x+s.x)/2,cy:(i.y+s.y)/2},this.drag=null;return}a.button===2||a.button===1||a.shiftKey?this.drag={id:a.pointerId,x:a.offsetX,y:a.offsetY,mode:"pan",moved:!1}:a.button===0&&(this.drag={id:a.pointerId,x:a.offsetX,y:a.offsetY,mode:"orbit",moved:!1}),this.tween=null}),t.addEventListener("pointermove",a=>{if(!this.pointers.has(a.pointerId))return;if(this.pointers.set(a.pointerId,{x:a.offsetX,y:a.offsetY}),this.pointers.size===2&&this.pinch){const[l,h]=[...this.pointers.values()],u=Math.hypot(l.x-h.x,l.y-h.y),v=(l.x+h.x)/2,w=(l.y+h.y)/2;this.walking?this.walk((this.pinch.cy-w)*.06,0):(u>0&&this.pinch.distance>0&&(this.targetRange=this.clamp(this.pinch.range*this.pinch.distance/u)),this.pan(this.pinch.cx-v,w-this.pinch.cy)),this.pinch.cx=v,this.pinch.cy=w;return}if(!this.drag||a.pointerId!==this.drag.id)return;const i=a.offsetX-this.drag.x,s=a.offsetY-this.drag.y;this.drag.x=a.offsetX,this.drag.y=a.offsetY,Math.abs(i)+Math.abs(s)>1.5&&(this.drag.moved=!0),this.tween=null,this.walking?this.drag.mode==="orbit"?(this.wHeadingT-=i*.0032,this.wPitchT=Math.max(-1.2,Math.min(1.2,this.wPitchT+s*.0028))):this.walk(s*.05,-i*.05):this.drag.mode==="orbit"?(this.targetHeading-=i*.0042,this.targetPitch=this.clampPitch(this.targetPitch-s*.0034)):this.pan(-i,s)});const o=a=>{if(this.pointers.delete(a.pointerId),this.pointers.size<2&&(this.pinch=null),this.drag&&a.pointerId===this.drag.id){const i=!this.drag.moved&&this.drag.mode==="orbit";if(this.drag=null,i&&a.type==="pointerup"){const s=new be(a.offsetX,a.offsetY),l=performance.now();if(a.pointerType!=="mouse"&&l-this.lastTap<320){this.lastTap=0,this.focusAt(s);return}this.lastTap=l;const h=this.pickWorld(s);h&&!this.walking&&this.setPivot(h,!0),this.onPick?.(h)}}};t.addEventListener("pointerup",o),t.addEventListener("pointercancel",o),t.addEventListener("contextmenu",a=>a.preventDefault()),t.addEventListener("wheel",a=>{a.preventDefault(),this.tween=null;const i=a.deltaMode===1?16:a.deltaMode===2?100:1,s=a.deltaY*i;if(this.walking){this.walk(-s*.02,0);return}const l=Math.exp(Math.max(-.45,Math.min(.45,s*.0016))),h=this.pickWorld(new be(a.offsetX,a.offsetY)),u=this.clamp(this.targetRange*l);if(h&&l<1){const v=Math.min(.45,(this.targetRange-u)/this.targetRange)*.8,w=m.subtract(h,this.targetPivot,new m),g=m.magnitude(w);if(g>1){const k=Math.min(g,this.targetRange)*v/g;m.add(this.targetPivot,m.multiplyByScalar(w,k,w),this.targetPivot)}}this.targetRange=u},{passive:!1}),t.addEventListener("dblclick",a=>{a.preventDefault(),this.focusAt(new be(a.offsetX,a.offsetY))}),addEventListener("keydown",a=>{a.target instanceof HTMLInputElement||(this.keys.add(a.code),["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Space","PageUp","PageDown"].includes(a.code)&&a.preventDefault())}),addEventListener("keyup",a=>this.keys.delete(a.code)),addEventListener("blur",()=>this.keys.clear())}clamp(t,o=Ro,a=No){return Math.max(o,Math.min(a,t))}clampPitch(t){return Math.max(Rt,Math.min(Dt,t))}moveHorizontal(t,o,a,i){const s=ut.eastNorthUpToFixedFrame(t),l=new m(Math.sin(o)*a+Math.cos(o)*i,Math.cos(o)*a-Math.sin(o)*i,0);O.multiplyByPoint(s,l,t)}pan(t,o){const a=this.canvas.clientHeight||1,i=2*this.range*Math.tan(this.fov/2)/a,s=Math.max(.35,Math.sin(-this.pitch));this.moveHorizontal(this.targetPivot,this.heading,o*i/s,t*i),this.tween=null}walk(t,o){this.moveHorizontal(this.eyeTarget,this.wHeading,t,o),this.snapEye()}snapEye(){const t=Se.fromCartesian(this.eyeTarget),o=this.groundHeight?.(t);o!==void 0&&Number.isFinite(o)&&(t.height=o+Ot,Se.toCartesian(t,void 0,this.eyeTarget))}pickWorld(t){const o=this.viewer.scene;let a;if(o.pickPositionSupported&&o.pick(t,4,4)&&(a=o.pickPosition(t)),!a){const i=o.camera.getPickRay(t);i&&(a=o.globe.pick(i,o)??void 0)}return a??null}focusAt(t){const o=this.pickWorld(t);if(o){if(this.walking){m.clone(o,this.eyeTarget),this.snapEye();return}this.flyTo({pivot:o,heading:this.targetHeading,pitch:Math.min(this.targetPitch,-.3),range:this.clamp(Math.max(70,this.targetRange*.42),50,420)},1.6)}}flyTo(t,o=2){this.walking&&this.exitWalk(!1);const a={pivot:t.pivot??m.clone(this.targetPivot),heading:t.heading??this.targetHeading,pitch:t.pitch??this.targetPitch,range:t.range??this.targetRange};let i=a.heading;for(;i-this.targetHeading>Math.PI;)i-=Math.PI*2;for(;i-this.targetHeading<-Math.PI;)i+=Math.PI*2;if(a.heading=i,o<=.02){this.tween=null,this.targetPivot=m.clone(a.pivot),this.pivot=m.clone(a.pivot),this.heading=this.targetHeading=a.heading,this.pitch=this.targetPitch=a.pitch,this.range=this.targetRange=a.range;return}this.tween={from:{pivot:m.clone(this.targetPivot),heading:this.targetHeading,pitch:this.targetPitch,range:this.targetRange},to:a,start:performance.now(),duration:o*1e3}}enterWalk(t){m.clone(t??this.targetPivot,this.eyeTarget),this.snapEye(),m.clone(this.viewer.camera.positionWC,this.eye),this.wHeading=this.wHeadingT=this.heading,this.wPitch=this.pitch,this.wPitchT=0,this.walking=!0,this.tween=null,this.onModeChange?.(!0)}exitWalk(t=!0){if(!this.walking)return;this.walking=!1;const o=Se.fromCartesian(this.eyeTarget);o.height-=Ot-1;const a=Se.toCartesian(o);this.pivot=m.clone(a),this.targetPivot=a,this.heading=this.targetHeading=this.wHeading,this.pitch=-.05,this.range=8,t?this.onModeChange?.(!1):this.onModeChange?.(!1)}updateKeys(t){if(!this.keys.size)return;const o=this.keys,a=o.has("ShiftLeft")||o.has("ShiftRight")?3:1;let i=0,s=0;(o.has("KeyW")||o.has("ArrowUp"))&&(i+=1),(o.has("KeyS")||o.has("ArrowDown"))&&(i-=1),(o.has("KeyD")||o.has("ArrowRight"))&&(s+=1),(o.has("KeyA")||o.has("ArrowLeft"))&&(s-=1);let l=0;if(o.has("KeyQ")&&(l+=1),o.has("KeyE")&&(l-=1),this.walking){l&&(this.wHeadingT-=l*1.2*t),(i||s)&&this.walk(i*4.2*a*t,s*3.4*a*t);return}if(l&&(this.targetHeading+=l*.9*t,this.tween=null),(o.has("PageUp")||o.has("Equal")||o.has("NumpadAdd"))&&(this.targetRange=this.clamp(this.targetRange*(1-.9*t))),(o.has("PageDown")||o.has("Minus")||o.has("NumpadSubtract"))&&(this.targetRange=this.clamp(this.targetRange*(1+.9*t))),o.has("KeyR")&&(this.targetPitch=this.clampPitch(this.targetPitch-.7*t)),o.has("KeyF")&&(this.targetPitch=this.clampPitch(this.targetPitch+.7*t)),!i&&!s)return;const h=Math.max(8,this.range*.6)*a*t;this.moveHorizontal(this.targetPivot,this.heading,i*h,s*h),this.tween=null}update(t){this.updateKeys(t);const o=1-Math.exp(-this.damping*t);if(this.walking){m.lerp(this.eye,this.eyeTarget,1-Math.exp(-5*t),this.eye),this.wHeading+=(this.wHeadingT-this.wHeading)*o,this.wPitch+=(this.wPitchT-this.wPitch)*o,this.viewer.camera.setView({destination:this.eye,orientation:{heading:this.wHeading,pitch:this.wPitch,roll:0}});return}if(this.tween){const a=Math.min(1,(performance.now()-this.tween.start)/this.tween.duration),i=Ho(a),{from:s,to:l}=this.tween;m.lerp(s.pivot,l.pivot,i,this.targetPivot),this.targetHeading=s.heading+(l.heading-s.heading)*i,this.targetPitch=s.pitch+(l.pitch-s.pitch)*i,this.targetRange=Math.exp(Math.log(s.range)+(Math.log(l.range)-Math.log(s.range))*i),a>=1&&(this.tween=null)}this.heading+=(this.targetHeading-this.heading)*o,this.pitch+=(this.targetPitch-this.pitch)*o,this.range=Math.exp(Math.log(this.range)+(Math.log(this.targetRange)-Math.log(this.range))*o),m.lerp(this.pivot,this.targetPivot,o,this.pivot),this.viewer.camera.lookAt(this.pivot,new go(this.heading,this.pitch,this.range)),this.viewer.camera.lookAtTransform(O.IDENTITY)}}function Oo(){return new Qe({typedArray:new Uint8Array([128,128,128,255]),width:1,height:1})}const eo=()=>({uAerial:{type:f.SAMPLER_2D,value:Oo()},uAerialRect:{type:f.VEC4,value:new ze(-1e3,-1e3,1e3,1e3)},uAerialOn:{type:f.FLOAT,value:0}}),to=`
  vec3 hlfAerial(vec2 en) {
    vec2 uv = (en - uAerialRect.xy) / (uAerialRect.zw - uAerialRect.xy);
    return czm_srgbToLinear(texture(uAerial, clamp(uv, 0.001, 0.999)).rgb);
  }
`,Ue=`
  vec3 hlfHazeColor(float night, float tarde) {
    vec3 day = vec3(0.66, 0.75, 0.86);
    // tarde bogotana: bruma andina limpia, ligeramente fría en la distancia
    vec3 sunset = vec3(0.66, 0.69, 0.76);
    vec3 nite = vec3(0.03, 0.05, 0.10);
    return mix(mix(day, sunset, tarde), nite, night);
  }
  float hlfHaze(float d, float startD, float amt) {
    return (1.0 - exp(-max(0.0, d - startD) * 0.00015)) * amt;
  }
  // Luz indirecta hemisférica (estilo Lumen SkyLight): cielo frío arriba, rebote cálido abajo
  vec3 hlfSkyFill(vec3 nEC, vec3 upEC, float night, float tarde) {
    float hemi = dot(normalize(nEC), normalize(upEC)) * 0.5 + 0.5;
    vec3 groundDay = vec3(0.46, 0.41, 0.36);
    vec3 skyDay = vec3(0.56, 0.74, 0.98);
    // en la tarde de Bogotá las sombras conservan el azul frío del cielo de montaña
    vec3 groundSunset = vec3(0.44, 0.40, 0.38);
    vec3 skySunset = vec3(0.54, 0.68, 0.90);
    vec3 dayFill = mix(mix(groundDay, skyDay, hemi), mix(groundSunset, skySunset, hemi), tarde);
    vec3 nightFill = mix(vec3(0.04, 0.05, 0.09), vec3(0.08, 0.12, 0.22), hemi);
    return mix(dayFill, nightFill, night);
  }
`;function Uo(){return new Pe({uniforms:{uNight:{type:f.FLOAT,value:0},uTarde:{type:f.FLOAT,value:0},uSkyFill:{type:f.FLOAT,value:.24},uHazeAmount:{type:f.FLOAT,value:.08},uHazeStart:{type:f.FLOAT,value:1200},uHotelPisos:{type:f.FLOAT,value:99},uRevitBox:{type:f.VEC4,value:new ze(0,0,0,0)},uLean:{type:f.VEC2,value:new be(0,0)},...eo()},varyings:{vPosM:Q.VEC3,vUpEC:Q.VEC3},vertexShaderText:`
      void vertexMain(VertexInput vsInput, inout czm_modelVertexOutput vsOutput) {
        vPosM = vsInput.attributes.positionMC;
        vUpEC = normalize((czm_modelView * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
      }
    `,fragmentShaderText:Ue+to+`
      float h21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vnoise(vec2 p) {
        vec2 i = floor(p); vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y);
      }
      float box(vec2 f, vec2 lo, vec2 hi, vec2 aa) {
        vec2 a = smoothstep(lo - aa, lo + aa, f);
        vec2 b = 1.0 - smoothstep(hi - aa, hi + aa, f);
        return a.x * a.y * b.x * b.y;
      }

      void fragmentMain(FragmentInput fsInput, inout czm_modelMaterial material) {
        vec4 vc = fsInput.attributes.color_0;
        vec2 uv = fsInput.attributes.texCoord_0;
        float rnd = vc.r;
        float rnd2 = vc.a;
        float pisos = max(1.0, floor(vc.g * 32.0 + 0.5));
        float tipo = vc.b;
        float dist = length(fsInput.attributes.positionEC);
        float near = 1.0 - smoothstep(120.0, 420.0, dist);     // 1 cerca, 0 lejos

        vec3 col;
        float rough = 0.88;
        vec3 spec = vec3(0.04);
        vec3 emis = vec3(0.0);
        float occ = 1.0;

        // hotel en construcción: cubiertas y aleros solo cuando ya subieron todos los pisos
        if (uHotelPisos < 98.0 && tipo > 0.3 && tipo < 0.95) discard;
        if (uRevitBox.z > uRevitBox.x && tipo > 0.06 && tipo < 0.95) {
          vec2 enR = vec2(vPosM.x, -vPosM.z);
          if (enR.x > uRevitBox.x && enR.x < uRevitBox.z && enR.y > uRevitBox.y && enR.y < uRevitBox.w) discard;
        }

        if (tipo > 0.9) {
          /* ---------- cubierta plana: gris claro, como la losa real vista desde el aire ---------- */
          vec3 losa = mix(vec3(0.66, 0.64, 0.59), vec3(0.78, 0.76, 0.71), rnd2);
          vec3 manto = mix(vec3(0.56, 0.55, 0.52), vec3(0.66, 0.64, 0.60), rnd);
          vec3 barro = mix(vec3(0.62, 0.42, 0.33), vec3(0.70, 0.49, 0.38), rnd2);
          col = mix(losa, manto, step(0.62, fract(rnd * 7.31)));
          float esTeja = step(pisos, 2.5) * step(0.55, fract(rnd * 3.17));
          col = mix(col, barro, esTeja);
          col *= 0.90 + 0.16 * vnoise(uv * 0.3);
          if (near > 0.0) {
            float junta = smoothstep(0.03, 0.0, abs(fract(uv.x / 6.0 + rnd) - 0.5) - 0.47) * (1.0 - esTeja);
            float hilada = smoothstep(0.0, 0.5, abs(fract((uv.x * (0.3 + rnd2) + uv.y) * 3.2) - 0.5));
            col *= 1.0 - near * (0.10 * junta + 0.14 * esTeja * (1.0 - hilada));
            col *= 1.0 - near * 0.06 * (vnoise(uv * 3.1) - 0.5);
          }
          if (uAerialOn > 0.5) {
            vec3 foto = hlfAerial(uv + uLean * pisos * 3.0);
            float fotoLum = dot(foto, vec3(0.3333));
            col = mix(col, foto * 1.02, 0.85 * smoothstep(0.02, 0.06, fotoLum));   // la cubierta es la real fotografiada
          }
        } else if (tipo > 0.65) {
          /* ---------- alero ---------- */
          col = vec3(0.74, 0.71, 0.66);
        } else if (tipo > 0.3) {
          /* ---------- teja de barro del hotel ---------- */
          vec2 t = uv * vec2(3.0, 2.6);                 // ~33 cm de canal, ~38 cm de hilada
          vec3 a = vec3(0.63, 0.40, 0.30), b = vec3(0.72, 0.49, 0.37), c = vec3(0.54, 0.34, 0.27);
          col = mix(a, b, vnoise(vPosM.xz * 0.35));
          if (near > 0.0) {
            float canal = abs(fract(t.x) - 0.5) * 2.0;
            float id = h21(floor(t));
            vec3 fino = mix(a, b, id);
            fino = mix(fino, c, smoothstep(0.78, 1.0, h21(floor(t) + 7.3)));
            fino *= 0.70 + 0.30 * (1.0 - canal * canal);
            fino *= 0.88 + 0.12 * smoothstep(0.0, 0.12, fract(t.y));
            col = mix(col * 0.9, fino, near);
          } else col *= 0.9;
          if (uAerialOn > 0.5) {
            // el color lo pone la cubierta real fotografiada; la teja modelada aporta el relieve
            vec3 foto = hlfAerial(vec2(vPosM.x, -vPosM.z) + uLean * 21.0);
            float lum = dot(col, vec3(0.3333)) / 0.42;
            col = mix(col, foto * mix(1.0, lum, 0.55 * near), 0.9);
          }
          rough = 0.86;
        } else {
          /* ---------- muro ---------- */
          float torre = step(8.5, pisos);
          float sel = fract(rnd * 5.37);
          float hotel = step(0.06, tipo);
          vec3 ladrillo = mix(vec3(0.56, 0.31, 0.22), vec3(0.65, 0.39, 0.28), rnd2);
          vec3 ladrOsc = mix(vec3(0.44, 0.26, 0.20), vec3(0.51, 0.31, 0.24), rnd2);
          vec3 panete = mix(vec3(0.80, 0.79, 0.75), vec3(0.89, 0.88, 0.85), rnd2);
          vec3 concreto = mix(vec3(0.62, 0.62, 0.60), vec3(0.72, 0.71, 0.69), rnd2);
          vec3 arena = mix(vec3(0.74, 0.69, 0.60), vec3(0.80, 0.76, 0.68), rnd2);
          // Cúcuta: pañete pintado (blanco, marfil, pasteles cálidos), poco ladrillo a la vista
          vec3 marfil = mix(vec3(0.86, 0.82, 0.72), vec3(0.92, 0.88, 0.79), rnd2);
          vec3 pastel = mix(vec3(0.85, 0.74, 0.60), vec3(0.78, 0.82, 0.80), fract(rnd2 * 3.7));
          vec3 wall = panete;
          float esLadrillo = 0.0;
          if (sel > 0.42) { wall = marfil; }
          if (sel > 0.62) { wall = arena; }
          if (sel > 0.74) { wall = concreto; }
          if (sel > 0.83) { wall = pastel; }
          if (sel > 0.91) { wall = ladrillo; esLadrillo = 1.0; }
          if (hotel > 0.5) { wall = vec3(0.60, 0.34, 0.24); esLadrillo = 1.0; }   // Hotel La Fontana: ladrillo a la vista
          float cortina = torre * step(0.72, rnd2) * (1.0 - hotel);     // algunas torres con muro cortina

          float v = uv.y;
          if (hotel > 0.5 && v > uHotelPisos) discard;          // pisos que aún no se han apilado
          vec2 f = vec2(fract(uv.x), fract(v));
          vec2 aa = clamp(fwidth(vec2(uv.x, v)) * 1.2, vec2(0.004), vec2(0.5));

          float enCuerpo = step(0.0, v) * (1.0 - step(pisos, v));
          float bajo = step(0.0, v) * (1.0 - step(1.0, v));
          float zocalo = 1.0 - step(0.0, v);
          float remate = step(pisos, v);

          float ww = mix(0.46, 0.72, fract(rnd * 9.7));
          float wh0 = mix(0.28, 0.38, fract(rnd * 3.3));
          float wh1 = mix(0.80, 0.90, fract(rnd * 6.1));
          ww = mix(ww, 0.92, cortina); wh0 = mix(wh0, 0.08, cortina); wh1 = mix(wh1, 0.96, cortina);
          float hotelUltimo = hotel * step(pisos - 1.05, v) * enCuerpo;
          if (hotel > 0.5) {
            ww = mix(0.50, 0.96, hotelUltimo);
            wh0 = mix(0.32, 0.24, hotelUltimo);
            wh1 = mix(0.86, 0.88, hotelUltimo);
          }
          float local = bajo * step(3.5, pisos);
          ww = mix(ww, 0.78, local * (1.0 - hotel) + local * hotel * 0.85);
          wh0 = mix(wh0, 0.06, local);
          wh1 = mix(wh1, 0.84, local);

          vec2 lo = vec2(0.5 - ww * 0.5, wh0), hi = vec2(0.5 + ww * 0.5, wh1);
          float vano = box(f, lo, hi, aa) * enCuerpo;

          col = wall * (0.93 + 0.12 * vnoise(vec2(uv.x * 1.7, v * 1.5) + rnd * 40.0));
          // placa de entrepiso
          float placa = (1.0 - smoothstep(0.0, 0.035 + aa.y, f.y)) * enCuerpo * step(0.5, v);
          col = mix(col, mix(concreto, panete, 0.5), placa * mix(0.7, mix(0.2, 0.42, hotel), esLadrillo * (1.0 - torre)));
          col = mix(col, vec3(0.46, 0.46, 0.45), zocalo);
          col = mix(col, mix(wall, concreto, 0.5) * 1.03, remate * 0.7);
          // Franja blanca característica bajo la teja en el último piso del Hotel La Fontana
          col = mix(col, vec3(0.90, 0.90, 0.88), hotelUltimo);

          vec3 cMarco = mix(vec3(0.30, 0.31, 0.32), vec3(0.88, 0.88, 0.86), max(hotel, step(0.5, fract(rnd * 13.7))));
          // vidrio: gris azulado suave, sin contraste duro
          vec3 tinte = mix(vec3(0.30, 0.32, 0.33), vec3(0.27, 0.30, 0.30), fract(rnd * 2.9));
          tinte = mix(tinte, vec3(0.40, 0.44, 0.47), cortina);
          vec3 vidrio = tinte;
          vec2 celda = vec2(floor(uv.x), floor(v));
          float wid = h21(celda + rnd * 91.0);
          float parte = 0.0;
          float tela = 0.0;

          // sombra de dintel / nicho dentro del vano para dar profundidad 3D
          float dintel = smoothstep(hi.y - 0.15, hi.y, f.y) * vano * (1.0 - cortina * 0.5);
          float jamba = smoothstep(lo.x + 0.08, lo.x, f.x) * vano * (1.0 - cortina * 0.5);
          float nicho = max(dintel * 0.55, jamba * 0.35);

          if (near > 0.0) {
            vec3 viewDir = normalize(-fsInput.attributes.positionEC);
            vec3 nEC = normalize(material.normalEC);
            float fres = pow(1.0 - clamp(abs(dot(nEC, viewDir)), 0.0, 1.0), 4.0);
            // hiladas de ladrillo
            vec2 wp = vec2(uv.x * 3.3, v * 3.0);
            float cerca = (1.0 - smoothstep(0.004, 0.022, fwidth(wp.y))) * esLadrillo;
            if (cerca > 0.0) {
              float hil = fract(wp.y / 0.075);
              float trab = fract(wp.x / 0.25 + step(1.0, mod(floor(wp.y / 0.075), 2.0)) * 0.5);
              float junta = max(1.0 - smoothstep(0.0, 0.16, hil), 1.0 - smoothstep(0.0, 0.06, trab));
              col = mix(col, col * vec3(0.84, 0.83, 0.82), junta * cerca * 0.85);
              col *= mix(1.0, 0.92 + 0.16 * h21(floor(vec2(wp.x / 0.25, wp.y / 0.075))), cerca);
            }
            // marco y parteluces
            float marco = box(f, lo - vec2(0.024, 0.032), hi + vec2(0.024, 0.032), aa) * enCuerpo - vano;
            col = mix(col, cMarco, clamp(marco, 0.0, 1.0) * near * (1.0 - cortina * 0.6));
            parte = (1.0 - smoothstep(0.0, 0.012 + aa.x, abs(f.x - 0.5))) * step(0.6, ww);
            parte = max(parte, (1.0 - smoothstep(0.0, 0.012 + aa.y, abs(f.y - mix(wh0, wh1, 0.68)))) * (1.0 - cortina));
            // Parteluces verticales tupidos en la franja superior del hotel
            if (hotelUltimo > 0.5) {
              float m3 = 1.0 - smoothstep(0.0, 0.025 + aa.x, abs(fract(f.x * 3.0) - 0.5));
              parte = max(parte, m3 * 0.9);
            }
            parte *= near;
            // cortinas distintas por ventana, vitrinas en los locales
            float baja = mix(0.25, 0.95, h21(celda + 3.1));
            tela = step(0.55, wid) * (1.0 - cortina) * (1.0 - local) * step((f.y - wh0) / max(0.01, wh1 - wh0), baja);
            vec3 interior = mix(tinte * 0.72, mix(vec3(0.58, 0.56, 0.52), vec3(0.74, 0.72, 0.68), h21(celda + 9.4)), tela * 0.82 * near);
            interior = mix(interior, vec3(0.52, 0.46, 0.38), local * 0.65);
            float reflY = clamp(dot(reflect(-viewDir, nEC), normalize(vUpEC)) * 0.5 + 0.5, 0.0, 1.0);
            vec3 cieloDia = mix(vec3(0.72, 0.78, 0.84), vec3(0.42, 0.60, 0.85), reflY);
            vec3 cieloTarde = mix(vec3(0.76, 0.74, 0.76), vec3(0.40, 0.54, 0.78), reflY);
            vec3 cielo = mix(mix(cieloDia, cieloTarde, uTarde), vec3(0.03, 0.05, 0.10), uNight);
            vidrio = mix(tinte, mix(interior, cielo, clamp(0.22 + 0.72 * fres, 0.0, 1.0)), near);
            vidrio *= 1.0 - nicho * 0.55;
            vidrio = mix(vidrio, cMarco, parte);
          } else {
            vidrio *= 1.0 - nicho * 0.45;
          }
          float esVidrio = vano * (1.0 - parte);
          rough = mix(rough, 0.06, esVidrio);
          spec = mix(spec, vec3(0.44), esVidrio);
          // Jardineras verdes en los antepechos de las ventanas medias del hotel
          if (hotel > 0.5 && enCuerpo > 0.5 && hotelUltimo < 0.5 && bajo < 0.5) {
            float jard = box(f, vec2(lo.x - 0.03, wh0 - 0.13), vec2(hi.x + 0.03, wh0 + 0.01), aa);
            float hoja = 0.72 + 0.48 * vnoise(vec2(uv.x * 9.0, v * 9.0) + rnd * 17.0);
            vec3 verdeJard = vec3(0.13, 0.27, 0.10) * hoja;
            col = mix(col, verdeJard, jard * 0.92);
          }
          // suciedad y contacto en la base
          col *= mix(1.0, 0.84, smoothstep(0.95, 0.0, v) * (1.0 - zocalo) * near);
          col = mix(col, vidrio, vano);

          // Bañado cálido arquitectónico en la base del hotel (estilo fachada real)
          if (hotel > 0.5 && v > -0.1 && v < 1.35) {
            float wash = smoothstep(1.35, 0.05, v) * (1.0 - vano * 0.65);
            float foco = 0.65 + 0.35 * cos(f.x * 6.2831853);
            emis += vec3(1.0, 0.58, 0.22) * wash * foco * (0.20 + 0.75 * max(uTarde * 0.55, uNight));
          }

          // noche: ventanas encendidas con calidez ámbar para bloom sutil
          if (uNight > 0.01) {
            float on = step(0.52, h21(celda + 17.0 + rnd * 53.0));
            on = mix(on, step(0.25, wid), local);
            vec3 luz = mix(vec3(1.0, 0.56, 0.22), vec3(1.0, 0.78, 0.45), h21(celda + 5.5));
            emis = luz * on * esVidrio * (0.55 + 0.5 * (1.0 - tela)) * uNight * 1.05;
          }
          float bajoPlaca = (1.0 - smoothstep(0.86, 1.0, f.y)) * enCuerpo;
          occ = mix(0.58, 1.0, smoothstep(-0.35, 0.85, v)) * mix(0.84, 1.0, bajoPlaca) * (1.0 - nicho * 0.35);
          // el piso que está entrando se enciende un momento
          if (hotel > 0.5 && uHotelPisos < 98.0) emis += vec3(0.55, 0.75, 1.0) * smoothstep(1.0, 0.0, uHotelPisos - v) * 0.65;
        }

        float hz = hlfHaze(dist, uHazeStart, uHazeAmount);
        vec3 skyFill = hlfSkyFill(material.normalEC, vUpEC, uNight, uTarde);
        material.diffuse = col * mix(1.0, 0.32, uNight) * (1.0 - hz);
        material.roughness = rough;
        material.specular = spec * (1.0 - hz);
        material.occlusion = occ;
        material.emissive = (emis + col * skyFill * occ * uSkyFill) * (1.0 - hz) + hlfHazeColor(uNight, uTarde) * hz;
      }
    `})}function Bo(e,t,o){return new Pe({uniforms:{uNight:{type:f.FLOAT,value:0},uTarde:{type:f.FLOAT,value:0},uSkyFill:{type:f.FLOAT,value:.22},uHazeAmount:{type:f.FLOAT,value:.08},uHazeStart:{type:f.FLOAT,value:1200},uTime:{type:f.FLOAT,value:0},uFrame:{type:f.FLOAT,value:t},uMaxDist:{type:f.FLOAT,value:3e3},uTop:{type:f.FLOAT,value:o},uAtlas:{type:f.SAMPLER_2D,value:new Qe({url:e,repeat:!1,minificationFilter:mt.LINEAR_MIPMAP_LINEAR,magnificationFilter:ft.LINEAR})}},varyings:{vUV:Q.VEC2,vView:Q.VEC3,vRightT:Q.VEC2,vUpT:Q.VEC2,vUpEC:Q.VEC3},vertexShaderText:`
      void vertexMain(VertexInput vsInput, inout czm_modelVertexOutput vsOutput) {
        vec3 base = vsInput.attributes.positionMC;
        vec2 corner = vsInput.attributes.texCoord_0;
        vec2 sc = vsInput.attributes.texCoord_1;
        vec4 col = vsInput.attributes.color_0;
        vec3 cam = (czm_inverseModelView * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
        float visible = 1.0 - step(uMaxDist, length(cam - base));
        float W = uFrame * sc.x * visible;
        float H = uFrame * sc.y * visible;
        vec3 C = base + vec3(0.0, 0.5 * H, 0.0);
        vec3 toCam = normalize(cam - C);
        vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), toCam) + vec3(1.0e-4, 0.0, 0.0));
        vec3 up = cross(toCam, right);
        // brisa natural en la copa (base fija en el suelo, ráfagas suaves por posición)
        float swayMask = smoothstep(0.08, 1.0, corner.y);
        swayMask *= swayMask;
        float phase = base.x * 0.07 + base.z * 0.05 + col.g * 6.2831853;
        float gust = sin(uTime * 1.15 + phase) * 0.65 + sin(uTime * 2.35 + phase * 1.7) * 0.35;
        float flutter = sin(uTime * 3.8 + base.z * 0.25 + col.r * 12.0) * 0.18;
        float sway = (gust + flutter) * swayMask * (0.042 * H);
        vsOutput.positionMC = C + right * (corner.x * 0.5 * W + sway) + up * ((corner.y - 0.5) * H);

        float yaw = col.r * 6.2831853;
        float cy = cos(yaw);
        float sy = sin(yaw);
        // al marco propio del árbol (deshace su giro alrededor de +Y)
        vec2 t = vec2(toCam.x * cy - toCam.z * sy, toCam.x * sy + toCam.z * cy);
        float ang = atan(-t.x, t.y);
        if (ang < 0.0) ang += 6.2831853;
        vView = vec3(ang / 0.78539816, toCam.y, col.g);
        vUV = vec2(corner.x * 0.5 + 0.5, corner.y);
        vRightT = vec2(right.x * cy - right.z * sy, right.x * sy + right.z * cy);
        vUpT = vec2(up.x * cy - up.z * sy, up.x * sy + up.z * cy);
        vUpEC = normalize((czm_modelView * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
      }
    `,fragmentShaderText:Ue+`
      vec4 lado(float i, vec2 uv) {
        float flip = step(3.5, i);
        float cell = i - 4.0 * flip;
        float u = clamp(mix(uv.x, 1.0 - uv.x, flip), 0.004, 0.996);
        float v = clamp(uv.y, 0.004, 0.996);
        return texture(uAtlas, vec2((cell + u) * 0.25, 0.5 + 0.5 * v));
      }
      void fragmentMain(FragmentInput fsInput, inout czm_modelMaterial material) {
        float a8 = mod(vView.x, 8.0);
        float i0 = floor(a8);
        float w = smoothstep(0.3, 0.7, a8 - i0);
        vec4 c = mix(lado(i0, vUV), lado(mod(i0 + 1.0, 8.0), vUV), w);

        float k = smoothstep(0.60, 0.90, vView.y);
        if (k > 0.0) {
          vec2 p = (vRightT * (vUV.x - 0.5) + vUpT * (vUV.y - 0.5)) * (uFrame / uTop);
          vec2 q = clamp(p + 0.5, 0.004, 0.996);
          float dentro = step(abs(p.x), 0.5) * step(abs(p.y), 0.5);
          vec4 sup = texture(uAtlas, vec2(q.x * 0.25, 0.5 - 0.5 * q.y)) * dentro;
          c = mix(c, sup, k);
        }

        vec3 rgb = czm_srgbToLinear(c.rgb);
        // follaje botánico natural y sobrio, sin saturación artificial
        rgb *= mix(vec3(0.96, 1.02, 0.94), vec3(1.02, 1.03, 0.98), vView.z);
        // sombra interior natural de la copa
        vec2 d = (vUV - vec2(0.5, 0.55)) * 2.0;
        float borde = clamp(length(d), 0.0, 1.0);
        rgb *= mix(0.78, 1.15, borde * borde) * mix(0.82, 1.08, smoothstep(0.05, 0.6, vUV.y));

        float hz = hlfHaze(length(fsInput.attributes.positionEC), uHazeStart, uHazeAmount);
        material.diffuse = rgb * mix(1.0, 0.24, uNight) * (1.0 - hz);
        material.alpha = clamp(c.a * 1.3, 0.0, 1.0);
        // normal abombada (en coordenadas de ojo): el sol modela la copa
        vec3 n = normalize(vec3(d.x * 0.9, d.y * 0.9 + 0.25, 0.85));
        material.normalEC = n;
        material.roughness = 0.92;
        material.specular = vec3(0.03);
        float occCopa = mix(0.68, 1.0, smoothstep(0.05, 0.7, vUV.y));
        material.occlusion = occCopa;
        vec3 skyFill = hlfSkyFill(n, vUpEC, uNight, uTarde);
        material.emissive = rgb * skyFill * occCopa * uSkyFill * (1.0 - hz) + hlfHazeColor(uNight, uTarde) * hz;
      }
    `})}function Vo(){return new Pe({uniforms:{uNight:{type:f.FLOAT,value:0},uTarde:{type:f.FLOAT,value:0},uHazeAmount:{type:f.FLOAT,value:.08},uHazeStart:{type:f.FLOAT,value:1200}},lightingModel:Jt.UNLIT,fragmentShaderText:Ue+`
      void fragmentMain(FragmentInput fsInput, inout czm_modelMaterial material) {
        vec3 c = material.diffuse;
        // el verde y el rojo de la foto aérea se bajan un poco para que no compitan con el modelo
        c = mix(vec3(dot(c, vec3(0.3, 0.59, 0.11))), c, 0.78);
        c = mix(c, c * vec3(1.01, 0.99, 0.97), uTarde * 0.35);
        c = mix(c, c * vec3(0.11, 0.14, 0.22), uNight);
        material.diffuse = mix(c, hlfHazeColor(uNight, uTarde), hlfHaze(length(fsInput.attributes.positionEC), uHazeStart, uHazeAmount));
      }
    `})}function jo(e,t,o){return new ht({name:"hlf_sky",uniforms:{uNight:0,uTarde:0,uTime:0,uEast:e,uNorth:t,uUp:o,uSkyZenith:new m(.16,.42,.82),uSkyHorizon:new m(.72,.83,.94),uCloudDensity:.85,uCloudSpeed:1},fragmentShader:`
      uniform sampler2D colorTexture;
      uniform sampler2D depthTexture;
      uniform float uNight;
      uniform float uTarde;
      uniform float uTime;
      uniform vec3 uEast;
      uniform vec3 uNorth;
      uniform vec3 uUp;
      uniform vec3 uSkyZenith;
      uniform vec3 uSkyHorizon;
      uniform float uCloudDensity;
      uniform float uCloudSpeed;
      in vec2 v_textureCoordinates;

      float sh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
      float sn(vec2 p) {
        vec2 i = floor(p); vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(sh(i), sh(i + vec2(1.0, 0.0)), f.x), mix(sh(i + vec2(0.0, 1.0)), sh(i + vec2(1.0, 1.0)), f.x), f.y);
      }
      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
        for (int i = 0; i < 6; i++) {
          v += a * sn(p);
          p = rot * p * 2.03 + vec2(13.7, 7.3);
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec4 src = texture(colorTexture, v_textureCoordinates);
        float depth = czm_readDepth(depthTexture, v_textureCoordinates);
        if (depth < 0.999999) {
          out_FragColor = src;
          return;
        }

        vec4 ndc = vec4(v_textureCoordinates * 2.0 - 1.0, 1.0, 1.0);
        vec4 eye = czm_inverseProjection * ndc;
        vec3 dirEC = normalize(eye.xyz / eye.w);
        vec3 dirWC = normalize(czm_inverseViewRotation * dirEC);
        vec3 rd = normalize(vec3(dot(dirWC, uEast), dot(dirWC, uNorth), dot(dirWC, uUp)));
        float elev = max(0.0, rd.z);

        vec3 sunWC = normalize(czm_sunDirectionWC);
        vec3 sunENU = normalize(vec3(dot(sunWC, uEast), dot(sunWC, uNorth), dot(sunWC, uUp)));
        float sunDot = max(0.0, dot(rd, sunENU));

        // Dispersión atmosférica estilo Unreal SkyAtmosphere (Rayleigh + Mie)
        vec3 rayleigh = mix(uSkyHorizon, uSkyZenith, pow(elev, 0.48));
        float horizonBand = exp(-elev * 12.0);
        vec3 mieCol = mix(vec3(1.0, 0.95, 0.86), vec3(1.0, 0.78, 0.58), uTarde);
        vec3 sky = rayleigh + mieCol * (pow(sunDot, 6.0) * 0.34 + horizonBand * pow(sunDot, 2.0) * 0.25) * (1.0 - uNight);
        sky = mix(sky, uSkyHorizon * 1.08, horizonBand * 0.45 * (1.0 - uNight));
        sky += vec3(1.0, 0.98, 0.92) * smoothstep(0.99935, 0.99988, sunDot) * 1.8 * (1.0 - uNight);

        // Estrellas sutiles de noche
        if (uNight > 0.15 && elev > 0.05) {
          vec2 starUV = rd.xy / (elev + 0.35) * 180.0;
          float st = sh(floor(starUV));
          vec2 sf = fract(starUV) - 0.5;
          float star = smoothstep(0.992, 0.999, st) * smoothstep(0.32, 0.0, length(sf));
          sky += vec3(0.85, 0.90, 1.0) * star * uNight * smoothstep(0.05, 0.3, elev) * 1.4;
        }

        // Nubes con perspectiva de plano infinito (curvatura terrestre) + doble capa
        if (rd.z > 0.002 && uCloudDensity > 0.01) {
          float tCum = 1.0 / (rd.z + 0.065);
          vec2 p = rd.xy * tCum * 0.55;
          vec2 wind = vec2(uTime * 0.012, uTime * 0.004) * uCloudSpeed;

          vec2 warp = vec2(fbm(p * 0.65 + wind), fbm(p * 0.65 - wind + vec2(5.2, 1.3)));
          float nBase = fbm(p + warp * 0.42 + wind);
          float detail = fbm(p * 2.6 - wind * 0.8 + vec2(3.1, 7.4));
          float shape = nBase * 0.78 + detail * 0.26;
          float cov = mix(0.62, 0.36, clamp(uCloudDensity, 0.0, 1.0));
          float alpha = smoothstep(cov, cov + 0.24, shape);

          vec2 sunStep = sunENU.xy * 0.08;
          float nSun = fbm(p + sunStep + warp * 0.42 + wind);
          float directLit = clamp(0.52 + (nBase - nSun) * 4.5, 0.0, 1.0);
          float silver = pow(sunDot, 8.0) * (1.0 - alpha * 0.55) * 0.65;

          vec3 topDia = vec3(1.0, 0.99, 0.98);
          vec3 botDia = mix(uSkyHorizon * 0.72, vec3(0.46, 0.53, 0.64), 0.5);
          vec3 topTarde = vec3(1.0, 0.91, 0.82);
          vec3 botTarde = mix(uSkyHorizon * 0.65, vec3(0.38, 0.43, 0.54), 0.5);
          vec3 cNoche = vec3(0.05, 0.07, 0.13);

          vec3 cloudCol = mix(
            mix(mix(botDia, topDia, directLit), mix(botTarde, topTarde, directLit), uTarde),
            cNoche,
            uNight
          );
          cloudCol += mieCol * silver * (1.0 - uNight);

          vec2 pCir = rd.xy * (1.0 / (rd.z + 0.04)) * 0.28;
          float cir = smoothstep(0.56, 0.82, fbm(vec2(pCir.x * 0.7, pCir.y * 1.9) + wind * 0.45));
          vec3 cirCol = mix(mix(vec3(0.96, 0.98, 1.0), vec3(0.98, 0.88, 0.80), uTarde), cNoche * 1.2, uNight);

          float distFade = smoothstep(0.002, 0.075, rd.z);
          sky = mix(sky, cirCol, cir * 0.28 * distFade * uCloudDensity);
          sky = mix(sky, cloudCol, alpha * distFade * min(1.0, uCloudDensity * 0.96));
        }

        out_FragColor = vec4(sky, src.a);
      }
    `})}function Wo(){return new ht({name:"hlf_grade",uniforms:{uNight:0,uTarde:0,uExposure:1,uContrast:.22,uSaturation:1.06,uTint:new m(1,1,1),uVignette:.24},fragmentShader:`
      uniform sampler2D colorTexture;
      uniform float uNight;
      uniform float uTarde;
      uniform float uExposure;
      uniform float uContrast;
      uniform float uSaturation;
      uniform vec3 uTint;
      uniform float uVignette;
      in vec2 v_textureCoordinates;
      void main() {
        vec4 src = texture(colorTexture, v_textureCoordinates);
        vec3 c = src.rgb * uExposure;
        // contraste fílmico suave (curva en S en rango 0..1)
        vec3 s = c * c * (3.0 - 2.0 * c);
        c = mix(c, s, uContrast);
        c *= uTint;
        // saturación / vibrance
        float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
        c = mix(vec3(l), c, uSaturation);
        // viñeta muy sutil de visor Unreal
        vec2 q = v_textureCoordinates - 0.5;
        float vig = 1.0 - dot(q, q) * uVignette;
        c *= vig;
        out_FragColor = vec4(clamp(c, 0.0, 1.0), src.a);
      }
    `})}function qo(e){const t=o=>({type:f.SAMPLER_2D,value:new Qe({url:e+o,repeat:!0,minificationFilter:mt.LINEAR_MIPMAP_LINEAR,magnificationFilter:ft.LINEAR})});return new Pe({uniforms:{uNight:{type:f.FLOAT,value:0},uTarde:{type:f.FLOAT,value:0},uGroundFill:{type:f.FLOAT,value:.12},uHazeAmount:{type:f.FLOAT,value:.08},uHazeStart:{type:f.FLOAT,value:1200},uAsfalto:t("tex_asfalto.webp"),uAnden:t("tex_anden.webp"),uPrado:t("tex_prado.webp"),uCiclo:t("tex_ciclo.webp"),...eo()},varyings:{vG:Q.VEC3,vUpEC:Q.VEC3},vertexShaderText:`
      void vertexMain(VertexInput vsInput, inout czm_modelVertexOutput vsOutput) {
        vG = vsInput.attributes.positionMC;
        vUpEC = normalize((czm_modelView * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
      }
    `,fragmentShaderText:Ue+to+`
      float gh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float gn(vec2 p) {
        vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(gh(i), gh(i + vec2(1.0, 0.0)), f.x), mix(gh(i + vec2(0.0, 1.0)), gh(i + vec2(1.0, 1.0)), f.x), f.y);
      }
      // relieve y dibujo de la foto del material (su luminancia relativa a su promedio); el color lo da el tono real medido
      float detalle(sampler2D t, vec2 uv) {
        float l = dot(texture(t, uv).rgb, vec3(0.3333));
        float m = dot(textureLod(t, uv, 9.0).rgb, vec3(0.3333));
        return clamp(l / max(m, 0.02), 0.55, 1.6);
      }
      void fragmentMain(FragmentInput fsInput, inout czm_modelMaterial material) {
        float capa = floor(fsInput.attributes.color_0.r * 8.0 + 0.5);
        vec2 p = vG.xz;
        vec2 en = vec2(vG.x, -vG.z);
        float big = gn(p * 0.03);
        vec3 foto = uAerialOn > 0.5 ? hlfAerial(en) : vec3(0.36, 0.40, 0.30);
        vec3 col;
        float rough = 0.95;
        vec3 spec = vec3(0.03);
        if (capa < 0.5) {             // terreno: tal cual es en la realidad
          col = foto;
        } else if (capa < 1.5) {      // vía: asfalto real, con el desgaste que muestra la foto
          col = vec3(0.105, 0.105, 0.11) * detalle(uAsfalto, p / 5.0) * (0.86 + 0.28 * big);
          col = mix(col, foto, 0.25 * uAerialOn);
          rough = 0.58;
          spec = vec3(0.10);
        } else if (capa < 2.5) {      // andén: adoquín de concreto
          col = vec3(0.46, 0.45, 0.42) * detalle(uAnden, p / 2.4) * (0.92 + 0.16 * big);
          col = mix(col, foto, 0.15 * uAerialOn);
          rough = 0.85;
        } else if (capa < 3.5) {      // separador: prado
          col = vec3(0.115, 0.20, 0.07) * detalle(uPrado, p / 3.0) * (0.80 + 0.30 * big);
        } else if (capa < 4.5) {      // ciclorruta
          col = vec3(0.30, 0.10, 0.08) * detalle(uCiclo, p / 4.0) * (0.92 + 0.16 * big);
        } else if (capa < 5.5) {      // agua del río: orilla curva por la máscara suavizada
          if (fsInput.attributes.color_0.g < 0.5) discard;
          float orilla = smoothstep(0.5, 0.75, fsInput.attributes.color_0.g);
          vec3 turbia = mix(vec3(0.20, 0.22, 0.18), vec3(0.27, 0.28, 0.22), gn(p * 0.25));
          col = mix(foto * 0.9, turbia, 0.55 + 0.25 * orilla);
          rough = 0.06;
          spec = vec3(0.30);
        } else {                      // canal y puentes: concreto
          col = mix(vec3(0.42, 0.41, 0.39), vec3(0.50, 0.49, 0.47), big);
        }
        float hz = hlfHaze(length(fsInput.attributes.positionEC), uHazeStart, uHazeAmount);
        vec3 skyFill = hlfSkyFill(material.normalEC, vUpEC, uNight, uTarde);
        material.diffuse = col * mix(1.0, 0.28, uNight) * (1.0 - hz);
        material.roughness = rough;
        material.specular = spec * (1.0 - hz);
        material.emissive = col * skyFill * uGroundFill * (1.0 - hz) + hlfHazeColor(uNight, uTarde) * hz;
      }
    `})}function Yo(){return new Pe({uniforms:{uNight:{type:f.FLOAT,value:0},uTarde:{type:f.FLOAT,value:0},uSkyFill:{type:f.FLOAT,value:.24},uHazeAmount:{type:f.FLOAT,value:.08},uHazeStart:{type:f.FLOAT,value:1200}},varyings:{vPosM:Q.VEC3,vUpEC:Q.VEC3},vertexShaderText:`
      void vertexMain(VertexInput vsInput, inout czm_modelVertexOutput vsOutput) {
        vPosM = vsInput.attributes.positionMC;
        vUpEC = normalize((czm_modelView * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
      }
    `,fragmentShaderText:Ue+`
      void fragmentMain(FragmentInput fsInput, inout czm_modelMaterial material) {
        float dist = length(fsInput.attributes.positionEC);
        float hz = hlfHaze(dist, uHazeStart, uHazeAmount);
        vec3 col = material.diffuse;
        vec3 nEC = normalize(material.normalEC);
        vec3 upEC = normalize(vUpEC);
        vec3 skyFill = hlfSkyFill(nEC, upEC, uNight, uTarde);

        // Iluminación protagonista del Hotel Estelar La Fontana (destaca sobre todo el contexto):
        vec3 viewDirEC = normalize(-fsInput.attributes.positionEC);
        float fresnel = pow(1.0 - max(0.0, dot(nEC, viewDirEC)), 2.6);

        // 1. Luz clave arquitectónica + rim de silueta (realza ladrillo, molduras 3D y relieves PBR)
        vec3 keyDirEC = normalize(czm_viewRotation * vec3(0.45, -0.72, 0.52));
        float keyDiff = max(0.0, dot(nEC, keyDirEC)) * 0.60 + 0.40;
        vec3 heroFill = col * mix(vec3(1.14, 1.00, 0.88), vec3(0.24, 0.32, 0.48), uNight) * keyDiff * mix(0.78, 0.50, uNight);
        vec3 rimGlow = mix(vec3(1.0, 0.88, 0.72), vec3(0.32, 0.55, 0.95), uNight) * fresnel * mix(0.35, 0.55, uNight);

        // 2. Bañadores verticales cálidos (2900K) en machones + zócalo de plazoleta + cornisa/torre
        float pierWave = pow(0.5 + 0.5 * cos((vPosM.x + vPosM.z) * 1.45), 2.2);
        float heightFade = smoothstep(3.8, 5.2, vPosM.y) * smoothstep(24.5, 6.0, vPosM.y);
        float baseWash = smoothstep(9.5, 4.0, vPosM.y) * step(3.6, vPosM.y);
        float eaveGlow = (smoothstep(18.0, 21.5, vPosM.y) * smoothstep(25.5, 22.0, vPosM.y))
                       + smoothstep(26.0, 29.5, vPosM.y) * 0.9;
        float esOpaco = step(0.18, material.roughness);
        vec3 warmColor = vec3(1.0, 0.64, 0.26);
        vec3 warmBeam = warmColor * col * esOpaco * (
          pierWave * heightFade * mix(0.38, 1.45, uNight) +
          baseWash * mix(0.48, 1.55, uNight) +
          eaveGlow * mix(0.22, 1.10, uNight)
        );

        // 3. Calidez interior en habitaciones y ventanales
        float esVidrio = 1.0 - esOpaco;
        float winSeed = fract(sin(dot(floor(vec2(vPosM.x + vPosM.z, vPosM.y) * 0.32), vec2(12.9898, 78.233))) * 43758.5453);
        float winOn = step(0.38, winSeed);
        vec3 winGlow = vec3(1.0, 0.76, 0.42) * esVidrio * winOn * mix(0.18, 1.65, uNight);

        material.diffuse = col * mix(1.22, 0.54, uNight) * (1.0 - hz);
        material.emissive = (material.emissive + heroFill + rimGlow + col * skyFill * 0.26 + warmBeam + winGlow) * (1.0 - hz) + hlfHazeColor(uNight, uTarde) * hz;
      }
    `})}function pt(){return ut.eastNorthUpToFixedFrame(m.fromDegrees(Me.longitude,Me.latitude,Me.height))}function Z(e,t,o,a=pt()){return O.multiplyByPoint(a,new m(e,t,o),new m)}const Fe=matchMedia("(pointer: coarse)").matches||Math.min(innerWidth,innerHeight)<600,Go={mango:"Mango",oiti:"Oití",flamboyan:"Flamboyán",guayacan:"Guayacán amarillo",almendro:"Almendro",saman:"Samán",cocotero:"Cocotero",areca:"Palma areca",palma_real:"Palma real",jacaranda_tree:"Acacia",tree_small_02:"Arbolado joven",shrub_02:"Arbustos",island_tree_02:"Arbolado nativo",searsia_burchellii:"Arbolito",searsia_lucida:"Arbusto"};function Xo(e,t,o){let a=!1;for(let i=0,s=o.length-1;i<o.length;s=i++){const[l,h]=o[i],[u,v]=o[s];h>t!=v>t&&e<(u-l)*(t-h)/(v-h)+l&&(a=!a)}return a}function Zo(e,t,o){let a=1/0;for(let i=0,s=o.length-1;i<o.length;s=i++){const[l,h]=o[s],[u,v]=o[i],w=u-l,g=v-h,k=Math.max(0,Math.min(1,((e-l)*w+(t-h)*g)/(w*w+g*g||1)));a=Math.min(a,Math.hypot(e-l-k*w,t-h-k*g))}return a}async function Jo(e,t,o){const a=e.scene,i=pt(),s=O.inverseTransformation(i,new O),l=Ee.secciones;t("Contexto urbano",.08);const[h,u,v,w]=await Promise.all([fetch(l+"recorte.json").then(n=>n.json()),fetch(l+"edificios.json").then(n=>n.json()),fetch(l+"arboles.json").then(n=>n.json()),fetch(l+"suelo.json").then(n=>n.json())]),g=()=>h.clips.map(n=>{const c=new Ye({positions:m.fromDegreesArray(n.flat())}),z=c.computeRectangle();return c.computeRectangle=p=>bo.clone(z,p),c});a.globe.clippingPolygons=new qe({polygons:g()});const k=Vo();let I=null;try{I=await yo.fromUrl(Ee.googleTiles,{maximumScreenSpaceError:10,shadows:ce.DISABLED,dynamicScreenSpaceError:!0,dynamicScreenSpaceErrorDensity:.0022,dynamicScreenSpaceErrorFactor:4,showCreditsOnScreen:!0,cullWithChildrenBounds:!0,cacheBytes:(Fe?128:384)*1024*1024,maximumCacheOverflowBytes:(Fe?64:256)*1024*1024}),I.clippingPolygons=new qe({polygons:g()}),I.customShader=k,a.primitives.add(I)}catch(n){console.warn("Tiles de Google no disponibles",n)}const M=[0,0],E=[];for(const n of u.secciones)E.push({key:n.key,file:n.file,kind:"edificios",label:`Edificaciones · sector ${n.key}`,dist:Math.hypot(n.c[0]-M[0],n.c[1]-M[1])});E.push({key:"kia_revit",file:"kia_revit.glb",kind:"cubierta_pbr",label:"KIA Motors · modelo Revit",dist:-1}),E.push({key:"hitos",file:"hitos.glb",kind:"cubierta_pbr",label:"Torre vecina · detalle",dist:-1}),E.sort((n,c)=>n.dist-c.dist);const U={Terreno:[0,"Terreno"],Vias:[1,"Vías"],Andenes:[2,"Andenes"],Separadores:[3,"Separadores"],Ciclorrutas:[4,"Ciclorrutas"],Agua:[5,"Canal · agua"],Canal_Fondo:[6,"Canal"],Canal_Muros:[6,"Canal · muros"],Puentes:[7,"Puentes"]},_=w.secciones.map(n=>({key:n.key,file:n.file,kind:"suelo",capa:U[n.key]?.[0]??0,label:U[n.key]?.[1]??n.key,dist:-3})),R=v.secciones.map(n=>({key:n.key,file:n.file,kind:"arboles",atlas:n.atlas,marco:n.marco,marcoSup:n.marcoSup,label:Go[n.key]??"Vegetación",dist:0}));let ee=[];try{ee=(await fetch(l+"arboles3d.json").then(n=>n.json())).secciones}catch{}const me=ee.map(n=>({key:"3d_"+n.key,file:n.file,kind:"arbol3d",label:"Arbolado",dist:0})),se=[..._,...E.slice(0,4),...me,...R.slice(0,3),...E.slice(4,9),...R.slice(3),...E.slice(9)],J=Uo(),Ve=new Pe({lightingModel:Jt.UNLIT,uniforms:{uNight:{type:f.FLOAT,value:0}},fragmentShaderText:`
      void fragmentMain(FragmentInput fsInput, inout czm_modelMaterial material) {
        vec3 c = material.baseColor.rgb;
        if (dot(c, vec3(0.3333)) < 0.02) c = vec3(0.20, 0.30, 0.12);
        vec3 n = normalize(fsInput.attributes.normalEC);
        if (dot(n, -fsInput.attributes.positionEC) < 0.0) n = -n;
        vec3 pW = (czm_inverseView * vec4(fsInput.attributes.positionEC, 1.0)).xyz;
        vec3 up = normalize(czm_viewRotation * normalize(pW));
        vec3 sunDir = normalize(czm_lightDirectionEC);
        float hemi = dot(n, up) * 0.5 + 0.5;
        vec3 amb = mix(vec3(0.60, 0.57, 0.50), vec3(0.89, 0.93, 0.96), hemi) * 0.95;
        float nl = max(dot(n, sunDir), 0.0);
        float trans = max(dot(-n, sunDir), 0.0) * 0.35;
        vec3 sol = vec3(1.0, 0.94, 0.86) * (nl * 0.85 + trans);
        vec3 col = c * (amb + sol) * 1.04;
        if (any(isnan(col))) col = c;
        vec3 finalCol = mix(col, c * vec3(0.18, 0.22, 0.32), uNight);
        material.emissive = finalCol;
        material.diffuse = finalCol;
      }
    `}),r=Yo(),d=qo(l),P=(async()=>{try{const n=await Kt.fromAssetId(Ee.imageryAssetId),c=Fe?17:18,z=n.tilingScheme,p=(N,oe)=>Se.fromCartesian(Z(N,oe,0,i)),C=z.positionToTileXY(p(-1010,930),c),D=z.positionToTileXY(p(1010,-940),c),pe=D.x-C.x+1,ve=D.y-C.y+1,Y=n.tileWidth,le=document.createElement("canvas");le.width=pe*Y,le.height=ve*Y;const $=le.getContext("2d"),ot=[];for(let N=C.y;N<=D.y;N++)for(let oe=C.x;oe<=D.x;oe++)ot.push([oe,N]);const ho=async([N,oe])=>{for(let Lt=0;Lt<40;Lt++){const It=n.requestImage(N,oe,c);if(It){try{const Ie=await It,Ft=(N-C.x)*Y,_t=(oe-C.y)*Y;typeof ImageBitmap<"u"&&Ie instanceof ImageBitmap?($.save(),$.translate(Ft,_t+Y),$.scale(1,-1),$.drawImage(Ie,0,0,Y,Y),$.restore()):$.drawImage(Ie,Ft,_t,Y,Y)}catch{}return}await new Promise(Ie=>setTimeout(Ie,120))}};$.fillStyle="#6a6f62",$.fillRect(0,0,le.width,le.height);const mo=Array.from({length:6},async()=>{for(;ot.length;)await ho(ot.shift())});await Promise.all(mo);const We=document.createElement("canvas"),at=Fe?2048:4096;We.width=We.height=at,We.getContext("2d").drawImage(le,0,0,at,at);const St=await new Promise(N=>We.toBlob(N,"image/jpeg",.92));if(!St)return;const Tt=URL.createObjectURL(St);window.__AERIAL_URL__=Tt;const zt=z.tileXYToRectangle(C.x,C.y,c),Mt=z.tileXYToRectangle(D.x,D.y,c),Et=(N,oe)=>O.multiplyByPoint(s,m.fromRadians(N,oe,Me.height),new m),At=Et(zt.west,Mt.south),Pt=Et(Mt.east,zt.north),fo=new ze(At.x,At.y,Pt.x,Pt.y);for(const N of[J,d])N.setUniform("uAerial",new Qe({url:Tt,repeat:!1,minificationFilter:mt.LINEAR_MIPMAP_LINEAR,magnificationFilter:ft.LINEAR})),N.setUniform("uAerialRect",fo),N.setUniform("uAerialOn",1)}catch(n){console.warn("Foto aérea no disponible",n)}})(),y=[],te=[],K=[];let F=null;const T=new xo(new m(0,-1,0),1e3);let j=0,ke=0,re=.22,W=.08,q=1200;const fe={total:se.length,loaded:0,failed:[]},lo=async n=>{try{const c=await $t.fromGltfAsync({url:l+n.file,modelMatrix:i,upAxis:Ke.Y,forwardAxis:Ke.X,shadows:n.kind==="arbol3d"?ce.ENABLED:n.kind==="arboles"?ce.CAST_ONLY:n.kind==="suelo"?ce.RECEIVE_ONLY:ce.ENABLED,backFaceCulling:!1,incrementallyLoadTextures:!1,cull:n.kind!=="arboles"});if(n.kind==="arbol3d")c.customShader=Ve;else if(n.kind==="suelo")c.customShader=d;else if(n.kind==="arboles"){const p=Bo(l+n.atlas,n.marco,n.marcoSup);p.setUniform("uNight",j),p.setUniform("uMaxDist",Fe?450:3e3),p.setUniform("uTarde",ke),p.setUniform("uSkyFill",re),p.setUniform("uHazeAmount",W),p.setUniform("uHazeStart",q),y.push(p),c.customShader=p}else n.key==="Hotel"||n.key==="hotel_plazoleta"||n.key==="hotel_cubiertas"?c.customShader=r:n.kind!=="cubierta_pbr"&&(c.customShader=J);const z=n.key==="Hotel"||n.key==="hotel_plazoleta"||n.key==="hotel_cubiertas";c.imageBasedLighting.imageBasedLightingFactor=z?new be(1,.75):n.kind==="cubierta_pbr"?new be(.85,.55):new be(.68,.38),a.primitives.add(c),n.kind==="arboles"&&te.push(c),(n.key==="Hotel"||n.key==="hotel_cubiertas")&&K.push(c),await new Promise(p=>{if(c.ready)return p();const C=c.readyEvent.addEventListener(()=>{C(),p()});setTimeout(p,2e4)})}catch(c){console.error("Sección no cargada",n.file,c),fe.failed.push(n.file)}fe.loaded++,o?.(fe.loaded,fe.total,n.label)},bt=_.length+7,Ct=async(n,c,z)=>{let p=0,C=0;await Promise.all(Array.from({length:Math.min(c,n.length)},async()=>{for(;p<n.length;){const D=n[p++];await lo(D),z?.(++C)}}))},je=se.slice(0,bt);await Ct(je,5,n=>t(je[Math.min(n,je.length-1)].label,.2+.75*n/je.length));let kt=()=>{};const co=new Promise(n=>{kt=n,setTimeout(n,16e3)}),uo=(async()=>{await co,await Ct(se.slice(bt),3),await P})();return{startBackground:()=>kt(),aerial:P,matrix:i,inverse:s,tileset:I,buildings:u.edificios,treeCount:v.total,sections:fe,done:uo,setNight(n){k.setUniform("uNight",n),J.setUniform("uNight",n),r.setUniform("uNight",n),j=n,d.setUniform("uNight",n);for(const c of y)c.setUniform("uNight",n)},setTarde(n){k.setUniform("uTarde",n),J.setUniform("uTarde",n),r.setUniform("uTarde",n),ke=n,d.setUniform("uTarde",n);for(const c of y)c.setUniform("uTarde",n)},setTime(n){for(const c of y)c.setUniform("uTime",n)},setLook(n){if(n.skyFill!==void 0){re=n.skyFill,J.setUniform("uSkyFill",re),r.setUniform("uSkyFill",re);for(const c of y)c.setUniform("uSkyFill",re)}if(n.groundFill!==void 0&&d.setUniform("uGroundFill",n.groundFill),n.hazeAmount!==void 0){W=n.hazeAmount,J.setUniform("uHazeAmount",W),r.setUniform("uHazeAmount",W),d.setUniform("uHazeAmount",W),k.setUniform("uHazeAmount",W);for(const c of y)c.setUniform("uHazeAmount",W)}if(n.hazeStart!==void 0){q=n.hazeStart,J.setUniform("uHazeStart",q),r.setUniform("uHazeStart",q),d.setUniform("uHazeStart",q),k.setUniform("uHazeStart",q);for(const c of y)c.setUniform("uHazeStart",q)}},setRevitBlocks(n,c=[]){const z=u.edificios.filter(p=>n.includes(p.id)).map(p=>{const C=p.r.reduce((pe,ve)=>pe+ve[0],0)/p.r.length,D=p.r.reduce((pe,ve)=>pe+ve[1],0)/p.r.length;return new Ye({positions:p.r.map(([pe,ve])=>{const Y=pe-C,le=ve-D,$=Math.hypot(Y,le)||1;return Z(pe+Y/$*1,ve+le/$*1,0,i)})})});for(const p of c)z.push(new Ye({positions:p.map(([C,D])=>Z(C,D,0,i))}));for(const p of K)p.clippingPolygons=z.length?new qe({polygons:z}):void 0},setRevitZone(n){if(!n){F=n?[[n[0],n[1]],[n[2],n[1]],[n[2],n[3]],[n[0],n[3]]].map(([c,z])=>Z(c,z,0,i)):null;for(const c of K)c.clippingPolygons=F?new qe({polygons:[new Ye({positions:F})]}):void 0;J.setUniform("uRevitBox",n?new ze(n[0]-1,n[1]-1,n[2]+1,n[3]+1):new ze(0,0,0,0))}},setHotelFloors(n){const c=n<98;T.distance=3.2+n*3.05;for(const z of K)c&&!z.clippingPlanes&&(z.clippingPlanes=new wo({planes:[T],edgeWidth:2,edgeColor:ue.fromCssColorString("#d7ebff")})),z.clippingPlanes&&(z.clippingPlanes.enabled=c);J.setUniform("uHotelPisos",n)},setTreesVisible(n){for(const c of te)c.show=n},buildingAt(n){const c=O.multiplyByPoint(s,n,new m);let z=null,p=1.2;for(const C of u.edificios){if(c.x<C.bb[0]-1.5||c.x>C.bb[2]+1.5||c.y<C.bb[1]-1.5||c.y>C.bb[3]+1.5||c.z>C.b+C.h+2.5)continue;if(Xo(c.x,c.y,C.r))return C;const D=Zo(c.x,c.y,C.r);D<p&&(p=D,z=C)}return z}}}const Ut=["#e9ecef","#1d1f22","#8a9199","#b8bec4","#7b1b1b","#22344f","#f2f2ee","#3d4a3a","#5b6066","#c9ccce"];async function Ko(e,t,o=90){const a=Ee.secciones;let i;try{i=(await fetch(a+"trafico.json").then(r=>r.json())).tramos}catch{return null}if(!i.length)return null;const s=new Map,l=(r,d)=>{s.has(r)||s.set(r,[]),s.get(r).push(d)};for(const r of i)l(r.a,{tramo:r,inv:!1}),r.ow||l(r.b,{tramo:r,inv:!0});const h=(()=>{let r=98765;return()=>(r=r*1664525+1013904223>>>0)/4294967296})(),u=r=>(r.t.startsWith("primary")?6:r.t.startsWith("secondary")?4:r.t.startsWith("tertiary")?3:1)*Math.max(10,r.L),v=i.map(u),w=v.reduce((r,d)=>r+d,0),g=()=>{let r=h()*w;for(let d=0;d<i.length;d++)if(r-=v[d],r<=0)return i[d];return i[0]},k={e:0,n:0,u:0,th:0},I=(r,d,P)=>{const y=r.tramo.p,te=r.tramo.L;let K=r.inv?te-d:d,F=0;for(;F<y.length-2;F++){const fe=Math.hypot(y[F+1][0]-y[F][0],y[F+1][1]-y[F][1]);if(K<=fe)break;K-=fe}const T=y[F],j=y[F+1],ke=Math.hypot(j[0]-T[0],j[1]-T[1])||1,re=Math.max(0,Math.min(1,K/ke));let W=(j[0]-T[0])/ke,q=(j[1]-T[1])/ke;return r.inv&&(W=-W,q=-q),k.e=T[0]+(j[0]-T[0])*re+q*P,k.n=T[1]+(j[1]-T[1])*re-W*P,k.u=T[2]+(j[2]-T[2])*re,k.th=Math.atan2(q,W),k},M=r=>r.ow?r.w>7?h()<.5?-r.w/4:r.w/4:0:r.w/4,E=[];for(let r=0;r<o;r++){const d=g(),P={tramo:d,inv:!d.ow&&h()<.5},y=d.t.startsWith("primary")?11+h()*4:d.t==="residential"?6+h()*3:8+h()*4;E.push({paso:P,s:h()*d.L,v:y,vAct:y,lado:M(d)})}const U=["carro.glb","carro_suv.glb","carro_hatch.glb","carro_taxi.glb","carro_moto.glb","carro.glb","carro_suv.glb"],_=new Ht,R=new m,ee=new O,me=r=>{if(!r.model)return;const d=I(r.paso,r.s,r.lado);Ht.fromRotationZ(d.th,_),R.x=d.e,R.y=d.n,R.z=d.u,O.fromRotationTranslation(_,R,ee),r.model.modelMatrix=O.multiply(t,ee,r.model.modelMatrix??new O)},se=(async()=>{for(let r=0;r<E.length;r++){const d=U[r%U.length],P=d==="carro_taxi.glb";try{const y=await $t.fromGltfAsync({url:a+d,upAxis:Ke.Y,forwardAxis:Ke.X,shadows:ce.ENABLED,color:P?ue.WHITE:ue.fromCssColorString(Ut[r%Ut.length]),colorBlendMode:Co.MIX,colorBlendAmount:P?0:.32});e.scene.primitives.add(y),E[r].model=y,me(E[r])}catch{}r%6===5&&await new Promise(y=>setTimeout(y,30))}})(),J=r=>{const d=r.paso.inv?r.paso.tramo.a:r.paso.tramo.b,P=(s.get(d)||[]).filter(T=>T.tramo!==r.paso.tramo);if(!P.length){if(!r.paso.tramo.ow){r.paso={tramo:r.paso.tramo,inv:!r.paso.inv},r.s=0;return}const T=g();r.paso={tramo:T,inv:!T.ow&&h()<.5},r.s=0,r.lado=M(T);return}const y=P.map(T=>u(T.tramo)/Math.max(10,T.tramo.L)),te=y.reduce((T,j)=>T+j,0);let K=h()*te,F=0;for(;F<P.length-1&&(K-=y[F],!(K<=0));F++);r.paso=P[F],r.s=0,r.lado=M(P[F].tramo)};let Ve=!0;return{ready:se,setVisible(r){Ve=r;for(const d of E)d.model&&(d.model.show=r)},update(r){if(Ve)for(const d of E){let P=d.v;for(const y of E){if(y===d||y.paso.tramo!==d.paso.tramo||y.paso.inv!==d.paso.inv||y.lado!==d.lado)continue;const te=y.s-d.s;te>0&&te<14&&(P=Math.min(P,Math.max(0,(te-6)*1.2)))}for(d.vAct+=(P-d.vAct)*Math.min(1,r*3),d.s+=d.vAct*r;d.s>d.paso.tramo.L;){const y=d.s-d.paso.tramo.L;J(d),d.s=y}me(d)}}}}const Ge={dia:{sunIntensity:5.75,sunColor:"#ffe3c4",shadowDarkness:.38,aoIntensity:4,skyFill:.22,groundFill:.12,exposure:1.08,contrast:.39,saturation:.52,tintColor:"#dedede",vignette:.5,bloomBrightness:-.8,skyZenith:"#74777b",skyHorizon:"#c2c2d1",cloudDensity:.85,cloudSpeed:1,hazeAmount:0,hazeStart:2500},tarde:{sunIntensity:5.75,sunColor:"#ffe3c4",shadowDarkness:.38,aoIntensity:4,skyFill:.22,groundFill:.12,exposure:1.08,contrast:.39,saturation:.52,tintColor:"#dedede",vignette:.5,bloomBrightness:-.8,skyZenith:"#74777b",skyHorizon:"#c2c2d1",cloudDensity:.85,cloudSpeed:1,hazeAmount:0,hazeStart:2500},noche:{sunIntensity:.6,sunColor:"#6b8fd4",shadowDarkness:.85,aoIntensity:2.7,skyFill:.38,groundFill:.1,exposure:1.08,contrast:.41,saturation:.5,tintColor:"#bec7d5",vignette:.05,bloomBrightness:-.6,skyZenith:"#040611",skyHorizon:"#0a0f1f",cloudDensity:.24,cloudSpeed:.8,hazeAmount:.33,hazeStart:450}};function nt(e){const t=/^#?([0-9a-f]{6})$/i.exec(e.trim());if(!t)return[1,1,1];const o=parseInt(t[1],16);return[(o>>16&255)/255,(o>>8&255)/255,(o&255)/255]}const $o=[{title:"Sol y Sombras",items:[{key:"sunIntensity",label:"Intensidad sol",min:.2,max:6,step:.05,type:"range"},{key:"sunColor",label:"Color sol",type:"color"},{key:"shadowDarkness",label:"Luz en sombra",min:.05,max:.85,step:.01,type:"range"},{key:"aoIntensity",label:"Oclusión (AO)",min:0,max:4,step:.05,type:"range"},{key:"skyFill",label:"Relleno fachadas",min:0,max:.6,step:.01,type:"range"},{key:"groundFill",label:"Relleno suelo",min:0,max:.4,step:.01,type:"range"}]},{title:"Color y Cámara",items:[{key:"exposure",label:"Exposición",min:.6,max:1.6,step:.02,type:"range"},{key:"contrast",label:"Contraste",min:0,max:.6,step:.01,type:"range"},{key:"saturation",label:"Saturación",min:.4,max:1.6,step:.02,type:"range"},{key:"tintColor",label:"Tinte color",type:"color"},{key:"vignette",label:"Viñeta",min:0,max:.5,step:.01,type:"range"},{key:"bloomBrightness",label:"Bloom",min:-.8,max:.2,step:.02,type:"range"}]},{title:"Cielo, Nubes y Neblina",items:[{key:"skyZenith",label:"Cielo cenit",type:"color"},{key:"skyHorizon",label:"Cielo horizonte",type:"color"},{key:"cloudDensity",label:"Densidad nubes",min:0,max:1,step:.02,type:"range"},{key:"cloudSpeed",label:"Velocidad nubes",min:0,max:3,step:.05,type:"range"},{key:"hazeAmount",label:"Neblina",min:0,max:.5,step:.01,type:"range"},{key:"hazeStart",label:"Inicio neblina (m)",min:200,max:2500,step:50,type:"range"}]}];function Qo(e){const t={dia:{...Ge.dia},tarde:{...Ge.tarde},noche:{...Ge.noche}};let o="dia";const a=document.createElement("button");a.id="btnLookStudio",a.className="look-toggle",a.textContent="⚙ Ajustar luz",a.title="Abrir editor de iluminación y color (L)",document.body.appendChild(a);const i=document.createElement("aside");i.id="lookPanel",i.className="look-panel",i.hidden=!0,i.innerHTML=`
    <div class="lp-head">
      <div>
        <small>Editor de escena</small>
        <strong id="lpPresetName">Día · 10:10</strong>
      </div>
      <button id="lpClose" aria-label="Cerrar">×</button>
    </div>
    <div class="lp-body" id="lpBody"></div>
    <div class="lp-foot">
      <button id="lpCopy" class="lp-primary">Copiar JSON</button>
      <button id="lpReset">Restablecer</button>
    </div>
  `,document.body.appendChild(i);const s=i.querySelector("#lpBody"),l=new Map;for(const g of $o){const k=document.createElement("section");k.className="lp-sec";const I=document.createElement("h4");I.textContent=g.title,k.appendChild(I);for(const M of g.items){const E=document.createElement("label");E.className="lp-row";const U=document.createElement("span");U.className="lp-lbl",U.textContent=M.label,E.appendChild(U);const _=document.createElement("input");_.type=M.type,M.type==="range"&&(_.min=String(M.min),_.max=String(M.max),_.step=String(M.step));const R=M.type==="range"?document.createElement("span"):void 0;R&&(R.className="lp-val"),_.addEventListener("input",()=>{const me=t[o];if(M.type==="range"){const se=parseFloat(_.value);me[M.key]=se,R&&(R.textContent=M.step&&M.step>=1?String(Math.round(se)):se.toFixed(2))}else me[M.key]=_.value;e(o,me)});const ee=document.createElement("div");ee.className="lp-ctrl",ee.appendChild(_),R&&ee.appendChild(R),E.appendChild(ee),k.appendChild(E),l.set(M.key,{input:_,val:R})}s.appendChild(k)}const h={dia:"Día · 10:10",tarde:"Tarde · 16:50",noche:"Noche · 19:35"};function u(){const g=t[o],k=i.querySelector("#lpPresetName");k&&(k.textContent=h[o]);for(const[I,{input:M,val:E}]of l){const U=g[I];if(M.value=String(U),E&&typeof U=="number"){const _=parseFloat(M.step||"0.01");E.textContent=_>=1?String(Math.round(U)):U.toFixed(2)}}}const v=()=>{i.hidden=!i.hidden,a.classList.toggle("on",!i.hidden)};a.addEventListener("click",v),i.querySelector("#lpClose")?.addEventListener("click",v);const w=i.querySelector("#lpCopy");return w.addEventListener("click",async()=>{const g=JSON.stringify({active:o,presets:t},null,2);try{await navigator.clipboard.writeText(g),w.textContent="¡JSON copiado!",setTimeout(()=>w.textContent="Copiar JSON",1800)}catch{prompt("Copia este JSON:",g)}}),i.querySelector("#lpReset")?.addEventListener("click",()=>{t[o]={...Ge[o]},u(),e(o,t[o])}),addEventListener("keydown",g=>{g.code==="KeyL"&&!g.ctrlKey&&!g.metaKey&&!g.altKey&&v()}),u(),{setActivePreset(g){o=g,u()},getPreset(g){return t[g]},toggle:v}}const ea={planos:{nombre:"Planos finales",o:{exposure:1.06,contrast:.18,saturation:1.08,tintColor:"#fff8f0",vignette:.1,shadowDarkness:.36,bloomBrightness:-.65,skyFill:.34,groundFill:.18,skyZenith:"#5f86b3",skyHorizon:"#d9dee0",hazeAmount:.06,hazeStart:600},sol:1},natural:{nombre:"Natural",o:{exposure:1.04,contrast:.2,saturation:1.05,tintColor:"#ffffff",vignette:.18,shadowDarkness:.45,bloomBrightness:-.6}},calido:{nombre:"Cálido",o:{exposure:1.06,contrast:.24,saturation:1.14,tintColor:"#fff0dc",vignette:.25,shadowDarkness:.42,bloomBrightness:-.5},sol:1.05},claro:{nombre:"Render claro",o:{exposure:1.16,contrast:.1,saturation:.96,tintColor:"#fbfcff",vignette:.08,shadowDarkness:.28,bloomBrightness:-.7}},cine:{nombre:"Cinematográfico",o:{exposure:.98,contrast:.42,saturation:.86,tintColor:"#f3ece3",vignette:.55,shadowDarkness:.5,bloomBrightness:-.45}},dramatico:{nombre:"Dramático",o:{exposure:.94,contrast:.55,saturation:1.1,tintColor:"#fff6ec",vignette:.62,shadowDarkness:.62,bloomBrightness:-.4},sol:1.12}};function ta(e,t,o){if(t==="panel")return e;const a=ea[t],i={...e,...a.o};return i.exposure=e.exposure+((a.o.exposure??e.exposure)-e.exposure)*(1-o),i.sunIntensity=e.sunIntensity*(a.sol??1),i}const Bt=4.7*Math.PI/180,oa="2026-11-16",Vt=-18.6*Math.PI/180,oo=11.68;function aa(e){const t=(e-oo)*15*Math.PI/180,o=Math.sin(Bt)*Math.sin(Vt)+Math.cos(Bt)*Math.cos(Vt)*Math.cos(t);return Math.asin(o)*180/Math.PI}const jt=(e,t,o)=>{const a=Math.max(0,Math.min(1,(o-e)/(t-e)));return a*a*(3-2*a)},Wt=e=>[1,3,5].map(t=>parseInt(e.slice(t,t+2),16)),ia=e=>"#"+e.map(t=>Math.round(Math.max(0,Math.min(255,t))).toString(16).padStart(2,"0")).join(""),_e=(e,t,o)=>{const a=Wt(e),i=Wt(t);return ia(a.map((s,l)=>s+(i[l]-s)*o))};function qt(e,t,o){const a={...e};for(const i of Object.keys(e)){const s=e[i],l=t[i];a[i]=typeof s=="number"&&typeof l=="number"?s+(l-s)*o:typeof s=="string"&&typeof l=="string"&&s.startsWith("#")?_e(s,l,o):o<.5?s:l}return a}function na(e,t,o,a,i){const s=aa(e),l=jt(2,-7,s),h=jt(26,6,s)*(1-l);let u=qt(o,a,h);u=qt(u,i,l),e<oo&&(u={...u,sunColor:_e(u.sunColor,"#fff1e2",.35*(1-l))});const v=t==="nublado"?1:t==="lluvia"?1.35:0;if(v){const I=Math.min(1,v);u={...u,sunIntensity:u.sunIntensity*(1-.68*I-(t==="lluvia"?.12:0)),shadowDarkness:u.shadowDarkness*(1-.6*I),cloudDensity:Math.max(u.cloudDensity,t==="lluvia"?1:.96),saturation:u.saturation*(1-.22*I),exposure:u.exposure*(1-(t==="lluvia"?.14:.06)),contrast:u.contrast*(1-.35*I),skyZenith:_e(u.skyZenith,t==="lluvia"?"#5d636a":"#8a9097",.85*(1-l)),skyHorizon:_e(u.skyHorizon,t==="lluvia"?"#868c93":"#b3b7bd",.85*(1-l)),sunColor:_e(u.sunColor,"#dfe4ea",.6*I),hazeAmount:u.hazeAmount+(t==="lluvia"?.22:.1),hazeStart:u.hazeStart*(t==="lluvia"?.45:.7),bloomBrightness:u.bloomBrightness-.2}}const w=Math.floor(e),g=Math.floor((e-w)*60),k=Qt.fromIso8601(`${oa}T${String(w).padStart(2,"0")}:${String(g).padStart(2,"0")}:00-05:00`);return{look:u,night:l,tarde:h,fecha:k,lluvia:t==="lluvia"?1:0,etiqueta:`${String(w).padStart(2,"0")}:${String(g).padStart(2,"0")}`}}function sa(){return new ht({name:"hlf_lluvia",uniforms:{uRain:0,uTime:0},fragmentShader:`
      uniform sampler2D colorTexture;
      uniform float uRain;
      uniform float uTime;
      in vec2 v_textureCoordinates;
      float h11(float n) { return fract(sin(n * 127.1) * 43758.5453); }
      float capa(vec2 uv, float esc, float vel, float sem) {
        vec2 p = uv * vec2(esc, esc * 0.18);
        p.x += p.y * 0.12;                      // viento
        p.y += uTime * vel;
        float col = floor(p.x);
        float r = h11(col + sem);
        float y = fract(p.y + r * 7.0);
        float gota = smoothstep(0.0, 0.05, y) * (1.0 - smoothstep(0.05, 0.42, y));
        float ancho = 1.0 - smoothstep(0.0, 0.07, abs(fract(p.x) - 0.5));
        return gota * ancho * step(0.55, r);
      }
      void main() {
        vec4 c = texture(colorTexture, v_textureCoordinates);
        if (uRain <= 0.0) { out_FragColor = c; return; }
        vec2 uv = v_textureCoordinates;
        float v = capa(uv, 220.0, 1.6, 1.0) * 0.55 + capa(uv, 140.0, 1.2, 9.0) * 0.4 + capa(uv, 90.0, 0.9, 17.0) * 0.3;
        vec3 col = c.rgb * mix(1.0, 0.86, uRain);
        col = mix(col, vec3(0.80, 0.84, 0.88), clamp(v * 0.45 * uRain, 0.0, 0.45));
        out_FragColor = vec4(col, c.a);
      }
    `})}function ra(e){const t=document.createElement("style");t.textContent=`
    .tiempo { position: fixed; left: 50%; transform: translateX(-50%); bottom: 82px; z-index: 6; display: flex; align-items: center; gap: 10px;
      padding: 8px 12px; border-radius: 14px; background: rgba(12,16,22,.62); border: 1px solid rgba(255,255,255,.13);
      backdrop-filter: blur(16px) saturate(140%); -webkit-backdrop-filter: blur(16px) saturate(140%); color: #eef2f7;
      font: 500 12px ui-sans-serif,-apple-system,"Segoe UI",Inter,system-ui,sans-serif; width: auto; }
    .tiempo .lbl { color: rgba(238,242,247,.6); font-size: 11px; letter-spacing: .14em; text-transform: uppercase; padding-left: 4px; }
    .tiempo button { all: unset; cursor: pointer; padding: 6px 10px; border-radius: 9px; color: rgba(238,242,247,.75); white-space: nowrap; }
    .tiempo button:hover { background: rgba(255,255,255,.08); color: #fff; }
    .tiempo button.on { background: #e8eef6; color: #0a0e14; font-weight: 600; }
    .tiempo .play { width: 26px; text-align: center; font-size: 13px; }
    .tiempo input[type=range] { flex: 1; min-width: 80px; accent-color: #f2c48a; }
    .tiempo .h { font-variant-numeric: tabular-nums; min-width: 40px; text-align: right; font-weight: 600; }
    .tiempo select { background: rgba(255,255,255,.08); color: #eef2f7; border: 1px solid rgba(255,255,255,.16); border-radius: 9px; padding: 5px 8px; font: inherit; }
    .tiempo select option { color: #111; }
    .tiempo .sep { width: 1px; height: 18px; background: rgba(255,255,255,.14); }
    @media (max-width: 720px) { .tiempo { bottom: 74px; flex-wrap: wrap; } }
  `,document.head.appendChild(t);const o=document.createElement("div");o.className="tiempo",o.innerHTML=`
    <span class="lbl">Filtro</span>
    <select aria-label="Filtro de imagen" title="Filtro de imagen">
      <option value="planos" selected>Planos finales</option>
      <option value="natural">Natural</option>
      <option value="calido">Cálido</option>
      <option value="claro">Render claro</option>
      <option value="cine">Cinematográfico</option>
      <option value="dramatico">Dramático</option>
      <option value="panel">Ajuste manual</option>
    </select>`,document.body.appendChild(o);const a=o.querySelector("input")??document.createElement("input"),i=o.querySelector(".h")??document.createElement("span"),s=o.querySelector(".play")??document.createElement("button"),l=o.querySelector("select");l.addEventListener("change",()=>e.onFiltro(l.value)),a.value=String(e.hora),a.addEventListener("input",()=>e.onHora(Number(a.value)));let h=!0;return s.addEventListener("click",()=>{h=!h,s.textContent=h?"❚❚":"▶",e.onPlay(h)}),o.querySelectorAll("[data-clima]").forEach(u=>u.addEventListener("click",()=>{o.querySelectorAll("[data-clima]").forEach(v=>v.classList.toggle("on",v===u)),e.onClima(u.dataset.clima)})),{setHora(u,v){document.activeElement!==a&&(a.value=String(u)),i.textContent=v},setPlay(u){h=u,s.textContent=u?"❚❚":"▶"}}}Lo.defaultAccessToken=Ee.ionToken;const L=e=>document.getElementById(e),vt=L("cesiumContainer"),Yt=L("loading"),la=L("loadBar"),ao=L("loadLabel"),ca=L("loadPct");function we(e,t){ao.textContent=e;const o=Math.round(Math.max(0,Math.min(1,t))*100);la.style.width=o+"%",ca.textContent=o+"%"}const H=new ko(vt,{animation:!1,timeline:!1,baseLayerPicker:!1,geocoder:!1,homeButton:!1,sceneModePicker:!1,navigationHelpButton:!1,fullscreenButton:!1,infoBox:!1,selectionIndicator:!1,shadows:!0,terrainShadows:ce.RECEIVE_ONLY,terrain:To.fromWorldTerrain({requestWaterMask:!1,requestVertexNormals:!0}),baseLayer:So.fromProviderAsync(Kt.fromAssetId(Ee.imageryAssetId),{}),contextOptions:{webgl:{alpha:!1,antialias:!0,powerPreference:"high-performance",preserveDrawingBuffer:!1}},requestRenderMode:!1,useBrowserRecommendedResolution:!1}),x=H.scene;x.globe.enableLighting=!0;x.globe.showGroundAtmosphere=!0;x.globe.depthTestAgainstTerrain=!0;x.globe.maximumScreenSpaceError=2;x.fog.enabled=!1;x.fog.density=18e-5;x.fog.minimumBrightness=.04;x.highDynamicRange=!0;x.msaaSamples=4;x.postProcessStages.fxaa.enabled=!0;x.screenSpaceCameraController.enableCollisionDetection=!1;x.light=new zo({intensity:3,color:ue.fromCssColorString("#fff4e3")});const de=H.shadowMap;de.softShadows=!0;de.size=4096;de.maximumDistance=1200;de.darkness=.24;de.normalOffset=!0;{const e=de;e._primitiveBias.depthBias=8e-4,e._primitiveBias.normalOffsetScale=1.6,e._primitiveBias.normalShadingSmooth=.35}const xe=x.postProcessStages.ambientOcclusion;xe.enabled=!0;xe.uniforms.intensity=2.1;xe.uniforms.bias=.08;xe.uniforms.lengthCap=.35;xe.uniforms.stepSize=1.4;xe.uniforms.blurStepSize=1;const he=x.postProcessStages.bloom;he.enabled=!0;he.uniforms.glowOnly=!1;he.uniforms.contrast=128;he.uniforms.brightness=-.36;he.uniforms.delta=1;he.uniforms.sigma=2.6;he.uniforms.stepSize=1.5;const ua=pt(),st=e=>{const t=O.getColumn(ua,e,new ze);return new m(t.x,t.y,t.z)},ne=jo(st(0),st(1),st(2));x.postProcessStages.add(ne);const ie=Wo();x.postProcessStages.add(ie);H.camera.frustum.fov=Je.toRadians(48);const Gt=(()=>{try{const e=x.context._gl,t=e.getExtension("WEBGL_debug_renderer_info");return t?String(e.getParameter(t.UNMASKED_RENDERER_WEBGL)):""}catch{return""}})(),da=/Intel|UHD|Iris|Mali|Adreno|Apple GPU|SwiftShader/i.test(Gt)&&!/Arc/i.test(Gt);let S=null;const Ae=matchMedia("(pointer: coarse)").matches||Math.min(innerWidth,innerHeight)<600;window.__MOVIL__=Ae;let B=Ae?.25:da?.5:1;function Be(){const e=Math.min(window.devicePixelRatio||1,2);H.resolutionScale=Ae?Math.min(e,1.5):e,de.size=B>=1?4096:B>=.5?2048:1024,de.softShadows=B>=.5,xe.enabled=B>=1,he.enabled=B>=.5,x.msaaSamples=B>=.5?4:2,H.shadows=B>=.5,S?.tileset&&(S.tileset.maximumScreenSpaceError=B>=1?8:B>=.5?12:24),x.globe.maximumScreenSpaceError=B>=.5?2:4}Be();H.clock.shouldAnimate=!1;H.clock.currentTime=Qt.fromIso8601("2026-06-21T16:50:00-05:00");const A=new Do(H),gt=e=>Z(Ne[e].e,Ne[e].n,Ne[e].u);A.flyTo({pivot:gt("lote"),heading:Ce.lote.heading,pitch:Ce.lote.pitch,range:Ce.lote.range},0);A.groundHeight=e=>x.globe.getHeight(e);const ha=[{id:"dia",iso:"2026-06-21T16:50:00-05:00",night:.04,tarde:1,fog:22e-5,label:"10:10",sun:5.75,color:"#ffe3c4"},{id:"tarde",iso:"2026-06-21T16:50:00-05:00",night:.04,tarde:1,fog:22e-5,label:"16:50",sun:5.75,color:"#ffe3c4"},{id:"noche",iso:"2026-06-21T19:35:00-05:00",night:1,tarde:0,fog:22e-5,label:"19:35",sun:.6,color:"#6b8fd4"}];let ae=.04,ye=1;function et(e){x.light.intensity=e.sunIntensity,x.light.color=ue.fromCssColorString(e.sunColor),de.darkness=e.shadowDarkness,xe.uniforms.intensity=e.aoIntensity,he.uniforms.brightness=e.bloomBrightness,ie.uniforms.uExposure=e.exposure,ie.uniforms.uContrast=e.contrast,ie.uniforms.uSaturation=e.saturation;const[t,o,a]=nt(e.tintColor);ie.uniforms.uTint=new m(t,o,a),ie.uniforms.uVignette=e.vignette;const[i,s,l]=nt(e.skyZenith);ne.uniforms.uSkyZenith=new m(i,s,l);const[h,u,v]=nt(e.skyHorizon);ne.uniforms.uSkyHorizon=new m(h,u,v),ne.uniforms.uCloudDensity=e.cloudDensity,ne.uniforms.uCloudSpeed=e.cloudSpeed,S?.setLook({skyFill:e.skyFill,groundFill:e.groundFill,hazeAmount:e.hazeAmount,hazeStart:e.hazeStart})}const Re=Qo((e,t)=>et(t));et(Re.getPreset("dia"));ne.uniforms.uNight=ae;ne.uniforms.uTarde=ye;ie.uniforms.uNight=ae;ie.uniforms.uTarde=ye;x.skyAtmosphere&&(x.skyAtmosphere.hueShift=0,x.skyAtmosphere.saturationShift=.08,x.skyAtmosphere.brightnessShift=-.04);const ma={dia:10.17,tarde:16.83,noche:19.58};let X=10.17,He="sol",io="planos",$e=!1,ge=null,De=-1;const no=x.postProcessStages.add(sa()),yt=ra({hora:X,onHora:e=>{X=e,ge=null,$e=!1,yt.setPlay(!1)},onClima:e=>{He=e,De=-1},onPlay:e=>{$e=e},onFiltro:e=>{io=e,De=-1}});function fa(){const e=na(X,He,Re.getPreset("dia"),Re.getPreset("tarde"),Re.getPreset("noche"));H.clock.currentTime=e.fecha,et(ta(e.look,io,e.night)),ae=e.night,ye=e.tarde,S?.setNight(ae),S?.setTarde(ye),ne.uniforms.uNight=ae,ne.uniforms.uTarde=ye,ie.uniforms.uNight=ae,ie.uniforms.uTarde=ye,no.uniforms.uRain=e.lluvia,x.skyAtmosphere&&(x.skyAtmosphere.brightnessShift=-.55*ae-(He==="lluvia"?.2:He==="nublado"?.08:0),x.skyAtmosphere.saturationShift=.06-.3*ae-(He==="sol"?0:.35));const t=L("clockLabel");t&&(t.textContent=e.etiqueta),yt.setHora(X,e.etiqueta);const o=ae>.5?"noche":ye>.5?"tarde":"dia";document.querySelectorAll("[data-light]").forEach(a=>a.classList.toggle("on",a.dataset.light===o))}function pa(e){$e=!1,yt.setPlay(!1),ge={from:X,to:ma[e.id]??X,start:performance.now()}}document.querySelectorAll("[data-light]").forEach(e=>{e.addEventListener("click",()=>{const t=ha.find(o=>o.id===e.dataset.light);t&&pa(t)})});let Te=!1;const dt=L("btnOrbit"),xt=L("btnPedestrian");function Le(){Te=!1,dt?.classList.remove("on")}function va(e){document.querySelectorAll(".dock [data-view]").forEach(t=>t.classList.toggle("on",t.dataset.view===e))}function wt(e,t=2){Le(),A.isWalking&&A.exitWalk(),va(e);const o=Ce[e];A.flyTo({pivot:gt(o.place),heading:o.heading,pitch:o.pitch,range:o.range},t)}document.querySelectorAll(".dock [data-view]").forEach(e=>e.addEventListener("click",()=>wt(e.dataset.view,e.dataset.view==="general"?2.4:2)));xt?.addEventListener("click",()=>{Le(),A.isWalking?A.exitWalk():A.enterWalk(G?so(G):Z(34,0,0))});A.onModeChange=e=>{xt?.classList.toggle("on",e);const t=L("hint");t&&e&&(t.textContent="Peatonal: arrastra para mirar · WASD o flechas para caminar · Shift para correr · Doble clic para ir a un punto",t.classList.remove("fade"),setTimeout(()=>t.classList.add("fade"),7e3))};dt?.addEventListener("click",()=>{Te=!Te,dt.classList.toggle("on",Te),Te&&A.isWalking&&A.exitWalk()});vt.addEventListener("pointerdown",Le);vt.addEventListener("wheel",Le,{passive:!0});addEventListener("keydown",e=>{e.code==="Escape"&&(A.isWalking?A.exitWalk():tt(null)),(e.code==="KeyH"||e.code==="Home")&&wt("general",2.2),e.code==="KeyP"&&xt?.click()});const rt=[];function ga(){if(!Nt.length)return;const t=Nt.map(([i,s])=>Se.fromCartesian(Z(i,s,0))).flatMap(i=>[Je.toDegrees(i.longitude),Je.toDegrees(i.latitude)]),o=Me.height;rt.push(H.entities.add({polygon:{hierarchy:m.fromDegreesArray(t),height:o+.25,material:ue.fromCssColorString("#3b76a8").withAlpha(.28),shadows:ce.DISABLED}}));const a=[...t,t[0],t[1]];rt.push(H.entities.add({polyline:{positions:m.fromDegreesArrayHeights(a.flatMap((i,s)=>s%2?[i,o+.6]:[i])),width:4,material:new Ao({glowPower:.25,color:ue.fromCssColorString("#7fb6e6")})}})),rt.push(H.entities.add({position:Z(Ne.lote.e,Ne.lote.n,42),billboard:{image:"./logos/pin-rivers.svg",width:58,height:70,verticalOrigin:Po.BOTTOM,disableDepthTestDistance:Number.POSITIVE_INFINITY}}))}let G=null,Oe=null,Xe=null;const Ze=L("card");function ya(e){return Z((e.bb[0]+e.bb[2])/2,(e.bb[1]+e.bb[3])/2,e.b+e.h*.5)}function so(e){return Z((e.bb[0]+e.bb[2])/2,e.bb[1]-9,e.b)}function tt(e){if(G=e,Xe&&(H.entities.remove(Xe),Xe=null),!e||!S){Ze&&(Ze.hidden=!0);return}const t=e.r.map(([i,s])=>Z(i,s,0,S.matrix)),o=Me.height+e.b-.5;Xe=H.entities.add({polygon:{hierarchy:new Eo(t),height:o,extrudedHeight:o+e.h+1.6,material:ue.fromCssColorString("#9dc4ea").withAlpha(.2),outline:!0,outlineColor:ue.fromCssColorString("#d7ebff"),shadows:ce.DISABLED}});const a=Math.abs(e.r.reduce((i,s,l)=>{const h=e.r[(l+1)%e.r.length];return i+s[0]*h[1]-h[0]*s[1]},0)/2);L("cardKind").textContent="Contexto",L("cardTitle").textContent=`Edificación ${e.id+1}`,L("cardData").innerHTML=`<dt>Pisos aprox.</dt><dd>${e.p}</dd><dt>Altura</dt><dd>${e.h.toFixed(1)} m</dd><dt>Huella</dt><dd>${Math.round(a).toLocaleString("es-CO")} m²</dd><dt>Área aprox.</dt><dd>${Math.round(a*e.p).toLocaleString("es-CO")} m²</dd>`,Ze&&(Ze.hidden=!1)}A.onPick=e=>{S&&tt(e?S.buildingAt(e):null)};L("cardClose")?.addEventListener("click",()=>tt(null));L("cardFocus")?.addEventListener("click",()=>{if(!G)return;Le();const e=Math.max(G.bb[2]-G.bb[0],G.bb[3]-G.bb[1],G.h);A.flyTo({pivot:ya(G),pitch:-.42,range:Math.max(60,e*2.1)},1.7)});L("cardWalk")?.addEventListener("click",()=>{G&&(Le(),A.enterWalk(so(G)))});const lt=L("status"),Xt=L("statusText");async function xa(e=25e3){const t=performance.now()+e;let o=0;for(;performance.now()<t;){const a=x.globe.tilesLoaded,i=!S?.tileset||S.tileset.tilesLoaded;if(a&&i){if(o||(o=performance.now()),performance.now()-o>=600)break}else o=0;await new Promise(s=>setTimeout(s,150))}for(let a=0;a<8;a++)await new Promise(i=>requestAnimationFrame(i))}async function wa(){we("Cargando el contexto de Rivers Mall...",.05),await new Promise(i=>setTimeout(i,30)),S=await Jo(H,(i,s)=>we(i,.05+s*.2),(i,s,l)=>{we(`Cargando secciones (${i}/${s}) · ${l}`,.25+i/Math.max(1,s)*.45),!(!lt||!Xt)&&(lt.hidden=!1,Xt.textContent=i<s?`Cargando secciones ${i}/${s} · ${l}`:`Modelo completo · ${s} secciones`,i>=s&&setTimeout(()=>lt.classList.add("fade"),2600))}),S.setNight(ae),S.setTarde(ye);const e=document.querySelector("[data-light].on")?.dataset.light||"dia";et(Re.getPreset(e)),Be(),ga(),A.flyTo({pivot:gt("lote"),heading:Ce.general.heading,pitch:Ce.general.pitch,range:Ce.general.range},0),S.startBackground();const t=(async()=>{await S.done,Oe=await Ko(H,S.matrix,Ae?30:90),Oe&&await Oe.ready})();Ae?(we("Cargando la foto aérea...",.8),await Promise.race([S.aerial,new Promise(i=>setTimeout(i,2e4))])):(we("Cargando la ciudad y la vegetación...",.7),await t),window.__ALL__=!0,we("Renderizando...",.94),await xa(Ae?4e3:12e3),we("Listo",1);const o=L("btnEntrar");o&&!new URLSearchParams(location.search).has("directo")&&(o.disabled=!1,o.textContent="Entrar",await new Promise(i=>o.addEventListener("click",()=>i(),{once:!0}))),Yt.classList.add("done"),setTimeout(()=>Yt.remove(),900),wt("lote",4.2);const a=L("hint");a&&setTimeout(()=>a.classList.add("fade"),9e3),window.__READY__=!0}const V={fps:0,frames:0,t0:performance.now(),low:0};window.__DBG__={Cesium:Mo,viewer:H,cam:A,getSite:()=>S,enuToWorld:Z,select:tt,stats:V,getTrafico:()=>Oe,setQuality:e=>{B=e,Be()}};wa().catch(e=>{console.error(e),ao.textContent="No se pudo cargar la escena",window.__LOAD_ERROR__=String(e?.message??e)});let Zt=performance.now(),ct=0;function ro(){const e=performance.now(),t=Math.min(.1,(e-Zt)/1e3);if(Zt=e,ge){const a=Math.min(1,(e-ge.start)/1800),i=a<.5?4*a*a*a:1-Math.pow(-2*a+2,3)/2;X=ge.from+(ge.to-ge.from)*i,a>=1&&(ge=null)}else $e&&(X+=t/7,X>20.6&&(X=5.6));(Math.abs(X-De)>.004||De<0)&&(De=X,fa()),no.uniforms.uTime=e*.001,Oe?.update(t);const o=e*.001;if(S?.setTime(o),ne.uniforms.uTime=o,Te&&!A.isWalking&&A.flyTo({heading:A.state.heading+.16*t},0),A.update(t),V.frames++,e-V.t0>=2e3){V.fps=Math.round(V.frames*1e3/(e-V.t0)),V.frames=0,V.t0=e,window.__FPS__=V.fps;const a=!!S&&S.sections.loaded>=S.sections.total&&e-ct>8e3;S&&S.sections.loaded>=S.sections.total&&!ct&&(ct=e),a&&document.visibilityState==="visible"&&(V.fps<20&&B>.25&&!window.__DBG__.lock?++V.low>=3&&(B=B>=1?.5:.25,V.low=0,Be()):V.low=0)}requestAnimationFrame(ro)}requestAnimationFrame(ro);addEventListener("resize",Be);
