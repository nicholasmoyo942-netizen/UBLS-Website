import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";

const MODEL_URL = "https://raw.githubusercontent.com/nicholasmoyo942-netizen/UBLS-Website/main/aiprintgen_Bronze%20Lady%20Justice%20Statue%20with%20Scales%20and%20Sword-preview.glb";

export default function JusticeScene() {
  const host = useRef(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    el.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xe8efff, 0x24190d, 1.8));
    const key = new THREE.DirectionalLight(0xffe4b6, 4.2);
    key.position.set(4, 7, 6);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    scene.add(key);
    const fill = new THREE.DirectionalLight(0x9eb9db, 1.7);
    fill.position.set(-5, 2, 4);
    scene.add(fill);
    const rim = new THREE.PointLight(0xd6a65c, 30, 14);
    rim.position.set(1, 3, -3);
    scene.add(rim);
    const front = new THREE.PointLight(0xffdca0, 12, 12);
    front.position.set(0, 1, 5);
    scene.add(front);

    // Decorative light and fine particles only; no substitute statue is created.
    const dust = new THREE.Group();
    scene.add(dust);
    for (let i = 0; i < 55; i += 1) {
      const radius = 0.006 + Math.random() * 0.01;
      const material = new THREE.MeshBasicMaterial({
        color: i % 2 ? 0xd9bd82 : 0x9fb7c9,
        transparent: true,
        opacity: 0.28 + Math.random() * 0.3
      });
      const particle = new THREE.Mesh(
        new THREE.SphereGeometry(radius, 6, 6),
        material
      );
      particle.position.set(
        (Math.random() - 0.5) * 5.2,
        (Math.random() - 0.5) * 5.2,
        (Math.random() - 0.5) * 2 - 1
      );
      dust.add(particle);
    }

    const statuePivot = new THREE.Group();
    scene.add(statuePivot);
    let modelReady = false;
    let disposed = false;
    let targetRotation = 0;
    let currentRotation = 0;
    let dragging = false;
    let lastX = 0;
    let autoSpin = true;
    const spinDuration = 9;

    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    loader.load(
      MODEL_URL,
      (gltf) => {
        if (disposed) return;
        const model = gltf.scene;
        model.updateMatrixWorld(true);

        // Normalize the uploaded model around its own centre and place its base
        // just below the visual centre so the complete figure fits the stage.
        const initialBounds = new THREE.Box3().setFromObject(model);
        const initialSize = initialBounds.getSize(new THREE.Vector3());
        const initialCenter = initialBounds.getCenter(new THREE.Vector3());
        const desiredHeight = 4.35;
        const scale = desiredHeight / Math.max(initialSize.y, 0.001);
        model.scale.setScalar(scale);
        model.position.set(
          -initialCenter.x * scale,
          -initialCenter.y * scale,
          -initialCenter.z * scale
        );
        model.traverse((part) => {
          if (!part.isMesh) return;
          part.castShadow = true;
          part.receiveShadow = true;
          const materials = Array.isArray(part.material) ? part.material : [part.material];
          materials.forEach((material) => {
            if (!material) return;
            if ("metalness" in material) material.metalness = Math.max(material.metalness, 0.55);
            if ("roughness" in material) material.roughness = Math.max(0.22, Math.min(material.roughness, 0.48));
            material.needsUpdate = true;
          });
        });

        statuePivot.add(model);
        model.updateMatrixWorld(true);
        const bounds = new THREE.Box3().setFromObject(model);
        const size = bounds.getSize(new THREE.Vector3());
        const sphere = bounds.getBoundingSphere(new THREE.Sphere());
        const verticalFov = THREE.MathUtils.degToRad(camera.fov);
        const horizontalFov = 2 * Math.atan(Math.tan(verticalFov / 2) * camera.aspect);
        const fitDistance = Math.max(
          sphere.radius / Math.sin(verticalFov / 2),
          (size.x / 2) / Math.tan(horizontalFov / 2),
          (size.y / 2) / Math.tan(verticalFov / 2)
        );
        camera.position.set(0, 0.12, fitDistance * 1.22);
        camera.near = Math.max(0.01, fitDistance / 100);
        camera.far = fitDistance * 20;
        camera.lookAt(0, 0, 0);
        camera.updateProjectionMatrix();
        modelReady = true;
        el.dataset.modelStatus = "loaded";
      },
      undefined,
      (error) => {
        console.error("The uploaded Lady Justice GLB could not be loaded.", error);
        el.dataset.modelStatus = "error";
        el.setAttribute("aria-label", "Lady Justice 3D model failed to load");
      }
    );

    const onPointerDown = (event) => {
      if (!modelReady) return;
      dragging = true;
      autoSpin = false;
      lastX = event.clientX;
      renderer.domElement.setPointerCapture(event.pointerId);
    };
    const onPointerMove = (event) => {
      if (!dragging) return;
      targetRotation += (event.clientX - lastX) * 0.008;
      lastX = event.clientX;
    };
    const onPointerUp = () => { dragging = false; };
    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerup", onPointerUp);
    renderer.domElement.addEventListener("pointercancel", onPointerUp);

    const resize = () => {
      const width = Math.max(1, el.clientWidth);
      const height = Math.max(1, el.clientHeight);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      if (modelReady) {
        const bounds = new THREE.Box3().setFromObject(statuePivot);
        const sphere = bounds.getBoundingSphere(new THREE.Sphere());
        const vFov = THREE.MathUtils.degToRad(camera.fov);
        const hFov = 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect);
        const size = bounds.getSize(new THREE.Vector3());
        const fit = Math.max(
          sphere.radius / Math.sin(vFov / 2),
          (size.x / 2) / Math.tan(hFov / 2),
          (size.y / 2) / Math.tan(vFov / 2)
        );
        camera.position.set(0, 0.12, fit * 1.22);
        camera.lookAt(0, 0, 0);
        camera.updateProjectionMatrix();
      }
    };
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    resize();

    let frame;
    const clock = new THREE.Clock();
    const animate = () => {
      frame = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();
      if (modelReady && autoSpin && !dragging) {
        const progress = Math.min(elapsed / spinDuration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        currentRotation = Math.PI * 2 * eased;
        statuePivot.rotation.y = currentRotation;
        if (progress >= 1) {
          currentRotation = Math.PI * 2;
          targetRotation = currentRotation;
          statuePivot.rotation.y = currentRotation;
          autoSpin = false;
        }
      } else if (modelReady && !dragging) {
        currentRotation += (targetRotation - currentRotation) * 0.055;
        statuePivot.rotation.y = currentRotation;
      } else if (modelReady) {
        currentRotation = targetRotation;
        statuePivot.rotation.y = currentRotation;
      }
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      renderer.domElement.removeEventListener("pointercancel", onPointerUp);
      scene.traverse((object) => {
        if (object.geometry) object.geometry.dispose();
        if (object.material) {
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((material) => material.dispose());
        }
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div className="statue-stage" aria-label="Three-dimensional bronze Lady Justice statue">
      <div className="stage-glow" />
      <div className="stage-ring ring-one" />
      <div className="stage-ring ring-two" />
      <div ref={host} className="three-host" />
      <div className="stage-caption"><span>01 / 03</span><span>THE SYMBOL OF JUSTICE</span></div>
      <div className="drag-hint">↔ &nbsp; DRAG TO ROTATE</div>
    </div>
  );
}
