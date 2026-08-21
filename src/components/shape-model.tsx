"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

import {
  createShapeGeometry,
  shapeNeedsDoubleSide,
  type ShapeId,
} from "@/lib/shape-geometries";

export type ShapeModelProps = {
  shapeId: ShapeId;
  color: string;
  reducedMotion: boolean;
  autoRotate: boolean;
  viewRotation: number;
  viewScale: number;
};

const INITIAL_ROTATIONS: Record<ShapeId, [number, number, number]> = {
  mobius: [0.78, 0.08, -0.12],
  klein: [0.04, 0.62, -0.04],
  gabriel: [-0.16, -0.28, -0.08],
  reuleaux: [-0.18, 0.34, -0.04],
  koch: [-0.16, 0.3, 0],
};

const OPEN_SURFACES = new Set<ShapeId>(["mobius", "klein", "gabriel"]);

export function ShapeModel({
  shapeId,
  color,
  reducedMotion,
  autoRotate,
  viewRotation,
  viewScale,
}: ShapeModelProps) {
  const groupRef = useRef<THREE.Group>(null);
  const geometry = useMemo(() => createShapeGeometry(shapeId), [shapeId]);
  const edgeGeometry = useMemo(
    () =>
      new THREE.EdgesGeometry(
        geometry,
        shapeId === "koch" || shapeId === "reuleaux" ? 16 : 34,
      ),
    [geometry, shapeId],
  );
  const materialColors = useMemo(() => {
    const base = new THREE.Color(color);

    return {
      base,
      edge: base.clone().lerp(new THREE.Color("#17130d"), 0.76),
      emissive: base.clone().multiplyScalar(0.12),
      sheen: base.clone().lerp(new THREE.Color("#e8ddc2"), 0.14),
    };
  }, [color]);
  const doubleSided = shapeNeedsDoubleSide(shapeId);

  useEffect(
    () => () => {
      edgeGeometry.dispose();
      geometry.dispose();
    },
    [edgeGeometry, geometry],
  );

  useFrame(({ clock }, delta) => {
    if (!groupRef.current || !autoRotate || reducedMotion) {
      return;
    }

    const elapsedTime = clock.getElapsedTime();
    const initialRotation = INITIAL_ROTATIONS[shapeId];

    if (shapeId === "reuleaux") {
      groupRef.current.rotation.y =
        initialRotation[1] + Math.sin(elapsedTime * 0.46) * 0.24;
      groupRef.current.rotation.z = initialRotation[2] + elapsedTime * 0.13;
      return;
    }

    if (shapeId === "koch") {
      groupRef.current.rotation.y =
        initialRotation[1] + Math.sin(elapsedTime * 0.42) * 0.3;
      groupRef.current.rotation.z = initialRotation[2] + elapsedTime * 0.055;
      return;
    }

    const frameDelta = Math.min(delta, 1 / 20);
    groupRef.current.rotation.y += frameDelta * 0.2;
  });

  return (
    <group rotation={[0, viewRotation, 0]} scale={viewScale}>
      <group ref={groupRef} rotation={INITIAL_ROTATIONS[shapeId]}>
        <mesh geometry={geometry} castShadow receiveShadow>
          <meshPhysicalMaterial
            color={materialColors.base}
            emissive={materialColors.emissive}
            emissiveIntensity={0.05}
            roughness={0.7}
            metalness={0.02}
            clearcoat={0.08}
            clearcoatRoughness={0.72}
            sheen={0.08}
            sheenColor={materialColors.sheen}
            sheenRoughness={0.8}
            iridescence={0}
            envMapIntensity={0.55}
            flatShading={shapeId === "mobius" || shapeId === "klein"}
            side={doubleSided ? THREE.DoubleSide : THREE.FrontSide}
          />
        </mesh>

        {OPEN_SURFACES.has(shapeId) ? (
          <mesh geometry={geometry} scale={1.0015} renderOrder={1}>
            <meshBasicMaterial
              color={materialColors.edge}
              transparent
              opacity={0.085}
              wireframe
              depthWrite={false}
              polygonOffset
              polygonOffsetFactor={-1}
              side={THREE.DoubleSide}
              toneMapped={false}
            />
          </mesh>
        ) : null}

        <lineSegments geometry={edgeGeometry} scale={1.002} renderOrder={2}>
          <lineBasicMaterial
            color={materialColors.edge}
            transparent
            opacity={0.48}
            depthWrite
            blending={THREE.NormalBlending}
            toneMapped={false}
          />
        </lineSegments>
      </group>
    </group>
  );
}

export default ShapeModel;
