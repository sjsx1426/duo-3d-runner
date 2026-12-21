import { CHARACTER_PROFILES } from '../entities/Player.js';

/**
 * Crystal-clear Natural Adventure In-Game HUD showing current Biome (Forest / Snow / Desert / River),
 * Distance, Score & Multiplier, Coins, Active Character Power badge, Kaiju proximity alert,
 * Power-Up timers, Zipline/Turn prompts, and Audio Mute + Pause controls.
 */
export class HUD {
  /**
   * @param {HTMLElement} container
   * @param {object} [callbacks]
   * @param {() => void} [callbacks.onPause]
   * @param {() => void} [callbacks.onToggleMute]
   */
  constructor(container, callbacks = {}) {
    this.container = container;
    this.onPause = callbacks.onPause || null;
    this.onToggleMute = callbacks.onToggleMute || null;
    this.onCycleCamera = callbacks.onCycleCamera || null;
    this.onActivateSkate = callbacks.onActivateSkate || null;
    this._calloutTimer = 0;

    this.root = document.createElement('header');
    this.root.className = 'hud-bar is-hidden';
    this.root.setAttribute('aria-label', 'Game HUD');

    this.root.innerHTML = `
      <div class="hud-group">
        <div class="hud-pill hud-heat" data-role="biome-pill">
          <span class="biome-tag" data-role="biome-name">ASHFALL CITY</span>
          <strong class="hud-value"><span data-role="distance">0</span>m</strong>
        </div>
        <div class="hud-pill hud-score">
          <span class="hud-label">SCORE</span>
          <strong class="hud-value" data-role="score">0</strong>
          <span class="combo-chip is-hidden" data-role="multiplier-chip">x2</span>
        </div>
        <div class="hud-pill hud-coins">
          <span class="coin-dot" aria-hidden="true"></span>
          <strong class="hud-value gold-text" data-role="coins">0</strong>
        </div>
      </div>

      <div class="hud-mission-card" data-role="mission-box">
        <div class="hud-mission-top">
          <span class="mission-badge">MISSION</span>
          <strong data-role="mission-title">Collect 25 Gold Coins</strong>
          <span class="mission-count" data-role="mission-count">0/25</span>
        </div>
        <div class="hud-mission-track">
          <div class="hud-mission-fill" data-role="mission-fill" style="width:0%"></div>
        </div>
      </div>

      <div class="hud-group hud-actions">
        <div class="hud-pill hud-beast is-hidden" data-role="beast-alert">
          <span class="beast-pulse" aria-hidden="true"></span>
          <span>KAIJU CLOSE!</span>
        </div>
        <div class="hud-pill hud-runner" data-role="runner-badge">
          <span class="swap-name" data-role="char-name">${CHARACTER_PROFILES.alok.name}</span>
          <span class="power-chip" data-role="char-power">${CHARACTER_PROFILES.alok.powerName}</span>
        </div>
        <button type="button" class="hud-btn hud-skate" data-role="skate-btn" title="Activate Hoverboard / Skates (F or 2x Space)">
          <span>🛹 <strong data-role="skate-label">SKATE</strong></span>
          <kbd>F</kbd>
        </button>
        <button type="button" class="hud-btn hud-cam" data-role="cam-btn" title="Switch Camera View (C)">
          <span>CAM: <strong data-role="cam-label">FAR</strong></span>
          <kbd>C</kbd>
        </button>
        <button type="button" class="hud-btn hud-mute" data-role="mute-btn" title="Toggle Audio">
          <span data-role="mute-icon">🔊</span>
        </button>
        <button type="button" class="hud-btn hud-pause" data-role="pause-btn" title="Pause (P)">
          <span>PAUSE</span>
          <kbd>P</kbd>
        </button>
      </div>

      <div class="hud-powerups" data-role="powerups" aria-live="polite">
        <span class="pu-badge pu-jetpack is-hidden" data-role="pu-jetpack"><i class="pu-ring" data-role="ring-jetpack"></i> 🚀 JETPACK 0.0s</span>
        <span class="pu-badge pu-skate is-hidden" data-role="pu-hoverboard"><i class="pu-ring" data-role="ring-hoverboard"></i> 🛹 SKATE 0.0s</span>
        <span class="pu-badge pu-sneakers is-hidden" data-role="pu-sneakers"><i class="pu-ring" data-role="ring-sneakers"></i> 👟 JUMP 0.0s</span>
        <span class="pu-badge pu-rage is-hidden" data-role="pu-lightning"><i class="pu-ring" data-role="ring-lightning"></i> ⚡ BOOST 0.0s</span>
        <span class="pu-badge pu-magnet is-hidden" data-role="pu-magnet"><i class="pu-ring" data-role="ring-magnet"></i> 🧲 MAGNET 0.0s</span>
        <span class="pu-badge pu-shield is-hidden" data-role="pu-shield"><i class="pu-ring" data-role="ring-shield"></i> 🛡 SHIELD ON 0.0s</span>
      </div>

      <div class="hud-callout is-hidden" data-role="callout">BIOME CHANGE!</div>
      <div class="turn-prompt is-hidden" data-role="turn-prompt">TURN!</div>
    `;

    this.vignetteEl = document.createElement('div');
    this.vignetteEl.className = 'danger-vignette';
    this.vignetteEl.setAttribute('aria-hidden', 'true');
    this.container.appendChild(this.vignetteEl);

    this._biomeNameEl = this.root.querySelector('[data-role="biome-name"]');
    this._scoreEl = this.root.querySelector('[data-role="score"]');
    this._multiplierChipEl = this.root.querySelector('[data-role="multiplier-chip"]');
    this._distanceEl = this.root.querySelector('[data-role="distance"]');
    this._coinsEl = this.root.querySelector('[data-role="coins"]');
    this._missionTitleEl = this.root.querySelector('[data-role="mission-title"]');
    this._missionCountEl = this.root.querySelector('[data-role="mission-count"]');
    this._missionFillEl = this.root.querySelector('[data-role="mission-fill"]');
    this._charNameEl = this.root.querySelector('[data-role="char-name"]');
    this._charPowerEl = this.root.querySelector('[data-role="char-power"]');
    this._runnerBadgeEl = this.root.querySelector('[data-role="runner-badge"]');
    this._beastAlertEl = this.root.querySelector('[data-role="beast-alert"]');
    this._skateBtn = this.root.querySelector('[data-role="skate-btn"]');
    this._skateLabelEl = this.root.querySelector('[data-role="skate-label"]');
    this._camBtn = this.root.querySelector('[data-role="cam-btn"]');
    this._camLabelEl = this.root.querySelector('[data-role="cam-label"]');
    this._muteBtn = this.root.querySelector('[data-role="mute-btn"]');
    this._muteIconEl = this.root.querySelector('[data-role="mute-icon"]');
    this._pauseBtn = this.root.querySelector('[data-role="pause-btn"]');
    this._puJetpackEl = this.root.querySelector('[data-role="pu-jetpack"]');
    this._puHoverboardEl = this.root.querySelector('[data-role="pu-hoverboard"]');
    this._puSneakersEl = this.root.querySelector('[data-role="pu-sneakers"]');
    this._puLightningEl = this.root.querySelector('[data-role="pu-lightning"]');
    this._puMagnetEl = this.root.querySelector('[data-role="pu-magnet"]');
    this._puShieldEl = this.root.querySelector('[data-role="pu-shield"]');
    this._calloutEl = this.root.querySelector('[data-role="callout"]');
    this._turnPromptEl = this.root.querySelector('[data-role="turn-prompt"]');

    this._pauseBtn.addEventListener('click', () => {
      if (typeof this.onPause === 'function') this.onPause();
    });
    if (this._skateBtn) {
      this._skateBtn.addEventListener('click', () => {
        if (typeof this.onActivateSkate === 'function') this.onActivateSkate();
      });
    }
    if (this._camBtn) {
      this._camBtn.addEventListener('click', () => {
        if (typeof this.onCycleCamera === 'function') this.onCycleCamera();
      });
    }
    if (this._muteBtn) {
      this._muteBtn.addEventListener('click', () => {
        if (typeof this.onToggleMute === 'function') this.onToggleMute();
      });
    }

    this.container.appendChild(this.root);
  }

