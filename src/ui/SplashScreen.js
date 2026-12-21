/**
 * Full-screen dark-and-gold "SJ" Studio Intro Splash Screen (Free Fire / Garena style).
 * Tapping anywhere unlocks browser Web Audio, fades smoothly into the Lobby,
 * and starts playing `public/assets/audio/lobby-bgm.mp3` (with fallback).
 */
export class SplashScreen {
  /**
   * @param {HTMLElement} container
   * @param {object} [callbacks]
   * @param {() => void} [callbacks.onEnter]
   */
  constructor(container, callbacks = {}) {
    this.container = container;
    this.onEnter = callbacks.onEnter || null;
    this._entered = false;

    this.root = document.createElement('section');
    this.root.className = 'sj-splash';
    this.root.setAttribute('aria-label', 'SJ Studio Intro');
    this.root.tabIndex = 0;

    this.root.innerHTML = `
      <div class="sj-splash-inner">
        <div class="sj-emblem-ring">
          <span class="sj-monogram">SJ</span>
        </div>
        <div class="sj-studio-title">SJ INTERACTIVE</div>
        <p class="sj-studio-sub">DOOMSDAY EDITION &bull; APOCALYPTIC REALMS 3D</p>

        <div class="sj-loader-wrap">
          <div class="sj-loader-bar"><div class="sj-loader-fill"></div></div>
          <span class="sj-loader-label">IGNITING DOOMSDAY ENGINE...</span>
        </div>

        <button type="button" class="sj-tap-btn" data-role="enter-btn">
          TAP ANYWHERE TO ENTER
        </button>
      </div>
    `;

    this._onInteract = () => this.enter();
    this._onKeyDown = (e) => {
      if (!this._entered && (e.code === 'Enter' || e.code === 'Space')) {
        e.preventDefault();
        this.enter();
      }
    };

    this.root.addEventListener('pointerdown', this._onInteract);
    this.root.addEventListener('click', this._onInteract);
    this.root.querySelector('[data-role="enter-btn"]')?.addEventListener('click', this._onInteract);
    if (typeof window !== 'undefined') {
      window.addEventListener('keydown', this._onKeyDown);
    }

    this.container.appendChild(this.root);
  }

  enter() {
    if (this._entered) {
      return;
    }
    this._entered = true;
    if (typeof this.onEnter === 'function') {
      this.onEnter();
    }
    this.root.classList.add('is-fading-out');
    setTimeout(() => {
      this.hide();
    }, 360);
  }

  show() {
    this._entered = false;
    this.root.classList.remove('is-hidden', 'is-fading-out');
  }

  hide() {
    this.root.classList.add('is-hidden');
  }

  dispose() {
    if (typeof window !== 'undefined') {
      window.removeEventListener('keydown', this._onKeyDown);
    }
    this.root.remove();
  }
}

export default SplashScreen;
