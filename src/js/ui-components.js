/**
 * D-PERFORM - Unified Custom UI Components (Cross-Device Uniform)
 * 1. Custom Dialog System (pengganti native alert / confirm)
 * 2. Custom Dropdown System (pengganti native <select> agar 100% seragam di Desktop, Android, & iOS)
 */

(function () {
  // ==========================================================
  // 1. CUSTOM APP DIALOG (PENGGANTI NATIVE ALERT / CONFIRM)
  // ==========================================================
  let activeDialogResolver = null;

  function detectDialogType(message, explicitType) {
    if (explicitType) return explicitType;
    const lower = String(message || '').toLowerCase();
    if (lower.includes('akses ditolak') || lower.includes('gagal') || lower.includes('error') || lower.includes('kesalahan')) {
      return 'error';
    }
    if (lower.includes('berhasil') || lower.includes('sukses')) {
      return 'success';
    }
    if (lower.includes('peringatan') || lower.includes('harap') || lower.includes('silakan') || lower.includes('dibersihkan') || lower.includes('kosong') || lower.includes('tidak ada')) {
      return 'warning';
    }
    return 'info';
  }

  function closeAppDialog(result) {
    const modal = document.getElementById('modal-app-dialog');
    if (modal) modal.classList.add('hidden');
    if (activeDialogResolver) {
      const resolve = activeDialogResolver;
      activeDialogResolver = null;
      resolve(result);
    }
  }

  function openAppDialog({ title, message, type, confirmText, cancelText, showCancel }) {
    const modal = document.getElementById('modal-app-dialog');
    if (!modal) {
      return Promise.resolve(showCancel ? true : undefined);
    }

    const iconWrap = document.getElementById('app-dialog-icon-wrap');
    const iconEl = document.getElementById('app-dialog-icon');
    const titleEl = document.getElementById('app-dialog-title');
    const msgEl = document.getElementById('app-dialog-message');
    const cancelBtn = document.getElementById('app-dialog-btn-cancel');
    const confirmBtn = document.getElementById('app-dialog-btn-confirm');

    const resolvedType = detectDialogType(message, type);

    const presets = {
      error: {
        title: title || 'Terjadi Kesalahan',
        wrapClass: 'bg-rose-100 text-rose-600 border-rose-200',
        iconClass: 'fa-solid fa-circle-xmark',
        btnClass: 'bg-[#E60012] hover:bg-red-700 text-white'
      },
      warning: {
        title: title || 'Perhatian',
        wrapClass: 'bg-amber-100 text-amber-600 border-amber-200',
        iconClass: 'fa-solid fa-triangle-exclamation',
        btnClass: 'bg-amber-600 hover:bg-amber-700 text-white'
      },
      success: {
        title: title || 'Berhasil',
        wrapClass: 'bg-emerald-100 text-emerald-600 border-emerald-200',
        iconClass: 'fa-solid fa-circle-check',
        btnClass: 'bg-emerald-600 hover:bg-emerald-700 text-white'
      },
      info: {
        title: title || 'Informasi',
        wrapClass: 'bg-blue-100 text-blue-600 border-blue-200',
        iconClass: 'fa-solid fa-circle-info',
        btnClass: 'bg-slate-900 hover:bg-slate-800 text-white'
      }
    };

    const p = presets[resolvedType] || presets.info;

    if (iconWrap) iconWrap.className = `w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-3.5 text-2xl border shadow-2xs ${p.wrapClass}`;
    if (iconEl) iconEl.className = p.iconClass;
    if (titleEl) titleEl.textContent = p.title;
    if (msgEl) msgEl.textContent = String(message || '');

    if (cancelBtn) {
      if (showCancel) {
        cancelBtn.classList.remove('hidden');
        cancelBtn.textContent = cancelText || 'Batal';
      } else {
        cancelBtn.classList.add('hidden');
      }
    }

    if (confirmBtn) {
      confirmBtn.className = `flex-1 py-2.5 px-5 font-bold rounded-xl text-xs shadow-md transition cursor-pointer ${p.btnClass}`;
      confirmBtn.textContent = confirmText || (showCancel ? 'Ya, Lanjutkan' : 'Mengerti');
    }

    modal.classList.remove('hidden');
    if (confirmBtn) setTimeout(() => confirmBtn.focus(), 30);

    return new Promise((resolve) => {
      activeDialogResolver = resolve;
    });
  }

  function showAppAlert(message, options = {}) {
    return openAppDialog({
      title: options.title,
      message,
      type: options.type,
      confirmText: options.confirmText || 'Mengerti',
      showCancel: false
    });
  }

  function showAppConfirm(message, options = {}) {
    return openAppDialog({
      title: options.title || 'Konfirmasi',
      message,
      type: options.type || 'warning',
      confirmText: options.confirmText || 'Ya, Lanjutkan',
      cancelText: options.cancelText || 'Batal',
      showCancel: true
    });
  }

  window.showAppAlert = showAppAlert;
  window.showAppConfirm = showAppConfirm;
  window.closeAppDialog = closeAppDialog;

  // ==========================================================
  // 2. CUSTOM DROPDOWN ENGINE (PENGGANTI NATIVE <select>)
  // ==========================================================
  let activeSelect = null;
  let activeTrigger = null;
  let highlightedIndex = -1;
  let portalEl = null;

  function ensurePortal() {
    if (portalEl) return portalEl;
    portalEl = document.createElement('div');
    portalEl.id = 'dp-dropdown-portal';
    portalEl.className = 'hidden fixed inset-0 z-[120]';
    document.body.appendChild(portalEl);
    return portalEl;
  }

  function getDropdownTitle(selectEl) {
    if (selectEl.getAttribute('data-dropdown-title')) {
      return selectEl.getAttribute('data-dropdown-title');
    }
    if (selectEl.getAttribute('aria-label')) {
      return selectEl.getAttribute('aria-label');
    }
    const id = selectEl.id || '';
    if (id.includes('branch') || id.includes('cabang') || id.includes('subarea')) return 'Pilih Cabang';
    if (id.includes('business-area')) return 'Pilih Kode BA';
    if (id.includes('month')) return 'Pilih Bulan';
    if (id.includes('year')) return 'Pilih Tahun';
    if (id.includes('kontrak')) return 'Filter Status Kontrak';
    if (id.includes('compliance')) return 'Filter Kehadiran';
    if (id.includes('ss-filter')) return 'Filter Status Reward SS';
    if (id.includes('qcc-filter')) return 'Filter Status QCC';
    if (id.includes('sp-filter')) return 'Filter Status SP';
    if (id.includes('km-filter-kategori')) return 'Filter Kategori KM';
    if (id.includes('upload-target-sheet')) return 'Pilih Tabel Database Tujuan';
    if (id.includes('reason') || id.includes('resign')) return 'Pilih Alasan PHK / Resign';

    // Cari label terdekat
    const parent = selectEl.parentElement;
    if (parent) {
      const lbl = parent.querySelector('label');
      if (lbl && lbl.textContent.trim()) return lbl.textContent.trim().replace(/[:*]/g, '');
      const prev = selectEl.previousElementSibling;
      if (prev && prev.tagName === 'LABEL' && prev.textContent.trim()) {
        return prev.textContent.trim().replace(/[:*]/g, '');
      }
    }
    return 'Pilih Opsi';
  }

  function getSelectedOptionText(selectEl) {
    if (!selectEl || !selectEl.options || selectEl.options.length === 0) return '-';
    const idx = selectEl.selectedIndex >= 0 ? selectEl.selectedIndex : 0;
    const opt = selectEl.options[idx];
    return opt ? opt.textContent.trim() : '-';
  }

  function syncTrigger(selectEl) {
    if (!selectEl || !selectEl._dpTrigger) return;
    const trigger = selectEl._dpTrigger;
    const textEl = trigger.querySelector('.dp-select-label');
    const selectedText = getSelectedOptionText(selectEl);

    if (textEl) textEl.textContent = selectedText;
    trigger.title = selectedText;

    // Sinkronkan status disabled
    const isDisabled = !!selectEl.disabled;
    trigger.disabled = isDisabled;
    if (isDisabled) {
      trigger.classList.add('opacity-70', 'cursor-not-allowed');
      trigger.classList.remove('cursor-pointer');
    } else {
      trigger.classList.remove('opacity-70', 'cursor-not-allowed');
      trigger.classList.add('cursor-pointer');
    }

    // Sinkronkan status hidden jika kode lain menyembunyikan <select>
    const isHidden = selectEl.classList.contains('hidden') || selectEl.style.display === 'none';
    if (isHidden) {
      trigger.classList.add('hidden');
    } else {
      trigger.classList.remove('hidden');
    }
  }

  function closeDropdown() {
    if (portalEl) {
      portalEl.classList.add('hidden');
      portalEl.innerHTML = '';
    }
    if (activeTrigger) {
      activeTrigger.setAttribute('aria-expanded', 'false');
      activeTrigger.classList.remove('dp-select-open');
    }
    activeSelect = null;
    activeTrigger = null;
    highlightedIndex = -1;
  }

  function selectOptionAt(selectEl, index) {
    if (!selectEl || !selectEl.options || !selectEl.options[index]) return;
    const opt = selectEl.options[index];
    if (opt.disabled) return;

    const prevValue = selectEl.value;
    selectEl.selectedIndex = index;
    syncTrigger(selectEl);
    closeDropdown();

    if (selectEl.value !== prevValue) {
      selectEl.dispatchEvent(new Event('input', { bubbles: true }));
      selectEl.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }

  function renderDropdownMenu(selectEl, triggerBtn) {
    const portal = ensurePortal();
    const isMobile = window.innerWidth < 640;
    const options = Array.from(selectEl.options || []);
    const selectedIdx = selectEl.selectedIndex >= 0 ? selectEl.selectedIndex : 0;
    highlightedIndex = selectedIdx;

    portal.innerHTML = '';
    portal.classList.remove('hidden');

    if (isMobile) {
      // MOBILE: Uniform Bottom Sheet (100% seragam di Android & iOS)
      portal.innerHTML = `
        <div class="dp-sheet-backdrop fixed inset-0 bg-slate-900/50 backdrop-blur-[2px] transition-opacity"></div>
        <div class="dp-sheet-panel fixed inset-x-0 bottom-0 bg-white rounded-t-3xl shadow-2xl border-t border-slate-200 max-h-[75vh] flex flex-col animate-dp-sheet-up">
          <div class="flex flex-col items-center pt-2.5 pb-2 px-4 border-b border-slate-100 flex-shrink-0">
            <div class="w-10 h-1 rounded-full bg-slate-300 mb-2.5"></div>
            <div class="w-full flex items-center justify-between gap-2">
              <h4 class="text-sm font-extrabold text-slate-900 truncate">${escapeHtml(getDropdownTitle(selectEl))}</h4>
              <button type="button" class="dp-sheet-close w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center text-xs cursor-pointer">
                <i class="fa-solid fa-xmark"></i>
              </button>
            </div>
          </div>
          <div class="dp-options-list overflow-y-auto p-2.5 space-y-1 flex-1 scrollbar-thin" role="listbox"></div>
        </div>
      `;

      const backdrop = portal.querySelector('.dp-sheet-backdrop');
      const closeBtn = portal.querySelector('.dp-sheet-close');
      backdrop.addEventListener('click', closeDropdown);
      closeBtn.addEventListener('click', closeDropdown);
    } else {
      // DESKTOP: Floating Anchored Popover Menu
      const rect = triggerBtn.getBoundingClientRect();
      const viewportH = window.innerHeight;
      const viewportW = window.innerWidth;
      const menuMaxH = 280;
      const spaceBelow = viewportH - rect.bottom - 12;
      const spaceAbove = rect.top - 12;
      const openUpward = spaceBelow < Math.min(menuMaxH, options.length * 38 + 16) && spaceAbove > spaceBelow;

      const minW = Math.max(rect.width, 175);
      const maxW = Math.min(360, viewportW - 24);
      let left = rect.left;
      if (left + minW > viewportW - 12) {
        left = Math.max(12, viewportW - minW - 12);
      }

      const topStyle = openUpward
        ? `bottom: ${Math.max(12, viewportH - rect.top + 6)}px;`
        : `top: ${Math.min(viewportH - 60, rect.bottom + 6)}px;`;

      portal.innerHTML = `
        <div class="dp-popover-backdrop fixed inset-0"></div>
        <div class="dp-popover-panel fixed bg-white rounded-2xl shadow-xl border border-slate-200/90 overflow-hidden flex flex-col animate-dp-pop" style="${topStyle} left: ${left}px; min-width: ${minW}px; max-width: ${maxW}px; max-height: ${Math.min(menuMaxH, Math.max(160, openUpward ? spaceAbove : spaceBelow))}px;">
          <div class="dp-options-list overflow-y-auto p-1.5 space-y-0.5 flex-1 scrollbar-thin" role="listbox"></div>
        </div>
      `;

      const backdrop = portal.querySelector('.dp-popover-backdrop');
      backdrop.addEventListener('click', closeDropdown);
    }

    const listEl = portal.querySelector('.dp-options-list');
    options.forEach((opt, idx) => {
      const isSelected = idx === selectedIdx;
      const isDisabled = opt.disabled;
      const itemBtn = document.createElement('button');
      itemBtn.type = 'button';
      itemBtn.setAttribute('role', 'option');
      itemBtn.setAttribute('aria-selected', isSelected ? 'true' : 'false');
      itemBtn.dataset.optionIndex = String(idx);
      itemBtn.disabled = isDisabled;

      itemBtn.className = isMobile
        ? `w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-left text-xs flex items-center justify-between gap-2.5 transition cursor-pointer ${
            isSelected
              ? 'bg-red-50 text-[#E60012] font-extrabold border border-red-100'
              : isDisabled
                ? 'text-slate-300 cursor-not-allowed'
                : 'text-slate-700 font-semibold hover:bg-slate-50 active:bg-slate-100'
          }`
        : `w-full px-3 py-2 rounded-xl text-left text-xs flex items-center justify-between gap-2.5 transition cursor-pointer ${
            isSelected
              ? 'bg-red-50 text-[#E60012] font-extrabold'
              : isDisabled
                ? 'text-slate-300 cursor-not-allowed'
                : 'text-slate-700 font-semibold hover:bg-slate-100/80'
          }`;

      itemBtn.innerHTML = `
        <span class="truncate leading-snug">${escapeHtml(opt.textContent.trim())}</span>
        ${isSelected ? '<i class="fa-solid fa-check text-[#E60012] text-[11px] flex-shrink-0"></i>' : ''}
      `;

      itemBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        selectOptionAt(selectEl, idx);
      });

      listEl.appendChild(itemBtn);
    });

    // Scroll ke item terpilih
    const activeItem = listEl.querySelector('[aria-selected="true"]');
    if (activeItem) {
      setTimeout(() => activeItem.scrollIntoView({ block: 'nearest' }), 10);
    }
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function toggleDropdown(selectEl, triggerBtn) {
    if (selectEl.disabled) return;
    if (activeSelect === selectEl) {
      closeDropdown();
      return;
    }
    closeDropdown();
    activeSelect = selectEl;
    activeTrigger = triggerBtn;
    triggerBtn.setAttribute('aria-expanded', 'true');
    triggerBtn.classList.add('dp-select-open');
    renderDropdownMenu(selectEl, triggerBtn);
  }

  function enhanceSelect(selectEl) {
    if (!selectEl || selectEl.tagName !== 'SELECT') return;
    if (selectEl.dataset.dpSelectEnhanced === '1') {
      syncTrigger(selectEl);
      return;
    }
    if (selectEl.dataset.nativeSelect === 'true') return;

    selectEl.dataset.dpSelectEnhanced = '1';

    const isInlinePill = selectEl.classList.contains('appearance-none');
    const origClasses = (selectEl.className || '')
      .split(/\s+/)
      .filter((c) => c && c !== 'appearance-none' && c !== 'dp-native-select-hidden')
      .join(' ');

    // Sembunyikan native <select> tanpa mengganggu class 'hidden' atau inline display
    selectEl.classList.add('dp-native-select-hidden');
    selectEl.setAttribute('tabindex', '-1');
    selectEl.setAttribute('aria-hidden', 'true');

    const triggerBtn = document.createElement('button');
    triggerBtn.type = 'button';
    triggerBtn.setAttribute('aria-haspopup', 'listbox');
    triggerBtn.setAttribute('aria-expanded', 'false');
    triggerBtn.dataset.forSelect = selectEl.id || selectEl.name || '';

    if (isInlinePill) {
      triggerBtn.className = `dp-select-trigger inline-flex items-center justify-between gap-1 text-left min-w-0 ${origClasses}`;
      triggerBtn.innerHTML = `<span class="dp-select-label truncate"></span>`;
    } else {
      triggerBtn.className = `dp-select-trigger inline-flex items-center justify-between gap-2 text-left min-w-0 ${origClasses}`;
      triggerBtn.innerHTML = `
        <span class="dp-select-label truncate flex-1"></span>
        <i class="fa-solid fa-chevron-down dp-select-chevron text-[10px] text-slate-400 flex-shrink-0 transition-transform duration-150"></i>
      `;
    }

    selectEl._dpTrigger = triggerBtn;
    selectEl.insertAdjacentElement('afterend', triggerBtn);

    triggerBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      toggleDropdown(selectEl, triggerBtn);
    });

    // Jika berada di dalam pill header/toolbar yang memiliki ikon di sampingnya,
    // izinkan klik di area pill (di luar tombol) juga membuka dropdown
    if (isInlinePill && selectEl.parentElement) {
      const container = selectEl.closest('.group, .relative');
      if (container && !container.dataset.dpPillBound && container.querySelectorAll('select').length === 1) {
        container.dataset.dpPillBound = '1';
        container.style.cursor = 'pointer';
        container.addEventListener('click', (e) => {
          if (e.target === triggerBtn || triggerBtn.contains(e.target)) return;
          if (selectEl.disabled) return;
          e.preventDefault();
          toggleDropdown(selectEl, triggerBtn);
        });
      }
    }

    // Sinkron saat event change dipicu dari mana saja
    selectEl.addEventListener('change', () => syncTrigger(selectEl));

    syncTrigger(selectEl);
  }

  function enhanceAllSelects(root = document) {
    if (!root || !root.querySelectorAll) return;
    const selects = root.querySelectorAll('select:not([data-dp-select-enhanced="1"])');
    selects.forEach(enhanceSelect);
  }

  // Hook setter HTMLSelectElement.prototype.value & selectedIndex agar perubahan via JS langsung sinkron
  function installSelectPropertyHooks() {
    const valDesc = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value');
    if (valDesc && valDesc.set && valDesc.get) {
      Object.defineProperty(HTMLSelectElement.prototype, 'value', {
        configurable: true,
        get: function () {
          return valDesc.get.call(this);
        },
        set: function (v) {
          valDesc.set.call(this, v);
          if (this._dpTrigger) syncTrigger(this);
        }
      });
    }

    const idxDesc = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'selectedIndex');
    if (idxDesc && idxDesc.set && idxDesc.get) {
      Object.defineProperty(HTMLSelectElement.prototype, 'selectedIndex', {
        configurable: true,
        get: function () {
          return idxDesc.get.call(this);
        },
        set: function (v) {
          idxDesc.set.call(this, v);
          if (this._dpTrigger) syncTrigger(this);
        }
      });
    }
  }

  // Keyboard navigation & global dismiss
  document.addEventListener('keydown', (e) => {
    // 1. Jika modal app dialog aktif
    const dialogModal = document.getElementById('modal-app-dialog');
    if (dialogModal && !dialogModal.classList.contains('hidden')) {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeAppDialog(false);
      }
      return;
    }

    // 2. Jika custom dropdown aktif
    if (!activeSelect || !portalEl || portalEl.classList.contains('hidden')) return;
    const options = Array.from(activeSelect.options || []);
    if (e.key === 'Escape') {
      e.preventDefault();
      const trig = activeTrigger;
      closeDropdown();
      if (trig) trig.focus();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      highlightedIndex = Math.min(options.length - 1, highlightedIndex + 1);
      highlightMenuItem();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      highlightedIndex = Math.max(0, highlightedIndex - 1);
      highlightMenuItem();
    } else if (e.key === 'Enter' || e.key === ' ') {
      if (highlightedIndex >= 0 && highlightedIndex < options.length) {
        e.preventDefault();
        selectOptionAt(activeSelect, highlightedIndex);
      }
    }
  });

  function highlightMenuItem() {
    if (!portalEl) return;
    const items = portalEl.querySelectorAll('[role="option"]');
    items.forEach((btn, idx) => {
      if (idx === highlightedIndex) {
        btn.classList.add('ring-2', 'ring-red-200', 'bg-slate-100');
        btn.scrollIntoView({ block: 'nearest' });
      } else {
        btn.classList.remove('ring-2', 'ring-red-200', 'bg-slate-100');
      }
    });
  }

  window.addEventListener('resize', () => {
    if (activeSelect) closeDropdown();
  });

  // MutationObserver untuk auto-enhance <select> dinamis (Edit Row, Resign Review, dll.)
  // dan auto-sync perubahan <option> / disabled / hidden — dioptimasi agar skip node tabel besar
  const SKIP_OBSERVER_TAGS = new Set(['TR', 'TD', 'TH', 'TBODY', 'THEAD', 'TFOOT', 'SPAN', 'I', 'SVG', 'PATH', 'CIRCLE', 'P', 'A', 'IMG', 'BR', 'HR', 'OPTION']);

  function startObserver() {
    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.type === 'childList') {
          if (m.target && m.target.tagName === 'SELECT') {
            syncTrigger(m.target);
            if (activeSelect === m.target && activeTrigger) {
              renderDropdownMenu(m.target, activeTrigger);
            }
            continue;
          }
          // Skip mutasi di dalam TBODY / TABLE yang tidak pernah berisi <select>
          if (m.target && (m.target.tagName === 'TBODY' || m.target.tagName === 'THEAD' || m.target.tagName === 'TR')) {
            continue;
          }
          for (let i = 0; i < m.addedNodes.length; i++) {
            const node = m.addedNodes[i];
            if (node.nodeType !== 1) continue;
            if (node.tagName === 'SELECT') {
              enhanceSelect(node);
            } else if (!SKIP_OBSERVER_TAGS.has(node.tagName) && node.querySelectorAll) {
              enhanceAllSelects(node);
            }
          }
        } else if (m.type === 'attributes' && m.target && m.target.tagName === 'SELECT') {
          syncTrigger(m.target);
        }
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['disabled', 'class', 'style']
    });
  }

  function initCustomUI() {
    installSelectPropertyHooks();
    enhanceAllSelects(document);
    startObserver();
    initMobilePullToRefresh();
  }

  // ==========================================================
  // 3. MOBILE PULL-TO-REFRESH (SWIPE DOWN TO RELOAD: ANDROID & iOS)
  // ==========================================================
  function initMobilePullToRefresh() {
    if (!('ontouchstart' in window || navigator.maxTouchPoints > 0)) return;

    const THRESHOLD = 68;
    const MAX_PULL = 110;

    let ptrEl = document.getElementById('dp-ptr-indicator');
    if (!ptrEl) {
      ptrEl = document.createElement('div');
      ptrEl.id = 'dp-ptr-indicator';
      ptrEl.className = 'fixed top-0 left-1/2 -translate-x-1/2 z-[115] pointer-events-none flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/95 backdrop-blur-md border border-slate-200 shadow-lg text-xs font-bold text-slate-700 transition-opacity duration-150 opacity-0';
      ptrEl.style.transform = 'translate(-50%, -60px)';
      ptrEl.innerHTML = `
        <span class="w-6 h-6 rounded-full bg-red-50 text-[#E60012] border border-red-100 flex items-center justify-center flex-shrink-0">
          <i id="dp-ptr-icon" class="fa-solid fa-arrow-down text-[11px] transition-transform duration-150"></i>
        </span>
        <span id="dp-ptr-text" class="text-[11px] whitespace-nowrap">Tarik untuk refresh</span>
      `;
      document.body.appendChild(ptrEl);
    }

    const iconEl = ptrEl.querySelector('#dp-ptr-icon');
    const textEl = ptrEl.querySelector('#dp-ptr-text');

    let startY = 0;
    let startX = 0;
    let isTracking = false;
    let isPulling = false;
    let currentPull = 0;
    let isRefreshing = false;

    function hasActiveOverlay() {
      // Jangan aktifkan PTR jika ada modal, dropdown, atau sidebar mobile yang terbuka
      const dropdownPortal = document.getElementById('dp-dropdown-portal');
      if (dropdownPortal && !dropdownPortal.classList.contains('hidden')) return true;
      const mobileOverlay = document.getElementById('mobile-sidebar-overlay');
      if (mobileOverlay && !mobileOverlay.classList.contains('hidden')) return true;
      const openModals = document.querySelectorAll('.modal-backdrop:not(.hidden)');
      if (openModals.length > 0) return true;
      return false;
    }

    function isAtScrollTop(targetEl) {
      const mainEl = document.querySelector('main');
      if (mainEl && mainEl.scrollTop > 2) return false;

      // Pastikan container scrollable di dalam target (mis. tabel vertical scroll) juga di posisi atas
      let node = targetEl;
      while (node && node !== document.body && node !== mainEl) {
        if (node.scrollHeight > node.clientHeight + 2 && node.scrollTop > 2) {
          const ovY = window.getComputedStyle(node).overflowY;
          if (ovY === 'auto' || ovY === 'scroll') return false;
        }
        node = node.parentElement;
      }
      return true;
    }

    function resetIndicator() {
      ptrEl.style.transition = 'transform 0.22s ease, opacity 0.2s ease';
      ptrEl.style.transform = 'translate(-50%, -60px)';
      ptrEl.style.opacity = '0';
      if (iconEl) {
        iconEl.className = 'fa-solid fa-arrow-down text-[11px] transition-transform duration-150';
        iconEl.style.transform = 'rotate(0deg)';
      }
      if (textEl) textEl.textContent = 'Tarik untuk refresh';
      currentPull = 0;
      isPulling = false;
      isTracking = false;
    }

    document.addEventListener('touchstart', (e) => {
      if (isRefreshing || e.touches.length !== 1) return;
      if (hasActiveOverlay()) return;
      if (!isAtScrollTop(e.target)) return;

      startY = e.touches[0].clientY;
      startX = e.touches[0].clientX;
      isTracking = true;
      isPulling = false;
      currentPull = 0;
    }, { passive: true });

    document.addEventListener('touchmove', (e) => {
      if (!isTracking || isRefreshing || e.touches.length !== 1) return;

      const dy = e.touches[0].clientY - startY;
      const dx = e.touches[0].clientX - startX;

      // Jika user sedang menggeser ke atas atau scroll horizontal (mis. tabel), batalkan PTR
      if (!isPulling) {
        if (dy <= 8 || Math.abs(dx) > Math.abs(dy) * 0.85) {
          if (Math.abs(dy) > 10 || Math.abs(dx) > 10) isTracking = false;
          return;
        }
        if (!isAtScrollTop(e.target)) {
          isTracking = false;
          return;
        }
        isPulling = true;
      }

      if (dy <= 0) {
        resetIndicator();
        return;
      }

      // Cegah rubber-band scroll iOS saat menarik ke bawah untuk refresh
      if (e.cancelable) e.preventDefault();

      currentPull = Math.min(MAX_PULL, dy * 0.5);
      const progress = Math.min(1, currentPull / THRESHOLD);

      ptrEl.style.transition = 'none';
      ptrEl.style.opacity = String(Math.min(1, progress * 1.25));
      ptrEl.style.transform = `translate(-50%, ${Math.round(currentPull - 20)}px)`;

      if (currentPull >= THRESHOLD) {
        if (iconEl) iconEl.style.transform = 'rotate(180deg)';
        if (textEl) textEl.textContent = 'Lepaskan untuk reload';
        ptrEl.classList.add('border-red-300', 'text-[#E60012]');
      } else {
        if (iconEl) iconEl.style.transform = `rotate(${Math.round(progress * 180)}deg)`;
        if (textEl) textEl.textContent = 'Tarik untuk refresh';
        ptrEl.classList.remove('border-red-300', 'text-[#E60012]');
      }
    }, { passive: false });

    document.addEventListener('touchend', () => {
      if (!isPulling || isRefreshing) {
        isTracking = false;
        return;
      }

      if (currentPull >= THRESHOLD) {
        isRefreshing = true;
        ptrEl.style.transition = 'transform 0.2s ease, opacity 0.2s ease';
        ptrEl.style.transform = 'translate(-50%, 18px)';
        ptrEl.style.opacity = '1';
        if (iconEl) {
          iconEl.style.transform = 'none';
          iconEl.className = 'fa-solid fa-arrows-rotate fa-spin text-[11px]';
        }
        if (textEl) textEl.textContent = 'Memuat ulang...';

        // Simpan sesi aktif sementara agar tidak ter-logout saat reload
        try {
          if (typeof loggedInUser !== 'undefined' && loggedInUser) {
            sessionStorage.setItem('dperform_temp_reload_user', JSON.stringify({
              user: loggedInUser,
              sessionToken: window._dperformSessionToken || null
            }));
          }
        } catch (err) {}

        setTimeout(() => {
          window.location.reload();
        }, 280);
      } else {
        resetIndicator();
      }
    }, { passive: true });

    document.addEventListener('touchcancel', () => {
      if (!isRefreshing) resetIndicator();
    }, { passive: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCustomUI);
  } else {
    initCustomUI();
  }

  window.CustomSelectUI = {
    enhanceAll: enhanceAllSelects,
    sync: syncTrigger,
    close: closeDropdown
  };
})();
