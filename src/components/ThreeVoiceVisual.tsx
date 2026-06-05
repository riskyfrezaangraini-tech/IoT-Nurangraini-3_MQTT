/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface ThreeVoiceVisualProps {
  isActive: boolean;
}

export const ThreeVoiceVisual: React.FC<ThreeVoiceVisualProps> = ({ isActive }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isActiveRef = useRef<boolean>(isActive);

  // Sync prop to ref for read access in loop without re-triggering effect
  useEffect(() => {
    isActiveRef.current = isActive;
  }, [isActive]);

  useEffect(() => {
    if (!containerRef.current || !canvasRef.current) return;

    const container = containerRef.current;
    const canvas = canvasRef.current;

    // --- SETUP SCENE ---
    const scene = new THREE.Scene();
    
    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / container.clientHeight,
      0.1,
      100
    );
    camera.position.set(0, 3, 75);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      antialias: true,
      alpha: true,
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // --- LIGHTS ---
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);

    const pointLight1 = new THREE.PointLight(0x3b82f6, 1.5, 100); // Royal Blue glow
    pointLight1.position.set(-20, 10, 10);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0x06b6d4, 1.5, 100); // Cyan glow
    pointLight2.position.set(20, -10, 10);
    scene.add(pointLight2);

    // --- WAVE METERS / concentric visual rings ---
    const barCount = 48;
    const bars: THREE.Mesh[] = [];
    const barValues = new Float32Array(barCount);
    
    const barWidth = 0.55;
    const barDepth = 0.55;
    const barRadius = 9;

    const barGeo = new THREE.BoxGeometry(barWidth, 1, barDepth);
    
    // Create bars and arrange them in an elegant circle layout
    const circleGroup = new THREE.Group();
    scene.add(circleGroup);

    for (let i = 0; i < barCount; i++) {
      // Create a gradient material from cyan to violet
      const angle = (i / barCount) * Math.PI * 2;
      const t = i / barCount;
      const color = new THREE.Color();
      // Interpolate hues of neon blue and violet
      color.setHSL(0.55 + t * 0.15, 0.9, 0.55);

      const barMat = new THREE.MeshStandardMaterial({
        color: color,
        emissive: color,
        emissiveIntensity: 0.15,
        roughness: 0.2,
        metalness: 0.8,
      });

      const barMesh = new THREE.Mesh(barGeo, barMat);
      
      // Coordinate placement in a neat circle
      const x = Math.cos(angle) * barRadius;
      const z = Math.sin(angle) * barRadius;
      
      barMesh.position.set(x, 0, z);
      // Orientate bar to point outwards from center
      barMesh.rotation.y = -angle + Math.PI / 2;
      
      circleGroup.add(barMesh);
      bars.push(barMesh);
    }

    // --- ACCENT INNER SPARKS ---
    const innerParticleCount = 60;
    const pGeometry = new THREE.BufferGeometry();
    const pPositions = new Float32Array(innerParticleCount * 3);
    const pSpeeds: number[] = [];
    const pAuraRadii: number[] = [];

    for (let i = 0; i < innerParticleCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const r = Math.random() * (barRadius - 1.5);
      pPositions[i * 3] = Math.cos(angle) * r;
      pPositions[i * 3 + 1] = (Math.random() - 0.5) * 1.5;
      pPositions[i * 3 + 2] = Math.sin(angle) * r;
      pSpeeds.push(0.01 + Math.random() * 0.03);
      pAuraRadii.push(r);
    }

    pGeometry.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    const pMaterial = new THREE.PointsMaterial({
      size: 0.4,
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.7,
      blending: THREE.AdditiveBlending,
    });

    const innerParticles = new THREE.Points(pGeometry, pMaterial);
    scene.add(innerParticles);

    // --- ANIMATION CONTROLLER ---
    let reqId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      reqId = requestAnimationFrame(animate);

      const elapsed = clock.getElapsedTime();
      const isListening = isActiveRef.current;

      // Slow elegant standard visual field rotation
      circleGroup.rotation.y = elapsed * 0.06;
      circleGroup.rotation.x = Math.sin(elapsed * 0.2) * 0.08;

      // Update inner particles
      const positions = pGeometry.attributes.position.array as Float32Array;
      for (let i = 0; i < innerParticleCount; i++) {
        const speed = pSpeeds[i] * (isListening ? 3.5 : 1.0);
        // Swirl around coordinates
        const x = positions[i * 3];
        const z = positions[i * 3 + 2];
        const currAngle = Math.atan2(z, x) + speed;
        const radius = pAuraRadii[i];

        positions[i * 3] = Math.cos(currAngle) * radius;
        // Float Y coordinates up and down
        positions[i * 3 + 1] = Math.sin(elapsed + i) * (isListening ? 2.0 : 0.4);
        positions[i * 3 + 2] = Math.sin(currAngle) * radius;
      }
      pGeometry.attributes.position.needsUpdate = true;

      // Pulse color emissions matching speed
      pMaterial.size = isListening ? 0.4 + Math.abs(Math.sin(elapsed * 12)) * 0.25 : 0.25;

      // Calculate new target scale and update bars
      for (let i = 0; i < barCount; i++) {
        let targetHeight = 0.5; // low rest height

        if (isListening) {
          // Multiphase wave equations for realistic analyzer visualization
          const wave1 = Math.sin(i * 0.4 + elapsed * 10) * 2.2;
          const wave2 = Math.cos(i * 0.95 - elapsed * 16) * 1.8;
          const wave3 = Math.sin(i * 0.1 + elapsed * 6) * 1.5;
          const randomJitter = Math.random() * 0.7; // energetic details
          
          targetHeight = Math.max(0.5, 2.5 + wave1 + wave2 + wave3 + randomJitter);
        } else {
          // Idle breathing state
          targetHeight = 0.5 + Math.sin(i * 0.15 + elapsed * 2) * 0.25;
        }

        // Apply smooth interpolation (lerping)
        barValues[i] += (targetHeight - barValues[i]) * 0.2;
        
        const barMesh = bars[i];
        barMesh.scale.y = barValues[i];
        // Relocate Y position to grow up/down symmetrically or outwards
        barMesh.position.y = barValues[i] / 2;

        // Visual responsive glow/emissive properties
        const mat = barMesh.material as THREE.MeshStandardMaterial;
        mat.emissiveIntensity = isListening 
          ? 0.2 + (barValues[i] / 8) 
          : 0.1 + Math.sin(elapsed + i) * 0.05;
      }

      renderer.render(scene, camera);
    };

    reqId = requestAnimationFrame(animate);

    // --- RESIZE ---
    const resizeObserver = new ResizeObserver((entries) => {
      if (!entries || entries.length === 0) return;
      const { width, height } = entries[0].contentRect;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    });
    resizeObserver.observe(container);

    // --- UNMOUNT CLEANUP ---
    return () => {
      cancelAnimationFrame(reqId);
      resizeObserver.disconnect();
      barGeo.dispose();
      bars.forEach((b) => (b.material as THREE.Material).dispose());
      pGeometry.dispose();
      pMaterial.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div 
      ref={containerRef} 
      className="relative w-full h-[320px] rounded-2xl overflow-hidden flex items-center justify-center select-none bg-slate-950/25 border border-slate-800/20"
    >
      <canvas ref={canvasRef} className="w-full h-full block" />
      
      {/* Absolute status layers over 3D spectrum */}
      <div className="absolute top-4 left-4 flex items-center gap-2">
        <span className="relative flex h-2 w-2">
          {isActive ? (
            <>
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
            </>
          ) : (
            <span className="relative inline-flex rounded-full h-2 w-2 bg-slate-600"></span>
          )}
        </span>
        <span className="text-[11px] font-mono tracking-tight text-slate-300 uppercase">
          {isActive ? 'Mic Active: Mendengarkan...' : 'Perekam Suara Non-aktif'}
        </span>
      </div>
    </div>
  );
};
