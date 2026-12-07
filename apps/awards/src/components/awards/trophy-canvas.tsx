"use client";

import { Environment, Lightformer, useGLTF } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { Box3, MathUtils, Vector3, type Group } from "three";

export type Progress = { current: number };

/** What the visitor's drag adds on top of the scroll spin (radians), with release momentum. */
type Drag = { yaw: number; pitch: number; vel: number; down: boolean; x: number; y: number; t: number };

/** Full turns the trophy makes while the visitor scrolls from the first genre to the last. */
const TURNS = 1.5;

function Trophy({ url, progress, still, dragRef }: { url: string; progress: Progress; still: boolean; dragRef: React.RefObject<Drag> }) {
  // No Draco/Meshopt decoders: they compile WebAssembly, which the CSP blocks, and
  // the trophy isn't compressed. (A compressed model would need a self-hosted decoder.)
  const { scene } = useGLTF(url, false, false);
  const spin = useRef<Group>(null);
  const bob = useRef<Group>(null);
  const { width, height } = useThree((s) => s.viewport);

  // Centre the model and fit it to the screen, whatever size the .glb was exported at:
  // about 60% of the height, and narrow enough to leave room for the cards beside it
  // on wide screens (on phones it sits behind them, so it may use more of the width).
  const fit = useMemo(() => {
    const box = new Box3().setFromObject(scene);
    const size = box.getSize(new Vector3());
    const center = box.getCenter(new Vector3());
    const wide = width > height;
    const scale = Math.min((height * (wide ? 0.62 : 0.5)) / (size.y || 1), (width * (wide ? 0.28 : 0.72)) / (Math.max(size.x, size.z) || 1));
    return { scale, offset: center.multiplyScalar(-scale) };
  }, [scene, width, height]);

  useFrame((state, delta) => {
    if (!spin.current || !bob.current) return;
    if (!dragRef.current.down) {
      // Momentum after a flick, then the tilt eases back upright.
      dragRef.current.yaw += dragRef.current.vel * delta;
      dragRef.current.vel *= Math.pow(0.03, delta);
      dragRef.current.pitch = MathUtils.damp(dragRef.current.pitch, 0, 3, delta);
    }
    const d = dragRef.current;
    const scroll = still ? 0 : progress.current * Math.PI * 2 * TURNS;
    // Follow the finger closely while dragging, ease gently with the scroll otherwise.
    spin.current.rotation.y = MathUtils.damp(spin.current.rotation.y, 0.35 + scroll + d.yaw, d.down ? 14 : 4, delta);
    spin.current.rotation.x = MathUtils.damp(spin.current.rotation.x, d.pitch, d.down ? 14 : 6, delta);
    bob.current.position.y = still ? 0 : Math.sin(state.clock.elapsedTime * 1.1) * 0.06;
  });

  return (
    <group ref={bob}>
      <group ref={spin}>
        <primitive object={scene} scale={fit.scale} position={fit.offset} />
      </group>
    </group>
  );
}

/**
 * The pinned trophy. Lighting is procedural (Lightformers): drei's HDR presets
 * load from a CDN that the CSP blocks. `active` pauses rendering off-screen.
 */
export default function TrophyCanvas({ url, progress, still, active, hint }: { url: string; progress: Progress; still: boolean; active: boolean; hint?: string }) {
  const drag = useRef<Drag>({ yaw: 0, pitch: 0, vel: 0, down: false, x: 0, y: 0, t: 0 });

  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    Object.assign(drag.current, { down: true, vel: 0, x: e.clientX, y: e.clientY, t: e.timeStamp });
  };
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d.down) return;
    const dx = e.clientX - d.x;
    const dt = Math.max(1, e.timeStamp - d.t) / 1000;
    d.yaw += dx * 0.012;
    d.vel = (dx * 0.012) / dt;
    // Tilt with a mouse only: on touch screens vertical swipes scroll the page (touch-action: pan-y).
    if (e.pointerType !== "touch") d.pitch = MathUtils.clamp(d.pitch + (e.clientY - d.y) * 0.006, -0.6, 0.6);
    Object.assign(d, { x: e.clientX, y: e.clientY, t: e.timeStamp });
  };
  const onUp = (e: React.PointerEvent<HTMLDivElement>) => {
    drag.current.down = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
  };

  return (
    <div
      className="pointer-events-auto relative size-full cursor-grab touch-pan-y select-none active:cursor-grabbing"
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
    >
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={[1, 1.75]}
      camera={{ position: [0, 0.2, 5.2], fov: 35 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      aria-hidden="true"
    >
      <ambientLight intensity={0.35} />
      <directionalLight position={[3, 4, 5]} intensity={2.2} color="#fff4d6" />
      <directionalLight position={[-4, 2, -3]} intensity={1.4} color="#f3e16b" />
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={3} color="#fff1c2" position={[0, 4, 4]} scale={[6, 2, 1]} />
        <Lightformer form="rect" intensity={2} color="#dec426" position={[-5, 1, 0]} rotation-y={Math.PI / 2} scale={[4, 6, 1]} />
        <Lightformer form="rect" intensity={2} color="#ffffff" position={[5, 1, 0]} rotation-y={-Math.PI / 2} scale={[4, 6, 1]} />
        <Lightformer form="ring" intensity={1.2} color="#ffe2a3" position={[0, -3, -4]} scale={3} />
      </Environment>
      <Trophy url={url} progress={progress} still={still} dragRef={drag} />
    </Canvas>
      {hint ? <p className="pointer-events-none absolute inset-x-0 bottom-6 hidden text-center text-[0.6875rem] font-bold tracking-[0.2em] text-muted-foreground/70 uppercase lg:block">{hint}</p> : null}
    </div>
  );
}
