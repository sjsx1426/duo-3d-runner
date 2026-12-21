import { CHARACTER_PROFILES, ROSTER_CHARACTER_IDS } from '../entities/Player.js';

/**
 * Bundles & Costumes Wardrobe overlay with live 3D character preview, coin bank, and unlock/equip actions.
 */
export class WardrobeModal {
  /**
   * @param {HTMLElement} container
   * @param {object} [callbacks]
   * @param {(characterId: string) => void} [callbacks.onSelectCharacter]
   * @param {(bundleId: string) => void} [callbacks.onPreviewBundle]
   * @param {(bundleId: string) => void} [callbacks.onUnlockOrEquip]
   * @param {() => void} [callbacks.onClose]
   */
  constructor(container, callbacks = {}) {
    this.container = container;
    this.onSelectCharacter = callbacks.onSelectCharacter || null;
    this.onPreviewBundle = callbacks.onPreviewBundle || null;
    this.onUnlockOrEquip = callbacks.onUnlockOrEquip || null;
    this.onClose = callbacks.onClose || null;

    this.root = document.createElement('section');
    this.root.className = 'ui-screen wardrobe-screen is-hidden';
    this.root.setAttribute('aria-label', 'Wardrobe and Bundles');

    const profiles = ROSTER_CHARACTER_IDS.map((id) => CHARACTER_PROFILES[id]).filter(Boolean);

    this.root.innerHTML = `
      <div class="temple-card wardrobe-card">
        <div class="wardrobe-top">
          <div>
            <span class="temple-badge natural-badge">CHARACTER OUTFITS</span>
            <h2 class="modal-title">WARDROBE &amp; GEAR</h2>
          </div>
          <div class="coin-bank-pill">
            <span class="coin-dot" aria-hidden="true"></span>
            <strong data-role="coin-bank">0</strong>
          </div>
        </div>

        <div class="wardrobe-char-tabs" role="tablist" aria-label="Preview Character">
          ${profiles
            .map(
              (p, i) =>
                `<button type="button" class="char-tab${i === 0 ? ' is-selected' : ''}" data-char="${p.id}">${p.name}</button>`,
            )
            .join('')}
        </div>

        <div class="bundle-list" data-role="bundle-list"></div>

        <p class="wardrobe-hint" data-role="wardrobe-msg">Drag or watch the 3D showcase to preview outfits &amp; props!</p>

        <button type="button" class="btn-play" data-role="close-btn"><span>DONE</span></button>
      </div>
    `;

    this._coinBankEl = this.root.querySelector('[data-role="coin-bank"]');
    this._bundleListEl = this.root.querySelector('[data-role="bundle-list"]');
    this._msgEl = this.root.querySelector('[data-role="wardrobe-msg"]');
    this._charTabs = Array.from(this.root.querySelectorAll('.char-tab'));

    this._charTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const charId = tab.getAttribute('data-char');
        if (typeof this.onSelectCharacter === 'function') {
          this.onSelectCharacter(charId);
        }
      });
    });

    this.root.querySelector('[data-role="close-btn"]').addEventListener('click', () => {
      if (typeof this.onClose === 'function') {
        this.onClose();
      }
    });

    this.container.appendChild(this.root);
  }

  /**
   * Renders bundle cards, unlock/equip states, and current coin balance.
   * @param {object} state
   * @param {number} state.coinBank
   * @param {string} state.characterId
   * @param {string} state.equippedBundleId
   * @param {string|null} state.previewBundleId
   * @param {object[]} state.bundles
   * @param {(id: string) => boolean} state.isUnlocked
   */
  render({
    coinBank = 0,
    characterId = 'alok',
    equippedBundleId = 'classic',
    previewBundleId = null,
    bundles = [],
    isUnlocked = () => false,
  }) {
    this._coinBankEl.textContent = Number(coinBank).toLocaleString();

    for (const tab of this._charTabs) {
      tab.classList.toggle('is-selected', tab.getAttribute('data-char') === characterId);
    }

    this._bundleListEl.innerHTML = '';
    for (const bundle of bundles) {
      const unlocked = isUnlocked(bundle.id);
      const equipped = equippedBundleId === bundle.id;
      const previewing = previewBundleId === bundle.id;
      const canAfford = coinBank >= bundle.cost;

      const card = document.createElement('div');
      card.className = `bundle-item${equipped ? ' is-equipped' : ''}${previewing ? ' is-previewing' : ''}`;

      const info = document.createElement('div');
      info.className = 'bundle-info';

      const header = document.createElement('div');
      header.className = 'bundle-header';

      const swatches = document.createElement('span');
      swatches.className = 'bundle-swatches';
      for (const hex of bundle.swatch) {
        const dot = document.createElement('i');
        dot.style.backgroundColor = hex;
        swatches.appendChild(dot);
      }

      const title = document.createElement('strong');
      title.textContent = bundle.name;

      header.append(swatches, title);

      const desc = document.createElement('p');
      desc.className = 'bundle-desc';
      desc.textContent = bundle.description;

      info.append(header, desc);

      const actions = document.createElement('div');
      actions.className = 'bundle-actions';

      const tryBtn = document.createElement('button');
      tryBtn.type = 'button';
      tryBtn.className = 'btn-mini';
      tryBtn.textContent = previewing ? 'TRYING' : 'TRY';
      tryBtn.addEventListener('click', () => {
        if (typeof this.onPreviewBundle === 'function') {
          this.onPreviewBundle(bundle.id);
        }
      });

      const actionBtn = document.createElement('button');
      actionBtn.type = 'button';
      actionBtn.className = equipped ? 'btn-mini is-active' : 'btn-mini btn-accent';
      if (equipped) {
        actionBtn.textContent = 'EQUIPPED';
        actionBtn.disabled = true;
      } else if (unlocked) {
        actionBtn.textContent = 'EQUIP';
      } else {
        actionBtn.textContent = `${bundle.cost} COINS`;
        if (!canAfford) {
          actionBtn.classList.add('is-locked');
        }
      }

      actionBtn.addEventListener('click', () => {
        if (typeof this.onUnlockOrEquip === 'function') {
          this.onUnlockOrEquip(bundle.id);
        }
      });

      actions.append(tryBtn, actionBtn);
      card.append(info, actions);
      this._bundleListEl.appendChild(card);
    }
  }

  /**
   * @param {string} message
   */
  setMessage(message) {
    if (this._msgEl) {
      this._msgEl.textContent = message;
    }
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

export default WardrobeModal;
