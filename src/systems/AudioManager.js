const BGM_TRACK_PATHS = {
  lobby: 'assets/audio/lobby-bgm.mp3',
  playing: 'assets/audio/run-bgm.mp3',
};

/**
 * Resolves a public audio asset path cleanly against Vite's configured BASE_URL.
 * @param {string} relativePath
 * @returns {string}
 */
function resolveAudioUrl(relativePath) {
  const cleanPath = relativePath.replace(/^\/+/, '');
  const base =
    typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.BASE_URL
      ? import.meta.env.BASE_URL
      : '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}${cleanPath}`;
}

/**
 * Hybrid AudioManager supporting custom Tamil MP3 BGM (`public/assets/audio/lobby-bgm.mp3` &
 * `run-bgm.mp3`) with smooth fade-in/fade-out + seamless Web Audio synth fallback & reactive SFX.
 * Safe in headless Node/Vitest environments.
 */
export class AudioManager {
  /**
   * @param {object} [options]
   * @param {string} [options.storageKey='temple-heat-runner:muted']
   * @param {Storage|null} [options.storage]
   */
  constructor(options = {}) {
    const {
      storageKey = 'temple-heat-runner:muted',
      storage = typeof localStorage !== 'undefined' ? localStorage : null,
    } = options;

    this.storageKey = storageKey;
    this._storage = storage;
    this.muted = this._loadMuted();

    this._ctx = null;
    this._masterGain = null;
    this._musicGain = null;
    this._sfxGain = null;

    this._musicMode = 'off'; // 'off' | 'lobby' | 'playing'
    this._heatLevel = 1;
    this._stepIndex = 0;
    this._schedulerTimer = null;

    // MP3 BGM state
    this._mp3Available = new Map();
    this._mp3Elements = new Map();
    this._activeMp3El = null;
    this._mp3TargetVol = 0.55;
    this._fadeTimer = null;
    this._unlocked = false;
    this._disposed = false;
  }

  _loadMuted() {
    if (!this._storage || typeof this._storage.getItem !== 'function') {
      return false;
    }
    try {
      return this._storage.getItem(this.storageKey) === 'true';
    } catch {
      return false;
    }
  }

  _saveMuted() {
    if (!this._storage || typeof this._storage.setItem !== 'function') {
      return;
    }
    try {
      this._storage.setItem(this.storageKey, String(this.muted));
    } catch {
      // Ignore storage errors
    }
  }

  /**
   * Lazily initializes Web Audio and unlocks pending MP3 BGM on first user gesture.
   * @returns {boolean}
   */
  unlock() {
    if (this._disposed || typeof window === 'undefined') {
      return false;
    }
    this._unlocked = true;

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx && !this._ctx) {
      try {
        this._ctx = new AudioCtx();
        this._masterGain = this._ctx.createGain();
        this._musicGain = this._ctx.createGain();
        this._sfxGain = this._ctx.createGain();

        this._musicGain.gain.value = 0.24;
        this._sfxGain.gain.value = 0.48;
        this._masterGain.gain.value = this.muted ? 0 : 0.85;

        this._musicGain.connect(this._masterGain);
        this._sfxGain.connect(this._masterGain);
        this._masterGain.connect(this._ctx.destination);
      } catch {
        this._ctx = null;
      }
    }

    if (this._ctx && this._ctx.state === 'suspended') {
      this._ctx.resume().catch(() => {});
    }

    if (this._activeMp3El && this._activeMp3El.paused && !this.muted) {
      this._activeMp3El.play().catch(() => {});
      this._fadeAudioElement(this._activeMp3El, this._mp3TargetVol, 650);
    }

