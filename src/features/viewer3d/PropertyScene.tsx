import { Html, OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { useState } from "react";
import type { Texture } from "three";
import { furnitureColorOf } from "@shared/furniture-catalog.ts";
import type { PlacedFurniture, RoomInMeters } from "@shared/floor-plan.ts";
import { cameraDistanceFor, furnitureBox, wallBoxesForRoom, type SceneBox } from "./scene-geometry.ts";

type PropertySceneProps = {
  widthMeters: number;
  depthMeters: number;
  rooms: RoomInMeters[];
  items: PlacedFurniture[];
  wallHeight: number;
  floorTexture: Texture | null;
};

function BoxMesh({ box, color, opacity = 1 }: { box: SceneBox; color: string; opacity?: number }) {
  return (
    <mesh position={box.position} rotation={[0, box.rotationY, 0]} castShadow receiveShadow>
      <boxGeometry args={box.size} />
      <meshStandardMaterial color={color} transparent={opacity < 1} opacity={opacity} />
    </mesh>
  );
}

function FurnitureMesh({ item }: { item: PlacedFurniture }) {
  const [isHovered, setIsHovered] = useState(false);
  const box = furnitureBox(item);
  return (
    <group
      onPointerOver={(event) => {
        event.stopPropagation();
        setIsHovered(true);
      }}
      onPointerOut={() => setIsHovered(false)}
    >
      <BoxMesh box={box} color={isHovered ? "#f59e0b" : furnitureColorOf(item.catalogId)} />
      {isHovered ? (
        <Html position={[box.position[0], item.height + 0.25, box.position[2]]} center>
          <span className="rounded-md bg-stone-900/85 px-2 py-1 text-xs whitespace-nowrap text-white">{item.label}</span>
        </Html>
      ) : null}
    </group>
  );
}

function Floor({ widthMeters, depthMeters, texture }: { widthMeters: number; depthMeters: number; texture: Texture | null }) {
  return (
    <mesh position={[widthMeters / 2, -0.01, depthMeters / 2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[widthMeters, depthMeters]} />
      <meshStandardMaterial color={texture ? "#ffffff" : "#e7e5e4"} map={texture} />
    </mesh>
  );
}

function RoomFloors({ rooms }: { rooms: RoomInMeters[] }) {
  return rooms.map((room) => (
    <mesh key={room.id} position={[room.x + room.width / 2, 0, room.y + room.depth / 2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[room.width, room.depth]} />
      <meshStandardMaterial color="#f5f0e6" />
    </mesh>
  ));
}

export function PropertyScene({ widthMeters, depthMeters, rooms, items, wallHeight, floorTexture }: PropertySceneProps) {
  const distance = cameraDistanceFor(widthMeters, depthMeters);
  return (
    <Canvas shadows camera={{ position: [0, distance * 0.9, distance * 0.8], fov: 45, near: 0.1, far: 500 }} className="rounded-xl bg-gradient-to-b from-sky-50 to-stone-100">
      <ambientLight intensity={0.6} />
      <hemisphereLight args={["#ffffff", "#d6d3d1", 0.5]} />
      <directionalLight position={[distance, distance * 1.5, distance]} intensity={1.1} castShadow shadow-mapSize={[2048, 2048]} />
      <group position={[-widthMeters / 2, 0, -depthMeters / 2]}>
        <Floor widthMeters={widthMeters} depthMeters={depthMeters} texture={floorTexture} />
        {floorTexture ? null : <RoomFloors rooms={rooms} />}
        {rooms.flatMap((room) => wallBoxesForRoom(room, wallHeight)).map((wall) => (
          <BoxMesh key={wall.key} box={wall} color="#fafaf9" opacity={0.92} />
        ))}
        {items.map((item) => (
          <FurnitureMesh key={item.id} item={item} />
        ))}
      </group>
      <OrbitControls makeDefault target={[0, 0, 0]} maxPolarAngle={Math.PI / 2.05} minDistance={1.5} maxDistance={distance * 3} />
    </Canvas>
  );
}
