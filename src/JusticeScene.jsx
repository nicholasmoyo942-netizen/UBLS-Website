import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";

export default function JusticeScene() {
  const host = useRef(null);
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(31, 1, 0.1, 100);
    camera.position.set(0, 1.35, 9.4);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    el.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xe8efff, 0x24190d, 1.9));
    const key = new THREE.DirectionalLight(0xffe4b6, 5.2); key.position.set(4, 7, 6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); scene.add(key);
    const fill = new THREE.DirectionalLight(0x9eb9db, 2.0); fill.position.set(-5, 2, 4); scene.add(fill);
    const rim = new THREE.PointLight(0xd6a65c, 42, 13); rim.position.set(1, 3, -3); scene.add(rim);
    const front = new THREE.PointLight(0xffdca0, 18, 10); front.position.set(0, 0, 5); scene.add(front);

    const bronze = new THREE.MeshStandardMaterial({ color: 0x96703f, metalness: .86, roughness: .25 });
    const gold = new THREE.MeshStandardMaterial({ color: 0xc29a58, metalness: .9, roughness: .19 });
    const highlight = new THREE.MeshStandardMaterial({ color: 0xe4c487, metalness: .92, roughness: .16 });
    const shadowGold = new THREE.MeshStandardMaterial({ color: 0x594027, metalness: .72, roughness: .4 });
    const patina = new THREE.MeshStandardMaterial({ color: 0x243d3a, metalness: .58, roughness: .48 });
    const statue = new THREE.Group(); scene.add(statue);

    // Load the supplied high-detail Lady Justice GLB. The procedural sculpture
    // remains visible as a fallback until the external model has loaded.
    const gltfLoader = new GLTFLoader();
    gltfLoader.setMeshoptDecoder(MeshoptDecoder);
    let loadedModel = null;
    gltfLoader.load(
      "https://cdn.jsdelivr.net/gh/nicholasmoyo942-netizen/UBLS-Website@main/aiprintgen_Bronze%20Lady%20Justice%20Statue%20with%20Scales%20and%20Sword-preview.glb",
      (gltf) => {
        loadedModel = gltf.scene;
        loadedModel.updateMatrixWorld(true);
        const bounds = new THREE.Box3().setFromObject(loadedModel);
        const size = bounds.getSize(new THREE.Vector3());
        const center = bounds.getCenter(new THREE.Vector3());
        const desiredHeight = 4.45;
        const scale = desiredHeight / Math.max(size.y, 0.001);
        loadedModel.scale.setScalar(scale);
        loadedModel.position.set(-center.x * scale, -bounds.min.y * scale - 2.0, -center.z * scale);
        loadedModel.traverse((part) => {
          if (!part.isMesh) return;
          part.castShadow = true;
          part.receiveShadow = true;
          const materials = Array.isArray(part.material) ? part.material : [part.material];
          materials.forEach((material) => {
            if (!material) return;
            if ("metalness" in material) material.metalness = Math.max(material.metalness, 0.78);
            if ("roughness" in material) material.roughness = Math.min(material.roughness, 0.32);
            material.needsUpdate = true;
          });
        });
        // Replace the geometric placeholder only after the GLB is ready.
        while (statue.children.length) {
          const child = statue.children[0];
          statue.remove(child);
          child.traverse?.((part) => {
            part.geometry?.dispose?.();
            const mats = Array.isArray(part.material) ? part.material : [part.material];
            mats.forEach((mat) => mat?.dispose?.());
          });
        }
        statue.add(loadedModel);
      },
      undefined,
      (error) => console.error("Lady Justice GLB could not be loaded; using fallback model.", error)
    );

    function mesh(geometry, material, parent = statue, p = [0,0,0], r = [0,0,0]) {
      const o = new THREE.Mesh(geometry, material);
      o.position.set(...p); o.rotation.set(...r); o.castShadow = true; o.receiveShadow = true;
      parent.add(o); return o;
    }
    function sphere(p, scale, material = bronze, parent = statue) {
      const o = mesh(new THREE.SphereGeometry(1, 64, 48), material, parent, p);
      o.scale.set(...scale); return o;
    }
    function rod(a, b, r1, r2, material = bronze, parent = statue, radial = 24) {
      const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
      const d = new THREE.Vector3().subVectors(B, A);
      const o = mesh(new THREE.CylinderGeometry(r2, r1, d.length(), Math.max(radial, 32), 4), material, parent,
        A.clone().add(B).multiplyScalar(.5).toArray());
      o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0), d.normalize());
      return o;
    }
    function curveTube(points, radius, material, parent = statue, segments = 40) {
      const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
      return mesh(new THREE.TubeGeometry(curve, segments * 2, radius, 12, false), material, parent);
    }

    // A layered pedestal gives the sculpture a museum-bronze finish.
    mesh(new THREE.CylinderGeometry(1.05, 1.16, .22, 72), shadowGold, statue, [0,-2.55,0]);
    mesh(new THREE.CylinderGeometry(.98, 1.05, .12, 72), patina, statue, [0,-2.39,0]);
    mesh(new THREE.CylinderGeometry(.84,.96,.22,72), gold, statue, [0,-2.22,0]);
    mesh(new THREE.CylinderGeometry(.72,.82,.12,72), highlight, statue, [0,-2.05,0]);
    for (let i=0;i<32;i++) {
      const a=i/32*Math.PI*2;
      sphere([Math.cos(a)*.91,-2.38,Math.sin(a)*.91],[.025,.025,.025],highlight);
    }

    // Full-length draped gown, shaped as a continuous sculptural volume.
    const gownProfile = [
      [0.15,-2.0],[.31,-1.91],[.43,-1.72],[.48,-1.45],[.43,-1.12],
      [.35,-.78],[.31,-.38],[.36,-.08],[.43,.22],[.36,.42],[.25,.55],[.18,.58]
    ].map(([x,y])=>new THREE.Vector2(x,y));
    mesh(new THREE.LatheGeometry(gownProfile, 128), bronze, statue, [0,0,0]);
    // Broad robe panels and raised folds catch the warm key light.
    for (let i=0;i<13;i++) {
      const a=i/13*Math.PI*2;
      const x=Math.sin(a), z=Math.cos(a);
      curveTube([
        [x*.24,.48,z*.24],[x*.33,-.12,z*.34],
        [x*.39,-.82,z*.42],[x*(.44+(.025*(i%3))),-1.72,z*.48]
      ], .018, i%3===0?highlight:gold);
    }
    // Draped mantle over the shoulders.
    const mantle = new THREE.Group(); statue.add(mantle);
    sphere([0,.38,0],[.48,.22,.31],gold,mantle);
    for (let i=0;i<9;i++) {
      const x=-.36+i*.09;
      curveTube([[x,.47,.22],[x*1.12,.23,.31],[x*1.2,-.1,.34],[x*1.15,-.38,.3]],.022,i%2?bronze:highlight,mantle,24);
    }
    mesh(new THREE.TorusGeometry(.36,.035,12,48),highlight,statue,[0,-.32,0],[Math.PI/2,0,0]);

    // Neck, natural head silhouette, chin, nose, lips and hair.
    rod([0,.45,0],[0,.91,0],.14,.12,bronze);
    sphere([0,1.18,0],[.235,.32,.205],bronze);
    sphere([0,.99,.09],[.16,.13,.16],gold);
    sphere([0,1.23,.195],[.045,.09,.055],highlight); // nose bridge
    sphere([0,1.13,.215],[.065,.025,.04],shadowGold); // lips
    sphere([-.085,1.25,.178],[.035,.025,.025],shadowGold);
    sphere([.085,1.25,.178],[.035,.025,.025],shadowGold);
    // Blindfold: curved band across the eyes with tied ribbons.
    const band = mesh(new THREE.TorusGeometry(.205,.045,12,64),highlight,statue,[0,1.31,.015],[Math.PI/2,0,0]);
    band.scale.set(1,.72,1);
    curveTube([[-.18,1.31,.11],[-.32,1.34,.05],[-.43,1.27,-.02]],.025,gold);
    curveTube([[.18,1.31,.11],[.31,1.34,.04],[.42,1.28,-.03]],.025,gold);
    // Hair cap and individually carved locks.
    sphere([0,1.42,-.025],[.245,.17,.22],shadowGold);
    for(let i=0;i<11;i++){
      const x=-.21+i*.042;
      curveTube([[x,1.48,-.02],[x*1.12,1.36,.13],[x*1.18,1.15,.16],[x*1.1,.94,.12]],.018,i%3?bronze:highlight,statue,20);
    }

    // Left arm raised to support the scales; right arm holds the sword.
    sphere([-.34,.38,.02],[.2,.18,.2],gold);
    rod([-.34,.4,.02],[-.57,.68,.02],.13,.105,bronze);
    sphere([-.58,.69,.02],[.12,.13,.12],bronze);
    rod([-.58,.69,.02],[-.68,1.26,.02],.09,.065,bronze);
    sphere([-.68,1.29,.02],[.085,.12,.075],gold);
    for(let i=0;i<4;i++) rod([-.72+i*.035,1.31,.04],[-.75+i*.04,1.44,.04],.022,.016,highlight,statue,12);

    sphere([.34,.35,.02],[.19,.18,.2],gold);
    rod([.34,.37,.02],[.55,.1,.02],.13,.105,bronze);
    sphere([.56,.09,.02],[.11,.12,.1],bronze);
    rod([.56,.09,.02],[.61,-.48,.02],.09,.065,bronze);
    sphere([.61,-.49,.02],[.09,.12,.08],gold);

    // Sword, with a tapered blade and ornate crossguard.
    rod([.61,-.53,.02],[.61,-1.7,.02],.055,.008,highlight,statue,16);
    rod([.42,-.55,.02],[.8,-.55,.02],.035,.035,gold);
    rod([.61,-.68,.02],[.61,-.94,.02],.055,.05,shadowGold);
    sphere([.61,-.98,.02],[.075,.08,.07],highlight);

    // Scales: a finely detailed crossbeam, suspension chains and two pans.
    rod([-.68,1.43,.02],[.72,1.43,.02],.045,.04,highlight);
    sphere([0,1.43,.02],[.1,.1,.1],gold);
    for (const side of [-1,1]) {
      const x=side*.68;
      rod([x,1.43,.02],[x,1.03,.02],.018,.014,highlight,statue,12);
      curveTube([[x,1.03,.02],[x-.22,.82,.02],[x-.28,.57,.02]],.012,highlight);
      curveTube([[x,1.03,.02],[x+.22,.82,.02],[x+.28,.57,.02]],.012,highlight);
      mesh(new THREE.CylinderGeometry(.31,.24,.065,96),gold,statue,[x,.54,.02]);
      mesh(new THREE.TorusGeometry(.27,.018,16,96),highlight,statue,[x,.58,.02]);
      sphere([x,.49,.02],[.22,.018,.18],shadowGold);
    }
    for(let i=0;i<5;i++){
      const x=-.58+i*.29;
      sphere([x,1.43,.02],[.025,.025,.025],highlight);
    }

    // Subtle decorative chainwork around the pedestal, separate from the figure.
    const orbit = new THREE.Group(); statue.add(orbit);
    for(let i=0;i<42;i++){
      const a=i/42*Math.PI*2;
      const link=new THREE.Group(); link.position.set(Math.cos(a)*1.12,-1.88,Math.sin(a)*.72);
      link.rotation.y=a; orbit.add(link);
      mesh(new THREE.TorusGeometry(.075,.022,8,18),i%3?highlight:gold,link,[0,0,0],[Math.PI/2,0,0]);
    }
    const ambientDust = new THREE.Group(); scene.add(ambientDust);
    for(let i=0;i<65;i++){
      const s=.006+Math.random()*.012;
      const m=new THREE.MeshStandardMaterial({color:i%2?0xd9bd82:0x9fb7c9,metalness:.55,roughness:.35,transparent:true,opacity:.25+Math.random()*.35});
      mesh(new THREE.SphereGeometry(s,6,6),m,ambientDust,[(Math.random()-.5)*4.8,(Math.random()-.5)*4.5,(Math.random()-.5)*2-1]);
    }

    // The statue completes one deliberate 360-degree reveal, then holds still.
    // Pointer dragging remains available after the automatic turn has finished.
    let target=0,current=0,dragging=false,lastX=0,autoSpin=true;
    const spinDuration=9;
    const down=e=>{dragging=true;autoSpin=false;lastX=e.clientX;renderer.domElement.setPointerCapture(e.pointerId);};
    const move=e=>{if(dragging){target+=(e.clientX-lastX)*.008;lastX=e.clientX;}};
    const up=()=>{dragging=false;};
    renderer.domElement.addEventListener("pointerdown",down);
    renderer.domElement.addEventListener("pointermove",move);
    renderer.domElement.addEventListener("pointerup",up);
    renderer.domElement.addEventListener("pointercancel",up);
    const resize=()=>{const w=Math.max(1,el.clientWidth),h=Math.max(1,el.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();};
    const observer=new ResizeObserver(resize);observer.observe(el);resize();
    let frame;const clock=new THREE.Clock();
    const animate=()=>{
      frame=requestAnimationFrame(animate);
      const t=clock.getElapsedTime();
      if(autoSpin && !dragging) {
        const progress=Math.min(t/spinDuration,1);
        const eased=1-Math.pow(1-progress,3);
        current=Math.PI*2*eased;
        statue.rotation.y=current;
        if(progress>=1) {
          current=Math.PI*2;
          target=current;
          statue.rotation.y=current;
          autoSpin=false;
        }
      } else if(!dragging) {
        current+=(target-current)*.055;
        statue.rotation.y=current;
      } else {
        current=target;
        statue.rotation.y=current;
      }
      // Keep the surrounding chainwork and atmospheric particles stationary
      // so the completed 360-degree turn is the only automatic rotation.
      statue.position.y=Math.sin(t*.7)*.012;
      renderer.render(scene,camera);
    };
    animate();
    return ()=>{
      cancelAnimationFrame(frame);observer.disconnect();
      renderer.domElement.removeEventListener("pointerdown",down);
      renderer.domElement.removeEventListener("pointermove",move);
      renderer.domElement.removeEventListener("pointerup",up);
      renderer.domElement.removeEventListener("pointercancel",up);
      scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material.dispose();}});
      renderer.dispose();renderer.domElement.remove();
    };
  }, []);
  return <div className="statue-stage" aria-label="Rotating three-dimensional bronze Lady Justice statue">
    <div className="stage-glow"/><div className="stage-ring ring-one"/><div className="stage-ring ring-two"/>
    <div ref={host} className="three-host"/>
    <div className="stage-caption"><span>01 / 03</span><span>THE SYMBOL OF JUSTICE</span></div>
    <div className="drag-hint">↔ &nbsp; DRAG TO ROTATE</div>
  </div>;
}