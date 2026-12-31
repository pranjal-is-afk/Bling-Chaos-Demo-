"use client";

import { Environment, Lightformer } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  Component,
  useEffect,
  useMemo,
  useRef,
  type MutableRefObject,
  type ReactNode,
} from "react";
import * as THREE from "three";

interface BraceletCanvasProps {
  readonly scrollProgressRef: MutableRefObject<number>;
  readonly onReady: () => void;
  readonly onUnavailable: () => void;
}

class CanvasErrorBoundary extends Component<
  { children: ReactNode; onError: () => void },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function segment(progress: number, start: number, end: number): number {
  return clamp01((progress - start) / (end - start));
}

function GoldCuffModel({
  scrollProgressRef,
}: {
  readonly scrollProgressRef: MutableRefObject<number>;
}) {
  const groupRef = useRef<THREE.Group | null>(null);
  const smoothedProgress = useRef(0);

  const radius = 1.52;
  const tube = 0.088;
  const arc = Math.PI * 1.72;
  const gapAngle = (Math.PI * 2 - arc) / 2;

  const { leftCapPos, rightCapPos, starShape } = useMemo(() => {
    const startA = -Math.PI / 2 + gapAngle;
    const endA = startA + arc;
    const lx = Math.cos(startA) * radius;
    const ly = Math.sin(startA) * radius;
    const rx = Math.cos(endA) * radius;
    const ry = Math.sin(endA) * radius;

    const shape = new THREE.Shape();
    const outer = 0.068;
    const inner = 0.017;
    shape.moveTo(0, outer);
    shape.quadraticCurveTo(inner, inner, outer, 0);
    shape.quadraticCurveTo(inner, -inner, 0, -outer);
    shape.quadraticCurveTo(-inner, -inner, -outer, 0);
    shape.quadraticCurveTo(-inner, inner, 0, outer);

    return {
      leftCapPos: [lx, ly, 0] as const,
      rightCapPos: [rx, ry, 0] as const,
      starShape: shape,
    };
  }, [arc, gapAngle]);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const dt = Math.min(delta, 0.05);
    const target = scrollProgressRef.current;
    smoothedProgress.current = lerp(smoothedProgress.current, target, 1 - Math.exp(-9 * dt));
    const p = smoothedProgress.current;
    const t = state.clock.elapsedTime;

    // 0 -> 0.25: floats gently on the right with slow ambient turn
    // 0.25 -> 0.48: grows and turns forward to showcase the clasp & star
    // 0.48 -> 0.78: tilts so viewer looks straight down through the circle
    // 0.78 -> 1.00: levels slightly and shrinks toward the first bestseller tile
    const s1 = segment(p, 0.14, 0.42);
    const s2 = segment(p, 0.44, 0.74);
    const s3 = segment(p, 0.76, 1.0);

    const idleStrength = 1 - segment(p, 0.04, 0.28);
    const bobY = Math.sin(t * 1.45) * 0.08 * idleStrength;
    const gentleSway = Math.sin(t * 0.55) * 0.24 * idleStrength;

    // Face the open cuff and clasp cleanly toward the viewer at scroll start (wide oval silhouette, never side-on edge)
    const rotX = lerp(lerp(1.12, 0.22, s1), 1.48, s2) * (1 - s3) + 0.92 * s3;
    const rotY = lerp(gentleSway, 0.0, s1) + Math.sin(s2 * Math.PI) * 0.16;
    const rotZ = lerp(-0.16, 0.0, s1);

    const scale = lerp(lerp(0.92, 1.04, s1), 0.96, s2) * lerp(1, 0.52, s3);

    group.rotation.set(rotX, rotY, rotZ);
    group.position.set(0, bobY, 0);
    group.scale.setScalar(scale);
  });

  // Align open gap at the back (-Y before X rotation) and clasp at the front (+Y before X rotation)
  const torusStartZ = -Math.PI / 2 + gapAngle;

  return (
    <group ref={groupRef} rotation={[1.12, 0, -0.16]} scale={0.92}>
      {/* Open 18k gold cuff body */}
      <mesh rotation={[0, 0, torusStartZ]}>
        <torusGeometry args={[radius, tube, 28, 128, arc]} />
        <meshStandardMaterial
          color="#dfbe77"
          metalness={1}
          roughness={0.16}
          envMapIntensity={1.45}
        />
      </mesh>

      {/* Rounded end caps */}
      <mesh position={leftCapPos}>
        <sphereGeometry args={[tube, 24, 24]} />
        <meshStandardMaterial
          color="#dfbe77"
          metalness={1}
          roughness={0.16}
          envMapIntensity={1.45}
        />
      </mesh>
      <mesh position={rightCapPos}>
        <sphereGeometry args={[tube, 24, 24]} />
        <meshStandardMaterial
          color="#dfbe77"
          metalness={1}
          roughness={0.16}
          envMapIntensity={1.45}
        />
      </mesh>

      {/* Front minimalist hinged clasp collar (sits at +Y local = front face) */}
      <group position={[0, radius, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <capsuleGeometry args={[0.105, 0.28, 12, 24]} />
          <meshStandardMaterial
            color="#e7ca88"
            metalness={1}
            roughness={0.12}
            envMapIntensity={1.6}
          />
        </mesh>
        {/* Recessed clasp notch */}
        <mesh position={[0.04, 0, 0.088]}>
          <boxGeometry args={[0.22, 0.055, 0.05]} />
          <meshStandardMaterial
            color="#b48d46"
            metalness={0.95}
            roughness={0.28}
            envMapIntensity={1.2}
          />
        </mesh>
        <mesh position={[0.09, 0, 0.105]} rotation={[0, 0, Math.PI / 2]}>
          <capsuleGeometry args={[0.036, 0.18, 8, 16]} />
          <meshStandardMaterial
            color="#efd79d"
            metalness={1}
            roughness={0.1}
            envMapIntensity={1.7}
          />
        </mesh>
      </group>

      {/* Signature four-point star inlay beside the clasp */}
      <group position={[-0.38, radius - 0.045, 0.084]} rotation={[0, 0, 0.22]}>
        <mesh>
          <extrudeGeometry
            args={[
              starShape,
              {
                depth: 0.02,
                bevelEnabled: true,
                bevelThickness: 0.008,
                bevelSize: 0.006,
                bevelSegments: 2,
              },
            ]}
          />
          <meshStandardMaterial
            color="#fffaf0"
            metalness={0.35}
            roughness={0.08}
            emissive="#fff2d2"
            emissiveIntensity={0.35}
          />
        </mesh>
      </group>
    </group>
  );
}

function ReadySignal({
  onReady,
  onUnavailable,
}: {
  readonly onReady: () => void;
  readonly onUnavailable: () => void;
}) {
  useEffect(() => {
    onReady();
  }, [onReady, onUnavailable]);
  return null;
}

export function BraceletCanvas({
  scrollProgressRef,
  onReady,
  onUnavailable,
}: BraceletCanvasProps) {
  return (
    <CanvasErrorBoundary onError={onUnavailable}>
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0.35, 6.2], fov: 35 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          const dom = gl.domElement;
          const handleLost = (event: Event) => {
            event.preventDefault();
            onUnavailable();
          };
          dom.addEventListener("webglcontextlost", handleLost, false);
          onReady();
        }}
        className="h-full w-full"
      >
        <ambientLight intensity={0.45} color="#fff5ee" />
        <directionalLight position={[4, 6, 5]} intensity={1.8} color="#fff8ef" />
        <directionalLight position={[-5, 2, 3]} intensity={0.95} color="#f8dfe0" />
        <pointLight position={[0, -3, 2]} intensity={0.55} color="#e9bdbc" />

        {/* Procedural studio softbox environment so 3D gold gleams without external HDR downloads */}
        <Environment resolution={256} frames={1}>
          <Lightformer
            form="rect"
            intensity={3.2}
            color="#fff8ee"
            position={[0, 6, 2]}
            rotation={[Math.PI / 2.2, 0, 0]}
            scale={[10, 4, 1]}
          />
          <Lightformer
            form="rect"
            intensity={2.4}
            color="#ffffff"
            position={[5, 2, 3]}
            rotation={[0, -Math.PI / 3, 0]}
            scale={[4, 8, 1]}
          />
          <Lightformer
            form="rect"
            intensity={1.7}
            color="#f5dad9"
            position={[-6, 1, 2]}
            rotation={[0, Math.PI / 3, 0]}
            scale={[5, 7, 1]}
          />
          <Lightformer
            form="ring"
            intensity={1.4}
            color="#e7b98f"
            position={[0, -4, 1]}
            rotation={[-Math.PI / 2, 0, 0]}
            scale={6}
          />
        </Environment>

        <GoldCuffModel scrollProgressRef={scrollProgressRef} />
        <ReadySignal onReady={onReady} onUnavailable={onUnavailable} />
      </Canvas>
    </CanvasErrorBoundary>
  );
}
