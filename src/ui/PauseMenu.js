/**
 * Pause overlay modal with Resume, Restart, and Main Menu actions.
 */
export class PauseMenu {
  /**
   * @param {HTMLElement} container
   * @param {object} [callbacks]
   * @param {() => void} [callbacks.onResume]
   * @param {() => void} [callbacks.onRestart]
   * @param {() => void} [callbacks.onMainMenu]
   */
  constructor(container, callbacks = {}) {
    this.container = container;
    this.onResume = callbacks.onResume || null;
    this.onRestart = callbacks.onRestart || null;
    this.onMainMenu = callbacks.onMainMenu || null;

    this.root = document.createElement('section');
    this.root.className = 'ui-screen modal-screen is-hidden';
    this.root.setAttribute('aria-label', 'Pause Menu');

    this.root.innerHTML = `
      <div class="temple-card modal-card">
        <span class="temple-badge">RUN PAUSED</span>
        <h2 class="modal-title">TAKE A BREATHER</h2>
        <div class="modal-actions">
          <button type="button" class="btn-play" data-role="resume-btn"><span>RESUME</span></button>
          <button type="button" class="btn-secondary" data-role="restart-btn">RESTART RUN</button>
          <button type="button" class="btn-ghost" data-role="menu-btn">MAIN MENU</button>
        </div>
      </div>
    `;

    this.root.querySelector('[data-role="resume-btn"]').addEventListener('click', () => {
      if (typeof this.onResume === 'function') {
        this.onResume();
      }
    });
    this.root.querySelector('[data-role="restart-btn"]').addEventListener('click', () => {
      if (typeof this.onRestart === 'function') {
        this.onRestart();
      }
    });
    this.root.querySelector('[data-role="menu-btn"]').addEventListener('click', () => {
      if (typeof this.onMainMenu === 'function') {
        this.onMainMenu();
      }
    });

    this.container.appendChild(this.root);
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

export default PauseMenu;
