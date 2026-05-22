/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef } from 'react';

interface CanvasParticlesProps {
  effect: 'pulse' | 'rats' | 'ghosts' | 'blood' | 'mist' | 'none';
}

export default function CanvasParticles({ effect }: CanvasParticlesProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let particles: any[] = [];
    
    // Handle sizing
    const handleResize = () => {
      if (canvas) {
        canvas.width = canvas.parentElement?.clientWidth || window.innerWidth;
        canvas.height = canvas.parentElement?.clientHeight || window.innerHeight;
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);

    // Initialize particles based on selected effect
    const initParticles = () => {
      particles = [];
      const count = effect === 'rats' ? 30 : effect === 'ghosts' ? 15 : effect === 'mist' ? 25 : effect === 'blood' ? 40 : 20;
      
      for (let i = 0; i < count; i++) {
        if (effect === 'pulse') {
          particles.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            size: Math.random() * 2.5 + 1,
            speedY: -(Math.random() * 0.4 + 0.1),
            speedX: (Math.random() - 0.5) * 0.2,
            alpha: Math.random() * 0.6 + 0.2,
            decay: Math.random() * 0.002 + 0.001,
            color: '213, 185, 140' // golden gold
          });
        } else if (effect === 'ghosts') {
          particles.push({
            x: Math.random() * canvas.width,
            y: canvas.height + Math.random() * 100,
            size: Math.random() * 30 + 15,
            speedY: -(Math.random() * 1.0 + 0.4),
            speedX: (Math.random() - 0.5) * 0.8,
            alpha: Math.random() * 0.2 + 0.05,
            curve: Math.random() * 4 + 2,
            curveSpeed: Math.random() * 0.02 + 0.005,
            color: '100, 180, 220' // neon teal/blue
          });
        } else if (effect === 'rats') {
          // Pixelated rats scurrying along the screen bottom
          particles.push({
            x: canvas.width + Math.random() * canvas.width,
            y: canvas.height - (Math.random() * 40 + 15),
            w: Math.random() * 6 + 6,
            h: Math.random() * 3 + 3,
            speedX: -(Math.random() * 3.5 + 1.5),
            wiggleY: 0,
            wiggleSpeed: Math.random() * 0.15 + 0.05,
            eyeColor: '255, 30, 30' // red glowing eyes
          });
        } else if (effect === 'blood') {
          // Falling blood cells or droplets
          particles.push({
            x: Math.random() * canvas.width,
            y: -(Math.random() * canvas.height),
            length: Math.random() * 12 + 4,
            speedY: Math.random() * 3 + 2,
            thickness: Math.random() * 1.5 + 1,
            alpha: Math.random() * 0.45 + 0.2
          });
        } else if (effect === 'mist') {
          // Rolling thick fog clouds
          particles.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            vx: (Math.random() - 0.4) * 0.5,
            vy: (Math.random() - 0.5) * 0.2,
            radius: Math.random() * 80 + 50,
            alpha: Math.random() * 0.12 + 0.03
          });
        }
      }
    };
    initParticles();

    // Render loop
    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (effect === 'none') return;

      particles.forEach((p, index) => {
        if (effect === 'pulse') {
          p.y += p.speedY;
          p.x += p.speedX;
          p.alpha -= p.decay;

          if (p.alpha <= 0 || p.y < 0) {
            p.y = canvas.height + 5;
            p.x = Math.random() * canvas.width;
            p.alpha = Math.random() * 0.7 + 0.2;
          }

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${p.color}, ${p.alpha})`;
          ctx.shadowBlur = 10;
          ctx.shadowColor = `rgba(${p.color}, 0.5)`;
          ctx.fill();
        } else if (effect === 'ghosts') {
          p.y += p.speedY;
          p.x += Math.sin(p.y * p.curveSpeed) * p.curve * 0.15;

          if (p.y < -p.size) {
            p.y = canvas.height + Math.random() * 80 + 20;
            p.x = Math.random() * canvas.width;
          }

          // Render pixelated or amorphous gas
          const grad = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, p.size);
          grad.addColorStop(0, `rgba(${p.color}, ${p.alpha})`);
          grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fillStyle = grad;
          ctx.fill();
        } else if (effect === 'rats') {
          p.x += p.speedX;
          p.wiggleY += p.wiggleSpeed;
          const currentY = p.y + Math.sin(p.wiggleY) * 2;

          // Wrap rats around screen
          if (p.x < -p.w * 3) {
            p.x = canvas.width + Math.random() * 100 + 10;
            p.y = canvas.height - (Math.random() * 45 + 15);
          }

          // Draw a simple 8-bit rat silhouette
          ctx.fillStyle = '#100b08';
          ctx.fillRect(p.x, currentY, p.w, p.h); // torso
          ctx.fillRect(p.x + p.w * 0.3, currentY - p.h * 0.4, p.w * 0.5, p.h * 0.4); // head
          
          // Tail
          ctx.strokeStyle = '#2d2117';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(p.x + p.w, currentY + p.h * 0.5);
          ctx.quadraticCurveTo(p.x + p.w + 6, currentY + p.h * 0.5 - 2, p.x + p.w + 8, currentY + p.h * 0.2);
          ctx.stroke();

          // Glowing Red Eye
          ctx.fillStyle = `rgb(${p.eyeColor})`;
          ctx.fillRect(p.x + p.w * 0.45, currentY - p.h * 0.2, 1.5, 1.5);
        } else if (effect === 'blood') {
          p.y += p.speedY;
          if (p.y > canvas.height) {
            p.y = -p.length - 10;
            p.x = Math.random() * canvas.width;
            p.speedY = Math.random() * 3 + 2;
          }

          // Draw dripping streaks
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x, p.y + p.length);
          ctx.strokeStyle = `rgba(139, 0, 0, ${p.alpha})`;
          ctx.lineWidth = p.thickness;
          ctx.stroke();
        } else if (effect === 'mist') {
          p.x += p.vx;
          p.y += p.vy;

          if (p.x < -p.radius * 2) p.x = canvas.width + p.radius;
          if (p.x > canvas.width + p.radius * 2) p.x = -p.radius;
          if (p.y < -p.radius * 2) p.y = canvas.height + p.radius;
          if (p.y > canvas.height + p.radius * 2) p.y = -p.radius;

          const fogGrad = ctx.createRadialGradient(p.x, p.y, p.radius * 0.2, p.x, p.y, p.radius);
          fogGrad.addColorStop(0, `rgba(100, 100, 100, ${p.alpha})`);
          fogGrad.addColorStop(0.5, `rgba(70, 70, 75, ${p.alpha * 0.5})`);
          fogGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fillStyle = fogGrad;
          ctx.fill();
        }
      });

      // Clear shadows so they don't leak
      ctx.shadowBlur = 0;

      animationFrameId = requestAnimationFrame(render);
    };
    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, [effect]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none z-10 opacity-60 mix-blend-screen"
    />
  );
}
