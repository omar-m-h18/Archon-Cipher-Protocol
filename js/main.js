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
  const statTimer = document.getElementById('stat-timer');
  const statRank = document.getElementById('stat-rank');
  const btnSound = document.getElementById('btn-sound');
  const btnCrt = document.getElementById('btn-crt');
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

  // Modals & Live Tutorial Coachbar
  const guideModal = document.getElementById('guide-modal');
  const diagModal = document.getElementById('diag-modal');
  const startBriefingModal = document.getElementById('start-briefing-modal');
  const btnLaunchMission = document.getElementById('btn-launch-mission');
  const systemMenuDropdown = document.getElementById('system-menu-dropdown');
  const btnTutorial = document.getElementById('btn-tutorial');
  const coachbar = document.getElementById('tutorial-coachbar');
  const coachbarPill = document.getElementById('coachbar-step-pill');
  const coachbarText = document.getElementById('coachbar-text');
  const btnCoachbarSkip = document.getElementById('btn-coachbar-skip');

  let missionStarted = state.clearedSectors.length > 0 || state.recoveredLogs.length > 0 || state.elapsedSeconds > 0;
  let activeMode = 'campaign'; // 'campaign' | 'daily' | 'endless'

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
    if (window.advanceTutorialOnDock) window.advanceTutorialOnDock(nodeType);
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
      const isCleared = activeMode === 'daily'
        ? (state.dailySolvedNodes.includes('A') && state.dailySolvedNodes.includes('B'))
        : activeMode === 'endless'
          ? (state.endlessSolvedNodes.includes('A') && state.endlessSolvedNodes.includes('B'))
          : state.isSectorCleared(state.currentSector);
      if (nearest.nodeType === 'T') {
        radarLabel.innerHTML = `PROXIMITY: <strong style="color:${isCleared ? 'var(--neon-green)' : 'var(--neon-magenta)'}">[T] TRANSIT AIRLOCK</strong> (${nearest.dist}m)`;
        dockBtn.style.display = isCleared ? 'inline-block' : 'none';
        dockBtn.textContent = 'ENGAGE AIRLOCK (E)';
        dockBtn.onclick = () => {
          window.onNodeInteract('T');
        };
      } else {
        const isSolved = activeMode === 'daily'
          ? state.dailySolvedNodes.includes(nearest.nodeType)
          : activeMode === 'endless'
            ? state.endlessSolvedNodes.includes(nearest.nodeType)
            : state.isNodeSolved(state.currentSector, nearest.nodeType);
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
      if (activeMode === 'endless' && state.endlessSolvedNodes.includes('A') && state.endlessSolvedNodes.includes('B')) {
        audio.init();
        audio.playSuccess();
        activeDockedNode = null;
        state.advanceEndlessLevel();
        updateSectorTabs();
        renderCurrentSector();
      } else if (activeMode === 'daily' && state.dailySolvedNodes.includes('A') && state.dailySolvedNodes.includes('B')) {
        audio.init();
        audio.playSuccess();
        activeDockedNode = null;
        activeMode = 'campaign';
        updateSectorTabs();
        renderCurrentSector();
      } else if (activeMode === 'campaign' && state.isSectorCleared(state.currentSector) && state.currentSector < 10) {
        audio.init();
        audio.playSuccess();
        activeDockedNode = null;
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
    if (window.advanceTutorialOnSolve) window.advanceTutorialOnSolve(secNum, nodeType);
    updateTelemetryHUD();
    updateSectorTabs();
    renderCurrentSector();
  };

  const puzzleManager = new PuzzleManager(audio, state, onSolve);
  window.puzzleManager = puzzleManager;

  // 1. Audio, CRT & Telemetry HUD Controls
  const updateTelemetryHUD = () => {
    if (statTimer && state.formatElapsedTime) statTimer.textContent = state.formatElapsedTime();
    if (statRank && state.getOperatorRank) statRank.textContent = state.getOperatorRank();
  };
  window.updateTelemetryHUD = updateTelemetryHUD;
  updateTelemetryHUD();

  setInterval(() => {
    const inOnboardingGrace = tutorialActive && state.currentSector === 1;
    if (missionStarted && !state.gameWon && !document.hidden && !inOnboardingGrace) {
      state.elapsedSeconds = (state.elapsedSeconds || 0) + 1;
      updateTelemetryHUD();
      if (state.elapsedSeconds % 10 === 0) state.saveToStorage();
    }
  }, 1000);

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

  const updateCrtUI = () => {
    document.body.classList.toggle('crt-disabled', !state.crtEnabled);
    if (btnCrt) {
      btnCrt.textContent = state.crtEnabled ? "📺 CRT: ON" : "📺 CRT: OFF";
      btnCrt.classList.toggle('active', state.crtEnabled);
    }
  };
  if (btnCrt) {
    btnCrt.onclick = () => {
      audio.init();
      audio.playRelayClick();
      state.crtEnabled = !state.crtEnabled;
      state.saveToStorage();
      updateCrtUI();
    };
  }
  updateCrtUI();

  // 2. Sector Navigation Tabs
  const updateSectorTabs = () => {
    sectorsTabsBar.innerHTML = '';
    const current = state.currentSector;

    for (let s = 1; s <= 10; s++) {
      const isUnlocked = state.isSectorUnlocked(s);
      const isCleared = state.isSectorCleared(s);
      const isActive = activeMode === 'campaign' && current === s;

      const tab = document.createElement('button');
      tab.className = `sector-tab-btn ${isActive ? 'active' : ''} ${isCleared ? 'cleared' : ''} ${isUnlocked ? '' : 'locked'}`;

      let icon = isCleared ? "✔" : isUnlocked ? "▶" : "🔒";
      tab.innerHTML = `<span>${icon}</span> <span>SEC ${String(s).padStart(2, '0')}</span>`;

      if (isUnlocked) {
        tab.onclick = () => {
          audio.init();
          audio.playRelayClick();
          activeMode = 'campaign';
          activeDockedNode = null;
          state.currentSector = s;
          state.saveToStorage();
          updateSectorTabs();
          renderCurrentSector();
        };
      }
      sectorsTabsBar.appendChild(tab);
    }

    // Daily Challenge Tab
    const dailyDone = window.getTodayKey && state.isDailyCompletedToday(window.getTodayKey());
    const dailyTab = document.createElement('button');
    dailyTab.className = `sector-tab-btn ${activeMode === 'daily' ? 'active' : ''} ${dailyDone ? 'cleared' : ''}`;
    dailyTab.style.borderColor = activeMode === 'daily' ? 'var(--neon-amber)' : '';
    dailyTab.innerHTML = `<span>${dailyDone ? '✔' : '📅'}</span> <span>DAILY${state.dailyStreak > 0 ? ` (${state.dailyStreak}🔥)` : ''}</span>`;
    dailyTab.onclick = () => {
      audio.init();
      audio.playRelayClick();
      activeMode = 'daily';
      activeDockedNode = null;
      updateSectorTabs();
      renderCurrentSector();
    };
    sectorsTabsBar.appendChild(dailyTab);

    // Endless Procedural Tab
    const endlessTab = document.createElement('button');
    endlessTab.className = `sector-tab-btn ${activeMode === 'endless' ? 'active' : ''}`;
    endlessTab.style.borderColor = activeMode === 'endless' ? 'var(--neon-magenta)' : '';
    endlessTab.innerHTML = `<span>∞</span> <span>ENDLESS #${state.endlessLevel}</span>`;
    endlessTab.onclick = () => {
      audio.init();
      audio.playRelayClick();
      activeMode = 'endless';
      activeDockedNode = null;
      updateSectorTabs();
      renderCurrentSector();
    };
    sectorsTabsBar.appendChild(endlessTab);

    // Global Stats
    const totalCleared = state.clearedSectors.length;
    headerClearedCount.textContent = `${totalCleared} / 10`;
  };

  // 3. Render Current Sector (Campaign, Daily, or Endless)
  const renderCurrentSector = () => {
    if (activeMode !== 'campaign' && window.generateProceduralSector) {
      const isDaily = activeMode === 'daily';
      const seed = isDaily ? window.getDailySeed() : (100000 + state.endlessLevel * 7919);
      const proc = window.generateProceduralSector(seed, activeMode, isDaily ? 0 : state.endlessLevel);
      const solvedList = isDaily ? state.dailySolvedNodes : state.endlessSolvedNodes;
      const aSolved = solvedList.includes('A');
      const bSolved = solvedList.includes('B');
      const isCleared = aSolved && bSolved;

      heroTitle.textContent = `${proc.title} // ${proc.deckName}`;
      heroBadge.textContent = proc.badge;
      heroLore.textContent = proc.lore;
      heroStatus.className = `hero-status-pill ${isCleared ? 'cleared' : 'active'}`;
      heroStatus.textContent = isCleared ? '✔ SECTOR CLEARED' : 'IN PROGRESS';

      deckContainer.innerHTML = '';
      if (activeDockedNode === 'A' || activeDockedNode === 'B') {
        const node = activeDockedNode;
        const solved = solvedList.includes(node);
        const pDef = node === 'A' ? proc.puzzleA : proc.puzzleB;
        const card = document.createElement('div');
        card.className = `terminal-card ${solved ? 'solved-card' : 'active-focus'}`;
        card.dataset.node = node;
        card.style.gridColumn = '1 / -1';
        card.innerHTML = `
          <div class="card-top-bar">
            <div class="card-title-group">
              <div class="node-chip" ${node === 'B' ? 'style="border-color:var(--neon-amber);color:var(--neon-amber);"' : ''}>${node}</div>
              <span class="card-title-text">${node === 'A' ? proc.rooms[0].name : proc.rooms[1].name}</span>
            </div>
            <div style="display:flex;align-items:center;gap:10px;">
              <span class="card-status-badge ${solved ? 'solved' : 'locked'}">${solved ? '✔ CLEARED' : '🔒 LOCKED'}</span>
              <button class="btn-undock" id="btn-undock-proc">⏏ UNDOCK / ROAM</button>
            </div>
          </div>
          <div class="card-content-body" id="term-proc-body"></div>
        `;
        deckContainer.appendChild(card);
        card.querySelector('#btn-undock-proc').onclick = () => {
          audio.init();
          audio.playRelayClick();
          activeDockedNode = null;
          renderCurrentSector();
        };
        const body = card.querySelector('#term-proc-body');
        if (solved) {
          body.innerHTML = `<div class="solved-intel-banner"><strong>✔ NODE [${node}] DECRYPTED!</strong></div>`;
        } else {
          window.renderProceduralPuzzle(pDef, body, puzzleManager, (msg) => {
            audio.playSuccess();
            if (engine) engine.spawnCelebration(engine.droneX, engine.droneY);
            if (isDaily) state.recordDailyNode(node, window.getTodayKey());
            else state.recordEndlessNode(node);
            state.statusMessage = msg;
            updateSectorTabs();
            renderCurrentSector();
          });
        }
      } else {
        deckContainer.innerHTML = `
          <div class="standby-roam-card" style="grid-column:1 / -1;">
            <div class="standby-icon-wrap">${isDaily ? '📅' : '∞'}</div>
            <div class="standby-title">${isDaily ? 'DAILY CIPHER CHALLENGE' : `ENDLESS SECTOR #${state.endlessLevel}`}</div>
            <div class="standby-desc">Click a node on the map or below to dock and decrypt.</div>
            <div class="standby-nodes-status">
              <div class="standby-node-chip clickable-chip ${aSolved ? 'solved' : 'unlocked'}" data-proc-dock="A">
                <strong>[A]</strong> ${proc.rooms[0].label}: ${aSolved ? '✔ DECRYPTED' : '▶ DOCK'}
              </div>
              <div class="standby-node-chip clickable-chip ${bSolved ? 'solved' : 'unlocked'}" data-proc-dock="B">
                <strong>[B]</strong> ${proc.rooms[1].label}: ${bSolved ? '✔ DECRYPTED' : '▶ DOCK'}
              </div>
            </div>
          </div>
        `;
        deckContainer.querySelectorAll('[data-proc-dock]').forEach(ch => {
          ch.onclick = () => focusTerminalCard(ch.dataset.procDock);
        });
      }

      if (isCleared) {
        transitBar.style.display = 'flex';
        if (isDaily) {
          transitText.textContent = `★ DAILY CIPHER CLEARED! STREAK: ${state.dailyStreak} DAY(S)`;
          transitBtn.textContent = 'RETURN TO CAMPAIGN ▶';
          transitBtn.onclick = () => {
            audio.init();
            audio.playSuccess();
            activeDockedNode = null;
            activeMode = 'campaign';
            updateSectorTabs();
            renderCurrentSector();
          };
        } else {
          transitText.textContent = `★ ENDLESS SECTOR #${state.endlessLevel} CLEARED!`;
          transitBtn.textContent = `WARP TO ENDLESS #${state.endlessLevel + 1} ▶`;
          transitBtn.onclick = () => {
            audio.init();
            audio.playSuccess();
            activeDockedNode = null;
            state.advanceEndlessLevel();
            updateSectorTabs();
            renderCurrentSector();
          };
        }
      } else {
        transitBar.style.display = 'none';
      }

      const heroDeckName = document.getElementById('hero-deck-name');
      if (heroDeckName) heroDeckName.textContent = proc.deckName;
      if (engine) {
        engine.syncCustomMap(
          proc,
          (n) => solvedList.includes(n),
          () => isCleared
        );
      }
      return;
    }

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
              <div class="standby-node-chip clickable-chip ${cSolved ? 'solved' : 'unlocked'}" data-quick-dock="C" title="Click to fly & dock at Master Console [C]">
                <span style="font-weight:900;">[C]</span> MASTER CONSOLE: ${cSolved ? '✔ CLEARED' : '▶ DOCK'}
              </div>
            </div>
          </div>
        `;
        const chipC = deckContainer.querySelector('[data-quick-dock="C"]');
        if (chipC) chipC.onclick = () => focusTerminalCard('C');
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
            <div class="standby-title">READY TO DOCK // SELECT A TERMINAL</div>
            <div class="standby-desc">
              Click a room on the map (or click a terminal below) to fly your probe and start decrypting. Keyboard: <strong>WASD</strong> to fly, <strong>E</strong> to dock.
            </div>
            <div class="standby-nodes-status">
              <div class="standby-node-chip clickable-chip ${aSolved ? 'solved' : 'unlocked'}" data-quick-dock="A" title="Click to fly & dock at Terminal [A]">
                <span style="font-weight:900;">[A]</span> ${data.rooms ? data.rooms[0].name : 'TERMINAL ALPHA'}: ${aSolved ? '✔ DECRYPTED' : '▶ DOCK'}
              </div>
              <div class="standby-node-chip clickable-chip ${bSolved ? 'solved' : 'unlocked'}" data-quick-dock="B" title="Click to fly & dock at Terminal [B]">
                <span style="font-weight:900;">[B]</span> ${data.rooms ? data.rooms[1].name : 'TERMINAL BETA'}: ${bSolved ? '✔ DECRYPTED' : '▶ DOCK'}
              </div>
            </div>
          </div>
        `;
        deckContainer.querySelectorAll('[data-quick-dock]').forEach(chip => {
          chip.onclick = () => {
            const node = chip.dataset.quickDock;
            if (engine && engine.currentMapData && engine.currentMapData.rooms) {
              const r = engine.currentMapData.rooms.find(rm => rm.node === node);
              if (r) engine.setFlightTarget(r.x + r.w / 2, r.y + r.h / 2);
            }
            focusTerminalCard(node);
          };
        });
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

  // --- LIVE NON-BLOCKING TUTORIAL COACHBAR (CONTRIBUTES TO REAL PROGRESS) ---
  let tutorialActive = false;
  let tutorialStep = 1;

  const renderCoachbar = () => {
    if (!coachbar || !coachbarPill || !coachbarText) return;
    document.body.classList.toggle('onboarding-minimal', tutorialActive);
    if (!tutorialActive) {
      coachbar.style.display = 'none';
      delete document.body.dataset.onboardingStep;
      return;
    }
    document.body.dataset.onboardingStep = String(tutorialStep);
    coachbar.style.display = 'flex';
    coachbarPill.textContent = `TUTORIAL ${tutorialStep}/3`;
    if (tutorialStep === 1) {
      coachbarText.innerHTML = 'Click <strong>Terminal [A]</strong> on the map (or fly with <strong>WASD</strong> + <strong>E</strong>) to dock.';
    } else if (tutorialStep === 2) {
      coachbarText.innerHTML = 'Slide the <strong>Caesar Frequency Tuner</strong> until English text locks in, then submit to decrypt <strong>Sector 01 [A]</strong>!';
    } else {
      coachbarText.innerHTML = '✔ <strong>[A]</strong> decrypted & saved! Now clear <strong>Terminal [B]</strong> and step onto the <strong>[T] Transit Pod</strong> to warp to Sector 02.';
    }
  };

  const startLiveTutorial = () => {
    tutorialActive = true;
    if (state.isSectorCleared(1)) {
      tutorialStep = 3;
    } else if (state.isNodeSolved(1, 'A')) {
      tutorialStep = 3;
    } else if (activeDockedNode === 'A' && state.currentSector === 1) {
      tutorialStep = 2;
    } else {
      tutorialStep = 1;
    }
    renderCoachbar();
  };

  const stopLiveTutorial = (markSeen = true) => {
    tutorialActive = false;
    renderCoachbar();
    if (markSeen) {
      localStorage.setItem('cipher_protocol_tutorial_seen', 'true');
    }
  };

  window.advanceTutorialOnDock = (nodeType) => {
    if (!tutorialActive) return;
    if (tutorialStep === 1 && state.currentSector === 1 && nodeType === 'A' && !state.isNodeSolved(1, 'A')) {
      tutorialStep = 2;
      renderCoachbar();
    }
  };

  window.advanceTutorialOnSolve = (secNum, nodeType) => {
    if (!tutorialActive) return;
    if (secNum === 1 && nodeType === 'A' && tutorialStep <= 2) {
      tutorialStep = 3;
      renderCoachbar();
    } else if (secNum === 1 && state.isSectorCleared(1)) {
      stopLiveTutorial(true);
    }
  };

  if (btnTutorial) {
    btnTutorial.onclick = () => {
      audio.init();
      audio.playRelayClick();
      startLiveTutorial();
    };
  }
  if (btnCoachbarSkip) {
    btnCoachbarSkip.onclick = () => {
      audio.init();
      audio.playRelayClick();
      stopLiveTutorial(true);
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

  // Keyboard Navigation: WASD / Arrows for Probe, E / Space to Dock, M to Mute, Escape to close modals or undock
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const hadModal = guideModal.classList.contains('active') || diagModal.classList.contains('active');
      guideModal.classList.remove('active');
      diagModal.classList.remove('active');
      if (!hadModal && activeDockedNode !== null) {
        audio.init();
        audio.playRelayClick();
        activeDockedNode = null;
        renderCurrentSector();
      }
      return;
    }

    // Ignore probe flight keys if actively typing in an input field
    if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;

    if (e.key === 'm' || e.key === 'M') {
      btnSound.click();
    } else if (e.key === 'w' || e.key === 'W' || e.key === 'ArrowUp') {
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

  // Close system dropdown when clicking outside or selecting an action
  if (systemMenuDropdown) {
    document.addEventListener('click', (e) => {
      if (!systemMenuDropdown.contains(e.target)) systemMenuDropdown.open = false;
    });
    systemMenuDropdown.querySelectorAll('.btn-cyber').forEach(b => {
      b.addEventListener('click', () => { systemMenuDropdown.open = false; });
    });
  }

  // First-run live entry (R2: drop straight into Sector 01 instead of blocking modal)
  const beginMissionFlow = () => {
    missionStarted = true;
    if (startBriefingModal) startBriefingModal.classList.remove('active');
    if (!localStorage.getItem('cipher_protocol_tutorial_seen') && !state.isSectorCleared(1)) {
      startLiveTutorial();
    }
  };

  if (btnLaunchMission) {
    btnLaunchMission.onclick = () => {
      audio.init();
      audio.playSuccess();
      beginMissionFlow();
    };
  }
  beginMissionFlow();
}

// Guaranteed Bulletproof Execution
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrapGame);
} else {
  bootstrapGame();
}