  setCameraLabel(label) {
    if (this._camLabelEl && label) {
      this._camLabelEl.textContent = label;
    }
  }

  showCallout(text, duration = 1.6) {
    if (!this._calloutEl || !text) return;
    this._calloutEl.textContent = text;
    this._calloutEl.classList.remove('is-hidden');
    this._calloutTimer = duration;
  }

  setMuted(muted) {
    if (this._muteIconEl) this._muteIconEl.textContent = muted ? '🔇' : '🔊';
  }

  update({
    dt = 0,
    score = 0,
    distance = 0,
    multiplier = 1,
    biomeName = 'Ashfall City',
    coins = 0,
    characterId = 'alok',
    powerUps = null,
    mission = null,
    turnHint = '',
    beastDanger = 0,
  } = {}) {
    if (this._calloutTimer > 0) {
      this._calloutTimer = Math.max(0, this._calloutTimer - (dt || 0.016));
      if (this._calloutTimer === 0) this._calloutEl.classList.add('is-hidden');
    }

    this._biomeNameEl.textContent = biomeName.toUpperCase();
    this._distanceEl.textContent = String(Math.floor(distance));
    this._scoreEl.textContent = Number(score).toLocaleString();
    this._coinsEl.textContent = String(coins);

    if (multiplier > 1) {
      this._multiplierChipEl.textContent = `x${multiplier}`;
      this._multiplierChipEl.classList.remove('is-hidden');
    } else {
      this._multiplierChipEl.classList.add('is-hidden');
    }

    const profile = CHARACTER_PROFILES[characterId] || CHARACTER_PROFILES.alok;
    this._charNameEl.textContent = profile.name;
    if (this._charPowerEl) this._charPowerEl.textContent = profile.powerName;
    this._runnerBadgeEl.dataset.activeChar = characterId;

    if (mission && this._missionTitleEl) {
      this._missionTitleEl.textContent = mission.title;
      this._missionCountEl.textContent = `${mission.current}/${mission.target}`;
      this._missionFillEl.style.width = `${Math.round((mission.progressRatio || 0) * 100)}%`;
    }

    const pu = powerUps || {
      megaBoost: 0,
      magnet: 0,
      shield: 0,
      hoverboard: 0,
      jetpack: 0,
      superSneakers: 0,
      skateCooldown: 0,
    };

    if (this._skateLabelEl && this._skateBtn) {
      if (pu.hoverboard > 0.05) {
        this._skateLabelEl.textContent = `ACTIVE ${pu.hoverboard.toFixed(0)}s`;
        this._skateBtn.classList.add('is-active');
      } else if (pu.skateCooldown > 0.1) {
        this._skateLabelEl.textContent = `${Math.ceil(pu.skateCooldown)}s`;
        this._skateBtn.classList.remove('is-active');
      } else {
        this._skateLabelEl.textContent = 'SKATE';
        this._skateBtn.classList.remove('is-active');
      }
    }

    const syncTimerBadge = (el, roleName, timeVal, maxSec, text) => {
      if (!el) return;
      if (timeVal > 0.05) {
        el.classList.remove('is-hidden');
        const pct = Math.min(100, Math.max(0, Math.round((timeVal / maxSec) * 100)));
        if (!el._ringEl) {
          el.textContent = '';
          el._ringEl = document.createElement('i');
          el._ringEl.className = 'pu-ring';
          el._ringEl.setAttribute('data-role', `ring-${roleName}`);
          el._textNode = document.createTextNode('');
          el.append(el._ringEl, ' ', el._textNode);
        }
        el._ringEl.style.setProperty('--pct', `${pct}%`);
        if (el._lastText !== text) {
          el._lastText = text;
          el._textNode.nodeValue = text;
        }
      } else if (!el.classList.contains('is-hidden')) {
        el.classList.add('is-hidden');
      }
    };

    syncTimerBadge(this._puJetpackEl, 'jetpack', pu.jetpack, 8, `🚀 JETPACK ${pu.jetpack.toFixed(1)}s`);
    syncTimerBadge(this._puHoverboardEl, 'hoverboard', pu.hoverboard, 15, `🛹 SKATE ${pu.hoverboard.toFixed(1)}s`);
    syncTimerBadge(this._puSneakersEl, 'sneakers', pu.superSneakers, 10, `👟 JUMP ${pu.superSneakers.toFixed(1)}s`);
    syncTimerBadge(this._puLightningEl, 'lightning', pu.megaBoost, 5, `⚡ BOOST ${pu.megaBoost.toFixed(1)}s`);
    syncTimerBadge(this._puMagnetEl, 'magnet', pu.magnet, 8, `🧲 MAGNET ${pu.magnet.toFixed(1)}s`);
    syncTimerBadge(this._puShieldEl, 'shield', pu.shield, 12, `🛡 SHIELD ON ${pu.shield.toFixed(1)}s`);

    if (turnHint) {
      this._turnPromptEl.textContent = turnHint;
      this._turnPromptEl.classList.remove('is-hidden');
    } else {
      this._turnPromptEl.classList.add('is-hidden');
    }

    const clampedDanger = Math.max(0, Math.min(1, beastDanger));
    this.vignetteEl.style.opacity = String(clampedDanger);
    this._beastAlertEl.classList.toggle('is-hidden', clampedDanger < 0.2);
  }

  show() {
    this.root.classList.remove('is-hidden');
  }

  hide() {
    this.root.classList.add('is-hidden');
    this.vignetteEl.style.opacity = '0';
    this._turnPromptEl.classList.add('is-hidden');
    this._calloutEl.classList.add('is-hidden');
    this._beastAlertEl.classList.add('is-hidden');
  }

  dispose() {
    this.root.remove();
    this.vignetteEl.remove();
  }
}

export default HUD;
