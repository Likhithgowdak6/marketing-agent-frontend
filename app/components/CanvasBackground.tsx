"use client";
import { useEffect, useRef } from "react";

export default function CanvasBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Track mouse position
    const mouse = {
      x: -1000,
      y: -1000,
      radius: 200, // Influence radius
      active: false,
    };

    // Particle class
    interface Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      radius: number;
      baseRadius: number;
      color: string;
      alpha: number;
      baseAlpha: number;
      speedModifier: number;
    }

    const particles: Particle[] = [];
    const particleCount = Math.min(Math.floor((width * height) / 16000), 120);

    const colors = [
      "rgba(79, 70, 229, ",   // Electric Indigo/Blue (#4f46e5)
      "rgba(14, 165, 233, ",  // Sky Blue
      "rgba(244, 63, 94, ",   // Rose Pink
      "rgba(139, 92, 246, ",  // Lavender
    ];

    function init() {
      particles.length = 0;
      for (let i = 0; i < particleCount; i++) {
        const radius = Math.random() * 2 + 1;
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.5,
          vy: -Math.random() * 0.4 - 0.1, // Upward float
          radius: radius,
          baseRadius: radius,
          color: colors[Math.floor(Math.random() * colors.length)],
          alpha: Math.random() * 0.25 + 0.05,
          baseAlpha: Math.random() * 0.25 + 0.05,
          speedModifier: Math.random() * 0.6 + 0.4,
        });
      }
    }

    // Resize handler
    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      init();
    };

    // Mouse handlers
    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
    };

    const handleMouseLeave = () => {
      mouse.x = -1000;
      mouse.y = -1000;
      mouse.active = false;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        mouse.x = e.touches[0].clientX;
        mouse.y = e.touches[0].clientY;
        mouse.active = true;
      }
    };

    window.addEventListener("resize", handleResize);
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseleave", handleMouseLeave);
    window.addEventListener("touchmove", handleTouchMove);
    window.addEventListener("touchend", handleMouseLeave);

    init();

    // Loop
    function animate() {
      ctx!.clearRect(0, 0, width, height);

      // Draw subtle background radial glow from mouse if active
      if (mouse.active) {
        const gradient = ctx!.createRadialGradient(
          mouse.x,
          mouse.y,
          0,
          mouse.x,
          mouse.y,
          mouse.radius * 1.5
        );
        gradient.addColorStop(0, "rgba(79, 70, 229, 0.025)");
        gradient.addColorStop(0.5, "rgba(14, 165, 233, 0.01)");
        gradient.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx!.fillStyle = gradient;
        ctx!.fillRect(0, 0, width, height);
      }

      // Draw and update particles
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Anti-gravity float up acceleration
        p.vy -= 0.002 * p.speedModifier;
        if (p.vy < -1.2) p.vy = -1.2;

        // Add soft wave drift on X axis
        p.vx += Math.sin(Date.now() * 0.0008 * p.speedModifier + p.y * 0.003) * 0.003;

        // Apply velocity
        p.x += p.vx;
        p.y += p.vy;

        // Interaction with mouse (Deflect)
        if (mouse.active) {
          const dx = mouse.x - p.x;
          const dy = mouse.y - p.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < mouse.radius) {
            const force = (mouse.radius - dist) / mouse.radius;
            if (dist < 60) {
              // Strong deflection in inner core
              const repelForce = (60 - dist) / 60;
              p.x -= (dx / dist) * repelForce * 1.8;
              p.y -= (dy / dist) * repelForce * 1.8;
            } else {
              // Gentle float drawing towards cursor border
              p.vx += (dx / dist) * force * 0.015 * p.speedModifier;
              p.vy += (dy / dist) * force * 0.015 * p.speedModifier;
            }

            // Highlight particles near cursor
            p.alpha = Math.min(p.baseAlpha + force * 0.35, 0.65);
            p.radius = p.baseRadius * (1 + force * 0.7);
          } else {
            p.alpha = p.alpha > p.baseAlpha ? p.alpha - 0.005 : p.baseAlpha;
            p.radius = p.radius > p.baseRadius ? p.radius - 0.03 : p.baseRadius;
          }
        } else {
          p.alpha = p.baseAlpha;
          p.radius = p.baseRadius;
        }

        // Keep inside boundaries with smooth wrap-around
        if (p.y < -50) {
          p.y = height + 50;
          p.x = Math.random() * width;
          p.vy = -Math.random() * 0.4 - 0.1;
          p.vx = (Math.random() - 0.5) * 0.5;
        }
        if (p.x < -50) p.x = width + 50;
        if (p.x > width + 50) p.x = -50;

        // Draw particle as a delicate motion-blurred line segment (Confetti-like dash)
        ctx!.beginPath();
        const speed = Math.sqrt(p.vx * p.vx + p.vy * p.vy) || 0.1;
        const lengthFactor = p.radius * 3.8;
        const dxLine = (p.vx / speed) * lengthFactor;
        const dyLine = (p.vy / speed) * lengthFactor;
        
        ctx!.moveTo(p.x - dxLine, p.y - dyLine);
        ctx!.lineTo(p.x, p.y);
        ctx!.strokeStyle = `${p.color}${p.alpha})`;
        ctx!.lineWidth = p.radius;
        ctx!.lineCap = "round";
        ctx!.stroke();

        // Faint Technical Constellation Lines
        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 100) {
            const lineAlpha = (100 - dist) / 100 * 0.05 * Math.min(p.alpha, p2.alpha);
            ctx!.beginPath();
            ctx!.moveTo(p.x, p.y);
            ctx!.lineTo(p2.x, p2.y);
            ctx!.strokeStyle = `rgba(79, 70, 229, ${lineAlpha})`;
            ctx!.lineWidth = 0.4;
            ctx!.stroke();
          }
        }
      }

      animationFrameId = requestAnimationFrame(animate);
    }

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseleave", handleMouseLeave);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", handleMouseLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none z-0 bg-transparent"
    />
  );
}
