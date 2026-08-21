"use client";

import { AdaptiveDpr, OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { useEffect, useRef, type ElementRef } from "react";
import { ACESFilmicToneMapping, SRGBColorSpace } from "three";
import ShapeModel from "@/components/shape-model";
import type { ShapeId } from "@/lib/shape-data";

type ShapeStageProps = {
  shapeId: ShapeId;
  color: string;
  autoRotate: boolean;
  reducedMotion: boolean;
  viewRotation: number;
  viewScale: number;
  viewResetKey: number;
};

function CanvasFallback() {
  return (
    <div className="grid h-full w-full place-items-center text-center">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-white/45">
          WebGL unavailable
        </p>
        <p className="mt-2 text-sm text-white/70">The specimen could not be rendered.</p>
      </div>
    </div>
  );
}

export default function ShapeStage({
  shapeId,
  color,
  autoRotate,
  reducedMotion,
  viewRotation,
  viewScale,
  viewResetKey,
}: ShapeStageProps) {
  const animate = autoRotate && !reducedMotion;
  const controlsRef = useRef<ElementRef<typeof OrbitControls>>(null);

  useEffect(() => {
    controlsRef.current?.reset();
  }, [viewResetKey]);

  return (
    <Canvas
      camera={{ position: [0, 0, 7.4], fov: 34, near: 0.1, far: 100 }}
      dpr={[1, 1.5]}
      fallback={<CanvasFallback />}
      frameloop={animate ? "always" : "demand"}
      gl={{
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      }}
      onCreated={({ gl }) => {
        gl.outputColorSpace = SRGBColorSpace;
        gl.toneMapping = ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.15;
      }}
    >
      <ambientLight intensity={0.82} />
      <hemisphereLight args={["#eadfc5", "#15130d", 1.08]} />
      <spotLight
        color={color}
        position={[4.5, 5.5, 6]}
        intensity={38}
        angle={0.5}
        penumbra={0.82}
        decay={2}
      />
      <pointLight color="#c9bea1" position={[-4, -2, 3]} intensity={13} decay={2} />
      <pointLight color="#806e4a" position={[2, -4, -1]} intensity={7} decay={2} />

      <ShapeModel
        key={shapeId}
        shapeId={shapeId}
        color={color}
        autoRotate={animate}
        reducedMotion={reducedMotion}
        viewRotation={viewRotation}
        viewScale={viewScale}
      />

      <OrbitControls
        ref={controlsRef}
        makeDefault
        enableDamping
        dampingFactor={0.08}
        enablePan={false}
        minDistance={4.5}
        maxDistance={10}
        minPolarAngle={0.3}
        maxPolarAngle={Math.PI - 0.3}
        rotateSpeed={0.62}
        zoomSpeed={0.65}
      />
      <AdaptiveDpr pixelated />
    </Canvas>
  );
}
