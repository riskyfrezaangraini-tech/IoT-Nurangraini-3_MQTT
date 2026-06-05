/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface ThreeSensorVisualProps {
  type: 'suhu' | 'kelembapan';
  value: number;
}

export const ThreeSensorVisual: React.FC<ThreeSensorVisualProps> = ({ type, value }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const valueRef = useRef<number>(value);

  // Sync state to ref for fluid frame-loop reads without rebuilding scene
  useEffect(() => {
    valueRef.current = value;
  }, [value]);

  useEffect(() => {
    if (!containerRef.current || !canvasRef.current) return;

    const container = containerRef.current;
    const canvas = canvasRef.current;

    // --- SCENE SETUP ---
    const scene = new THREE.Scene();
    
    // Transparent background to sit neatly in glassmorphic cards
    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / container.clientHeight,
      0.1,
      100
    );
    camera.position.set(0, 0, 5);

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

    const mainLight = new THREE.DirectionalLight(0xffffff, 0.8);
    mainLight.position.set(5, 5, 5);
    scene.add(mainLight);

    const fillLight = new THREE.PointLight(0x00d2ff, 0.5, 10);
    fillLight.position.set(-4, -2, 2);
    scene.add(fillLight);

    // --- FACE GROUP ---
    const emotiGroup = new THREE.Group();
    scene.add(emotiGroup);

    // Main Sphere Head
    const headGeo = new THREE.SphereGeometry(1.2, 32, 32);
    const headMat = new THREE.MeshStandardMaterial({
      color: 0x10b981, // Default Normal Green
      roughness: 0.15,
      metalness: 0.1,
    });
    const headMesh = new THREE.Mesh(headGeo, headMat);
    emotiGroup.add(headMesh);

    // Eyes
    const eyeGeo = new THREE.SphereGeometry(0.15, 16, 16);
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x1e293b }); // Slate-800 eyes

    const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
    leftEye.position.set(-0.4, 0.25, 1.05);
    emotiGroup.add(leftEye);

    const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
    rightEye.position.set(0.4, 0.25, 1.05);
    emotiGroup.add(rightEye);

    // Blush features on cheeks
    const blushGeo = new THREE.SphereGeometry(0.12, 16, 16);
    const blushMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.5 });
    
    const leftBlush = new THREE.Mesh(blushGeo, blushMat);
    leftBlush.position.set(-0.6, -0.05, 1.0);
    leftBlush.scale.set(1.5, 0.8, 0.5);
    emotiGroup.add(leftBlush);

    const rightBlush = new THREE.Mesh(blushGeo, blushMat);
    rightBlush.position.set(0.6, -0.05, 1.0);
    rightBlush.scale.set(1.5, 0.8, 0.5);
    emotiGroup.add(rightBlush);

    // --- MOUTHS (Toggle Visibilities) ---
    // 1. Smile (Normal)
    const smileGeo = new THREE.TorusGeometry(0.3, 0.08, 8, 24, Math.PI);
    const smileMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });
    const smileMesh = new THREE.Mesh(smileGeo, smileMat);
    smileMesh.position.set(0, -0.15, 1.05);
    smileMesh.rotation.set(0, 0, Math.PI); // Rotate 180 deg to smile
    emotiGroup.add(smileMesh);

    // 2. Frown (Cold or Dry)
    const frownGeo = new THREE.TorusGeometry(0.3, 0.08, 8, 24, Math.PI);
    const frownMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });
    const frownMesh = new THREE.Mesh(frownGeo, frownMat);
    frownMesh.position.set(0, -0.3, 1.05);
    frownMesh.rotation.set(0, 0, 0); // Frown orientation
    frownMesh.visible = false;
    emotiGroup.add(frownMesh);

    // 3. Shocked / Open O-Mouth (Hot or Very Hot / Wet)
    const openGeo = new THREE.TorusGeometry(0.18, 0.08, 8, 24);
    const openMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });
    const openMesh = new THREE.Mesh(openGeo, openMat);
    openMesh.position.set(0, -0.2, 1.05);
    openMesh.visible = false;
    emotiGroup.add(openMesh);

    // 4. Straight cold/dry line
    const straightGeo = new THREE.BoxGeometry(0.4, 0.08, 0.08);
    const straightMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });
    const straightMesh = new THREE.Mesh(straightGeo, straightMat);
    straightMesh.position.set(0, -0.2, 1.08);
    straightMesh.visible = false;
    emotiGroup.add(straightMesh);

    // --- ACCENTS (Droplet for Kelembapan, Fire crown for Suhu) ---
    // Float droplet above head for wet conditions
    const dropletGeo = new THREE.ConeGeometry(0.15, 0.4, 16);
    const dropletMat = new THREE.MeshStandardMaterial({
      color: 0x0ea5e9, // Bright Sky Blue
      roughness: 0.1,
      metalness: 0.8,
      transparent: true,
      opacity: 0.8,
    });
    const dropletMesh = new THREE.Mesh(dropletGeo, dropletMat);
    dropletMesh.rotation.x = Math.PI; // point down
    dropletMesh.position.set(0, 1.6, 0);
    dropletMesh.visible = type === 'kelembapan';
    emotiGroup.add(dropletMesh);

    // --- PARTICLE ENVIRONMENT ---
    const particleCount = 40;
    const pGeometry = new THREE.BufferGeometry();
    const pPositions = new Float32Array(particleCount * 3);
    const pVelocities: number[] = [];

    for (let i = 0; i < particleCount; i++) {
      // Random coordinates around the object
      pPositions[i * 3] = (Math.random() - 0.5) * 4;
      pPositions[i * 3 + 1] = (Math.random() - 0.5) * 4;
      pPositions[i * 3 + 2] = (Math.random() - 0.5) * 4;
      pVelocities.push((Math.random() - 0.5) * 0.012); // Speed Y
    }

    pGeometry.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    const pMaterial = new THREE.PointsMaterial({
      size: 0.08,
      transparent: true,
      opacity: 0.8,
      color: 0x10b981,
    });

    const particles = new THREE.Points(pGeometry, pMaterial);
    scene.add(particles);

    // --- INTUITIVE MOUSE DRAG ROTATION ---
    let isDragging = false;
    let previousMousePosition = { x: 0, y: 0 };

    const handleMouseDown = (e: MouseEvent) => {
      isDragging = true;
      previousMousePosition = { x: e.clientX, y: e.clientY };
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const deltaMove = {
        x: e.clientX - previousMousePosition.x,
        y: e.clientY - previousMousePosition.y,
      };

      emotiGroup.rotation.y += deltaMove.x * 0.007;
      emotiGroup.rotation.x += deltaMove.y * 0.007;

      previousMousePosition = { x: e.clientX, y: e.clientY };
    };

    const handleMouseUp = () => {
      isDragging = false;
    };

    // Touch Support for mobile friendliness
    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        isDragging = true;
        previousMousePosition = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!isDragging || e.touches.length !== 1) return;
      const deltaMove = {
        x: e.touches[0].clientX - previousMousePosition.x,
        y: e.touches[0].clientY - previousMousePosition.y,
      };

      emotiGroup.rotation.y += deltaMove.x * 0.01;
      emotiGroup.rotation.x += deltaMove.y * 0.01;

      previousMousePosition = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    };

    container.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    container.addEventListener('touchstart', handleTouchStart);
    window.addEventListener('touchmove', handleTouchMove);
    window.addEventListener('touchend', handleMouseUp);

    // --- ANIMATION LOOP ---
    let reqId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      reqId = requestAnimationFrame(animate);

      const elapsedTime = clock.getElapsedTime();
      const currentVal = valueRef.current;

      // Update appearance & physics based on variables
      if (type === 'suhu') {
        const temp = currentVal;
        
        if (temp < 25) {
          // Cold (Suhu < 25)
          headMat.color.setHex(0x3b82f6); // Deep blue
          pMaterial.color.setHex(0x93c5fd); // Soft blue snow
          
          // Shiver animation
          emotiGroup.position.x = Math.sin(elapsedTime * 35) * 0.02;
          emotiGroup.position.y = 0;
          emotiGroup.rotation.y += 0.005;

          // Mouth expression
          smileMesh.visible = false;
          frownMesh.visible = true;
          openMesh.visible = false;
          straightMesh.visible = false;
          
          // Cold eyes rotation/squint
          leftEye.scale.set(1, 0.4, 1);
          rightEye.scale.set(1, 0.4, 1);
        } else if (temp >= 25 && temp <= 30) {
          // Normal (Suhu 25 - 30)
          headMat.color.setHex(0x10b981); // Emerald green
          pMaterial.color.setHex(0x6ee7b7); // Soft light green particles

          emotiGroup.position.x = 0;
          emotiGroup.position.y = 0;
          emotiGroup.rotation.y += 0.01; // Stable slow rotate

          smileMesh.visible = true;
          frownMesh.visible = false;
          openMesh.visible = false;
          straightMesh.visible = false;

          leftEye.scale.set(1, 1, 1);
          rightEye.scale.set(1, 1, 1);
        } else if (temp > 30 && temp <= 35) {
          // Hot (Suhu 30 - 35)
          headMat.color.setHex(0xf97316); // Bright Orange
          pMaterial.color.setHex(0xfed7aa); // Soft orange sparks

          emotiGroup.position.x = 0;
          emotiGroup.position.y = 0;
          emotiGroup.rotation.y += 0.035; // Rotates faster

          smileMesh.visible = false;
          frownMesh.visible = false;
          openMesh.visible = true;
          straightMesh.visible = false;

          leftEye.scale.set(1, 1.2, 1);
          rightEye.scale.set(1, 1.2, 1);
        } else {
          // Very Hot (Suhu > 35)
          headMat.color.setHex(0xef4444); // Neon red
          pMaterial.color.setHex(0xfecaca); // Red sparks

          // Quick vibrant tremor (sweating/panting)
          emotiGroup.position.x = Math.sin(elapsedTime * 60) * 0.03;
          emotiGroup.position.y = Math.cos(elapsedTime * 50) * 0.03;
          emotiGroup.rotation.y += 0.06;

          smileMesh.visible = false;
          frownMesh.visible = false;
          openMesh.visible = true;
          straightMesh.visible = false;

          leftEye.scale.set(1, 1.3, 1);
          rightEye.scale.set(1, 1.3, 1);
        }

        // Particle vectors going UPWARDS for heat
        const positions = pGeometry.attributes.position.array as Float32Array;
        for (let i = 0; i < particleCount; i++) {
          const speedFactor = temp > 30 ? 2 : 0.8;
          positions[i * 3 + 1] += 0.015 * speedFactor; // movement upward
          
          if (positions[i * 3 + 1] > 2.5) {
            positions[i * 3 + 1] = -2.5; 
            positions[i * 3] = (Math.random() - 0.5) * 4;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 4;
          }
        }
        pGeometry.attributes.position.needsUpdate = true;

      } else {
        // --- KELEMBAPAN ---
        const hum = currentVal;
        dropletMesh.visible = true;

        if (hum < 40) {
          // Dry (Kelembapan < 40)
          headMat.color.setHex(0xeab308); // Yellow
          pMaterial.color.setHex(0xfef08a); // Yellow dust particles
          dropletMesh.scale.set(0.2, 0.2, 0.2); // tiny dry drop

          // Very slow action
          emotiGroup.position.y = Math.sin(elapsedTime * 1.5) * 0.1;
          emotiGroup.rotation.y += 0.004;

          smileMesh.visible = false;
          frownMesh.visible = false;
          openMesh.visible = false;
          straightMesh.visible = true; // dry line skin

          leftEye.scale.set(1, 0.8, 1);
          rightEye.scale.set(1, 0.8, 1);
        } else if (hum >= 40 && hum <= 70) {
          // Normal (Kelembapan 40 - 70)
          headMat.color.setHex(0x10b981); // Emerald Green
          pMaterial.color.setHex(0x93c5fd); // Water colors
          dropletMesh.scale.set(1, 1, 1);

          // Stable hover
          emotiGroup.position.y = Math.sin(elapsedTime * 3) * 0.15;
          emotiGroup.rotation.y += 0.01;

          smileMesh.visible = true;
          frownMesh.visible = false;
          openMesh.visible = false;
          straightMesh.visible = false;

          leftEye.scale.set(1, 1, 1);
          rightEye.scale.set(1, 1, 1);
        } else {
          // Very Wet / Lembap (Kelembapan > 70)
          headMat.color.setHex(0x06b6d4); // Light Blue / Cyan
          pMaterial.color.setHex(0xbae6fd); // Rich water particles
          dropletMesh.scale.set(1.5, 1.8, 1.5);

          // Bobbing wave translation
          emotiGroup.position.y = Math.sin(elapsedTime * 5.5) * 0.22;
          emotiGroup.rotation.y += 0.02;

          smileMesh.visible = false;
          frownMesh.visible = false;
          openMesh.visible = true;
          straightMesh.visible = false;

          leftEye.scale.set(1.1, 1.1, 1);
          rightEye.scale.set(1.1, 1.1, 1);

          // droplet pulse
          const pulse = 1.0 + Math.sin(elapsedTime * 10) * 0.15;
          dropletMesh.scale.set(1.5 * pulse, 1.8 * pulse, 1.5 * pulse);
        }

        // Particle vectors going DOWNWARDS representing humidity condensation
        const positions = pGeometry.attributes.position.array as Float32Array;
        for (let i = 0; i < particleCount; i++) {
          const speedFactor = hum > 70 ? 2.5 : 1.0;
          positions[i * 3 + 1] -= 0.012 * speedFactor; // movement downward
          
          if (positions[i * 3 + 1] < -2.5) {
            positions[i * 3 + 1] = 2.5; 
            positions[i * 3] = (Math.random() - 0.5) * 4;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 4;
          }
        }
        pGeometry.attributes.position.needsUpdate = true;
      }

      renderer.render(scene, camera);
    };

    reqId = requestAnimationFrame(animate);

    // --- RESIZE OBSERVER ---
    const resizeObserver = new ResizeObserver((entries) => {
      if (!entries || entries.length === 0) return;
      const { width, height } = entries[0].contentRect;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    });
    resizeObserver.observe(container);

    // --- CLEANUP ---
    return () => {
      cancelAnimationFrame(reqId);
      resizeObserver.disconnect();
      
      container.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      container.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleMouseUp);

      // Dispose Geometries and Materials
      headGeo.dispose();
      headMat.dispose();
      eyeGeo.dispose();
      eyeMat.dispose();
      blushGeo.dispose();
      blushMat.dispose();
      smileGeo.dispose();
      smileMat.dispose();
      frownGeo.dispose();
      frownMat.dispose();
      openGeo.dispose();
      openMat.dispose();
      straightGeo.dispose();
      straightMat.dispose();
      dropletGeo.dispose();
      dropletMat.dispose();
      pGeometry.dispose();
      pMaterial.dispose();
      renderer.dispose();
    };
  }, [type]);

  return (
    <div 
      ref={containerRef} 
      className="relative w-full h-[320px] rounded-2xl cursor-grab active:cursor-grabbing overflow-hidden flex items-center justify-center select-none"
    >
      <canvas ref={canvasRef} className="w-full h-full block" />
      <div className="absolute bottom-3 left-4 right-4 text-center">
        <span className="text-[10px] font-mono font-medium tracking-tight text-slate-400 bg-slate-900/60 backdrop-blur-sm px-2 py-1 rounded">
          Drag/Sentuh untuk memutar model 3D
        </span>
      </div>
    </div>
  );
};
