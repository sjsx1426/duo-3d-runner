/**
 * Game Over summary overlay displaying Final Score, Distance Run, Coins, Best Score, and Retry/Menu actions.
 */
export class GameOver {
  /**
   * @param {HTMLElement} container
   * @param {object} [callbacks]
   * @param {() => void} [callbacks.onRetry]
   * @param {() => void} [callbacks.onMainMenu]
   */
  constructor(container, callbacks = {}) {
    this.container = container;
    this.onRetry = callbacks.onRetry || null;
    this.onMainMenu = callbacks.onMainMenu || null;

    this.root = document.createElement('section');
    this.root.className = 'ui-screen modal-screen is-hidden';
    this.root.setAttribute('aria-label', 'Game Over');

    this.root.innerHTML = `
      <div class="temple-card modal-card gameover-card">
        <span class="temple-badge crash-badge" data-role="heat-reached">RUN ENDED</span>
        <h2 class="modal-title">CAUGHT BY THE KAIJU!</h2>
        <div class="new-best-banner is-hidden" data-role="new-best">NEW BEST SCORE!</div>

        <div class="stats-grid">
          <div class="stat-box">
            <span class="stat-label">FINAL SCORE</span>
            <strong class="stat-value" data-role="final-score">0</strong>
          </div>
          <div class="stat-box">
            <span class="stat-label">DISTANCE RUN</span>
            <strong class="stat-value"><span data-role="final-distance">0</span>m</strong>
          </div>
          <div class="stat-box">
            <span class="stat-label">COINS COLLECTED</span>
            <strong class="stat-value gold-text" data-role="final-coins">0</strong>
          </div>
          <div class="stat-box">
            <span class="stat-label">BEST SCORE</span>
            <strong class="stat-value" data-role="best-score">0</strong>
          </div>
        </div>

        <div class="modal-actions">
          <button type="button" class="btn-play nfs-play" data-role="retry-btn"><span>RUN AGAIN</span></button>
          <button type="button" class="btn-ghost" data-role="menu-btn">BACK TO LOBBY</button>
        </div>
      </div>
    `;

    this._heatBadgeEl = this.root.querySelector('[data-role="heat-reached"]');
    this._scoreEl = this.root.querySelector('[data-role="final-score"]');
    this._distanceEl = this.root.querySelector('[data-role="final-distance"]');
    this._coinsEl = this.root.querySelector('[data-role="final-coins"]');
    this._bestEl = this.root.querySelector('[data-role="best-score"]');
    this._newBestEl = this.root.querySelector('[data-role="new-best"]');

    this.root.querySelector('[data-role="retry-btn"]').addEventListener('click', () => {
      if (typeof this.onRetry === 'function') {
        this.onRetry();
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
   * Populates run summary statistics and displays the overlay.
   * @param {{score: number, distance: number, coins: number, highScore: number, isNewHighScore: boolean}} summary
   */
  showSummary({
    score = 0,
    distance = 0,
    coins = 0,
    heatLevel = 1,
    highScore = 0,
    isNewHighScore = false,
  } = {}) {
    if (this._heatBadgeEl) {
      const roman = ['I', 'II', 'III', 'IV', 'MAX'][Math.min(4, Math.max(0, (heatLevel || 1) - 1))];
      this._heatBadgeEl.textContent = `PEAK RAGE ${roman}`;
    }
    this._scoreEl.textContent = Number(score).toLocaleString();
    this._distanceEl.textContent = String(Math.floor(distance));
    this._coinsEl.textContent = String(coins);
    this._bestEl.textContent = Number(highScore).toLocaleString();
    this._newBestEl.classList.toggle('is-hidden', !isNewHighScore);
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

export default GameOver;
