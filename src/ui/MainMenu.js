import { CHARACTER_PROFILES, ROSTER_CHARACTER_IDS } from '../entities/Player.js';

/**
 * Clean, natural Daylight Open 3D Game Lobby showing all 12 famous Male (7) & Female (5) characters
 * with individual Unique Powers, seamless 100m Biome overview, Wardrobe access, and Audio Toggle.
 */
export class MainMenu {
  /**
   * @param {HTMLElement} container
   * @param {object} callbacks
   * @param {(characterId: string) => void} [callbacks.onSelectCharacter]
   * @param {(pageId: string) => void} [callbacks.onPageChange]
   * @param {() => void} [callbacks.onOpenWardrobe]
   * @param {() => void} [callbacks.onToggleMute]
   * @param {() => void} [callbacks.onPlay]
   */
  constructor(container, callbacks = {}) {
    this.container = container;
    this.onSelectCharacter = callbacks.onSelectCharacter || null;
    this.onPageChange = callbacks.onPageChange || null;
    this.onOpenWardrobe = callbacks.onOpenWardrobe || null;
    this.onToggleMute = callbacks.onToggleMute || null;
    this.onPlay = callbacks.onPlay || null;

    this.selectedCharacterId = 'alok';
    this.selectedGenderTab = 'male';
    this.activePage = 'home';

    this.root = document.createElement('section');
    this.root.className = 'ui-screen lobby-screen natural-lobby is-hidden';
    this.root.setAttribute('aria-label', 'Game Lobby');

    const profiles = ROSTER_CHARACTER_IDS.map((id) => CHARACTER_PROFILES[id]).filter(Boolean);
    const defaultProfile = CHARACTER_PROFILES.alok;

    this.root.innerHTML = `
      <header class="lobby-topbar natural-bar">
        <div class="lobby-brand">
          <span class="temple-badge natural-badge">DOOMSDAY</span>
          <h1 class="lobby-logo natural-logo">TEMPLE RUNNER</h1>
        </div>

        <nav class="hub-tabs lobby-nav natural-tabs" role="tablist" aria-label="Lobby Pages">
          <button type="button" class="hub-tab is-active" data-page="home">LOBBY</button>
          <button type="button" class="hub-tab" data-page="characters">RUNNERS (10)</button>
          <button type="button" class="hub-tab" data-page="biomes">BIOMES</button>
          <button type="button" class="hub-tab" data-page="wardrobe">WARDROBE</button>
        </nav>

        <div class="lobby-meta-bar">
          <div class="best-badge" title="All-Time Best Score">BEST <strong data-role="best-score">0</strong></div>
          <div class="coin-bank-pill" title="Coins">
            <span class="coin-dot" aria-hidden="true"></span>
            <strong data-role="coin-bank">0</strong>
          </div>
          <button type="button" class="audio-toggle-btn" data-role="mute-btn" title="Toggle Music &amp; SFX">
            <span data-role="mute-icon">🔊</span>
          </button>
        </div>
      </header>

      <div class="lobby-center-hint">
        <span><kbd>A</kbd>/<kbd>D</kbd> Dodge &amp; Turns</span>
        <span><kbd>W</kbd>/<kbd>Space</kbd> Jump Cars</span>
        <span><kbd>S</kbd> Slide</span>
        <span><kbd>F</kbd> / <kbd>2×Space</kbd> Skates</span>
        <span><kbd>C</kbd> Camera</span>
      </div>

      <div class="lobby-dock natural-bar">
        <div class="hub-page lobby-home-dock" data-page-panel="home">
          <button type="button" class="dock-slot" data-jump="characters">
            <span class="hud-label">RUNNER &amp; POWER</span>
            <strong data-role="home-runner-name">${defaultProfile.name} • ${defaultProfile.powerName}</strong>
            <span class="slot-sub" data-role="home-power-desc">${defaultProfile.powerDesc}</span>
          </button>
          <button type="button" class="dock-slot" data-jump="biomes">
            <span class="hud-label">DOOMSDAY CYCLE</span>
            <strong>100m Cataclysm Shift</strong>
            <span class="slot-sub">Ashfall &rarr; Winter &rarr; Wasteland &rarr; Magma</span>
          </button>
          <button type="button" class="dock-slot" data-role="dock-wardrobe-btn">
            <span class="hud-label">OUTFIT</span>
            <strong data-role="home-bundle-name">Classic Explorer</strong>
            <span class="slot-sub">Open Wardrobe &rarr;</span>
          </button>
          <button type="button" class="btn-play natural-play lobby-start-btn" data-role="play-btn">
            <span>START RUN</span>
          </button>
        </div>

        <div class="hub-page is-hidden" data-page-panel="characters">
          <div class="gender-filter-bar" role="tablist" aria-label="Filter Runners by Category">
            <button type="button" class="gender-tab is-active" data-gender-tab="male">MALE (7)</button>
            <button type="button" class="gender-tab" data-gender-tab="female">FEMALE (3)</button>
          </div>
          <div class="lobby-drawer-strip" role="radiogroup" aria-label="Select Runner">
            ${profiles
              .map(
                (p, idx) => `
              <button type="button" class="char-card lobby-char-card natural-card${idx === 0 ? ' is-selected' : ''}${p.gender !== 'male' ? ' is-hidden' : ''}" data-char="${p.id}" data-gender="${p.gender}">
                <div class="char-card-top">
                  <span class="char-tag ${p.gender === 'female' ? 'char2-tag' : 'char1-tag'}">${p.gender.toUpperCase()}</span>
                  <span class="char-status" data-role="status-${p.id}">${idx === 0 ? 'ACTIVE' : 'SELECT'}</span>
                </div>
                <strong class="char-name">${p.name}</strong>
                <span class="power-pill">${p.powerName}</span>
                <span class="char-role">${p.powerDesc}</span>
              </button>`,
              )
              .join('')}
          </div>
        </div>

        <div class="hub-page is-hidden" data-page-panel="biomes">
          <div class="lobby-drawer-strip">
            <div class="map-card lobby-map-card natural-card is-selected">
              <span class="map-tag">0m – 100m</span>
              <strong class="map-title">Ashfall City</strong>
              <span class="map-sub">Crimson storm horizon, charred asphalt, rising embers &amp; Doomsday eclipse.</span>
            </div>
            <div class="map-card lobby-map-card natural-card">
              <span class="map-tag">100m – 200m</span>
              <strong class="map-title">Nuclear Winter</strong>
              <span class="map-sub">Frozen ash fallout, slate pines &amp; storm chill.</span>
            </div>
            <div class="map-card lobby-map-card natural-card">
              <span class="map-tag">200m – 300m</span>
              <strong class="map-title">Scorched Wasteland</strong>
              <span class="map-sub">Burning red wasteland, ember winds &amp; basalt dunes.</span>
            </div>
            <div class="map-card lobby-map-card natural-card">
              <span class="map-tag">300m – 400m</span>
              <strong class="map-title">Magma Chasm</strong>
              <span class="map-sub">Elevated obsidian bridge over glowing molten lava &amp; waterfalls.</span>
            </div>
          </div>
        </div>
      </div>
    `;

    this._bestScoreEl = this.root.querySelector('[data-role="best-score"]');
    this._coinBankEl = this.root.querySelector('[data-role="coin-bank"]');
    this._muteBtn = this.root.querySelector('[data-role="mute-btn"]');
    this._muteIconEl = this.root.querySelector('[data-role="mute-icon"]');
    this._homeRunnerEl = this.root.querySelector('[data-role="home-runner-name"]');
    this._homePowerDescEl = this.root.querySelector('[data-role="home-power-desc"]');
    this._homeBundleEl = this.root.querySelector('[data-role="home-bundle-name"]');
    this._playBtn = this.root.querySelector('[data-role="play-btn"]');
    this._dockWardrobeBtn = this.root.querySelector('[data-role="dock-wardrobe-btn"]');
    this._genderTabs = Array.from(this.root.querySelectorAll('[data-gender-tab]'));
    this._charButtons = Array.from(this.root.querySelectorAll('.char-card'));
    this._hubTabs = Array.from(this.root.querySelectorAll('.hub-tab'));
    this._hubPages = Array.from(this.root.querySelectorAll('[data-page-panel]'));

    this._genderTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        this.setGenderTab(tab.getAttribute('data-gender-tab'));
      });
    });

    this._hubTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const page = tab.getAttribute('data-page');
        if (page === 'wardrobe') {
          if (typeof this.onOpenWardrobe === 'function') this.onOpenWardrobe();
          return;
        }
        this.setPage(page);
      });
    });

    this.root.querySelectorAll('[data-jump]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.setPage(btn.getAttribute('data-jump'));
      });
    });

    if (this._dockWardrobeBtn) {
      this._dockWardrobeBtn.addEventListener('click', () => {
        if (typeof this.onOpenWardrobe === 'function') this.onOpenWardrobe();
      });
    }

    if (this._muteBtn) {
      this._muteBtn.addEventListener('click', () => {
        if (typeof this.onToggleMute === 'function') this.onToggleMute();
      });
    }

    this._charButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const charId = btn.getAttribute('data-char');
        this.setSelectedCharacter(charId);
        if (typeof this.onSelectCharacter === 'function') this.onSelectCharacter(charId);
      });
    });

    this._playBtn.addEventListener('click', () => {
      if (typeof this.onPlay === 'function') this.onPlay();
    });

    this.container.appendChild(this.root);
  }

  setPage(pageId) {
    const valid = ['home', 'characters', 'biomes'].includes(pageId) ? pageId : 'home';
    this.activePage = valid;
    for (const tab of this._hubTabs) {
      tab.classList.toggle('is-active', tab.getAttribute('data-page') === valid);
    }
    for (const panel of this._hubPages) {
      panel.classList.toggle('is-hidden', panel.getAttribute('data-page-panel') !== valid);
    }
    if (typeof this.onPageChange === 'function') this.onPageChange(valid);
  }

  setMuted(muted) {
    if (this._muteIconEl) this._muteIconEl.textContent = muted ? '🔇' : '🔊';
    if (this._muteBtn) this._muteBtn.classList.toggle('is-muted', Boolean(muted));
  }

  setBundleName(bundleName) {
    if (this._homeBundleEl && bundleName) this._homeBundleEl.textContent = bundleName;
  }

  setGenderTab(gender) {
    this.selectedGenderTab = gender === 'female' ? 'female' : 'male';
    for (const tab of this._genderTabs) {
      tab.classList.toggle('is-active', tab.getAttribute('data-gender-tab') === this.selectedGenderTab);
    }
    for (const btn of this._charButtons) {
      btn.classList.toggle('is-hidden', btn.getAttribute('data-gender') !== this.selectedGenderTab);
    }
  }

  setSelectedCharacter(characterId) {
    this.selectedCharacterId = CHARACTER_PROFILES[characterId] ? characterId : 'alok';
    const profile = CHARACTER_PROFILES[this.selectedCharacterId];
    if (profile?.gender) {
      this.setGenderTab(profile.gender);
    }
    for (const btn of this._charButtons) {
      const btnChar = btn.getAttribute('data-char');
      const active = btnChar === this.selectedCharacterId;
      btn.classList.toggle('is-selected', active);
      btn.setAttribute('aria-checked', String(active));
      const statusEl = btn.querySelector(`[data-role="status-${btnChar}"]`);
      if (statusEl) statusEl.textContent = active ? 'ACTIVE' : 'SELECT';
    }
    if (this._homeRunnerEl) this._homeRunnerEl.textContent = `${profile.name} • ${profile.powerName}`;
    if (this._homePowerDescEl) this._homePowerDescEl.textContent = profile.powerDesc;
  }

  setHighScore(highScore) {
    if (this._bestScoreEl) this._bestScoreEl.textContent = Number(highScore || 0).toLocaleString();
  }

  setCoinBank(coinBank) {
    if (this._coinBankEl) this._coinBankEl.textContent = Number(coinBank || 0).toLocaleString();
  }

  show() {
    this.root.classList.remove('is-hidden');
  }

  hide() {
    this.root.classList.add('is-hidden');
  }

  dispose() {
    this.root.remove();
  }
}

export default MainMenu;
