/**
 * Cipher Protocol - Game State Management & LocalStorage Persistence (Module 5)
 * Compliant with SPECIFICATION.md §3.1 & §3.2 and ARCHITECTURE.md §2.
 * Supports dual-key localStorage persistence, JSON export/import, and robust query methods.
 */

const STORAGE_KEYS = ["cipher_protocol_save", "cipher_protocol_gui_save"];

class GameState {
  constructor() {
    this.unlockedSectors = [1];
    this.clearedSectors = [];
    this.sectorSolvedNodes = {};
    this.recoveredLogs = [];
    this.currentSector = 1;
    this.playerX = 22;
    this.playerY = 5;
    this.statusMessage = "Probe deployed. Investigate terminal stations.";
    this.gameWon = false;
    this.soundEnabled = true;
    this.crtEnabled = true;
    this.hintsUsed = [];
    this.elapsedSeconds = 0;
    this.dailyCompletedDate = null;
    this.dailyStreak = 0;
    this.dailySolvedNodes = [];
    this.endlessLevel = 1;
    this.endlessSolvedNodes = [];

    // Initialize node map for 10 sectors
    for (let i = 1; i <= 10; i++) {
      this.sectorSolvedNodes[i] = [];
    }

    this.loadFromStorage();
  }

  // --- Query Methods ---

  isSectorUnlocked(sectorNum) {
    const s = parseInt(sectorNum, 10);
    return this.unlockedSectors.includes(s);
  }

  isSectorCleared(sectorNum) {
    const s = parseInt(sectorNum, 10);
    return this.clearedSectors.includes(s);
  }

  isNodeSolved(sectorNum, nodeId) {
    const s = parseInt(sectorNum, 10);
    const list = this.sectorSolvedNodes[s] || [];
    return list.includes(nodeId);
  }

  recordHintUsed(sectorNum, nodeId) {
    const key = `${parseInt(sectorNum, 10)}${nodeId}`;
    if (!this.hintsUsed.includes(key)) {
      this.hintsUsed.push(key);
      this.saveToStorage();
    }
  }

  getOperatorRank() {
    const count = this.hintsUsed.length;
    if (count <= 2) return 'S';
    if (count <= 6) return 'A';
    return 'B';
  }

