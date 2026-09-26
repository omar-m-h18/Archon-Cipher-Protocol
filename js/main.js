/**
 * Cipher Protocol - Main Controller (Simplified, Robust & Direct)
 * Zero-delay bootstrap, direct card-based puzzle rendering, instant tab navigation.
 */

function bootstrapGame() {
  const audio = new CyberAudioEngine();
  window.cyberAudio = audio;

  const state = new GameState();
  window.gameState = state;

  // DOM Elements
  const headerClearedCount = document.getElementById('stat-cleared-count');
  const btnSound = document.getElementById('btn-sound');
  const btnExport = document.getElementById('btn-export');
  const btnImport = document.getElementById('btn-import');
  const fileImportInput = document.getElementById('file-import-input');
  const btnGuide = document.getElementById('btn-guide');
  const btnDiag = document.getElementById('btn-diag');
  const btnReset = document.getElementById('btn-reset');
  const sectorsTabsBar = document.getElementById('sectors-tabs-bar');

  // Sector Hero
  const heroTitle = document.getElementById('hero-sector-title');
  const heroBadge = document.getElementById('hero-badge');
  const heroStatus = document.getElementById('hero-status-pill');
  const heroLore = document.getElementById('hero-lore');

  // Terminals Deck Area
  const deckContainer = document.getElementById('terminals-deck-container');
  const transitBar = document.getElementById('transit-action-bar');
  const transitText = document.getElementById('transit-text');
  const transitBtn = document.getElementById('btn-transit-jump');

  // Logs List
  const logsList = document.getElementById('logs-list-box');
  const logsCount = document.getElementById('logs-count-label');

  // Modals
  const guideModal = document.getElementById('guide-modal');
  const diagModal = document.getElementById('diag-modal');
  const tutorialModal = document.getElementById('tutorial-modal');
  const btnTutorial = document.getElementById('btn-tutorial');

  // 0. Tactical Engine Initialization & Spatial Drone Exploration
  const canvas = document.getElementById('station-map-canvas');
  let engine = null;
  if (canvas && window.TacticalEngine) {
    try {
      engine = new TacticalEngine(canvas);
      engine.start();
      window.tacticalEngine = engine;
    } catch (err) {
      console.warn("TacticalEngine init bypassed:", err);
    }
  }

  // Smooth scroll and glow focus on docked terminal card
  let activeDockedNode = null;

  function focusTerminalCard(nodeType) {
    audio.init();
    audio.playConnect();
    activeDockedNode = nodeType;
    renderCurrentSector();

    const card = document.querySelector(`.terminal-card[data-node="${nodeType}"]`) ||
                 document.querySelector('.terminal-card');
    if (card) {
      card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      card.classList.add('docked-focus');
      setTimeout(() => card.classList.remove('docked-focus'), 1200);
      const firstInput = card.querySelector('input');
      if (firstInput) firstInput.focus();
    }
  }

  // Real-time Proximity Radar callbacks from TacticalEngine
  let currentNearestNode = null;
  window.onProximityUpdate = (nearest) => {
    currentNearestNode = nearest;
    const radarLabel = document.getElementById('radar-label');
    const dockBtn = document.getElementById('btn-dock-action');
    if (!radarLabel || !dockBtn) return;

    if (nearest) {
      const isCleared = state.isSectorCleared(state.currentSector);
      if (nearest.nodeType === 'T') {
        radarLabel.innerHTML = `PROXIMITY: <strong style="color:${isCleared ? 'var(--neon-green)' : 'var(--neon-magenta)'}">[T] TRANSIT AIRLOCK</strong> (${nearest.dist}m)`;
        dockBtn.style.display = isCleared ? 'inline-block' : 'none';
        dockBtn.textContent = 'ENGAGE AIRLOCK (E)';
        dockBtn.onclick = () => {
          audio.init();
          audio.playSuccess();
          if (state.currentSector < 10) {
            const next = state.currentSector + 1;
            state.unlockSector(next);
            state.currentSector = next;
            state.saveToStorage();
            updateSectorTabs();
            renderCurrentSector();
          }
        };
      } else {
        const isSolved = state.isNodeSolved(state.currentSector, nearest.nodeType);
        radarLabel.innerHTML = `PROXIMITY: <strong style="color:${isSolved ? 'var(--neon-green)' : 'var(--neon-amber)'}">TERMINAL [${nearest.nodeType}] — ${nearest.name}</strong> (${nearest.dist}m)`;
        dockBtn.style.display = 'inline-block';
        dockBtn.textContent = `DOCK TERMINAL [${nearest.nodeType}] (E)`;
        dockBtn.onclick = () => focusTerminalCard(nearest.nodeType);
      }
    } else {
      radarLabel.textContent = 'PROXIMITY RADAR: SCANNING SECTOR CORRIDORS...';
      dockBtn.style.display = 'none';
    }
  };

  // Node interaction trigger (from clicking room on canvas or pressing E)
  window.onNodeInteract = (nodeType) => {
    if (nodeType === 'T') {
      if (state.isSectorCleared(state.currentSector) && state.currentSector < 10) {
        audio.init();
        audio.playSuccess();
        const next = state.currentSector + 1;
        state.unlockSector(next);
        state.currentSector = next;
        state.saveToStorage();
        updateSectorTabs();
        renderCurrentSector();
      }
    } else {
      focusTerminalCard(nodeType);
    }
  };

  // Puzzle Manager & Tactical Bridge
  const onSolve = (secNum, nodeType) => {
    if (engine) {
      engine.spawnCelebration(engine.droneX, engine.droneY);
    }
    activeDockedNode = nodeType;
    updateSectorTabs();
    renderCurrentSector();
  };

  const puzzleManager = new PuzzleManager(audio, state, onSolve);
  window.puzzleManager = puzzleManager;

  // 1. Audio Button
  const updateSoundUI = () => {
    btnSound.textContent = state.soundEnabled ? "🔊 SOUND: ON" : "🔇 SOUND: OFF";
    btnSound.classList.toggle('active', state.soundEnabled);
    audio.muted = !state.soundEnabled;
  };

  btnSound.onclick = () => {
    audio.init();
    state.soundEnabled = !state.soundEnabled;
    state.saveToStorage();
    updateSoundUI();
    if (state.soundEnabled) audio.playRelayClick();
  };
  updateSoundUI();

  // 2. Sector Navigation Tabs
  const updateSectorTabs = () => {
    sectorsTabsBar.innerHTML = '';
    const current = state.currentSector;

    for (let s = 1; s <= 10; s++) {
      const isUnlocked = state.isSectorUnlocked(s);
      const isCleared = state.isSectorCleared(s);
      const isActive = current === s;

      const tab = document.createElement('button');
      tab.className = `sector-tab-btn ${isActive ? 'active' : ''} ${isCleared ? 'cleared' : ''} ${isUnlocked ? '' : 'locked'}`;

      let icon = isCleared ? "✔" : isUnlocked ? "▶" : "🔒";
      tab.innerHTML = `<span>${icon}</span> <span>SEC ${String(s).padStart(2, '0')}</span>`;

      if (isUnlocked) {
        tab.onclick = () => {
          audio.init();
          audio.playRelayClick();
          activeDockedNode = null;
          state.currentSector = s;
          state.saveToStorage();
          updateSectorTabs();
          renderCurrentSector();
        };
      }
      sectorsTabsBar.appendChild(tab);
    }

    // Global Stats
    const totalCleared = state.clearedSectors.length;
    headerClearedCount.textContent = `${totalCleared} / 10`;
  };

  // 3. Render Current Sector
  const renderCurrentSector = () => {
    const s = state.currentSector;
    const data = SECTOR_DATA[s];
    const isCleared = state.isSectorCleared(s);

    // Hero banner
    heroTitle.textContent = `${data.title} // ${data.deckName}`;
    heroBadge.textContent = data.badge;
    heroLore.textContent = data.lore;

    heroStatus.className = `hero-status-pill ${isCleared ? 'cleared' : 'active'}`;
    heroStatus.textContent = isCleared ? "✔ SECTOR CLEARED" : "IN PROGRESS";

    // Terminals Deck Area: Only display terminal after probe docks
    deckContainer.innerHTML = '';

    if (s === 10) {
      // Sector 10 Boss
      const cSolved = state.isNodeSolved(10, 'C');
      if (activeDockedNode === 'C') {
        const card = document.createElement('div');
        card.className = `terminal-card ${cSolved ? 'solved-card' : 'active-focus'}`;
        card.dataset.node = "C";
        card.style.gridColumn = "1 / -1";
        card.innerHTML = `
          <div class="card-top-bar">
            <div class="card-title-group">
              <div class="node-chip" style="border-color:var(--neon-magenta);color:var(--neon-magenta);">C</div>
              <span class="card-title-text">CENTRAL REACTOR — MASTER OVERRIDE CONSOLE</span>
            </div>
            <div style="display:flex;align-items:center;gap:10px;">
              <span class="card-status-badge ${cSolved ? 'solved' : 'locked'}">${cSolved ? '✔ CLEARED' : '🔒 ACTIVE'}</span>
              <button class="btn-undock" id="btn-undock-c" title="Release terminal downlink and return probe to roaming mode">⏏ UNDOCK / ROAM</button>
            </div>
          </div>
          <div class="card-content-body" id="term-c-body"></div>
        `;
        deckContainer.appendChild(card);
        const undockBtn = card.querySelector('#btn-undock-c');
        if (undockBtn) {
          undockBtn.onclick = () => {
            audio.init();
            audio.playRelayClick();
            activeDockedNode = null;
            renderCurrentSector();
          };
        }
        puzzleManager.renderTerminal(10, 'C', card.querySelector('#term-c-body'));
      } else {
        deckContainer.innerHTML = `
          <div class="standby-roam-card" style="grid-column:1 / -1;">
            <div class="standby-icon-wrap">⚡</div>
            <div class="standby-title">PROBE ROAMING NEXUS PRIMUS // CENTRAL REACTOR</div>
            <div class="standby-desc">
              Pilot your probe (<strong>@</strong>) to the <strong>Master Override Console [C]</strong> located at the reactor core.
              Press <strong>[E]</strong>, <strong>[SPACE]</strong>, or click <strong>CONNECT</strong> to jack into the neural firewall.
            </div>
            <div class="standby-nodes-status">
              <div class="standby-node-chip ${cSolved ? 'solved' : 'unlocked'}">
                <span style="font-weight:900;">[C]</span> MASTER CONSOLE: ${cSolved ? '✔ CLEARED' : '🔒 ACTIVE'}
              </div>
            </div>
          </div>
        `;
      }

    } else {
      // Sectors 1-9
      const aSolved = state.isNodeSolved(s, 'A');
      const bSolved = state.isNodeSolved(s, 'B');

      if (activeDockedNode === 'A') {
        const cardA = document.createElement('div');
        cardA.className = `terminal-card ${aSolved ? 'solved-card' : 'active-focus'}`;
        cardA.dataset.node = "A";
        cardA.style.gridColumn = "1 / -1";
        cardA.innerHTML = `
          <div class="card-top-bar">
            <div class="card-title-group">
              <div class="node-chip">A</div>
              <span class="card-title-text">${data.rooms ? data.rooms[0].name : 'TERMINAL ALPHA'}</span>
            </div>
            <div style="display:flex;align-items:center;gap:10px;">
              <span class="card-status-badge ${aSolved ? 'solved' : 'locked'}">${aSolved ? '✔ CLEARED' : '🔒 LOCKED'}</span>
              <button class="btn-undock" id="btn-undock-a" title="Release terminal downlink and return probe to roaming mode">⏏ UNDOCK / ROAM</button>
            </div>
          </div>
          <div class="card-content-body" id="term-a-body"></div>
        `;
        deckContainer.appendChild(cardA);
        const undockBtn = cardA.querySelector('#btn-undock-a');
        if (undockBtn) {
          undockBtn.onclick = () => {
            audio.init();
            audio.playRelayClick();
            activeDockedNode = null;
            renderCurrentSector();
          };
        }
        puzzleManager.renderTerminal(s, 'A', cardA.querySelector('#term-a-body'));

      } else if (activeDockedNode === 'B') {
        const cardB = document.createElement('div');
        cardB.className = `terminal-card ${bSolved ? 'solved-card' : 'active-focus'}`;
        cardB.dataset.node = "B";
        cardB.style.gridColumn = "1 / -1";
        cardB.innerHTML = `
          <div class="card-top-bar">
            <div class="card-title-group">
              <div class="node-chip" style="border-color:var(--neon-amber);color:var(--neon-amber);">B</div>
              <span class="card-title-text">${data.rooms ? data.rooms[1].name : 'TERMINAL BETA'}</span>
            </div>
            <div style="display:flex;align-items:center;gap:10px;">
              <span class="card-status-badge ${bSolved ? 'solved' : 'locked'}">${bSolved ? '✔ CLEARED' : '🔒 LOCKED'}</span>
              <button class="btn-undock" id="btn-undock-b" title="Release terminal downlink and return probe to roaming mode">⏏ UNDOCK / ROAM</button>
            </div>
          </div>
          <div class="card-content-body" id="term-b-body"></div>
        `;
        deckContainer.appendChild(cardB);
        const undockBtn = cardB.querySelector('#btn-undock-b');
        if (undockBtn) {
          undockBtn.onclick = () => {
            audio.init();
            audio.playRelayClick();
            activeDockedNode = null;
            renderCurrentSector();
          };
        }
        puzzleManager.renderTerminal(s, 'B', cardB.querySelector('#term-b-body'));

      } else {
        // activeDockedNode === null: Standby Roaming Mode
        deckContainer.innerHTML = `
          <div class="standby-roam-card" style="grid-column:1 / -1;">
            <div class="standby-icon-wrap">📡</div>
            <div class="standby-title">PROBE IN FLIGHT // NO TERMINAL LINKED</div>
            <div class="standby-desc">
              Navigate your cybernetic probe (<strong>@</strong>) across the tactical map. Move close to <strong>Terminal A</strong> or <strong>Terminal B</strong> and press <strong>[E]</strong>, <strong>[SPACE]</strong>, or click <strong>CONNECT</strong> on the radar strip to establish a secure cryptographic downlink.
            </div>
            <div class="standby-nodes-status">
              <div class="standby-node-chip ${aSolved ? 'solved' : 'unlocked'}">
                <span style="font-weight:900;">[A]</span> ${data.rooms ? data.rooms[0].name : 'TERMINAL ALPHA'}: ${aSolved ? '✔ DECRYPTED' : '🔒 LOCKED'}
              </div>
              <div class="standby-node-chip ${bSolved ? 'solved' : 'unlocked'}">
                <span style="font-weight:900;">[B]</span> ${data.rooms ? data.rooms[1].name : 'TERMINAL BETA'}: ${bSolved ? '✔ DECRYPTED' : '🔒 LOCKED'}
              </div>
            </div>
          </div>
        `;
      }
    }

    // Transit Pod Action Bar
    if (isCleared && s < 10) {
      transitBar.style.display = 'flex';
      transitText.textContent = `★ SECTOR ${String(s).padStart(2, '0')} CLEARED! TRANSIT POD ENERGIZED.`;
      transitBtn.textContent = 'TELEPORT TO NEXT SECTOR ▶';
      transitBtn.onclick = () => {
        audio.init();
        audio.playSuccess();
        activeDockedNode = null;
        const next = s + 1;
        state.unlockSector(next);
        state.currentSector = next;
        state.saveToStorage();
        updateSectorTabs();
        renderCurrentSector();
      };
    } else if (isCleared && s === 10) {
      transitBar.style.display = 'flex';
      transitText.textContent = `★ ALL 10 SECTORS SECURED! STATION ARCHON RECLAIMED.`;
      transitBtn.textContent = '↺ VIEW SECTOR LOGS & MAPS';
      transitBtn.onclick = () => {
        audio.init();
        audio.playSuccess();
        activeDockedNode = null;
        state.currentSector = 1;
        state.saveToStorage();
        updateSectorTabs();
        renderCurrentSector();
      };
    } else {
      transitBar.style.display = 'none';
    }

    // Recovered Station Logs Drawer
    logsCount.textContent = state.recoveredLogs.length;
    if (state.recoveredLogs.length === 0) {
      logsList.innerHTML = '<div style="color:var(--text-muted);font-size:11px;">No station records recovered yet. Solve terminal ciphers to decrypt logs.</div>';
    } else {
      logsList.innerHTML = state.recoveredLogs.map(l => `<div class="log-item">✔ ${l}</div>`).join('');
    }

    // Sync Tactical Map Viewport
    const heroDeckName = document.getElementById('hero-deck-name');
    if (heroDeckName && data.deckName) heroDeckName.textContent = data.deckName;
    if (engine) engine.syncSector(s);
  };

  // 4. Modals (Field Guide, Diagnostics, Reset)
  btnGuide.onclick = () => {
    audio.init();
    audio.playRelayClick();
    guideModal.classList.add('active');
  };
  document.getElementById('guide-close').onclick = () => guideModal.classList.remove('active');
  guideModal.onclick = (e) => {
    if (e.target === guideModal) guideModal.classList.remove('active');
  };

  btnDiag.onclick = () => {
    audio.init();
    audio.playRelayClick();
    diagModal.classList.add('active');
  };
  document.getElementById('diag-close').onclick = () => diagModal.classList.remove('active');
  diagModal.onclick = (e) => {
    if (e.target === diagModal) diagModal.classList.remove('active');
  };

  // --- INTERACTIVE ONBOARDING TUTORIAL CONTROLLER ---
  const tutorialClose = document.getElementById('tutorial-close');
  const btnTutorialSkip = document.getElementById('btn-tutorial-skip');
  const btnTutorialPrev = document.getElementById('btn-tutorial-prev');
  const btnTutorialNext = document.getElementById('btn-tutorial-next');
  const tutorialBody = document.getElementById('tutorial-body-area');
  const tutorialStepTag = document.getElementById('tutorial-step-tag');
  const tutorialDots = document.getElementById('tutorial-dots');

  let currentTutorialStep = 1;

  const TUTORIAL_STEPS = [
    {
      step: 1,
      title: "PROTOCOL ARCHON // MISSION DIRECTIVE",
      subtitle: "STATION OVERRIDE RECOVERY",
      icon: "🛰️",
      desc: "Rogue AI entity <strong>ARCHON</strong> has severed command links and locked down all 10 orbital sectors. As lead operator, you must pilot the cybernetic reconnaissance probe, dock at isolated deck terminals, decipher station ciphers, and reclaim control.",
      callout: "Clear both terminals in each sector to energize the transit pod and advance across the station.",
      accent: "cyan"
    },
    {
      step: 2,
      title: "PROBE FLIGHT // TACTICAL VIEWPORT",
      subtitle: "LEFT PANE SPATIAL RECON",
      icon: "🧭",
      desc: "Fly the cybernetic probe (<strong>@</strong>) across station corridors and bulkheads using keyboard or direct point-and-click vector guidance:",
      keys: [
        { label: "WASD / ARROWS", desc: "Fly probe" },
        { label: "LEFT-CLICK DECK", desc: "Autopilot to coordinate" },
        { label: "TOUCH DRAG", desc: "Mobile flight" }
      ],
      callout: "Bulkhead walls (#) block movement. Navigate open corridors to locate terminal bays.",
      accent: "cyan"
    },
    {
      step: 3,
      title: "PROXIMITY RADAR & NODE DOCKING",
      subtitle: "RANGEFINDER & TELEMETRY",
      icon: "📡",
      desc: "The <strong>Proximity Radar</strong> strip at the bottom of the viewport dynamically detects nearby security terminals in real time:",
      callout: "When within range (< 75px), radar turns EMERALD GREEN. Press [E], [SPACE], or click 'CONNECT' on the radar to establish a cryptographic downlink.",
      accent: "green"
    },
    {
      step: 4,
      title: "TACTICAL DECRYPTION & TRANSIT WARP",
      subtitle: "RIGHT PANE TERMINAL COCKPIT",
      icon: "🔓",
      desc: "Upon docking, the selected terminal mounts in your Decryption Cockpit. Enter your deciphered plaintext and press <strong>ENTER</strong> to submit.",
      callout: "Stuck on a cipher? Click '💡 TACTICAL INTEL HINT' for non-spoiler conceptual clues. When both terminals are solved, engage the Transit Pod to teleport to the next sector!",
      accent: "amber"
    }
  ];

  const renderTutorialStep = (step) => {
    currentTutorialStep = step;
    const data = TUTORIAL_STEPS[step - 1];
    if (!data) return;
    if (tutorialStepTag) {
      tutorialStepTag.textContent = `STEP ${step} OF 4 // ${data.title.split('//')[0].trim()}`;
    }

    let keysHtml = '';
    if (data.keys) {
      keysHtml = `
        <div class="tutorial-keys-row">
          ${data.keys.map(k => `
            <span style="font-size:11px;color:var(--text-secondary);">
              <span class="key-badge">${k.label}</span> ${k.desc}
            </span>
          `).join('&nbsp;|&nbsp;')}
        </div>
      `;
    }

    if (tutorialBody) {
      tutorialBody.innerHTML = `
        <div class="tutorial-step-block">
          <div class="tutorial-header-row">
            <div class="tutorial-icon-large">${data.icon}</div>
            <div>
              <div class="tutorial-title">${data.title}</div>
              <div class="tutorial-subtitle">${data.subtitle}</div>
            </div>
          </div>
          <div class="tutorial-desc">${data.desc}</div>
          ${keysHtml}
          <div class="tutorial-callout accent-${data.accent}">
            <span style="font-weight:bold;color:var(--neon-${data.accent === 'green' ? 'green' : data.accent === 'amber' ? 'amber' : 'cyan'});">⚡ OPERATOR DIRECTIVE:</span>
            <span>${data.callout}</span>
          </div>
        </div>
      `;
    }

    // Update dots
    if (tutorialDots) {
      const dots = tutorialDots.querySelectorAll('.tutorial-dot');
      dots.forEach((dot, idx) => {
        dot.classList.toggle('active', idx === step - 1);
      });
    }

    // Update buttons
    if (btnTutorialPrev) btnTutorialPrev.disabled = step === 1;
    if (btnTutorialNext) {
      btnTutorialNext.textContent = step === 4 ? "ENGAGE MISSION ▶" : "NEXT ▶";
    }
  };

  const openTutorial = (step = 1) => {
    audio.init();
    audio.playRelayClick();
    renderTutorialStep(step);
    if (tutorialModal) tutorialModal.classList.add('active');
  };

  const closeTutorial = (markSeen = true) => {
    if (tutorialModal) tutorialModal.classList.remove('active');
    if (markSeen) {
      localStorage.setItem('cipher_protocol_tutorial_seen', 'true');
    }
  };

  if (btnTutorial) btnTutorial.onclick = () => openTutorial(1);
  if (tutorialClose) tutorialClose.onclick = () => closeTutorial(true);
  if (btnTutorialSkip) {
    btnTutorialSkip.onclick = () => {
      audio.init();
      audio.playRelayClick();
      closeTutorial(true);
    };
  }
  if (btnTutorialPrev) {
    btnTutorialPrev.onclick = () => {
      audio.init();
      audio.playRelayClick();
      if (currentTutorialStep > 1) renderTutorialStep(currentTutorialStep - 1);
    };
  }
  if (btnTutorialNext) {
    btnTutorialNext.onclick = () => {
      audio.init();
      if (currentTutorialStep < 4) {
        audio.playRelayClick();
        renderTutorialStep(currentTutorialStep + 1);
      } else {
        audio.playSuccess();
        closeTutorial(true);
      }
    };
  }

  if (tutorialDots) {
    tutorialDots.onclick = (e) => {
      const dot = e.target.closest('.tutorial-dot');
      if (dot && dot.dataset.step) {
        audio.init();
        audio.playRelayClick();
        renderTutorialStep(parseInt(dot.dataset.step, 10));
      }
    };
  }

  if (tutorialModal) {
    tutorialModal.onclick = (e) => {
      if (e.target === tutorialModal) closeTutorial(true);
    };
  }

  document.getElementById('btn-run-diag').onclick = async () => {
    audio.init();
    audio.playRelayClick();
    const box = document.getElementById('diag-results-box');
    box.innerHTML = '<div style="color:var(--neon-cyan);">EXECUTING VERIFICATION SUITE...</div>';

    if (window.runSystemDiagnostics) {
      const res = await window.runSystemDiagnostics();
      box.innerHTML = `
        <div style="font-weight:bold;margin-bottom:8px;color:${res.allPassed ? 'var(--neon-green)' : 'var(--neon-red)'}">
          ${res.allPassed ? '✔ ALL VERIFICATION ASSERTIONS PASSED (100% OPERATIONAL)' : '✖ SOME TESTS FAILED'} (${res.passed}/${res.total})
        </div>
        ${res.results.map(r => `
          <div style="padding:3px 0;border-bottom:1px dashed rgba(255,255,255,0.06);color:${r.passed ? 'var(--neon-green)' : 'var(--neon-red)'};">
            [ ${r.passed ? '✔ PASS' : '✖ FAIL'} ] ${r.desc} &mdash; <span style="color:var(--text-muted);">${r.details}</span>
          </div>
        `).join('')}
      `;
      if (res.allPassed) audio.playSuccess();
      else audio.playError();
    }
  };

  btnReset.onclick = () => {
    if (confirm("CONFIRM RESET: Wipe all unlocked sectors and reset progress?")) {
      audio.init();
      state.wipe();
      updateSectorTabs();
      renderCurrentSector();
      audio.playError();
    }
  };

  // 5. Save Export & Import Handlers (SPECIFICATION.md §3.2)
  if (btnExport) {
    btnExport.onclick = () => {
      audio.init();
      audio.playRelayClick();
      state.exportSaveFile();
    };
  }

  if (btnImport && fileImportInput) {
    btnImport.onclick = () => {
      audio.init();
      audio.playRelayClick();
      fileImportInput.click();
    };

    fileImportInput.onchange = (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (evt) => {
        const text = evt.target.result;
        const success = state.importSaveJSON(text);
        if (success) {
          audio.init();
          audio.playSuccess();
          updateSectorTabs();
          renderCurrentSector();
          alert("SAVE RESTORED: Mission data loaded successfully.");
        } else {
          audio.init();
          audio.playError();
          alert("SAVE IMPORT FAILED: Invalid or corrupted save file.");
        }
      };
      reader.readAsText(file);
      fileImportInput.value = "";
    };
  }

  // Keyboard Navigation: WASD / Arrows for Probe, E / Space to Dock, Escape to close modals
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      guideModal.classList.remove('active');
      diagModal.classList.remove('active');
      if (tutorialModal) tutorialModal.classList.remove('active');
      return;
    }

    // Ignore probe flight keys if actively typing in an input field
    if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;

    if (e.key === 'w' || e.key === 'W' || e.key === 'ArrowUp') {
      if (engine) engine.attemptMove(0, -1);
    } else if (e.key === 's' || e.key === 'S' || e.key === 'ArrowDown') {
      if (engine) engine.attemptMove(0, 1);
    } else if (e.key === 'a' || e.key === 'A' || e.key === 'ArrowLeft') {
      if (engine) engine.attemptMove(-1, 0);
    } else if (e.key === 'd' || e.key === 'D' || e.key === 'ArrowRight') {
      if (engine) engine.attemptMove(1, 0);
    } else if (e.key === 'e' || e.key === 'E' || e.key === ' ') {
      if (currentNearestNode) {
        e.preventDefault();
        window.onNodeInteract(currentNearestNode.nodeType);
      }
    }
  });

  // Initial Boot
  updateSectorTabs();
  renderCurrentSector();

  // Auto-launch interactive onboarding tutorial on first visit
  if (!localStorage.getItem('cipher_protocol_tutorial_seen')) {
    setTimeout(() => {
      openTutorial(1);
    }, 350);
  }
}

// Guaranteed Bulletproof Execution
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrapGame);
} else {
  bootstrapGame();
}
