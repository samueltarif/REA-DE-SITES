"use client";

import { useEffect, useMemo } from "react";
import { useGLTF, useTexture } from "@react-three/drei";
import * as THREE from "three";
import {
  configureTextureForRole,
  FizziFlavorId,
  FLAVOR_LABEL_PATHS,
} from "@/engine/materialRegistry";

useGLTF.setDecoderPath("/draco/");
useGLTF.preload("/Soda-can.gltf");

export type SodaCanProps = {
  flavor?: FizziFlavorId;
  scale?: number;
  metalRoughness?: number;
  metalness?: number;
  metalColor?: string;
  labelRoughness?: number;
  labelMetalness?: number;
  wireframe?: boolean;
};

export function SodaCan({
  flavor = "blackCherry",
  scale = 2,
  metalRoughness = 0.3,
  metalness = 1,
  metalColor = "#bbbbbb",
  labelRoughness = 0.15,
  labelMetalness = 0.7,
  wireframe = false,
  ...props
}: SodaCanProps) {
  const { nodes } = useGLTF("/Soda-can.gltf", "/draco/");
  const labels = useTexture(FLAVOR_LABEL_PATHS);

  useEffect(() => {
    for (const key of Object.keys(labels) as FizziFlavorId[]) {
      configureTextureForRole(labels[key], "baseColor", { gltfFlipY: true });
    }
  }, [labels]);

  const metalMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        roughness: metalRoughness,
        metalness,
        color: metalColor,
        wireframe,
      }),
    [metalRoughness, metalness, metalColor, wireframe],
  );

  useEffect(() => {
    return () => {
      metalMaterial.dispose();
    };
  }, [metalMaterial]);

  const label = labels[flavor];

  return (
    <group {...props} dispose={null} scale={scale} rotation={[0, -Math.PI, 0]}>
      <mesh
        castShadow
        receiveShadow
        geometry={(nodes.cylinder as THREE.Mesh).geometry}
        material={metalMaterial}
      />
      <mesh
        castShadow
        receiveShadow
        geometry={(nodes.cylinder_1 as THREE.Mesh).geometry}
      >
        <meshStandardMaterial
          roughness={labelRoughness}
          metalness={labelMetalness}
          map={label}
          wireframe={wireframe}
        />
      </mesh>
      <mesh
        castShadow
        receiveShadow
        geometry={(nodes.Tab as THREE.Mesh).geometry}
        material={metalMaterial}
      />
    </group>
  );
}
