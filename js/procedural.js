/**
 * Cipher Protocol - Procedural Daily & Endless Sector Generator
 * Deterministic seeded PRNG (mulberry32) + parameterized cipher generators.
 * 100% offline, zero external dependencies.
 */

function mulberry32(seed) {
  let a = seed >>> 0;
  return function() {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function getTodayKey() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function getDailySeed() {
  const d = new Date();
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
}

const PROCEDURAL_PHRASES = [
  "ORBITAL RELAY ONLINE",
  "CORE CONTAINMENT STABLE",
  "TELEMETRY LINK RESTORED",
  "SOLAR ARRAY ALIGNED",
  "GRAVITY LOCK ENGAGED",
  "QUANTUM BUS VERIFIED",
  "DOCKING BAY PRESSURIZED",
  "THERMAL SHIELD NOMINAL",
  "BEACON SIGNAL LOCKED",
  "AIRLOCK SEAL CONFIRMED",
  "REACTOR COOLANT FLOWING",
  "DEEP SPACE SCAN ACTIVE"
];

const PROCEDURAL_HANGMAN_WORDS = [
  "STARLIGHT", "TELEMETRY", "HYPERDRIVE", "SATELLITE", "SHOCKWAVE",
  "IONOSPHERE", "CORRIDOR", "CONTAINMENT", "OVERRIDDEN", "TRANSPONDER"
];

const PROCEDURAL_WORDLE_WORDS = [
  "ARCHON", "CIPHER", "BEACON", "VECTOR", "SIGNAL", "SHIELD",
  "MATRIX", "ORBITA", "QUASAR", "PULSAR", "KERNEL", "PHOTON",
  "MODULE", "ROUTER", "LOCKED", "SYSTEM"
];

const PROCEDURAL_DECK_NAMES = [
  "OUTER SENSOR RING", "AUXILIARY REACTOR DECK", "DEEP SPACE ARRAY",
  "CRYOGENIC CONDUIT", "GRAVIMETRIC CORE", "ION THRUSTER BAY",
  "ORBITAL TELEMETRY HUB", "SUBSPACE RELAY BRIDGE"
];

function pick(rng, arr) {
  return arr[Math.floor(rng() * arr.length)];
}

function makeProceduralPuzzle(rng, type) {
  if (type === 'caesar') {
    const plain = pick(rng, PROCEDURAL_PHRASES);
    const shift = 1 + Math.floor(rng() * 25);
    return {
      type: 'caesar',
      plain,
      shift,
      enc: caesarCipher(plain, shift),
      hint: `Shift is between 1 and 25. Match the first letter '${plain[0]}' to lock English text.`
    };
  }
  if (type === 'reverse') {
    const plain = pick(rng, PROCEDURAL_PHRASES);
    return {
      type: 'reverse',
      plain,
      enc: reverseCipher(plain),
      hint: `Read the amber packet backward from right to left. First word is '${plain.split(' ')[0]}'.`
    };
  }
  if (type === 'binary_relays') {
    const val = 1 + Math.floor(rng() * 31);
    const bits = [16, 8, 4, 2, 1].map(w => (val & w) ? 1 : 0);
    return {
      type: 'binary_relays',
      decimal: val,
      target: bits,
      hint: `Sum weights [16, 8, 4, 2, 1] to equal ${val}.`
    };
  }
  if (type === 'wordle') {
    const target = pick(rng, PROCEDURAL_WORDLE_WORDS);
    return {
      type: 'wordle',
      target,
      hint: `6-letter station term starting with '${target[0]}'. Use green/yellow tile feedback.`
    };
  }
  // hangman
  const target = pick(rng, PROCEDURAL_HANGMAN_WORDS);
  return {
    type: 'hangman',
    target,
    hint: `${target.length}-letter aerospace term starting with '${target[0]}' and ending with '${target[target.length - 1]}'.`
  };
}

function generateProceduralSector(seed, modeLabel, levelNum) {
  const rng = mulberry32(seed);
  const types = ['caesar', 'reverse', 'binary_relays', 'wordle', 'hangman'];
  const typeA = pick(rng, types);
  const remaining = types.filter(t => t !== typeA);
  const typeB = pick(rng, remaining);

  const ax = 90 + Math.floor(rng() * 60);
  const ay = 90 + Math.floor(rng() * 40);
  const bx = 460 + Math.floor(rng() * 60);
  const by = 90 + Math.floor(rng() * 40);
  const tx = 295 + Math.floor(rng() * 30);
  const ty = 275 + Math.floor(rng() * 20);

  const deckName = pick(rng, PROCEDURAL_DECK_NAMES);
  const labelMap = {
    caesar: 'SDR TUNER',
    reverse: 'AUDIO ECHO',
    binary_relays: 'PCB RELAYS',
    wordle: 'CIPHER MATRIX',
    hangman: 'SHIELD BREAKER'
  };

  return {
    seed,
    mode: modeLabel,
    levelNum,
    title: modeLabel === 'daily'
      ? `DAILY CIPHER // ${getTodayKey()}`
      : `ENDLESS SECTOR ${String(levelNum).padStart(2, '0')}`,
    deckName,
    badge: modeLabel === 'daily' ? '📅 DAILY' : `∞ LVL ${levelNum}`,
    lore: modeLabel === 'daily'
      ? 'Daily orbital anomaly detected. Clear both terminals to extend your streak.'
      : `Deep-space procedural sector #${levelNum}. Decrypt both nodes to warp deeper.`,
    puzzleA: makeProceduralPuzzle(rng, typeA),
    puzzleB: makeProceduralPuzzle(rng, typeB),
    rooms: [
      { id: 'A', name: 'NODE ALPHA', x: ax, y: ay, w: 185, h: 135, node: 'A', label: labelMap[typeA] },
      { id: 'B', name: 'NODE BETA', x: bx, y: by, w: 185, h: 135, node: 'B', label: labelMap[typeB] },
      { id: 'T', name: 'TRANSIT AIRLOCK', x: tx, y: ty, w: 185, h: 105, node: 'T', label: 'WARP GATE' }
    ],
    conduits: [
      { from: [ax + 92, ay + 67], to: [400, 180] },
      { from: [bx + 92, by + 67], to: [400, 180] },
      { from: [400, 180], to: [tx + 92, ty + 52] }
    ]
  };
}

function renderProceduralPuzzle(puzzleDef, container, puzzleManager, onSolved) {
  container.innerHTML = '';
  const mount = document.createElement('div');
  mount.className = 'puzzle-mount-slot';
  container.appendChild(mount);

  const audio = puzzleManager.audio;
  const showError = (msg) => puzzleManager.showFeedbackError(mount, msg);

  if (puzzleDef.type === 'caesar') {
    mount.innerHTML = `
      <div class="puzzle-instruction">Carrier wave is phase-shifted. Slide SHIFT until English text locks in:</div>
      <div class="puzzle-interactive-area">
        <div style="font-size:11px;color:var(--text-muted);width:100%;">ENCRYPTED: <strong style="color:var(--neon-red);">${puzzleDef.enc}</strong></div>
        <div class="stream-display-box" id="proc-caesar-box">${puzzleDef.enc}</div>
        <div class="slider-control-row">
          <span style="font-size:11px;color:var(--text-muted);">SHIFT:</span>
          <input type="range" min="0" max="25" value="0" class="slider-cyber" id="proc-caesar-range">
          <span id="proc-caesar-val" style="font-weight:bold;color:var(--neon-cyan);min-width:30px;">0</span>
        </div>
        <button class="btn-cyber btn-cyber-accent" id="proc-caesar-btn" style="width:100%;">LOCK IN FREQUENCY</button>
      </div>
    `;
    const slider = mount.querySelector('#proc-caesar-range');
    const val = mount.querySelector('#proc-caesar-val');
    const box = mount.querySelector('#proc-caesar-box');
    slider.oninput = () => {
      const s = parseInt(slider.value, 10);
      val.textContent = s;
      const dec = caesarCipher(puzzleDef.enc, -s);
      box.textContent = dec;
      if (audio) audio.playFrequencyDial(s);
      box.classList.toggle('locked', dec === puzzleDef.plain);
    };
    mount.querySelector('#proc-caesar-btn').onclick = () => {
      const s = parseInt(slider.value, 10);
      if (caesarCipher(puzzleDef.enc, -s) === puzzleDef.plain) {
        onSolved(`Decrypted Caesar stream: "${puzzleDef.plain}"`);
      } else {
        showError('Signal still scrambled — keep sliding until readable English appears.');
      }
    };
  } else if (puzzleDef.type === 'reverse') {
    const firstWord = puzzleDef.plain.split(' ')[0];
    mount.innerHTML = `
      <div class="puzzle-instruction">Packet recorded backward. Read right-to-left and type the decoded directive:</div>
      <div class="puzzle-interactive-area">
        <div style="font-size:11px;color:var(--text-muted);width:100%;">RAW PACKET: <strong style="color:var(--neon-amber);letter-spacing:0.06em;">${puzzleDef.enc}</strong></div>
        <div id="proc-rev-match" style="font-size:11px;color:var(--text-muted);width:100%;">DECODED MATCH: <strong style="color:var(--neon-cyan);">0 / ${puzzleDef.plain.length}</strong> chars</div>
        <div style="display:flex;gap:8px;width:100%;">
          <input type="text" class="input-cyber" id="proc-rev-inp" placeholder="READ RIGHT-TO-LEFT & TYPE...">
          <button class="btn-cyber" id="proc-rev-peek">1ST WORD</button>
        </div>
        <button class="btn-cyber btn-cyber-accent" id="proc-rev-btn" style="width:100%;">TRANSMIT DIRECTIVE</button>
      </div>
    `;
    const inp = mount.querySelector('#proc-rev-inp');
    const matchBar = mount.querySelector('#proc-rev-match');
    const updateMatch = () => {
      const v = inp.value.toUpperCase();
      let m = 0;
      while (m < v.length && m < puzzleDef.plain.length && v[m] === puzzleDef.plain[m]) m++;
      const ok = v.length > 0 && m === v.length;
      inp.style.borderColor = v.length === 0 ? '' : ok ? 'var(--neon-green)' : 'var(--neon-red)';
      matchBar.innerHTML = `DECODED MATCH: <strong style="color:${ok ? 'var(--neon-green)' : 'var(--neon-amber)'};">${m} / ${puzzleDef.plain.length}</strong> chars`;
    };
    inp.oninput = updateMatch;
    inp.onkeydown = (e) => { if (e.key === 'Enter') mount.querySelector('#proc-rev-btn').click(); };
    mount.querySelector('#proc-rev-peek').onclick = () => {
      inp.value = `${firstWord} `;
      updateMatch();
      inp.focus();
      if (audio) audio.playRelayClick();
    };
    mount.querySelector('#proc-rev-btn').onclick = () => {
      if (inp.value.trim().toUpperCase() === puzzleDef.plain) {
        onSolved(`Reversed packet: "${puzzleDef.plain}"`);
      } else {
        showError('Directive mismatch — read the amber packet from right to left.');
      }
    };
  } else if (puzzleDef.type === 'binary_relays') {
    let bits = [0, 0, 0, 0, 0];
    const renderBits = () => {
      const sum = bits.reduce((acc, b, i) => acc + (b ? [16, 8, 4, 2, 1][i] : 0), 0);
      mount.innerHTML = `
        <div class="puzzle-instruction">Set 5-bit binary relays to equal decimal <strong>${puzzleDef.decimal}</strong> (current: <code>${sum}</code>):</div>
        <div class="puzzle-interactive-area">
          <div style="display:flex;gap:10px;padding:8px 0;">
            ${bits.map((b, i) => `
              <button class="btn-cyber ${b === 1 ? 'btn-cyber-accent' : ''}" style="width:46px;height:54px;" data-pbit="${i}">
                <div style="font-size:10px;color:var(--text-muted);">${[16, 8, 4, 2, 1][i]}</div>
                <strong>${b}</strong>
              </button>
            `).join('')}
          </div>
          <button class="btn-cyber btn-cyber-accent" id="proc-bin-btn" style="width:100%;">ENGAGE RELAYS</button>
        </div>
      `;
      mount.querySelectorAll('[data-pbit]').forEach(btn => {
        btn.onclick = () => {
          const i = parseInt(btn.dataset.pbit, 10);
          bits[i] = bits[i] ? 0 : 1;
          if (audio) audio.playRelayClick();
          renderBits();
        };
      });
      mount.querySelector('#proc-bin-btn').onclick = () => {
        if (bits.every((b, i) => b === puzzleDef.target[i])) {
          onSolved(`Binary relay synchronized to ${puzzleDef.decimal} [${bits.join('')}]`);
        } else {
          showError(`Relay sum is ${sum}, target is ${puzzleDef.decimal}.`);
        }
      };
    };
    renderBits();
  } else if (puzzleDef.type === 'wordle') {
    const guesses = [];
    const renderWordle = () => {
      mount.innerHTML = `
        <div class="puzzle-instruction">Crack the 6-letter cipher key in 6 attempts:</div>
        <div class="puzzle-interactive-area">
          <div style="display:flex;flex-direction:column;gap:5px;width:100%;align-items:center;">
            ${Array.from({ length: 6 }, (_, r) => {
              const g = guesses[r];
              const evalRes = g ? evaluateWordleGuess(puzzleDef.target, g) : null;
              return `
                <div style="display:flex;gap:5px;">
                  ${Array.from({ length: 6 }, (__, col) => {
                    const cell = evalRes ? evalRes[col] : null;
                    const bg = !cell ? '#060a12' : cell.status === 'GREEN' ? '#0a5e32' : cell.status === 'YELLOW' ? '#7a5901' : '#1b2638';
                    const bd = !cell ? 'var(--border-dim)' : cell.status === 'GREEN' ? 'var(--neon-green)' : cell.status === 'YELLOW' ? 'var(--neon-amber)' : '#334155';
                    return `<div style="width:32px;height:32px;border:1px solid ${bd};background:${bg};display:flex;align-items:center;justify-content:center;font-weight:bold;color:#fff;border-radius:3px;">${cell ? cell.char : ''}</div>`;
                  }).join('')}
                </div>
              `;
            }).join('')}
          </div>
          <div style="display:flex;gap:8px;width:100%;margin-top:8px;">
            <input type="text" maxlength="6" class="input-cyber" id="proc-wordle-inp" placeholder="6-LETTER KEY...">
            <button class="btn-cyber btn-cyber-accent" id="proc-wordle-btn">PROBE</button>
          </div>
        </div>
      `;
      const inp = mount.querySelector('#proc-wordle-inp');
      const submit = () => {
        const g = inp.value.trim().toUpperCase();
        if (g.length !== 6) {
          showError('Enter exactly 6 letters.');
          return;
        }
        guesses.push(g);
        if (g === puzzleDef.target) {
          onSolved(`Wordle key breached: "${puzzleDef.target}"`);
          return;
        }
        if (guesses.length >= 6) {
          guesses.length = 0;
          showError('6 attempts exhausted — matrix reset! Try again.');
          return;
        }
        if (audio) audio.playRelayClick();
        renderWordle();
        const nextInp = mount.querySelector('#proc-wordle-inp');
        if (nextInp) nextInp.focus();
      };
      inp.onkeydown = (e) => { if (e.key === 'Enter') submit(); };
      mount.querySelector('#proc-wordle-btn').onclick = submit;
    };
    renderWordle();
  } else {
    // hangman
    const guessed = new Set();
    let lives = 7;
    const renderHangman = () => {
      mount.innerHTML = `
        <div class="puzzle-instruction">Deduce the ${puzzleDef.target.length}-letter directive before shield cells deplete:</div>
        <div class="puzzle-interactive-area">
          <div style="display:flex;gap:6px;align-items:center;">
            <span style="font-size:11px;color:var(--text-muted);">SHIELD:</span>
            ${Array.from({ length: 7 }, (_, i) => `<div style="width:18px;height:10px;border-radius:2px;background:${i < lives ? 'var(--neon-amber)' : '#1e304a'};"></div>`).join('')}
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:5px;justify-content:center;padding:8px 0;">
            ${puzzleDef.target.split('').map(ch => `<div style="width:24px;height:30px;background:#060a12;border-bottom:2px solid var(--neon-cyan);display:flex;align-items:center;justify-content:center;font-weight:bold;color:${guessed.has(ch) ? 'var(--neon-green)' : 'transparent'};">${ch}</div>`).join('')}
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:4px;justify-content:center;max-width:320px;">
            ${'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(k => {
              const used = guessed.has(k);
              return `<button class="btn-cyber" style="padding:4px 8px;font-size:11px;${used ? 'opacity:0.3;cursor:not-allowed;' : ''}" data-pk="${k}">${k}</button>`;
            }).join('')}
          </div>
          <button class="btn-cyber btn-cyber-danger" id="proc-hang-reset" style="margin-top:6px;">RESET SHIELD</button>
        </div>
      `;
      mount.querySelector('#proc-hang-reset').onclick = () => {
        guessed.clear();
        lives = 7;
        renderHangman();
      };
      mount.querySelectorAll('[data-pk]').forEach(btn => {
        btn.onclick = () => {
          const k = btn.dataset.pk;
          if (guessed.has(k) || lives <= 0) return;
          guessed.add(k);
          if (puzzleDef.target.includes(k)) {
            if (audio) audio.playStep();
          } else {
            lives--;
            if (audio) audio.playError();
          }
          if (puzzleDef.target.split('').every(ch => guessed.has(ch))) {
            onSolved(`Directive deduced: "${puzzleDef.target}"`);
            return;
          }
          renderHangman();
        };
      });
    };
    renderHangman();
  }

  // Inline hint drawer
  const wrap = document.createElement('div');
  wrap.className = 'terminal-hint-container';
  wrap.innerHTML = `
    <button type="button" class="btn-hint-toggle" id="btn-proc-hint"><span class="hint-bulb">💡</span> TACTICAL INTEL HINT</button>
    <div class="terminal-hint-drawer" id="proc-hint-drawer" style="display:none;">
      <div class="hint-header">🔒 PROCEDURAL INTEL ADVISORY</div>
      <div class="hint-text">${puzzleDef.hint}</div>
    </div>
  `;
  const hBtn = wrap.querySelector('#btn-proc-hint');
  const hDrawer = wrap.querySelector('#proc-hint-drawer');
  hBtn.onclick = () => {
    const vis = hDrawer.style.display !== 'none';
    hDrawer.style.display = vis ? 'none' : 'block';
    hBtn.classList.toggle('active', !vis);
    if (audio) audio.playRelayClick();
  };
  container.appendChild(wrap);
}

window.mulberry32 = mulberry32;
window.getTodayKey = getTodayKey;
window.getDailySeed = getDailySeed;
window.generateProceduralSector = generateProceduralSector;
window.renderProceduralPuzzle = renderProceduralPuzzle;