    return Boolean(this._ctx) || this._unlocked;
  }

  /**
   * @param {boolean} muted
   */
  setMuted(muted) {
    this.muted = Boolean(muted);
    this._saveMuted();
    if (this._masterGain && this._ctx) {
      this._masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.85, this._ctx.currentTime, 0.03);
    }
    if (this._activeMp3El) {
      this._activeMp3El.muted = this.muted;
      if (!this.muted && this._activeMp3El.paused && this._unlocked) {
        this._activeMp3El.play().catch(() => {});
      }
    }
  }

  /**
   * @returns {boolean} New mute state
   */
  toggleMute() {
    this.unlock();
    this.setMuted(!this.muted);
    return this.muted;
  }

  async _checkMp3Exists(mode) {
    const relPath = BGM_TRACK_PATHS[mode];
    if (!relPath || typeof fetch !== 'function' || typeof Audio === 'undefined') {
      return false;
    }
    if (this._mp3Available.has(mode)) {
      return this._mp3Available.get(mode);
    }
    try {
      const res = await fetch(resolveAudioUrl(relPath), { method: 'HEAD' });
      const ct = res.headers?.get('content-type') || '';
      const valid = res.ok && !ct.includes('text/html');
      this._mp3Available.set(mode, valid);
      return valid;
    } catch {
      this._mp3Available.set(mode, false);
      return false;
    }
  }

  _fadeAudioElement(el, targetVol, durationMs = 500, pauseAtEnd = false) {
    if (!el || typeof window === 'undefined') return;
    if (this._fadeTimer) {
      clearInterval(this._fadeTimer);
      this._fadeTimer = null;
    }
    const startVol = el.volume || 0;
    const steps = 15;
    const stepMs = Math.max(16, Math.floor(durationMs / steps));
    let count = 0;

    this._fadeTimer = setInterval(() => {
      count += 1;
      const t = Math.min(1, count / steps);
      el.volume = Math.max(0, Math.min(1, startVol + (targetVol - startVol) * t));
      if (t >= 1) {
        clearInterval(this._fadeTimer);
        this._fadeTimer = null;
        if (pauseAtEnd && targetVol <= 0.01) {
          el.pause();
        }
      }
    }, stepMs);
  }

  _stopSynthScheduler() {
    if (this._schedulerTimer) {
      clearInterval(this._schedulerTimer);
      this._schedulerTimer = null;
    }
  }

  _startSynthScheduler(mode) {
    this._stopSynthScheduler();
    if (mode === 'off' || typeof window === 'undefined') {
      return;
    }
    const stepMs = mode === 'playing' ? Math.max(105, 138 - (this._heatLevel - 1) * 7) : 230;
    this._schedulerTimer = setInterval(() => {
      this._tickMusic();
    }, stepMs);
  }

  /**
   * Switches BGM track (`'off' | 'lobby' | 'playing'`), preferring Tamil MP3s in
   * `public/assets/audio/` with smooth fade and seamless procedural synth fallback.
   * @param {'off'|'lobby'|'playing'} mode
   * @param {number} [heatLevel=1]
   */
  setMusicMode(mode, heatLevel = this._heatLevel) {
    this._heatLevel = Math.max(1, Math.min(5, heatLevel || 1));
    if (this._musicMode === mode) {
      return;
    }
    this._musicMode = mode;
    this._stepIndex = 0;
    this._stopSynthScheduler();

    if (this._activeMp3El) {
      const prevEl = this._activeMp3El;
      this._fadeAudioElement(prevEl, 0, 320, true);
      this._activeMp3El = null;
    }

    if (mode === 'off' || typeof window === 'undefined') {
      return;
    }

    this._checkMp3Exists(mode).then((hasMp3) => {
      if (this._disposed || this._musicMode !== mode) {
        return;
      }
      if (hasMp3 && typeof Audio !== 'undefined') {
        let el = this._mp3Elements.get(mode);
        if (!el) {
          el = new Audio(resolveAudioUrl(BGM_TRACK_PATHS[mode]));
          el.loop = true;
          el.preload = 'auto';
          this._mp3Elements.set(mode, el);
        }
        el.currentTime = 0;
        el.volume = 0.01;
        el.muted = this.muted;
        this._activeMp3El = el;
        if (this._unlocked && !this.muted) {
          el.play().catch(() => {});
          this._fadeAudioElement(el, this._mp3TargetVol, 700);
        }
      } else {
        this._startSynthScheduler(mode);
      }
    });
  }

  /**
   * Updates adaptive Heat tempo during active gameplay when synth fallback is playing.
   * @param {number} heatLevel
   */
  setHeatLevel(heatLevel) {
    const next = Math.max(1, Math.min(5, heatLevel || 1));
    if (next !== this._heatLevel) {
      this._heatLevel = next;
      if (this._musicMode === 'playing' && !this._activeMp3El) {
        this._startSynthScheduler('playing');
      }
    }
  }

  _playTone({
    freq = 440,
    endFreq = null,
    type = 'sine',
    duration = 0.14,
    gain = 0.2,
    bus = 'sfx',
    delay = 0,
  }) {
    if (this.muted || !this._ctx || this._ctx.state !== 'running') {
      return;
    }
    const targetBus = bus === 'music' ? this._musicGain : this._sfxGain;
    if (!targetBus) return;

    const now = this._ctx.currentTime + delay;
    const osc = this._ctx.createOscillator();
    const env = this._ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(30, freq), now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), now + duration);
    }

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(gain, now + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(env);
    env.connect(targetBus);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  _playNoiseBurst({ duration = 0.1, gain = 0.14, highpass = 1200, bus = 'sfx' }) {
    if (this.muted || !this._ctx || this._ctx.state !== 'running') {
      return;
    }
    const targetBus = bus === 'music' ? this._musicGain : this._sfxGain;
    if (!targetBus) return;

    const sampleCount = Math.max(1, Math.floor(this._ctx.sampleRate * duration));
    const buffer = this._ctx.createBuffer(1, sampleCount, this._ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i += 1) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
    }

    const src = this._ctx.createBufferSource();
    src.buffer = buffer;

    const filter = this._ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = highpass;

    const env = this._ctx.createGain();
    const now = this._ctx.currentTime;
    env.gain.setValueAtTime(gain, now);
    env.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(env);
    env.connect(targetBus);
    src.start(now);
  }

  _tickMusic() {
    if (this.muted || !this._ctx || this._ctx.state !== 'running') {
      return;
    }

    const step = this._stepIndex % 16;
    this._stepIndex += 1;

    if (this._musicMode === 'lobby') {
      // Solemn Nordic Ragnarök theme: low cello drone (D1/A1) + deep Taiko drum + brass fifths
      const lobbyBass = [73.42, 73.42, 87.31, 82.41, 73.42, 73.42, 65.41, 55.0];
      const nordicHorn = [146.83, 220.0, 174.61, 146.83, 130.81, 196.0, 164.81, 146.83];
      if (step % 4 === 0) {
        const note = lobbyBass[(step / 4) % lobbyBass.length];
        this._playTone({ freq: note, type: 'sawtooth', duration: 0.48, gain: 0.14, bus: 'music' });
        this._playTone({ freq: 88, endFreq: 38, type: 'sine', duration: 0.25, gain: 0.34, bus: 'music' });
      }
      if (step % 8 === 2) {
        const horn = nordicHorn[(step / 2) % nordicHorn.length];
        this._playTone({ freq: horn, type: 'triangle', duration: 0.42, gain: 0.16, bus: 'music' });
      }
      return;
    }

    if (this._musicMode === 'playing') {
      // Heavy Nordic War-Drum battle ostinato (D Minor: D2, F2, E2, C2) + Anvil shield clangs + Horn brass
      const warBass = [
        73.42, 73.42, 87.31, 73.42,
        73.42, 73.42, 98.0, 87.31,
        65.41, 65.41, 82.41, 65.41,
        55.0, 65.41, 73.42, 87.31,
      ];
      const warBrass = [
        146.83, 174.61, 220.0, 196.0,
        146.83, 220.0, 233.08, 220.0,
        130.81, 164.81, 196.0, 174.61,
        110.0, 130.81, 146.83, 220.0,
      ];

      this._playTone({
        freq: warBass[step],
        type: 'sawtooth',
        duration: 0.14,
        gain: 0.17 + this._heatLevel * 0.014,
        bus: 'music',
      });

      // Heavy Taiko War-Drums
      if (step % 4 === 0 || (this._heatLevel >= 3 && step % 4 === 3)) {
        this._playTone({ freq: 118, endFreq: 34, type: 'sine', duration: 0.18, gain: 0.42, bus: 'music' });
      }
      // Metallic Shield / Anvil War-Clang on beats 4 & 12
      if (step === 4 || step === 12) {
        this._playNoiseBurst({ duration: 0.13, gain: 0.18, highpass: 850, bus: 'music' });
        this._playTone({ freq: 440, endFreq: 390, type: 'triangle', duration: 0.1, gain: 0.1, bus: 'music' });
      }
      if (this._heatLevel >= 2 && step % 2 === 0) {
        this._playTone({
          freq: warBrass[step],
          type: 'sawtooth',
          duration: 0.18,
          gain: 0.08 + this._heatLevel * 0.012,
          bus: 'music',
        });
      }
    }
  }

  playButtonClick() {
    this.unlock();
    // Heavy carved-stone & bronze GoW Ragnarök menu click
    this._playTone({ freq: 210, endFreq: 95, type: 'triangle', duration: 0.08, gain: 0.24 });
    this._playTone({ freq: 840, endFreq: 620, type: 'sine', duration: 0.045, gain: 0.1 });
  }

  playCoin(streak = 1) {
    this.unlock();
    const pitchScale = 1 + Math.min(8, Math.max(0, streak - 1)) * 0.035;
    // Resonant Norse Hacksilver / Runic chime
    this._playTone({ freq: 740 * pitchScale, type: 'triangle', duration: 0.1, gain: 0.2 });
    this._playTone({
      freq: 1108 * pitchScale,
      type: 'sine',
      duration: 0.15,
      gain: 0.16,
      delay: 0.04,
    });
  }

  playJump() {
    this.unlock();
    // Heavy warrior leather/armor launch thump + crisp air rush
    this._playTone({ freq: 165, endFreq: 380, type: 'triangle', duration: 0.16, gain: 0.24 });
    this._playNoiseBurst({ duration: 0.12, gain: 0.14, highpass: 900 });
  }

  playSlide() {
    this.unlock();
    // Heavy steel armor scraping stone
    this._playNoiseBurst({ duration: 0.18, gain: 0.22, highpass: 500 });
  }

  playLaneSwap() {
    this.unlock();
    this._playTone({ freq: 220, endFreq: 310, type: 'triangle', duration: 0.07, gain: 0.14 });
  }

  playTurn() {
    this.unlock();
    // Deep Nordic horn + steel blade swing
    this._playTone({ freq: 196, endFreq: 293, type: 'sawtooth', duration: 0.2, gain: 0.18 });
    this._playNoiseBurst({ duration: 0.12, gain: 0.16, highpass: 1200 });
  }

  playPowerUp(type = 'lightning') {
    this.unlock();
    if (type === 'lightning' || type === 'boost_pad') {
      // Spartan Rage booming low brass surge!
      this._playTone({ freq: 110, endFreq: 220, type: 'sawtooth', duration: 0.36, gain: 0.28 });
      this._playTone({ freq: 220, endFreq: 440, type: 'triangle', duration: 0.3, gain: 0.2, delay: 0.05 });
    } else if (type === 'magnet') {
      this._playTone({ freq: 392, endFreq: 587, type: 'sine', duration: 0.26, gain: 0.22 });
    } else {
      // Guardian Aegis Shield chord
      this._playTone({ freq: 293.66, type: 'triangle', duration: 0.18, gain: 0.24 });
      this._playTone({ freq: 440, type: 'triangle', duration: 0.22, gain: 0.22, delay: 0.07 });
      this._playTone({ freq: 587.33, type: 'sine', duration: 0.28, gain: 0.22, delay: 0.14 });
    }
  }

  playShieldBreak() {
    this.unlock();
    this._playNoiseBurst({ duration: 0.24, gain: 0.32, highpass: 750 });
    this._playTone({ freq: 420, endFreq: 130, type: 'sawtooth', duration: 0.26, gain: 0.24 });
  }

  playBeastGrowl() {
    this.unlock();
    // Deep Garm Wolf snarl
    this._playTone({ freq: 92, endFreq: 52, type: 'sawtooth', duration: 0.38, gain: 0.28 });
  }

  playHeatUp() {
    this.unlock();
    // Spartan Rage War-Horn Fanfare (D-F-A!)
    this._playTone({ freq: 293.66, type: 'sawtooth', duration: 0.16, gain: 0.22 });
    this._playTone({ freq: 349.23, type: 'sawtooth', duration: 0.16, gain: 0.22, delay: 0.11 });
    this._playTone({ freq: 440.0, type: 'sawtooth', duration: 0.32, gain: 0.26, delay: 0.22 });
  }

  /**
   * Loud dramatic Godzilla / Kaiju start roar when the player starts a run!
   */
  playGodzillaRoar() {
    this.unlock();
    // Deep sub-bass Kaiju bellow + distorted harmonic roar + chest rumble
    this._playTone({ freq: 145, endFreq: 46, type: 'sawtooth', duration: 0.95, gain: 0.36 });
    this._playTone({ freq: 98, endFreq: 38, type: 'triangle', duration: 1.05, gain: 0.32, delay: 0.04 });
    this._playTone({ freq: 220, endFreq: 75, type: 'sawtooth', duration: 0.72, gain: 0.22, delay: 0.12 });
    this._playNoiseBurst({ duration: 0.75, gain: 0.3, highpass: 350 });
  }

  /**
   * Character hurt/fall vocal grunt + heavy impact boom on obstacle crash or water fall.
   */
  playCharacterHurt() {
    this.unlock();
    // Character hurt vocal grunt pitch drop
    this._playTone({ freq: 320, endFreq: 128, type: 'triangle', duration: 0.28, gain: 0.32 });
    this._playTone({ freq: 215, endFreq: 95, type: 'sawtooth', duration: 0.24, gain: 0.2, delay: 0.03 });
    // Heavy stone/ground crash thud
    this._playNoiseBurst({ duration: 0.36, gain: 0.36, highpass: 220 });
    this._playTone({ freq: 110, endFreq: 36, type: 'sine', duration: 0.38, gain: 0.34 });
  }

  playCrash() {
    this.playCharacterHurt();
  }

  dispose() {
    this._disposed = true;
    this._stopSynthScheduler();
    if (this._fadeTimer) {
      clearInterval(this._fadeTimer);
      this._fadeTimer = null;
    }
    for (const el of this._mp3Elements.values()) {
      el.pause();
      el.src = '';
    }
    this._mp3Elements.clear();
    this._activeMp3El = null;

    if (this._ctx && typeof this._ctx.close === 'function') {
      this._ctx.close().catch(() => {});
    }
    this._ctx = null;
  }
}

export default AudioManager;
