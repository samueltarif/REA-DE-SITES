"use client";

import { Billboard, Html } from "@react-three/drei";

interface HotspotProps {
  position: [number, number, number];
  label: string;
  active?: boolean;
  color?: string;
  onSelect?: () => void;
}

/**
 * Interactive 3D annotation hotspot adapted from Suburbia's Hotspot pattern.
 */
export function Hotspot({
  position,
  label,
  active = false,
  color = "#F97316",
  onSelect,
}: HotspotProps) {
  return (
    <Billboard position={position} follow>
      <mesh
        onClick={(e) => {
          e.stopPropagation();
          onSelect?.();
        }}
        onPointerOver={() => {
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          document.body.style.cursor = "default";
        }}
      >
        <circleGeometry args={[active ? 0.045 : 0.032, 24]} />
        <meshBasicMaterial color={active ? "#FEF08A" : color} />
      </mesh>
      <Html distanceFactor={4} center style={{ pointerEvents: "none" }}>
        <span className="whitespace-nowrap rounded-full bg-slate-950/85 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-white shadow">
          {label}
        </span>
      </Html>
    </Billboard>
  );
}
