/**
 * Cipher Protocol - Station ARCHON Tactical Deck Engine (Module 1)
 * Hardware-accelerated 60 FPS vector sci-fi deck schematic,
 * animated fiber-optic conduits, holographic room bays,
 * fluid drone flight with plasma thrusters, and interactive node docking.
 */

class TacticalEngine {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    
    // Virtual coordinate space (800 x 420)
    this.vWidth = 800;
    this.vHeight = 420;
    
    // Drone coordinates in virtual space
    this.droneX = 400;
    this.droneY = 220;
    this.targetX = 400;
    this.targetY = 220;
    this.droneAngle = 0;
    this.isFlying = false;

    // Flight queue & particles
    this.particles = [];
    this.animTime = 0;
    this.lastFrameTime = performance.now();

    // Map cache & mode callbacks
    this.currentSectorNum = null;
    this.currentMapData = null;
    this.customIsNodeSolved = null;
    this.customIsSectorCleared = null;

    // Hover state
    this.hoverRoom = null;
    this.hoverPos = null;

    this.resizeCanvas();
    window.addEventListener('resize', () => this.resizeCanvas());
    this.setupPointerEvents();
  }

  resizeCanvas() {
    const parent = this.canvas.parentElement;
    if (!parent) return;

    // Measure parent container width (anti-collapse, no clientHeight loop)
    const pw = Math.max(320, parent.clientWidth || 800);
    const scale = pw / this.vWidth;

    this.canvas.width = Math.floor(this.vWidth * scale);
    this.canvas.height = Math.floor(this.vHeight * scale);
    this.scale = scale;
  }

  clientToVirtual(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return { x: 400, y: 220 };
    const vx = ((clientX - rect.left) / rect.width) * this.vWidth;
    const vy = ((clientY - rect.top) / rect.height) * this.vHeight;
    return { x: vx, y: vy };
  }

  setupPointerEvents() {
    this.canvas.addEventListener('mousemove', (e) => {
      const { x, y } = this.clientToVirtual(e.clientX, e.clientY);
      this.hoverPos = { x, y };

      if (!this.currentMapData) return;
      this.hoverRoom = null;

      for (const room of this.currentMapData.rooms) {
        if (x >= room.x && x <= room.x + room.w && y >= room.y && y <= room.y + room.h) {
          this.hoverRoom = room;
          break;
        }
      }
    });

    this.canvas.addEventListener('mouseleave', () => {
      this.hoverRoom = null;
      this.hoverPos = null;
    });

    const handlePointerAction = (clientX, clientY) => {
      const { x, y } = this.clientToVirtual(clientX, clientY);
      if (!this.currentMapData) return;

      // Check if clicking/tapping directly on a room / terminal
      for (const room of this.currentMapData.rooms) {
        if (x >= room.x && x <= room.x + room.w && y >= room.y && y <= room.y + room.h) {
          const cx = room.x + room.w / 2;
          const cy = room.y + room.h / 2;
          this.setFlightTarget(cx, cy);

          if (window.cyberAudio) window.cyberAudio.playConnect();

          setTimeout(() => {
            if (window.onNodeInteract) window.onNodeInteract(room.node);
          }, 350);
          return;
        }
      }

      // Free click/tap flight
      this.setFlightTarget(x, y);
      if (window.cyberAudio) window.cyberAudio.playStep();
    };

    this.canvas.addEventListener('click', (e) => {
      handlePointerAction(e.clientX, e.clientY);
    });

    this.canvas.addEventListener('touchstart', (e) => {
      if (e.touches && e.touches.length > 0) {
        e.preventDefault();
        handlePointerAction(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: false });
  }

  setFlightTarget(x, y) {
    this.targetX = Math.max(40, Math.min(this.vWidth - 40, x));
    this.targetY = Math.max(40, Math.min(this.vHeight - 40, y));
    this.isFlying = true;

    // Calculate facing angle
    const dx = this.targetX - this.droneX;
    const dy = this.targetY - this.droneY;
    this.droneAngle = Math.atan2(dy, dx);

    // Save virtual coordinates
    window.gameState.playerX = Math.round(this.targetX / 20);
    window.gameState.playerY = Math.round(this.targetY / 20);
    window.gameState.saveToStorage();
  }

  attemptMove(dx, dy) {
    const step = 45;
    const nx = this.droneX + dx * step;
    const ny = this.droneY + dy * step;
    this.setFlightTarget(nx, ny);

    if (window.cyberAudio) window.cyberAudio.playStep();
    this.checkProximity();
    return true;
  }

  syncCustomMap(customMapData, isNodeSolvedFn, isSectorClearedFn) {
    this.currentSectorNum = null;
    this.currentMapData = customMapData;
    this.customIsNodeSolved = isNodeSolvedFn;
    this.customIsSectorCleared = isSectorClearedFn;
    this.droneX = 400;
    this.droneY = 180;
    this.targetX = 400;
    this.targetY = 180;
    this.isFlying = false;
    this.resizeCanvas();
    this.checkProximity();
  }

  syncSector(sectorNum) {
    this.customIsNodeSolved = null;
    this.customIsSectorCleared = null;
    this.currentSectorNum = sectorNum;
    this.currentMapData = window.generateSectorMap(sectorNum);
    this.resizeCanvas();
    this.checkProximity();
  }

  checkProximity() {
    if (!this.currentMapData) return;

    let nearest = null;
    let minDistance = 9999;

    for (const room of this.currentMapData.rooms) {
      const rx = room.x + room.w / 2;
      const ry = room.y + room.h / 2;
      const dist = Math.hypot(this.droneX - rx, this.droneY - ry);

      if (dist < minDistance) {
        minDistance = dist;
        if (dist <= 120) {
          nearest = {
            nodeType: room.node,
            name: room.name,
            label: room.label,
            dist: Math.round(dist / 20)
          };
        }
      }
    }

    if (window.onProximityUpdate) {
      window.onProximityUpdate(nearest);
    }
  }

  spawnThrusterSparks(x, y, angle) {
    for (let i = 0; i < 3; i++) {
      const spread = (Math.random() - 0.5) * 0.6;
      const speed = 1.5 + Math.random() * 2.5;
      this.particles.push({
        x: x - Math.cos(angle) * 14,
        y: y - Math.sin(angle) * 14,
        vx: -Math.cos(angle + spread) * speed,
        vy: -Math.sin(angle + spread) * speed,
        life: 1.0,
        decay: 0.05 + Math.random() * 0.04,
        color: ['#00f0ff', '#00ff66', '#ffffff'][Math.floor(Math.random() * 3)],
        size: 2 + Math.random() * 2
      });
    }
  }

  spawnCelebration(x, y) {
    for (let i = 0; i < 40; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2 + Math.random() * 4;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1.0,
        decay: 0.02 + Math.random() * 0.02,
        color: ['#00f0ff', '#00ff66', '#ffb703', '#ff007f'][Math.floor(Math.random() * 4)],
        size: 3 + Math.random() * 3
      });
    }
  }

  update(dt) {
    this.animTime += dt;

    // Smooth drone flight interpolation
    const dx = this.targetX - this.droneX;
    const dy = this.targetY - this.droneY;
    const dist = Math.hypot(dx, dy);

    if (dist > 2) {
      const flightSpeed = dt * 8;
      this.droneX += dx * Math.min(1, flightSpeed);
      this.droneY += dy * Math.min(1, flightSpeed);
      this.droneAngle = Math.atan2(dy, dx);
      this.isFlying = true;

      // Spawn thruster plume
      this.spawnThrusterSparks(this.droneX, this.droneY, this.droneAngle);
      this.checkProximity();

      // Update telemetry readout in HUD
      const coordsEl = document.getElementById('probe-coords');
      if (coordsEl) {
        const tx = Math.round(this.droneX / 20);
        const ty = Math.round(this.droneY / 20);
        const deg = Math.round(((this.droneAngle * 180 / Math.PI) + 360) % 360);
        coordsEl.textContent = `PROBE: [${tx}, ${ty}] | HEADING: ${String(deg).padStart(3, '0')}°`;
      }
    } else {
      this.isFlying = false;
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= p.decay;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    ctx.save();
    ctx.scale(this.scale, this.scale);

    const secNum = window.gameState.currentSector;
    const map = this.currentMapData;

    // 1. Station Hull Bulkhead & Floorplate
    ctx.fillStyle = '#050a12';
    ctx.fillRect(0, 0, this.vWidth, this.vHeight);

    // Deep grid pattern
    ctx.strokeStyle = '#0b1624';
    ctx.lineWidth = 1;
    for (let x = 0; x < this.vWidth; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, this.vHeight);
      ctx.stroke();
    }
    for (let y = 0; y < this.vHeight; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(this.vWidth, y);
      ctx.stroke();
    }

    // Station Perimeter Outer Armor Ring
    ctx.strokeStyle = '#1b2d42';
    ctx.lineWidth = 2;
    ctx.strokeRect(15, 15, this.vWidth - 30, this.vHeight - 30);

    // Corner rivets & chamfers
    ctx.fillStyle = '#00f0ff';
    ctx.fillRect(12, 12, 6, 6);
    ctx.fillRect(this.vWidth - 18, 12, 6, 6);
    ctx.fillRect(12, this.vHeight - 18, 6, 6);
    ctx.fillRect(this.vWidth - 18, this.vHeight - 18, 6, 6);

    // Sector Blueprint Banner
    if (map) {
      ctx.fillStyle = 'rgba(0, 240, 255, 0.4)';
      ctx.font = 'bold 11px monospace';
      ctx.fillText(`ARCHON STATION // ${map.title} // DECK: ${map.deckName}`, 25, 34);
    }

    // 2. Animated Fiber-Optic Conduits with Moving Light Pulses
    if (map && map.conduits) {
      ctx.save();
      const pulsePhase = (this.animTime * 60) % 24;
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.25)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 18]);
      ctx.lineDashOffset = -pulsePhase;

      for (const cond of map.conduits) {
        ctx.beginPath();
        ctx.moveTo(cond.from[0], cond.from[1]);
        ctx.lineTo(cond.to[0], cond.to[1]);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 3. Interactive Room Bays & Terminals
    if (map && map.rooms) {
      for (const room of map.rooms) {
        const isHovered = this.hoverRoom && this.hoverRoom.id === room.id;
        const isSolved = this.customIsNodeSolved
          ? this.customIsNodeSolved(room.node)
          : window.gameState.isNodeSolved(secNum, room.node);
        const dist = Math.hypot(this.droneX - (room.x + room.w / 2), this.droneY - (room.y + room.h / 2));
        const inRange = dist < 120;

        let themeColor = '#ff3344'; // Locked
        let glowColor = 'rgba(255, 51, 68, 0.15)';

        if (room.node === 'T') {
          const cleared = this.customIsSectorCleared
            ? this.customIsSectorCleared()
            : window.gameState.isSectorCleared(secNum);
          themeColor = cleared ? '#ff007f' : '#7b2cbf';
          glowColor = cleared ? 'rgba(255, 0, 127, 0.25)' : 'rgba(123, 44, 191, 0.15)';
        } else if (isSolved) {
          themeColor = '#00ff66';
          glowColor = 'rgba(0, 255, 102, 0.25)';
        } else if (inRange || isHovered) {
          themeColor = '#ffb703';
          glowColor = 'rgba(255, 183, 3, 0.3)';
        }

        // Ambient ground glow
        const rad = ctx.createRadialGradient(
          room.x + room.w / 2, room.y + room.h / 2, 10,
          room.x + room.w / 2, room.y + room.h / 2, room.w * 0.8
        );
        rad.addColorStop(0, glowColor);
        rad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = rad;
        ctx.fillRect(room.x - 20, room.y - 20, room.w + 40, room.h + 40);

        // Room Bay Bulkhead Card
        ctx.fillStyle = isHovered ? '#101d2d' : '#0a1420';
        ctx.strokeStyle = themeColor;
        ctx.lineWidth = isHovered ? 2 : 1.5;
        ctx.beginPath();
        if (ctx.roundRect) {
          ctx.roundRect(room.x, room.y, room.w, room.h, 6);
        } else {
          ctx.rect(room.x, room.y, room.w, room.h);
        }
        ctx.fill();
        ctx.stroke();

        // Security Hatch Forcefield stripes
        ctx.strokeStyle = isSolved ? 'rgba(0, 255, 102, 0.15)' : 'rgba(255, 51, 68, 0.1)';
        ctx.lineWidth = 1;
        for (let i = 0; i < room.w; i += 20) {
          ctx.beginPath();
          ctx.moveTo(room.x + i, room.y);
          ctx.lineTo(room.x + i, room.y + room.h);
          ctx.stroke();
        }

        // Room Title Bar
        ctx.fillStyle = themeColor;
        ctx.font = 'bold 11px monospace';
        ctx.fillText(room.name, room.x + 12, room.y + 22);

        ctx.fillStyle = '#839bb5';
        ctx.font = '10px monospace';
        ctx.fillText(room.label, room.x + 12, room.y + 38);

        // Center Terminal Pedestal & Rotating Sensor Ring
        const cx = room.x + room.w / 2;
        const cy = room.y + room.h / 2 + 10;
        const pulse = Math.sin(this.animTime * 3) * 0.15 + 0.85;

        // Rotating ring
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(this.animTime * (room.node === 'T' ? 2 : 1));
        ctx.strokeStyle = themeColor;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 6]);
        ctx.beginPath();
        ctx.arc(0, 0, 22 * pulse, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Terminal Symbol
        ctx.fillStyle = themeColor;
        ctx.font = 'bold 16px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`[ ${room.node} ]`, cx, cy);

        // Status badge
        ctx.font = '9px monospace';
        if (room.node === 'T') {
          const cleared = this.customIsSectorCleared
            ? this.customIsSectorCleared()
            : window.gameState.isSectorCleared(secNum);
          ctx.fillStyle = cleared ? '#ff007f' : '#7b2cbf';
          ctx.fillText(cleared ? 'PORTAL ACTIVE' : 'TRANSIT LOCKED', cx, cy + 28);
        } else {
          ctx.fillStyle = isSolved ? '#00ff66' : inRange ? '#ffb703' : '#ff3344';
          ctx.fillText(isSolved ? '✔ SYNCHRONIZED' : inRange ? 'READY TO DOCK' : '🔒 ENCRYPTED', cx, cy + 28);
        }
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
      }
    }

    // 4. In Sector 10: Central Fusion Reactor Animation
    if (secNum === 10) {
      const rx = 400;
      const ry = 170;
      const rPulse = Math.sin(this.animTime * 4) * 6;

      ctx.save();
      // Core glowing plasma
      const plasmaGrad = ctx.createRadialGradient(rx, ry, 5, rx, ry, 55 + rPulse);
      plasmaGrad.addColorStop(0, 'rgba(255, 0, 127, 0.9)');
      plasmaGrad.addColorStop(0.5, 'rgba(0, 240, 255, 0.4)');
      plasmaGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = plasmaGrad;
      ctx.beginPath();
      ctx.arc(rx, ry, 55 + rPulse, 0, Math.PI * 2);
      ctx.fill();

      // Magnetic rings
      ctx.strokeStyle = '#00f0ff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(rx, ry, 38, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 5. Particles
    for (const p of this.particles) {
      ctx.fillStyle = p.color;
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1.0;

    // 5b. Subtle Waypoint Indicator toward nearest unsolved node (or [T] when cleared)
    if (map && map.rooms && window.gameState) {
      const cleared = this.customIsSectorCleared
        ? this.customIsSectorCleared()
        : window.gameState.isSectorCleared(secNum);
      let targetRoom = null;
      let bestDist = Infinity;
      for (const room of map.rooms) {
        const nodeDone = this.customIsNodeSolved
          ? this.customIsNodeSolved(room.node)
          : window.gameState.isNodeSolved(secNum, room.node);
        const wantThis = cleared
          ? (room.node === 'T' && (this.customIsSectorCleared || secNum < 10))
          : (room.node !== 'T' && !nodeDone);
        if (!wantThis) continue;
        const d = Math.hypot((room.x + room.w / 2) - this.droneX, (room.y + room.h / 2) - this.droneY);
        if (d < bestDist) {
          bestDist = d;
          targetRoom = room;
        }
      }
      if (targetRoom && bestDist > 75) {
        const angle = Math.atan2(
          (targetRoom.y + targetRoom.h / 2) - this.droneY,
          (targetRoom.x + targetRoom.w / 2) - this.droneX
        );
        const pulseAlpha = 0.45 + Math.sin(this.animTime * 4) * 0.25;
        ctx.save();
        ctx.translate(this.droneX, this.droneY);
        ctx.rotate(angle);
        ctx.fillStyle = cleared ? `rgba(255, 0, 127, ${pulseAlpha})` : `rgba(0, 240, 255, ${pulseAlpha})`;
        ctx.beginPath();
        ctx.moveTo(28, 0);
        ctx.lineTo(20, -5);
        ctx.lineTo(20, 5);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }

    // 6. Drone Recon Probe Avatar (@)
    ctx.save();
    ctx.translate(this.droneX, this.droneY);
    ctx.rotate(this.droneAngle);

    // Forward scanner cone
    const scanGrad = ctx.createRadialGradient(0, 0, 4, 60, 0, 75);
    scanGrad.addColorStop(0, 'rgba(0, 240, 255, 0.35)');
    scanGrad.addColorStop(1, 'rgba(0, 240, 255, 0)');
    ctx.fillStyle = scanGrad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 75, -Math.PI / 4, Math.PI / 4);
    ctx.closePath();
    ctx.fill();

    // Drone Hull
    ctx.fillStyle = '#0d1824';
    ctx.strokeStyle = '#00f0ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Twin Thruster Nozzles
    ctx.fillStyle = '#1b2d42';
    ctx.fillRect(-16, -10, 6, 5);
    ctx.fillRect(-16, 5, 6, 5);

    // Cyber Eye Lens
    ctx.fillStyle = '#ffb703';
    ctx.beginPath();
    ctx.arc(6, 0, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    ctx.restore(); // Restore scale
  }

  start() {
    const loop = (timestamp) => {
      const dt = Math.min(0.1, (timestamp - this.lastFrameTime) / 1000);
      this.lastFrameTime = timestamp;

      this.update(dt);
      this.render();

      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
}

// Global exposure
window.TacticalEngine = TacticalEngine;
