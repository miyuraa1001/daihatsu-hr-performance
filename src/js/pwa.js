/**
 * D-PERFORM - Progressive Web App (PWA) Controller
 * Registrasi Service Worker, native install prompt (Android & Desktop),
 * serta modal panduan instalasi untuk Mobile (Android/iOS) dan Desktop.
 */

(function () {
  let deferredInstallPrompt = null;

  function isRunningStandalone() {
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      window.matchMedia('(display-mode: window-controls-overlay)').matches ||
      window.navigator.standalone === true
    );
  }

  function detectPlatform() {
    const ua = navigator.userAgent || '';
    const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isAndroid = /Android/i.test(ua);
    if (isIOS) return 'ios';
    if (isAndroid) return 'android';
    return 'desktop';
  }

  function updatePWASidebarState() {
    const btn = document.getElementById('nav-pwa-install');
    const labelEl = document.getElementById('nav-pwa-label');
    const badgeEl = document.getElementById('nav-pwa-badge');
    const modalDirectBtn = document.getElementById('btn-pwa-direct-install');
    const modalStatusEl = document.getElementById('pwa-install-status-badge');

    if (isRunningStandalone()) {
      if (labelEl) labelEl.textContent = 'Aplikasi Terpasang';
      if (badgeEl) {
        badgeEl.textContent = 'Aktif';
        badgeEl.className = 'px-1.5 py-0.5 rounded-md text-[9px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200 flex-shrink-0';
      }
      if (modalDirectBtn) modalDirectBtn.classList.add('hidden');
      if (modalStatusEl) {
        modalStatusEl.innerHTML = '<i class="fa-solid fa-circle-check text-emerald-600"></i> <span>Sudah Terpasang di Perangkat</span>';
        modalStatusEl.className = 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200';
      }
      return;
    }

    if (deferredInstallPrompt) {
      if (labelEl) labelEl.textContent = 'Download Aplikasi';
      if (badgeEl) {
        badgeEl.textContent = 'Install';
        badgeEl.className = 'px-1.5 py-0.5 rounded-md text-[9px] font-extrabold bg-[#E60012] text-white shadow-2xs flex-shrink-0';
      }
      if (modalDirectBtn) modalDirectBtn.classList.remove('hidden');
      if (modalStatusEl) {
        modalStatusEl.innerHTML = '<i class="fa-solid fa-bolt text-emerald-600"></i> <span>Siap Diinstall Langsung (1 Klik)</span>';
        modalStatusEl.className = 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200';
      }
    } else {
      if (labelEl) labelEl.textContent = 'Download Aplikasi';
      if (badgeEl) {
        badgeEl.textContent = 'PWA';
        badgeEl.className = 'px-1.5 py-0.5 rounded-md text-[9px] font-extrabold bg-red-50 text-[#E60012] border border-red-100 flex-shrink-0';
      }
      if (modalDirectBtn) modalDirectBtn.classList.add('hidden');
      if (modalStatusEl) {
        const plat = detectPlatform();
        const platLabel = plat === 'ios' ? 'Mode iOS Safari' : (plat === 'android' ? 'Mode Mobile Android' : 'Mode Desktop Browser');
        modalStatusEl.innerHTML = `<i class="fa-solid fa-mobile-screen-button text-slate-500"></i> <span>${platLabel}</span>`;
        modalStatusEl.className = 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200';
      }
    }

    if (btn) btn.classList.remove('hidden');
  }

  function switchPWAPlatformTab(platform) {
    const tabs = ['mobile', 'desktop'];
    tabs.forEach((t) => {
      const tabBtn = document.getElementById(`pwa-tab-${t}`);
      const panel = document.getElementById(`pwa-panel-${t}`);
      if (tabBtn) {
        if (t === platform) {
          tabBtn.className = 'flex-1 py-2 px-3 rounded-xl text-xs font-extrabold bg-[#E60012] text-white shadow-sm transition flex items-center justify-center gap-1.5 cursor-pointer';
        } else {
          tabBtn.className = 'flex-1 py-2 px-3 rounded-xl text-xs font-bold bg-slate-100 text-slate-600 hover:bg-slate-200 transition flex items-center justify-center gap-1.5 cursor-pointer';
        }
      }
      if (panel) {
        if (t === platform) {
          panel.classList.remove('hidden');
        } else {
          panel.classList.add('hidden');
        }
      }
    });
  }

  function openPWAInstallModal() {
    updatePWASidebarState();
    const plat = detectPlatform();
    switchPWAPlatformTab(plat === 'desktop' ? 'desktop' : 'mobile');
    const modal = document.getElementById('modal-pwa-install');
    if (modal) modal.classList.remove('hidden');
  }

  async function triggerNativePWAInstall() {
    if (!deferredInstallPrompt) {
      openPWAInstallModal();
      return;
    }

    try {
      deferredInstallPrompt.prompt();
      const choiceResult = await deferredInstallPrompt.userChoice;
      if (choiceResult && choiceResult.outcome === 'accepted') {
        if (typeof showToast === 'function') {
          showToast('Memasang aplikasi D-PERFORM ke perangkat Anda...');
        }
        deferredInstallPrompt = null;
        if (typeof closeModal === 'function') closeModal('modal-pwa-install');
      } else {
        if (typeof showToast === 'function') {
          showToast('Instalasi dibatalkan. Anda dapat memasangnya kapan saja lewat menu sidebar.');
        }
      }
      updatePWASidebarState();
    } catch (err) {
      console.warn('Gagal memicu prompt install PWA:', err);
      openPWAInstallModal();
    }
  }

  function handlePWAInstallClick() {
    if (typeof closeSidebarMobile === 'function') {
      closeSidebarMobile();
    }

    if (isRunningStandalone()) {
      if (typeof showToast === 'function') {
        showToast('Aplikasi D-PERFORM sudah terpasang dan berjalan dalam mode aplikasi.');
      }
      return;
    }

    if (deferredInstallPrompt) {
      triggerNativePWAInstall();
    } else {
      openPWAInstallModal();
    }
  }

  // Tangkap event beforeinstallprompt (Chrome / Edge Desktop & Android)
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    updatePWASidebarState();
  });

  // Tangkap event setelah berhasil terinstall
  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    updatePWASidebarState();
    if (typeof closeModal === 'function') closeModal('modal-pwa-install');
    if (typeof showToast === 'function') {
      showToast('Aplikasi D-PERFORM berhasil terpasang di perangkat Anda!');
    }
  });

  // Registrasi Service Worker
  function registerPWAServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    if (window.location.protocol !== 'https:' && !isLocalhost) return;

    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register('./sw.js', { scope: './' })
        .catch((err) => {
          console.warn('Registrasi Service Worker gagal:', err);
        });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', updatePWASidebarState);
  } else {
    updatePWASidebarState();
  }

  registerPWAServiceWorker();

  // Expose global helpers
  window.handlePWAInstallClick = handlePWAInstallClick;
  window.triggerNativePWAInstall = triggerNativePWAInstall;
  window.openPWAInstallModal = openPWAInstallModal;
  window.switchPWAPlatformTab = switchPWAPlatformTab;
})();
