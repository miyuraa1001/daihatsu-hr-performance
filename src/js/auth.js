/**
 * D-PERFORM - Authentication & Session Management
 * Login, Logout, Remember Me (Token-Based), and Session State
 */

    function togglePasswordVisibility() {
      const passInput = document.getElementById('login-password');
      const toggleIcon = document.getElementById('password-toggle-icon');
      if (!passInput || !toggleIcon) return;

      if (passInput.type === 'password') {
        passInput.type = 'text';
        toggleIcon.classList.remove('fa-regular', 'fa-eye');
        toggleIcon.classList.add('fa-solid', 'fa-eye-slash', 'text-red-500');
      } else {
        passInput.type = 'password';
        toggleIcon.classList.remove('fa-solid', 'fa-eye-slash', 'text-red-500');
        toggleIcon.classList.add('fa-regular', 'fa-eye');
      }
    }

    const AUTH_STORAGE_KEY = 'dperform_auth_session';
    const TEMP_RELOAD_SESSION_KEY = 'dperform_temp_reload_user';

    // 1. Submit Login
    async function handleLoginSubmit(e) {
      e.preventDefault();
      const userEl = document.getElementById('login-username');
      const passEl = document.getElementById('login-password');
      const btn = document.getElementById('btn-login');
      const errEl = document.getElementById('login-error-msg');
      if (!userEl || !passEl || !btn) return;

      const u = userEl.value.trim();
      const p = passEl.value.trim();

      if (!u || !p) return;
      btn.disabled = true;
      btn.innerHTML = `<i class="fa-solid fa-circle-notch animate-spin mr-1"></i> Memverifikasi...`;
      if (errEl) errEl.classList.add('hidden');

      const res = await callBackendAPI("LOGIN", { username: u, password: p });

      btn.disabled = false;
      btn.innerHTML = `<span>Masuk ke Dashboard</span> <i class="fa-solid fa-arrow-right"></i>`;

      if (res && res.success) {
        loggedInUser = res.user;
        window._dperformSessionToken = res.sessionToken || null;
        window._sessionExpiredHandled = false;

        // Bersihkan input password dari DOM segera setelah login sukses
        passEl.value = '';

        // Fitur Ingat Saya: simpan HANYA metadata user & token sesi bertanda tangan (TANPA password plaintext)
        const rememberMe = document.getElementById('remember-me')?.checked;
        if (rememberMe) {
          try {
            localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({
              user: res.user,
              username: u,
              sessionToken: res.sessionToken || null,
              remember: true,
              savedAt: new Date().toISOString()
            }));
          } catch (storageErr) {
            console.warn("Gagal menyimpan preferensi Ingat Saya ke localStorage:", storageErr);
          }
        } else {
          try {
            localStorage.removeItem(AUTH_STORAGE_KEY);
          } catch (storageErr) {}
        }

        // Simpan sesi aktif sementara di sessionStorage (untuk tahan pull-to-refresh mobile)
        try {
          sessionStorage.setItem(TEMP_RELOAD_SESSION_KEY, JSON.stringify({
            user: res.user,
            sessionToken: res.sessionToken || null
          }));
        } catch (sErr) {}

        initAuthenticatedApp();
      } else {
        if (errEl) {
          errEl.textContent = (res && res.message) || 'NPK atau Tanggal Lahir (DDMMYY) salah!';
          errEl.classList.remove('hidden');
        }
      }
    }

    function openLogoutModal() {
      const modal = document.getElementById('modal-logout');
      if (modal) modal.classList.remove('hidden');
    }

    function handleLogout() {
      openLogoutModal();
    }

    function executeLogout(silent = false) {
      if (typeof closeModal === 'function') closeModal('modal-logout');
      try {
        localStorage.removeItem(AUTH_STORAGE_KEY);
        localStorage.removeItem('dperform_cached_master_payload');
        sessionStorage.removeItem(TEMP_RELOAD_SESSION_KEY);
      } catch (e) {}

      // Bersihkan cookie sesi HttpOnly di server proxy
      if (typeof callBackendAPI === 'function') {
        callBackendAPI("LOGOUT", {}, 1).catch(() => {});
      }

      window._dperformSessionToken = null;
      window.masterFullPayload = null;
      window.fullUnscopedPayload = null;
      window._loadedAttendanceScope = null;
      loggedInUser = null;
      currentDashboardPayload = null;

      const appScreen = document.getElementById('app-screen');
      const loginScreen = document.getElementById('login-screen');
      const passInput = document.getElementById('login-password');
      const rememberCheckbox = document.getElementById('remember-me');

      if (appScreen) appScreen.classList.add('hidden');
      if (loginScreen) loginScreen.classList.remove('hidden');
      if (passInput) passInput.value = '';
      if (rememberCheckbox) rememberCheckbox.checked = false;

      if (!silent && typeof showToast === 'function') {
        showToast("Anda telah berhasil keluar dari sistem.");
      }
    }

    function handleSessionExpired(reasonMsg) {
      if (window._sessionExpiredHandled) return;
      window._sessionExpiredHandled = true;
      executeLogout(true);
      const errEl = document.getElementById('login-error-msg');
      if (errEl) {
        errEl.textContent = reasonMsg || 'Sesi login telah berakhir. Silakan masuk kembali.';
        errEl.classList.remove('hidden');
      }
      if (typeof showToast === 'function') {
        showToast("Sesi login telah berakhir. Silakan masuk kembali.", "warning");
      }
    }
    window.handleSessionExpired = handleSessionExpired;

    /**
     * Memeriksa dan memulihkan sesi login saat halaman dimuat / direload jika 'Ingat Saya' aktif
     */
    function checkAutoLogin() {
      try {
        localStorage.removeItem('dperform_km_cache');
      } catch(e) {}

      try {
        // Pulihkan sesi sementara dari Pull-to-Refresh mobile agar user tidak ter-logout
        const tempSession = sessionStorage.getItem(TEMP_RELOAD_SESSION_KEY);
        if (tempSession) {
          const parsed = JSON.parse(tempSession);
          const parsedUser = parsed && parsed.user ? parsed.user : parsed;
          const parsedToken = parsed && parsed.sessionToken ? parsed.sessionToken : null;
          if (parsedUser && parsedToken && (parsedUser.npk || parsedUser.username || parsedUser.nama)) {
            loggedInUser = parsedUser;
            window._dperformSessionToken = parsedToken;
            initAuthenticatedApp();
            return;
          }
        }
      } catch (e) {}

      try {
        const raw = localStorage.getItem(AUTH_STORAGE_KEY);
        if (!raw) return;
        const saved = JSON.parse(raw);

        // Migrasi keamanan: hapus segera field password lama jika masih tersimpan dari versi sebelumnya
        if (saved && Object.prototype.hasOwnProperty.call(saved, 'password')) {
          delete saved.password;
          try {
            if (saved.sessionToken) {
              localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(saved));
            } else {
              localStorage.removeItem(AUTH_STORAGE_KEY);
            }
          } catch (e) {}
        }

        if (saved && saved.remember) {
          const uInput = document.getElementById('login-username');
          const rCheck = document.getElementById('remember-me');
          if (uInput && saved.username) uInput.value = saved.username;
          if (rCheck) rCheck.checked = true;

          // Pulihkan sesi hanya jika memiliki token sesi server yang valid
          if (saved.user && saved.sessionToken) {
            loggedInUser = saved.user;
            window._dperformSessionToken = saved.sessionToken;
            initAuthenticatedApp();
          }
        }
      } catch (err) {
        console.warn("Gagal memulihkan sesi login otomatis:", err);
      }
    }

    // 2. Inisialisasi Tampilan Setelah Login dengan RBAC
    function initAuthenticatedApp() {
      const loginScreen = document.getElementById('login-screen');
      const appScreen = document.getElementById('app-screen');
      if (loginScreen) loginScreen.classList.add('hidden');
      if (appScreen) appScreen.classList.remove('hidden');

      const isAdmin = isUserAdmin(loggedInUser);
      const userBranchName = getUserBranchName(loggedInUser);

      const elUserName = document.getElementById('header-user-name');
      const elUserRole = document.getElementById('header-user-role');
      const elGreetTitle = document.getElementById('welcome-greeting-title');
      const elGreetSub = document.getElementById('welcome-greeting-subtitle');

      if (elUserName) elUserName.textContent = loggedInUser.nama || (isAdmin ? 'Administrator' : 'Kepala Cabang');
      if (elUserRole) elUserRole.textContent = isAdmin
        ? (loggedInUser.jabatan || 'Administrator HR & GA')
        : (loggedInUser.jabatan || `Kepala Cabang - ${userBranchName}`);

      if (elGreetTitle) elGreetTitle.textContent = `Selamat datang, ${loggedInUser.nama || (isAdmin ? 'Admin' : 'Kepala Cabang')}!`;
      if (elGreetSub) elGreetSub.textContent = isAdmin
        ? 'Akses penuh seluruh cabang wilayah DSO Lampung: Monitoring performa, impor data, dan kelola master.'
        : `Monitoring performa dan data karyawan cabang ${userBranchName}.`;

      // Kelola banner Admin
      const adminBanner = document.getElementById('admin-action-banner');
      if (adminBanner) {
        if (isAdmin) adminBanner.classList.remove('hidden');
        else adminBanner.classList.add('hidden');
      }

      // Kelola tombol upload (hanya tampil untuk Admin)
      document.querySelectorAll('.admin-only-action').forEach(el => {
        if (isAdmin) el.classList.remove('hidden');
        else el.classList.add('hidden');
      });

      if (typeof populateBranchDropdown === "function") {
        populateBranchDropdown();
      }
      if (typeof populateMonthAndYearDropdowns === "function") {
        populateMonthAndYearDropdowns();
      }

      // Render instan dari cache lokal jika ada dan sesuai scope cabang user
      try {
        const rawCache = localStorage.getItem('dperform_cached_master_payload');
        if (rawCache) {
          const cached = JSON.parse(rawCache);
          const cacheScope = cached && cached._cacheScope ? cached._cacheScope : null;
          const expectedScope = isAdmin ? 'ALL' : getUserBranchCode(loggedInUser);
          if (cached && (!cacheScope || cacheScope === expectedScope) &&
              ((cached.employeeList && cached.employeeList.length) || (cached.rawTables?.Master_Karyawan && cached.rawTables.Master_Karyawan.length))) {
            if (typeof ensureMasterStore === 'function') ensureMasterStore(cached);
            if (typeof renderAllDashboardData === 'function') {
              const activeBranchVal = isAdmin ? (document.getElementById('branch-select')?.value || 'ALL') : getUserBranchCode(loggedInUser);
              const activeMonthVal = document.getElementById('month-select')?.value || 'ALL';
              const activeYearVal = document.getElementById('year-select')?.value || 'ALL';
              renderAllDashboardData(cached, activeBranchVal, activeMonthVal, activeYearVal);
            }
          }
        }
      } catch (cacheErr) {
        console.warn("Gagal merender cache awal:", cacheErr);
      }

      if (typeof loadBackendDashboardData === "function") {
        loadBackendDashboardData(true);
      }
      if (typeof switchView === "function") {
        switchView('dashboard');
      }
    }

    // Inisialisasi saat halaman pertama kali selesai dimuat
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', checkAutoLogin);
    } else {
      checkAutoLogin();
    }