  formatElapsedTime() {
    const mins = Math.floor(this.elapsedSeconds / 60);
    const secs = this.elapsedSeconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  isDailyCompletedToday(todayKey) {
    return this.dailyCompletedDate === todayKey;
  }

  recordDailyNode(nodeId, todayKey) {
    if (!this.dailySolvedNodes.includes(nodeId)) {
      this.dailySolvedNodes.push(nodeId);
    }
    if (this.dailySolvedNodes.includes('A') && this.dailySolvedNodes.includes('B')) {
      if (this.dailyCompletedDate !== todayKey) {
        this.dailyCompletedDate = todayKey;
        this.dailyStreak = (this.dailyStreak || 0) + 1;
      }
    }
    this.saveToStorage();
  }

  recordEndlessNode(nodeId) {
    if (!this.endlessSolvedNodes.includes(nodeId)) {
      this.endlessSolvedNodes.push(nodeId);
    }
    this.saveToStorage();
  }

  advanceEndlessLevel() {
    this.endlessLevel = (this.endlessLevel || 1) + 1;
    this.endlessSolvedNodes = [];
    this.saveToStorage();
  }

  // --- Mutation Methods ---

  unlockSector(sectorNum) {
    const s = parseInt(sectorNum, 10);
    if (s >= 1 && s <= 10 && !this.unlockedSectors.includes(s)) {
      this.unlockedSectors.push(s);
      this.unlockedSectors.sort((a, b) => a - b);
      this.saveToStorage();
    }
  }

  solveNode(sectorNum, nodeId, logEntry = null) {
    return this.markNodeSolved(sectorNum, nodeId, logEntry);
  }

  markNodeSolved(sectorNum, nodeId, logEntry = null) {
    const s = parseInt(sectorNum, 10);
    if (!this.sectorSolvedNodes[s]) {
      this.sectorSolvedNodes[s] = [];
    }
    if (!this.sectorSolvedNodes[s].includes(nodeId)) {
      this.sectorSolvedNodes[s].push(nodeId);
    }

    if (logEntry && !this.recoveredLogs.includes(logEntry)) {
      this.recoveredLogs.push(logEntry);
    }

    // Check if sector is completely cleared
    if (s === 10) {
      if (this.sectorSolvedNodes[10].includes("C")) {
        if (!this.clearedSectors.includes(10)) this.clearedSectors.push(10);
        this.gameWon = true;
        this.statusMessage = "★ ARCHON OVERRIDE ACCEPTED! STATION RESTORED!";
      }
    } else {
      const solved = this.sectorSolvedNodes[s];
      if (solved.includes("A") && solved.includes("B")) {
        if (!this.clearedSectors.includes(s)) {
          this.clearedSectors.push(s);
          this.clearedSectors.sort((a, b) => a - b);
        }
        const nextSec = s + 1;
        if (nextSec <= 10 && !this.unlockedSectors.includes(nextSec)) {
          this.unlockedSectors.push(nextSec);
          this.unlockedSectors.sort((a, b) => a - b);
        }
        this.statusMessage = `SECTOR ${String(s).padStart(2, '0')} CLEARED! Step onto [T] Transit Pod!`;
      } else {
        this.statusMessage = `Terminal [${nodeId}] decrypted! Checkpoint recorded.`;
      }
    }

    this.saveToStorage();
  }

  wipe() {
    this.resetProgress();
  }

  resetProgress() {
    this.unlockedSectors = [1];
    this.clearedSectors = [];
    for (let i = 1; i <= 10; i++) {
      this.sectorSolvedNodes[i] = [];
    }
    this.recoveredLogs = [];
    this.currentSector = 1;
    this.gameWon = false;
    this.statusMessage = "All mission records wiped. Sector 01 online.";
    this.playerX = 22;
    this.playerY = 5;
    this.hintsUsed = [];
    this.elapsedSeconds = 0;

    for (const key of STORAGE_KEYS) {
      try { localStorage.removeItem(key); } catch (e) {}
    }
    this.saveToStorage();
  }

  // --- Serialization & Storage (SPECIFICATION.md §3.1 & §3.2) ---

  toObject() {
    return {
      unlocked_sectors: this.unlockedSectors,
      cleared_sectors: this.clearedSectors,
      sector_solved_nodes: this.sectorSolvedNodes,
      recovered_logs: this.recoveredLogs,
      current_sector: this.currentSector,
      player_x: this.playerX,
      player_y: this.playerY,
      game_won: this.gameWon,
      sound_enabled: this.soundEnabled,
      crt_enabled: this.crtEnabled,
      hints_used: this.hintsUsed,
      elapsed_seconds: this.elapsedSeconds,
      daily_completed_date: this.dailyCompletedDate,
      daily_streak: this.dailyStreak,
      daily_solved_nodes: this.dailySolvedNodes,
      endless_level: this.endlessLevel,
      endless_solved_nodes: this.endlessSolvedNodes,
      // CamelCase parity support
      unlockedSectors: this.unlockedSectors,
      clearedSectors: this.clearedSectors,
      sectorSolvedNodes: this.sectorSolvedNodes,
      recoveredLogs: this.recoveredLogs,
      currentSector: this.currentSector,
      gameWon: this.gameWon,
      soundEnabled: this.soundEnabled,
      crtEnabled: this.crtEnabled,
      hintsUsed: this.hintsUsed,
      elapsedSeconds: this.elapsedSeconds,
      savedAt: new Date().toISOString()
    };
  }

  fromObject(data) {
    if (!data || typeof data !== 'object') return false;

    // Handle snake_case and camelCase interchangeably
    const unlocked = data.unlocked_sectors || data.unlockedSectors;
    if (Array.isArray(unlocked) && unlocked.length > 0) {
      this.unlockedSectors = Array.from(new Set(unlocked.filter(n => typeof n === 'number' && n >= 1 && n <= 10))).sort((a, b) => a - b);
      if (!this.unlockedSectors.includes(1)) this.unlockedSectors.unshift(1);
    } else {
      this.unlockedSectors = [1];
    }

    const cleared = data.cleared_sectors || data.clearedSectors;
    if (Array.isArray(cleared)) {
      this.clearedSectors = Array.from(new Set(cleared.filter(n => typeof n === 'number' && n >= 1 && n <= 10))).sort((a, b) => a - b);
    }

    const nodes = data.sector_solved_nodes || data.sectorSolvedNodes;
    if (nodes && typeof nodes === 'object') {
      for (let i = 1; i <= 10; i++) {
        const nList = nodes[i] || nodes[String(i)] || [];
        this.sectorSolvedNodes[i] = Array.isArray(nList) ? nList.filter(n => ['A', 'B', 'C'].includes(n)) : [];
      }
    }

    const logs = data.recovered_logs || data.recoveredLogs;
    if (Array.isArray(logs)) {
      this.recoveredLogs = logs.filter(l => typeof l === 'string');
    }

    const cur = data.current_sector !== undefined ? data.current_sector : data.currentSector;
    if (typeof cur === 'number' && cur >= 1 && cur <= 10) {
      this.currentSector = this.unlockedSectors.includes(cur) ? cur : this.unlockedSectors[0];
    } else {
      this.currentSector = 1;
    }

    const px = data.player_x !== undefined ? data.player_x : data.playerX;
    const py = data.player_y !== undefined ? data.player_y : data.playerY;
    if (typeof px === 'number' && typeof py === 'number') {
      this.playerX = px;
      this.playerY = py;
    }

    const won = data.game_won !== undefined ? data.game_won : data.gameWon;
    this.gameWon = Boolean(won);

    const snd = data.sound_enabled !== undefined ? data.sound_enabled : data.soundEnabled;
    if (typeof snd === 'boolean') this.soundEnabled = snd;

    const crt = data.crt_enabled !== undefined ? data.crt_enabled : data.crtEnabled;
    if (typeof crt === 'boolean') this.crtEnabled = crt;

    const hints = data.hints_used || data.hintsUsed;
    if (Array.isArray(hints)) {
      this.hintsUsed = hints.filter(h => typeof h === 'string');
    } else {
      this.hintsUsed = [];
    }

    const elapsed = data.elapsed_seconds !== undefined ? data.elapsed_seconds : data.elapsedSeconds;
    if (typeof elapsed === 'number' && elapsed >= 0) {
      this.elapsedSeconds = Math.floor(elapsed);
    } else {
      this.elapsedSeconds = 0;
    }

    this.dailyCompletedDate = data.daily_completed_date || null;
    this.dailyStreak = typeof data.daily_streak === 'number' ? data.daily_streak : 0;
    this.dailySolvedNodes = Array.isArray(data.daily_solved_nodes) ? data.daily_solved_nodes : [];
    this.endlessLevel = typeof data.endless_level === 'number' && data.endless_level >= 1 ? data.endless_level : 1;
    this.endlessSolvedNodes = Array.isArray(data.endless_solved_nodes) ? data.endless_solved_nodes : [];

    return true;
  }

  saveToStorage() {
    try {
      const serialized = JSON.stringify(this.toObject());
      for (const key of STORAGE_KEYS) {
        localStorage.setItem(key, serialized);
      }
      return true;
    } catch (e) {
      console.warn("Storage save failed:", e);
      return false;
    }
  }

  loadFromStorage() {
    try {
      for (const key of STORAGE_KEYS) {
        const raw = localStorage.getItem(key);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (this.fromObject(parsed)) return true;
        }
      }
    } catch (e) {
      console.warn("Storage load failed:", e);
    }
    return false;
  }

  exportSaveJSON() {
    return JSON.stringify(this.toObject(), null, 2);
  }

  importSaveJSON(jsonStr) {
    try {
      const data = typeof jsonStr === 'string' ? JSON.parse(jsonStr) : jsonStr;
      if (this.fromObject(data)) {
        this.saveToStorage();
        return true;
      }
    } catch (e) {
      console.error("Save import parse error:", e);
    }
    return false;
  }

  exportSaveFile() {
    const json = this.exportSaveJSON();
    const dataUri = "data:text/json;charset=utf-8," + encodeURIComponent(json);
    const link = document.createElement('a');
    link.setAttribute("href", dataUri);
    link.setAttribute("download", `cipher_protocol_save.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  importSaveFile(fileJson) {
    return this.importSaveJSON(fileJson);
  }
}

// Global state instance
window.GameState = GameState;
window.gameState = new GameState();
