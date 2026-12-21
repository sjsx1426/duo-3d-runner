/**
 * Celebratory Stage Complete tablet showing 1,000-stage progression,
 * next stage difficulty preview, bonus treasure, and Wardrobe / Next actions.
 */
export class LevelComplete {
  /**
   * @param {HTMLElement} container
   * @param {object} [callbacks]
   * @param {() => void} [callbacks.onNextLevel]
   * @param {() => void} [callbacks.onWardrobe]
   * @param {() => void} [callbacks.onMainMenu]
   */
  constructor(container, callbacks = {}) {
    this.container = container;
    this.onNextLevel = callbacks.onNextLevel || null;
    this.onWardrobe = callbacks.onWardrobe || null;
    this.onMainMenu = callbacks.onMainMenu || null;

    this.root = document.createElement('section');
    this.root.className = 'ui-screen modal-screen is-hidden';
    this.root.setAttribute('aria-label', 'Level Complete');

    this.root.innerHTML = `
      <div class="temple-card modal-card victory-card">
        <span class="temple-badge victory-badge" data-role="level-badge">STAGE 1 / 1000 CLEARED</span>
        <h2 class="modal-title">RELIC STAGE CONQUERED!</h2>
        <p class="temple-subtitle" data-role="level-name">Temple Gate cleared!</p>

        <div class="bonus-pill">
          <span>EXPEDITION BONUS</span>
          <strong class="gold-text">+<span data-role="bonus-coins">50</span> COINS</strong>
        </div>

        <div class="next-stage-preview" data-role="next-preview">
          NEXT UP: <strong>Stage 2</strong> &bull; Faster pace &amp; tighter turns!
        </div>

        <div class="stats-grid">
          <div class="stat-box">
            <span class="stat-label">DISTANCE RUN</span>
            <strong class="stat-value"><span data-role="distance">200</span>m</strong>
          </div>
          <div class="stat-box">
            <span class="stat-label">COINS COLLECTED</span>
            <strong class="stat-value gold-text" data-role="coins">0</strong>
          </div>
          <div class="stat-box">
            <span class="stat-label">RUN SCORE</span>
            <strong class="stat-value" data-role="score">0</strong>
          </div>
          <div class="stat-box">
            <span class="stat-label">TREASURE BANK</span>
            <strong class="stat-value gold-text" data-role="coin-bank">0</strong>
          </div>
        </div>

        <div class="modal-actions">
          <button type="button" class="btn-play" data-role="next-btn"><span>NEXT STAGE</span></button>
          <button type="button" class="btn-secondary" data-role="wardrobe-btn">WARDROBE &amp; BUNDLES</button>
          <button type="button" class="btn-ghost" data-role="menu-btn">MAIN MENU</button>
        </div>
      </div>
    `;

    this._badgeEl = this.root.querySelector('[data-role="level-badge"]');
    this._nameEl = this.root.querySelector('[data-role="level-name"]');
    this._bonusEl = this.root.querySelector('[data-role="bonus-coins"]');
    this._nextPreviewEl = this.root.querySelector('[data-role="next-preview"]');
    this._distanceEl = this.root.querySelector('[data-role="distance"]');
    this._coinsEl = this.root.querySelector('[data-role="coins"]');
    this._scoreEl = this.root.querySelector('[data-role="score"]');
    this._bankEl = this.root.querySelector('[data-role="coin-bank"]');
    this._nextBtn = this.root.querySelector('[data-role="next-btn"]');

    this._nextBtn.addEventListener('click', () => {
      if (typeof this.onNextLevel === 'function') {
        this.onNextLevel();
      }
    });
    this.root.querySelector('[data-role="wardrobe-btn"]').addEventListener('click', () => {
      if (typeof this.onWardrobe === 'function') {
        this.onWardrobe();
      }
    });
    this.root.querySelector('[data-role="menu-btn"]').addEventListener('click', () => {
      if (typeof this.onMainMenu === 'function') {
        this.onMainMenu();
      }
    });

    this.container.appendChild(this.root);
  }

  /**
   * @param {object} data
   */
  showSummary({
    level = 1,
    maxLevel = 1000,
    levelName = 'Temple Gate',
    bonusCoins = 50,
    distance = 200,
    coins = 0,
    score = 0,
    coinBank = 0,
    hasNextLevel = true,
    nextLevelConfig = null,
  } = {}) {
    this._badgeEl.textContent = `STAGE ${level} / ${maxLevel} CLEARED`;
    this._nameEl.textContent = hasNextLevel
      ? `${levelName} conquered! Prepare for deeper ruins.`
      : `Grand Master! All 1,000 Temple Stages conquered!`;
    this._bonusEl.textContent = String(bonusCoins);
    this._distanceEl.textContent = String(Math.floor(distance));
    this._coinsEl.textContent = String(coins);
    this._scoreEl.textContent = Number(score).toLocaleString();
    this._bankEl.textContent = Number(coinBank).toLocaleString();

    if (this._nextPreviewEl) {
      if (hasNextLevel && nextLevelConfig) {
        this._nextPreviewEl.innerHTML = `NEXT: <strong>Stage ${nextLevelConfig.level} (${nextLevelConfig.difficultyLabel})</strong> &bull; ${nextLevelConfig.targetDistance}m &bull; ${nextLevelConfig.baseSpeed} m/s`;
      } else if (hasNextLevel) {
        this._nextPreviewEl.innerHTML = `NEXT: <strong>Stage ${level + 1}</strong> &bull; Increased speed &amp; hazard density!`;
      } else {
        this._nextPreviewEl.innerHTML = 'FINAL STAGE MASTERED &bull; Replay Stage 1000 anytime!';
      }
    }

    this._nextBtn.querySelector('span').textContent = hasNextLevel
      ? `ENTER STAGE ${level + 1}`
      : 'REPLAY STAGE 1000';
    this.show();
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

export default LevelComplete;
