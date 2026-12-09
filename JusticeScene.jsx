import { useEffect, useRef } from "react";
import * as THREE from "three";

export default function JusticeScene() {
  const host = useRef(null);

  useEffect(() => {
    const element = host.current;
    if (!element) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0, 2.25, 8.8);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    element.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xdceaff, 0x172337, 2.1));
    const key = new THREE.DirectionalLight(0xffe3ad, 3.3);
    key.position.set(4, 7, 6); scene.add(key);
    const rim = new THREE.PointLight(0x79b9ff, 35, 12);
    rim.position.set(-4, 2, 1); scene.add(rim);
    const warm = new THREE.PointLight(0xc6a15b, 24, 10);
    warm.position.set(2, -1, 4); scene.add(warm);

    const gold = new THREE.MeshStandardMaterial({ color: 0xb58a4a, metalness: .82, roughness: .28 });
    const bright = new THREE.MeshStandardMaterial({ color: 0xe0bd78, metalness: .8, roughness: .22 });
    const shadow = new THREE.MeshStandardMaterial({ color: 0x70512c, metalness: .72, roughness: .38 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x142338, metalness: .55, roughness: .35 });
    const statue = new THREE.Group(); scene.add(statue);

    function add(geometry, material, parent = statue, position = [0,0,0], rotation = [0,0,0]) {
      const obj = new THREE.Mesh(geometry, material);
      obj.position.set(...position); obj.rotation.set(...rotation);
      obj.castShadow = true; obj.receiveShadow = true; parent.add(obj); return obj;
    }
    function chainLink(parent, position, scale = 1, rotation = 0, material = bright) {
      const group = new THREE.Group();
      group.position.set(...position); group.rotation.y = rotation; parent.add(group);
      add(new THREE.TorusGeometry(.22 * scale, .075 * scale, 12, 28), material, group, [0,0,0], [Math.PI/2,0,0]);
    }
    // Tiered pedestal
    add(new THREE.CylinderGeometry(1.12,1.28,.25,64), dark, statue, [0,-2.45,0]);
    add(new THREE.CylinderGeometry(.92,1.05,.18,64), bright, statue, [0,-2.25,0]);
    add(new THREE.CylinderGeometry(.78,.9,.22,64), shadow, statue, [0,-2.05,0]);
    add(new THREE.BoxGeometry(1.1,.12,.82), gold, statue, [0,-1.89,0]);

    // Flowing robe and torso silhouette
    const profile = [
      new THREE.Vector2(.18,-1.82),new THREE.Vector2(.34,-1.72),new THREE.Vector2(.4,-1.25),
      new THREE.Vector2(.31,-.78),new THREE.Vector2(.25,-.36),new THREE.Vector2(.35,.12),
      new THREE.Vector2(.38,.48),new THREE.Vector2(.23,.7),new THREE.Vector2(.16,.75)
    ];
    add(new THREE.LatheGeometry(profile,48), gold);
    add(new THREE.TorusGeometry(.32,.045,10,40), bright, statue, [0,-.38,0], [Math.PI/2,0,0]);
    add(new THREE.SphereGeometry(.22,24,18), gold, statue, [0,.77,0]);
    add(new THREE.CylinderGeometry(.105,.12,.25,24), bright, statue, [0,1.02,0]);
    add(new THREE.SphereGeometry(.19,28,24), bright, statue, [0,1.25,0]);
    add(new THREE.ConeGeometry(.045,.13,12), gold, statue, [0,1.25,.19], [Math.PI/2,0,0]);
    add(new THREE.SphereGeometry(.205,24,14,0,Math.PI*2,0,Math.PI/2), shadow, statue, [0,1.34,0]);
    add(new THREE.TorusGeometry(.205,.035,10,32), bright, statue, [0,1.38,0]);
    for (let i=0;i<7;i++) {
      const a = i/7*Math.PI*2;
      add(new THREE.ConeGeometry(.055,.48,5), bright, statue,
        [Math.cos(a)*.29,1.63+Math.sin(a)*.08,Math.sin(a)*.29],
        [Math.sin(a)*.45,0,-Math.cos(a)*.45]);
    }

    function rod(a,b,r1,r2,material=gold) {
      const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
      const direction = new THREE.Vector3().subVectors(B,A);
      const cylinder = add(new THREE.CylinderGeometry(r2,r1,direction.length(),16), material, statue,
        A.clone().add(B).multiplyScalar(.5).toArray());
      cylinder.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0), direction.normalize());
    }
    // Arms and tablet
    rod([-.27,.55,0],[-.7,.95,0],.12,.095);
    rod([-.7,.95,0],[-.92,1.72,0],.095,.075);
    add(new THREE.SphereGeometry(.1,16,12),bright,statue,[-.92,1.72,0]);
    rod([.28,.52,0],[.62,.15,.02],.12,.09);
    rod([.62,.15,.02],[.65,-.75,.02],.09,.07);
    add(new THREE.BoxGeometry(.42,.72,.13),shadow,statue,[.69,-.95,.04],[0,0,-.1]);
    add(new THREE.BoxGeometry(.45,.05,.15),bright,statue,[.69,-.59,.04],[0,0,-.1]);
    // Torch and flame
    rod([-.92,1.68,0],[-1.04,2.22,0],.045,.04,bright);
    add(new THREE.CylinderGeometry(.2,.09,.22,24),bright,statue,[-1.04,2.25,0]);
    add(new THREE.ConeGeometry(.16,.46,24),gold,statue,[-1.04,2.58,0]);
    add(new THREE.SphereGeometry(.09,16,12),bright,statue,[-1.04,2.79,0]);

    // Fine raised folds
    for (let i=0;i<9;i++) {
      const x=-.27+i*.067;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(x*.65,.35,.29),new THREE.Vector3(x,.0,.34),
        new THREE.Vector3(x*1.5,-.7,.39),new THREE.Vector3(x*2,-1.55,.38)
      ]);
      add(new THREE.TubeGeometry(curve,24,.012,6,false),bright);
    }
    // Chain loops around the base plus a draped, interlinked chain behind the figure
    const chain = new THREE.Group(); statue.add(chain);
    for (let i=0;i<28;i++) {
      const a=i/28*Math.PI*2;
      chainLink(chain,[Math.cos(a)*1.18,-1.78,Math.sin(a)*.68],.78,i%2?Math.PI/2:0,i%3?bright:gold);
    }
    const drape = new THREE.Group(); statue.add(drape);
    for (let i=0;i<15;i++) {
      const t=i/14, x=-1.65+t*3.3, y=-.15-Math.sin(t*Math.PI)*.75;
      chainLink(drape,[x,y,-.42],.68,i%2?Math.PI/2:0,i%3?bright:shadow);
    }
    chainLink(statue,[-1.45,-1.1,.65],1.35,.15,bright);
    chainLink(statue,[1.45,-1.1,.65],1.35,1.5,gold);

    const particles = new THREE.Group(); scene.add(particles);
    for (let i=0;i<90;i++) {
      const s=.008+Math.random()*.018;
      const material=(i%3?bright:gold).clone();
      material.transparent=true; material.opacity=.25+Math.random()*.55;
      add(new THREE.SphereGeometry(s,6,6),material,particles,
        [(Math.random()-.5)*5,(Math.random()-.5)*5,(Math.random()-.5)*2-1]);
    }

    let target=0, current=0, dragging=false, lastX=0;
    const pointerDown=e=>{dragging=true;lastX=e.clientX;renderer.domElement.setPointerCapture(e.pointerId);};
    const pointerMove=e=>{if(dragging){target+=(e.clientX-lastX)*.009;lastX=e.clientX;}};
    const pointerUp=()=>{dragging=false;};
    renderer.domElement.addEventListener("pointerdown",pointerDown);
    renderer.domElement.addEventListener("pointermove",pointerMove);
    renderer.domElement.addEventListener("pointerup",pointerUp);
    renderer.domElement.addEventListener("pointercancel",pointerUp);

    const resize = () => {
      const width=element.clientWidth, height=element.clientHeight;
      renderer.setSize(width,height,false); camera.aspect=width/height; camera.updateProjectionMatrix();
    };
    const observer = new ResizeObserver(resize); observer.observe(element); resize();
    let frame;
    const clock = new THREE.Clock();
    const animate = () => {
      frame=requestAnimationFrame(animate);
      const t=clock.getElapsedTime();
      if(!dragging) target+=.0025;
      current+=(target-current)*.06;
      statue.rotation.y=current; statue.position.y=Math.sin(t*.8)*.035;
      particles.rotation.y=-t*.025;
      renderer.render(scene,camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frame); observer.disconnect();
      renderer.domElement.removeEventListener("pointerdown",pointerDown);
      renderer.domElement.removeEventListener("pointermove",pointerMove);
      renderer.domElement.removeEventListener("pointerup",pointerUp);
      renderer.domElement.removeEventListener("pointercancel",pointerUp);
      scene.traverse(obj=>{if(obj.geometry)obj.geometry.dispose();});
      renderer.dispose(); renderer.domElement.remove();
    };
  }, []);

  return <div className="statue-stage" aria-label="Rotating three-dimensional Lady Justice statue">
    <div className="stage-glow" /><div className="stage-ring ring-one" /><div className="stage-ring ring-two" />
    <div ref={host} className="three-host" />
    <div className="stage-caption"><span>01 / 03</span><span>THE SYMBOL OF JUSTICE</span></div>
    <div className="drag-hint">↔ &nbsp; DRAG TO ROTATE</div>
  </div>;
}