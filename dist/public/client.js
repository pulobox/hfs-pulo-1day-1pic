// =========================================================================
// 【pulo-1day-1pic（一日一圖 1~31 日・日期對應桌布引擎 v3.0）】
// 互連配對：pulo-1day-1pic ⇄ pulo-desktop
// 四組裝置參數完全獨立（desktop / phone / tablet / tv），各自擁有獨立鍵值與儲存
// =========================================================================
(function() {
  if (window.__pulo1DayActive) return;

  function deactivateOtherWallpaperEngine() {
    if (typeof window.__puloDesktopDeactivate === 'function') {
      try {
        window.__puloDesktopDeactivate();
      } catch (e) {}
    }
  }
  deactivateOtherWallpaperEngine();

  window.__pulo1DayActive = true;
  window.__hfsWallpaperEngineInitialized = true;

  const LOCAL_OVERRIDE_KEY = 'pulo_1day_admin_preview_v2';
  const EMPTY_FOLDER_COOLDOWN_MS = 60000;
  const PAUSED_STORAGE_KEY = 'pulo_1day_paused_v1';
  const CONNECTED_DEVICES_KEY = 'pulo_1day_connected_devices_v1';
  const DEVICE_TTL_MS = 20000;
  const CLIENT_INSTANCE_ID = 'pulo1d_inst_' + Math.random().toString(36).slice(2, 10) + '_' + Date.now().toString(36);
  function getHfsPrefixUrl() {
    if (window.HFS && typeof window.HFS.prefixUrl === 'string') {
      return window.HFS.prefixUrl.replace(/\/+$/, '');
    }
    return '';
  }
  const PRESENCE_ENDPOINT = `${getHfsPrefixUrl()}/plugins/pulo-1day-1pic/presence`;
  const VALID_CATS = ['desktop', 'phone', 'tablet', 'tv'];

  function formatParamValue(val) {
    const n = Number(val);
    if (!Number.isFinite(n)) return String(val ?? '');
    return n.toFixed(2).replace(/\.0+$/, '').replace(/(\.\d*?)0+$/, '$1');
  }

  function readPersistedPausedState() {
    try {
      return localStorage.getItem(PAUSED_STORAGE_KEY) === '1';
    } catch (e) {
      return false;
    }
  }

  function writePersistedPausedState(paused) {
    try {
      if (paused) {
        localStorage.setItem(PAUSED_STORAGE_KEY, '1');
      } else {
        localStorage.removeItem(PAUSED_STORAGE_KEY);
      }
    } catch (e) {}
  }

  const DEFAULT_VALUES = {
    overlayOpacity: 0.45,
    darkModeOverlayOpacity: 0.72,
    darkModeOpacity: 0.45,
    mobileOverlayOpacity: 0.52,
    mobileDarkOverlayOpacity: 0.82,
    mobileContainerOpacity: 0.55,
    tabletOverlayOpacity: 0.48,
    tabletDarkOverlayOpacity: 0.75,
    tabletContainerOpacity: 0.48,
    tvOverlayOpacity: 0.45,
    tvDarkOverlayOpacity: 0.72,
    tvContainerOpacity: 0.45
  };

  const I18N = {
    zh: {
      btnLabel: '日影',
      btnTooltip: '日影設定',
      btnDisabledTooltip: '暫停中無法開啟日影設定',
      pauseTooltip: '暫停日影桌布',
      pauseActiveTooltip: '恢復日影桌布',
      nextDayTooltip: '切換下一日預覽',
      nextDayDisabledTooltip: '暫停中無法切換下一日',
      modalTitle: '日影',
      closeTitle: '✕',
      envMobile: '手機端',
      envTablet: '平板端',
      envTv: '電視端',
      envDesktop: '電腦端',
      baselineTag: '基準',
      connectedTag: '連線',
      activeTag: '生效中',
      previewNextDayBtn: '下一日',
      backTodayBtn: '今日',
      resetBtn: '還原',
      saveBtn: '儲存',
      savingBtn: '...',
      savedToast: '已成功寫入 HFS 3 全站設定！（各裝置重整皆生效）',
      restoredToast: '已還原為目前 HFS 後台儲存的參數',
      saveErrToast: '權限不足或儲存失敗',
      netErrToast: '儲存至伺服器時發生錯誤',
      params: {
        overlayOpacity: '有黑底主題遮罩濃度',
        darkModeOverlayOpacity: '無黑底主題黑紗濃度',
        darkModeOpacity: '無黑底面板暗化濃度',
        mobileOverlayOpacity: '有黑底主題遮罩濃度',
        mobileDarkOverlayOpacity: '無黑底強效黑紗濃度',
        mobileContainerOpacity: '無黑底面板暗化濃度',
        tabletOverlayOpacity: '有黑底主題遮罩濃度',
        tabletDarkOverlayOpacity: '無黑底主題黑紗濃度',
        tabletContainerOpacity: '無黑底面板暗化濃度',
        tvOverlayOpacity: '有黑底主題遮罩濃度',
        tvDarkOverlayOpacity: '無黑底主題黑紗濃度',
        tvContainerOpacity: '無黑底面板暗化濃度'
      }
    },
    en: {
      btnLabel: 'Daily',
      btnTooltip: 'Daily Wallpaper Settings',
      btnDisabledTooltip: 'Paused',
      pauseTooltip: 'Pause Wallpaper',
      pauseActiveTooltip: 'Resume Wallpaper',
      nextDayTooltip: 'Preview Next Day',
      nextDayDisabledTooltip: 'Paused',
      modalTitle: 'One-Pic-Per-Day Settings',
      closeTitle: '✕',
      envMobile: 'Mobile',
      envTablet: 'Tablet',
      envTv: 'TV',
      envDesktop: 'Desktop',
      baselineTag: 'Baseline',
      connectedTag: 'Connected',
      activeTag: 'Active',
      previewNextDayBtn: 'Next',
      backTodayBtn: 'Today',
      resetBtn: 'Reset',
      saveBtn: 'Save',
      savingBtn: '...',
      savedToast: 'Saved to HFS 3 global settings! (Reload on devices to apply)',
      restoredToast: 'Restored to saved HFS server settings',
      saveErrToast: 'Permission denied or save failed',
      netErrToast: 'Error saving settings to server',
      params: {
        overlayOpacity: 'Native Dark Overlay',
        darkModeOverlayOpacity: 'Auto Dark Overlay',
        darkModeOpacity: 'Panel Dimming',
        mobileOverlayOpacity: 'Native Dark Overlay',
        mobileDarkOverlayOpacity: 'Auto Dark Overlay',
        mobileContainerOpacity: 'Panel Dimming',
        tabletOverlayOpacity: 'Native Dark Overlay',
        tabletDarkOverlayOpacity: 'Auto Dark Overlay',
        tabletContainerOpacity: 'Panel Dimming',
        tvOverlayOpacity: 'Native Dark Overlay',
        tvDarkOverlayOpacity: 'Auto Dark Overlay',
        tvContainerOpacity: 'Panel Dimming'
      }
    }
  };

  function normalizeLangTag(raw) {
    const lower = String(raw || '').trim().toLowerCase();
    if (!lower) return null;
    if (lower.startsWith('zh')) return 'zh';
    if (lower.startsWith('en')) return 'en';
    return null;
  }

  function detectCurrentLang() {
    if (window.HFS && window.HFS.state && window.HFS.state.lang) {
      const fromState = normalizeLangTag(window.HFS.state.lang);
      if (fromState) return fromState;
    }

    if (document.documentElement && document.documentElement.lang) {
      const fromHtml = normalizeLangTag(document.documentElement.lang);
      if (fromHtml) return fromHtml;
    }

    try {
      const rawSettings = localStorage.getItem('hfs_settings');
      if (rawSettings) {
        const parsed = JSON.parse(rawSettings);
        if (parsed && typeof parsed === 'object') {
          const fromCfg = normalizeLangTag(parsed.lang || parsed.locale || parsed.language);
          if (fromCfg) return fromCfg;
          if (parsed.disableTranslation === true) return 'en';
        }
      }
    } catch (e) {}

    if (window.HFS && typeof window.HFS.t === 'function') {
      try {
        const probeOptions = String(window.HFS.t('Options', 'Options') || '').trim();
        const probeLogin = String(window.HFS.t('Login', 'Login') || '').trim();
        if (/[一-龥]/.test(probeOptions) || /[一-龥]/.test(probeLogin)) {
          return 'zh';
        }
        if (/^(Options|Login|Logout|Upload|Search)$/i.test(probeOptions) || /^(Options|Login|Logout|Upload|Search)$/i.test(probeLogin)) {
          return 'en';
        }
      } catch (e) {}
    }

    const visibleText = Array.from(document.querySelectorAll('header, nav, [role="banner"], [role="navigation"], button, a, label, h1, h2, h3, p, span'))
      .filter(el => {
        if (!el || !el.isConnected) return false;
        if (el.closest('#pulo-menubar-group, #pulo-settings-backdrop')) return false;
        if (el.children && el.children.length > 8) return false;
        const style = window.getComputedStyle(el);
        if (style.display === 'none' || style.visibility === 'hidden') return false;
        const rect = el.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0 && rect.top < window.innerHeight * 0.65;
      })
      .map(el => (el.textContent || '').trim())
      .filter(t => t.length > 0 && t.length <= 160)
      .join(' ');

    if (/\b\d+\s+files?\b|\b\d+\s+folders?\b|\b(Options|Login|Logout|Upload|Search)\b/i.test(visibleText)) {
      return 'en';
    }
    if (/\d+\s*個檔案|\d+\s*個資料夾|(選項|登入|登出|上傳|搜尋)/.test(visibleText)) {
      return 'zh';
    }

    const fromNav = normalizeLangTag(navigator.language || navigator.userLanguage || '');
    return fromNav || 'zh';
  }

  let currentLang = detectCurrentLang();
  const t = () => I18N[currentLang] || I18N.en;

  let latestServerOverrides = {};
  let pluginSwitchSignature = null;
  let configSignature = null;
  let pluginWatchTimer = null;
  let isPluginReloading = false;
  let pendingRemoteConfig = null;

  let remoteConnectedDevices = [];
  let isSettingsModalOpening = false;
  let lastRenderedStateKey = '';

  const imageCache = new Map();
  let currentDisplayedDay = -1;
  let activeRequestedDay = -1;
  let previewDayOverride = null;
  let isTransitioning = false;
  let pendingDayRequest = null;
  let activeLayer = 0;
  let resizeTimer = null;
  let midnightCheckTimer = null;
  let deviceHeartbeatTimer = null;
  let themeObserver = null;
  let isMeasuringTheme = false;
  let wallpaperSystemStarted = false;
  let noAvailableImagesUntil = 0;

  function getServerPluginConfig() {
    const baseCfg = (window.HFS && typeof window.HFS.getPluginConfig === 'function')
      ? (window.HFS.getPluginConfig() || {})
      : (window.PULO_1DAY_CONFIG || {});
    return {
      ...baseCfg,
      ...latestServerOverrides
    };
  }

  let verifiedAdminFromBackend = Boolean(getServerPluginConfig().isAdmin);
  let verifiedAdminUsername = String(getServerPluginConfig().adminUsername || '').trim();

  function getCurrentUsername() {
    if (window.HFS && window.HFS.state && window.HFS.state.username) {
      return String(window.HFS.state.username).trim();
    }
    return verifiedAdminUsername;
  }

  function hasLoggedInUser() {
    if (window.HFS && window.HFS.state) {
      return Boolean(window.HFS.state.username);
    }
    return false;
  }

  function hasAdminPermission() {
    if (window.HFS && window.HFS.state && 'username' in window.HFS.state && !window.HFS.state.username) {
      return false;
    }
    return Boolean(verifiedAdminFromBackend && (hasLoggedInUser() || verifiedAdminUsername));
  }

  function readAdminPreviewOverrides() {
    if (!hasAdminPermission()) return {};
    try {
      const raw = localStorage.getItem(LOCAL_OVERRIDE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch (e) {}
    return {};
  }

  function writeAdminPreviewOverrides(obj) {
    if (!hasAdminPermission()) return;
    try {
      localStorage.setItem(LOCAL_OVERRIDE_KEY, JSON.stringify(obj));
    } catch (e) {}
  }

  function clearAdminPreviewOverrides() {
    try {
      localStorage.removeItem(LOCAL_OVERRIDE_KEY);
    } catch (e) {}
  }

  function readMergedConfig() {
    const latestServerCfg = getServerPluginConfig();
    if (!hasAdminPermission()) {
      clearAdminPreviewOverrides();
      return {
        ...DEFAULT_VALUES,
        ...latestServerCfg
      };
    }
    return {
      ...DEFAULT_VALUES,
      ...latestServerCfg,
      ...readAdminPreviewOverrides()
    };
  }

  const getNum = (val, fallback) => {
    if (val === undefined || val === null || val === '') return fallback;
    const n = Number(val);
    return Number.isFinite(n) ? n : fallback;
  };

  const detectDeviceCategory = () => {
    const vw = window.innerWidth || document.documentElement.clientWidth || 1280;
    const vh = window.innerHeight || document.documentElement.clientHeight || 800;
    const sw = (window.screen && window.screen.width) || vw;
    const sh = (window.screen && window.screen.height) || vh;
    const maxScreenSide = Math.max(sw, sh);
    const maxViewportSide = Math.max(vw, vh);
    const ua = navigator.userAgent || '';

    const isSmartTvUa = /SmartTV|Tizen|Web0S|WebOS|BRAVIA|GoogleTV|Android TV|AppleTV|Roku|HbbTV|NetCast|AFT[A-Z0-9]+|CrKey/i.test(ua);
    const uaDataMobile = navigator.userAgentData && typeof navigator.userAgentData.mobile === 'boolean'
      ? navigator.userAgentData.mobile
      : null;

    const isPhoneUa = /iPhone|iPod|Android.*Mobile|Windows Phone|BlackBerry|Opera Mini/i.test(ua);
    const isIPadUa = /iPad/i.test(ua) || (/Macintosh/i.test(ua) && (navigator.maxTouchPoints || 0) > 1);
    const isAndroidTabletUa = /Android/i.test(ua) && !/Mobile/i.test(ua);
    const hasTouch = (navigator.maxTouchPoints && navigator.maxTouchPoints > 0) || ('ontouchstart' in window);
    const isCoarsePointer = typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;

    if (isSmartTvUa) return 'tv';
    if (uaDataMobile === true || isPhoneUa) {
      return 'phone';
    }
    if (isIPadUa || isAndroidTabletUa) {
      return 'tablet';
    }
    if ((hasTouch || isCoarsePointer) && uaDataMobile === false && maxScreenSide <= 1440 && maxViewportSide <= 1440) {
      return 'tablet';
    }
    return 'desktop';
  };

  const isMobileDevice = () => detectDeviceCategory() === 'phone';
  let lastMobileState = isMobileDevice();

  const shouldRotatePortraitImage = () => {
    if (isMobileDevice()) return false;
    const w = window.innerWidth || document.documentElement.clientWidth || 0;
    const h = window.innerHeight || document.documentElement.clientHeight || 0;
    return w >= h;
  };

  function getActiveDeviceProfile(cfg) {
    const cat = detectDeviceCategory();
    if (cat === 'phone') {
      return {
        category: 'phone',
        nativeOverlay: getNum(cfg.mobileOverlayOpacity, DEFAULT_VALUES.mobileOverlayOpacity),
        autoDarkOverlay: getNum(cfg.mobileDarkOverlayOpacity, DEFAULT_VALUES.mobileDarkOverlayOpacity),
        autoDarkPanel: getNum(cfg.mobileContainerOpacity, DEFAULT_VALUES.mobileContainerOpacity)
      };
    }
    if (cat === 'tablet') {
      return {
        category: 'tablet',
        nativeOverlay: getNum(cfg.tabletOverlayOpacity, DEFAULT_VALUES.tabletOverlayOpacity),
        autoDarkOverlay: getNum(cfg.tabletDarkOverlayOpacity, DEFAULT_VALUES.tabletDarkOverlayOpacity),
        autoDarkPanel: getNum(cfg.tabletContainerOpacity, DEFAULT_VALUES.tabletContainerOpacity)
      };
    }
    if (cat === 'tv') {
      return {
        category: 'tv',
        nativeOverlay: getNum(cfg.tvOverlayOpacity, DEFAULT_VALUES.tvOverlayOpacity),
        autoDarkOverlay: getNum(cfg.tvDarkOverlayOpacity, DEFAULT_VALUES.tvDarkOverlayOpacity),
        autoDarkPanel: getNum(cfg.tvContainerOpacity, DEFAULT_VALUES.tvContainerOpacity)
      };
    }
    return {
      category: 'desktop',
      nativeOverlay: getNum(cfg.overlayOpacity, DEFAULT_VALUES.overlayOpacity),
      autoDarkOverlay: getNum(cfg.darkModeOverlayOpacity, DEFAULT_VALUES.darkModeOverlayOpacity),
      autoDarkPanel: getNum(cfg.darkModeOpacity, DEFAULT_VALUES.darkModeOpacity)
    };
  }

  let hfsCfg = readMergedConfig();
  function resolvePluginFolderUrl(rawFolder) {
    const prefix = getHfsPrefixUrl();
    const base = rawFolder || '/~/plugins/pulo-1day-1pic/images/';
    if (prefix && base.startsWith('/') && !base.startsWith(prefix + '/')) {
      return prefix + base;
    }
    return base;
  }
  let folder = resolvePluginFolderUrl(hfsCfg.folder);
  let ext = hfsCfg.ext || '.webp';

  function readConnectedDevicesMap() {
    try {
      const raw = localStorage.getItem(CONNECTED_DEVICES_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch (e) {}
    return {};
  }

  function writeConnectedDevicesMap(map) {
    try {
      localStorage.setItem(CONNECTED_DEVICES_KEY, JSON.stringify(map));
    } catch (e) {}
  }

  function buildUsersByCategoryMap(connectedDevices) {
    const usersByCat = {
      desktop: [],
      phone: [],
      tablet: [],
      tv: []
    };
    if (!Array.isArray(connectedDevices)) return usersByCat;

    for (const dev of connectedDevices) {
      if (!dev || !VALID_CATS.includes(dev.category)) continue;
      const uname = String(dev.username || '').trim();
      if (uname && !usersByCat[dev.category].includes(uname)) {
        usersByCat[dev.category].push(uname);
      }
    }
    return usersByCat;
  }

  function formatDeviceBadge(dict, cat, usersByCat) {
    const deviceLabelMap = {
      phone: dict.envMobile,
      tablet: dict.envTablet,
      tv: dict.envTv,
      desktop: dict.envDesktop
    };
    const baseDeviceName = deviceLabelMap[cat] || dict.envDesktop;
    const users = (usersByCat && Array.isArray(usersByCat[cat])) ? usersByCat[cat] : [];
    if (users.length > 0) {
      return `${users.join(', ')} · ${baseDeviceName}`;
    }
    return baseDeviceName;
  }

  function buildPresenceChipsHtml(dict, connectedCategories, connectedDevices) {
    const usersByCat = buildUsersByCategoryMap(connectedDevices);
    const orderedCats = [];
    for (const cat of ['desktop', 'phone', 'tablet', 'tv']) {
      if (connectedCategories.includes(cat)) {
        orderedCats.push(cat);
      }
    }
    return orderedCats.map(cat => {
      const isBaseline = cat === 'desktop';
      const chipText = formatDeviceBadge(dict, cat, usersByCat);
      return `<span class="pulo-presence-chip ${isBaseline ? 'is-baseline' : 'is-remote'}"><span class="pulo-presence-dot"></span><span>${chipText}</span></span>`;
    }).join('');
  }

  function buildConnectedStateSignature(categories, devices) {
    const catPart = categories.slice().sort().join(',');
    const devPart = devices
      .map(d => `${d.category}:${d.username || ''}`)
      .sort()
      .join(',');
    return `${catPart}||${devPart}`;
  }

  function refreshSettingsModalContent() {
    if (!window.__pulo1DayActive || !hasAdminPermission()) return;
    const backdrop = document.getElementById('pulo-settings-backdrop');
    if (!backdrop) return;
    const { categories: connectedCategories, devices: connectedDevices } = getActiveConnectedState();
    const nextKey = `${currentLang}::${buildConnectedStateSignature(connectedCategories, connectedDevices)}`;
    if (nextKey === lastRenderedStateKey) return;
    lastRenderedStateKey = nextKey;

    const dict = t();
    const usersByCat = buildUsersByCategoryMap(connectedDevices);

    const modalTitleEl = backdrop.querySelector('.pulo-modal-title');
    if (modalTitleEl && modalTitleEl.textContent !== dict.modalTitle) {
      modalTitleEl.textContent = dict.modalTitle;
    }

    const closeBtnEl = backdrop.querySelector('.pulo-modal-close');
    if (closeBtnEl && closeBtnEl.title !== dict.closeTitle) {
      closeBtnEl.title = dict.closeTitle;
    }

    const envSpan = backdrop.querySelector('#pulo-modal-env-text');
    if (envSpan) {
      envSpan.innerHTML = buildPresenceChipsHtml(dict, connectedCategories, connectedDevices);
    }

    const groupHeaders = Array.from(backdrop.querySelectorAll('.pulo-group-header'));
    groupHeaders.forEach(gh => {
      const cat = gh.getAttribute('data-device-group');
      const titleSpan = gh.querySelector('.pulo-group-title');
      const roleTag = gh.querySelector('.pulo-group-role');
      if (cat && titleSpan) {
        titleSpan.textContent = formatDeviceBadge(dict, cat, usersByCat);
      }
      if (cat && roleTag) {
        roleTag.textContent = cat === 'desktop' ? dict.baselineTag : dict.connectedTag;
      }
    });

    const fieldRows = Array.from(backdrop.querySelectorAll('.pulo-field-row'));
    fieldRows.forEach(row => {
      const paramKey = row.getAttribute('data-param-key');
      if (!paramKey) return;
      const titleNode = row.querySelector('.pulo-param-title-text');
      if (titleNode) {
        titleNode.textContent = dict.params[paramKey] || paramKey;
      }
      const activeTag = row.querySelector('.pulo-active-tag');
      if (activeTag) {
        activeTag.textContent = dict.activeTag;
      }
    });

    const nextDayBtn = backdrop.querySelector('#pulo-modal-next-day-btn');
    if (nextDayBtn) nextDayBtn.textContent = dict.previewNextDayBtn;
    const backTodayBtn = backdrop.querySelector('#pulo-modal-today-btn');
    if (backTodayBtn) backTodayBtn.textContent = dict.backTodayBtn;
    const resetBtn = backdrop.querySelector('#pulo-modal-reset-btn');
    if (resetBtn) resetBtn.textContent = dict.resetBtn;
    const saveServerBtn = backdrop.querySelector('#pulo-modal-save-btn');
    if (saveServerBtn && !saveServerBtn.disabled) saveServerBtn.textContent = dict.saveBtn;
  }

  function applyPresenceResponse(data) {
    if (!hasAdminPermission() || !data || !data.ok) {
      remoteConnectedDevices = [];
      return null;
    }
    const prevSig = JSON.stringify(remoteConnectedDevices);
    const nextDevices = [];
    const seen = new Set();

    if (Array.isArray(data.devices) && data.devices.length > 0) {
      for (const item of data.devices) {
        if (!item || !VALID_CATS.includes(item.category)) continue;
        const uname = String(item.username || '').trim();
        const key = `${uname}::${item.category}`;
        if (!seen.has(key)) {
          seen.add(key);
          nextDevices.push({ username: uname, category: item.category });
        }
      }
    } else if (Array.isArray(data.categories)) {
      for (const cat of data.categories) {
        if (!VALID_CATS.includes(cat)) continue;
        const key = `::${cat}`;
        if (!seen.has(key)) {
          seen.add(key);
          nextDevices.push({ username: '', category: cat });
        }
      }
    }

    remoteConnectedDevices = nextDevices;
    const nextSig = JSON.stringify(remoteConnectedDevices);
    if (prevSig !== nextSig && document.getElementById('pulo-settings-backdrop') && !isSettingsModalOpening) {
      refreshSettingsModalContent();
    }
    return remoteConnectedDevices;
  }

  function syncRemotePresence(action = 'heartbeat') {
    if (!hasAdminPermission()) {
      remoteConnectedDevices = [];
      return Promise.resolve(null);
    }
    const cat = detectDeviceCategory();
    const payload = {
      action,
      clientId: CLIENT_INSTANCE_ID,
      category: cat
    };

    if (window.HFS && typeof window.HFS.customRestCall === 'function') {
      return Promise.resolve(window.HFS.customRestCall('presence', payload))
        .then(data => applyPresenceResponse(data))
        .catch(() => null);
    }

    if (typeof fetch !== 'function') return Promise.resolve(null);
    const params = new URLSearchParams({
      action,
      clientId: CLIENT_INSTANCE_ID,
      category: cat,
      _: String(Date.now())
    });
    return fetch(`${PRESENCE_ENDPOINT}?${params.toString()}`, {
      method: 'GET',
      cache: 'no-store',
      credentials: 'same-origin'
    })
      .then(res => (res && res.ok ? res.json() : null))
      .then(data => applyPresenceResponse(data))
      .catch(() => null);
  }

  function reportCurrentDeviceConnection() {
    if (!window.__pulo1DayActive || document.hidden) return;
    if (!hasAdminPermission()) {
      const map = readConnectedDevicesMap();
      if (map[CLIENT_INSTANCE_ID]) {
        delete map[CLIENT_INSTANCE_ID];
        writeConnectedDevicesMap(map);
      }
      remoteConnectedDevices = [];
      return;
    }

    const now = Date.now();
    const cat = detectDeviceCategory();
    const uname = getCurrentUsername();
    const map = readConnectedDevicesMap();

    for (const id of Object.keys(map)) {
      const entry = map[id];
      if (!entry || typeof entry.lastSeen !== 'number' || (now - entry.lastSeen) > DEVICE_TTL_MS) {
        delete map[id];
      }
    }

    map[CLIENT_INSTANCE_ID] = {
      category: cat,
      username: uname,
      lastSeen: now
    };
    writeConnectedDevicesMap(map);
    syncRemotePresence('heartbeat');
  }

  function removeCurrentDeviceConnection() {
    const map = readConnectedDevicesMap();
    if (map[CLIENT_INSTANCE_ID]) {
      delete map[CLIENT_INSTANCE_ID];
      writeConnectedDevicesMap(map);
    }
    remoteConnectedDevices = [];
    try {
      const cat = detectDeviceCategory();
      const payload = {
        action: 'leave',
        clientId: CLIENT_INSTANCE_ID,
        category: cat
      };
      if (window.HFS && typeof window.HFS.customRestCall === 'function') {
        Promise.resolve(window.HFS.customRestCall('presence', payload)).catch(() => {});
      } else {
        const url = `${PRESENCE_ENDPOINT}?action=leave&clientId=${encodeURIComponent(CLIENT_INSTANCE_ID)}&category=${encodeURIComponent(cat)}`;
        if (navigator && typeof navigator.sendBeacon === 'function') {
          navigator.sendBeacon(url);
        } else if (typeof fetch === 'function') {
          fetch(url, { method: 'GET', keepalive: true }).catch(() => {});
        }
      }
    } catch (e) {}
  }

  function getActiveConnectedState() {
    const categories = new Set(['desktop']);
    const devices = [];
    const seen = new Set();

    const addDevice = (category, username) => {
      if (!category || !VALID_CATS.includes(category)) return;
      categories.add(category);
      const uname = String(username || '').trim();
      const key = `${uname}::${category}`;
      if (!seen.has(key)) {
        seen.add(key);
        devices.push({ category, username: uname });
      }
    };

    if (!hasAdminPermission()) {
      return {
        categories: Array.from(categories),
        devices
      };
    }

    const now = Date.now();
    const currentCat = detectDeviceCategory();
    const currentUser = getCurrentUsername();
    const map = readConnectedDevicesMap();

    if (currentCat) {
      addDevice(currentCat, currentUser);
    }

    for (const dev of remoteConnectedDevices) {
      if (dev && dev.category) {
        addDevice(dev.category, dev.username);
      }
    }

    for (const id of Object.keys(map)) {
      const entry = map[id];
      if (entry && typeof entry.lastSeen === 'number' && (now - entry.lastSeen) <= DEVICE_TTL_MS && entry.category) {
        addDevice(entry.category, entry.username);
      }
    }

    return {
      categories: Array.from(categories),
      devices
    };
  }

  let layer1 = null;
  let layer2 = null;
  let overlayEl = null;
  let hasNativeDarkTheme = false;
  let isWallpaperPaused = readPersistedPausedState();

  if (isWallpaperPaused) {
    document.documentElement.classList.add('pulo-paused-mode');
  }

  function clearCustomContainerInlineStyles() {
    document.querySelectorAll('#root, .app, main').forEach(el => {
      el.style.removeProperty('background-color');
    });
  }

  function applyDirectVisualStyles() {
    if (!window.__pulo1DayActive || isWallpaperPaused) return;
    const profile = getActiveDeviceProfile(hfsCfg);
    const isAutoDark = !hasNativeDarkTheme;

    const activeOverlayAlpha = isAutoDark ? profile.autoDarkOverlay : profile.nativeOverlay;
    const activeContainerAlpha = isAutoDark ? profile.autoDarkPanel : 0;

    if (overlayEl) {
      overlayEl.style.removeProperty('opacity');
      overlayEl.style.setProperty('background-color', `rgba(0, 0, 0, ${activeOverlayAlpha})`, 'important');
    }

    const containers = document.querySelectorAll('#root, .app, main');
    containers.forEach(el => {
      if (isAutoDark && activeContainerAlpha > 0) {
        el.style.setProperty('background-color', `rgba(0, 0, 0, ${activeContainerAlpha})`, 'important');
      } else {
        el.style.removeProperty('background-color');
      }
    });
  }

  let pauseCleanupTimer = null;

  function setWallpaperPausedState(paused) {
    isWallpaperPaused = Boolean(paused);
    writePersistedPausedState(isWallpaperPaused);

    const htmlEl = document.documentElement;
    if (pauseCleanupTimer) {
      clearTimeout(pauseCleanupTimer);
      pauseCleanupTimer = null;
    }

    if (isWallpaperPaused) {
      closeSettingsModal();
      const currentEl = activeLayer === 0 ? layer1 : layer2;
      if (layer1) layer1.style.opacity = '0';
      if (layer2) layer2.style.opacity = '0';
      if (currentEl) {
        currentEl.style.transform = 'scale(1.03)';
      }
      if (overlayEl) {
        overlayEl.style.removeProperty('opacity');
        overlayEl.style.setProperty('background-color', 'rgba(0, 0, 0, 0)', 'important');
      }

      htmlEl.classList.add('pulo-paused-mode');

      pauseCleanupTimer = setTimeout(() => {
        if (!window.__pulo1DayActive || !isWallpaperPaused) return;
        htmlEl.classList.remove('hfs-custom-dark-mode');
        if (overlayEl) {
          overlayEl.style.removeProperty('background-color');
          overlayEl.style.setProperty('opacity', '0', 'important');
        }
        clearCustomContainerInlineStyles();
      }, 2500);
    } else {
      htmlEl.classList.remove('pulo-paused-mode');
      if (overlayEl) {
        overlayEl.style.removeProperty('opacity');
      }
      autoMeasureThemeExposure();

      const currentEl = activeLayer === 0 ? layer1 : layer2;
      if (currentEl && currentDisplayedDay !== -1) {
        currentEl.style.transition = 'none';
        currentEl.style.opacity = '0';
        currentEl.style.transform = 'scale(1.08)';
        void currentEl.offsetWidth;

        currentEl.style.transition = '';
        currentEl.style.opacity = '1';
        currentEl.style.transform = 'scale(1)';
      } else if (currentDisplayedDay === -1) {
        switchToDayWallpaper(previewDayOverride !== null ? previewDayOverride : getTodayDayOfMonth(), true, true);
      }
    }
    syncMenuBarButton();
  }

  function syncConfigFromHfs(reMeasure = false) {
    if (!window.__pulo1DayActive) return;
    hfsCfg = readMergedConfig();
    if (hfsCfg.folder) folder = resolvePluginFolderUrl(hfsCfg.folder);
    if (hfsCfg.ext) ext = hfsCfg.ext;

    const profile = getActiveDeviceProfile(hfsCfg);
    const rootStyle = document.documentElement.style;
    rootStyle.setProperty('--pulo-overlay-opacity', String(profile.nativeOverlay));
    rootStyle.setProperty('--pulo-dark-overlay-opacity', String(profile.autoDarkOverlay));
    rootStyle.setProperty('--pulo-dark-opacity', String(profile.autoDarkPanel));

    if (isWallpaperPaused) return;

    if (reMeasure) {
      autoMeasureThemeExposure();
    } else {
      applyDirectVisualStyles();
    }
  }

  syncConfigFromHfs(false);

  function getTodayDayOfMonth() {
    return new Date().getDate();
  }

  function parseRgbaColor(colorStr) {
    if (!colorStr || colorStr === 'transparent') return { r: 0, g: 0, b: 0, a: 0 };
    const match = colorStr.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/i);
    if (!match) return { r: 0, g: 0, b: 0, a: 0 };
    return {
      r: parseFloat(match[1]),
      g: parseFloat(match[2]),
      b: parseFloat(match[3]),
      a: match[4] !== undefined ? parseFloat(match[4]) : 1
    };
  }

  function autoMeasureThemeExposure() {
    if (!window.__pulo1DayActive || isWallpaperPaused || isMeasuringTheme) return;
    isMeasuringTheme = true;

    try {
      const htmlEl = document.documentElement;
      const wasDark = htmlEl.classList.contains('hfs-custom-dark-mode');

      if (wasDark) {
        htmlEl.classList.remove('hfs-custom-dark-mode');
      }

      clearCustomContainerInlineStyles();

      const selectors = ['#root', '.app', 'main', '#app', '[role="main"]', 'body'];
      let detectedNativeDark = false;
      const currentPanelAlpha = getActiveDeviceProfile(hfsCfg).autoDarkPanel;

      for (const sel of selectors) {
        const el = document.querySelector(sel);
        if (!el) continue;

        const rect = el.getBoundingClientRect();
        if (rect.width < 100 || rect.height < 100) continue;

        const style = window.getComputedStyle(el);
        const { r, g, b, a } = parseRgbaColor(style.backgroundColor);

        const isScriptDefaultBodyBlack = (el === document.body && r === 0 && g === 0 && b === 0 && a === 1);
        const isOurCustomContainerDark = (r === 0 && g === 0 && b === 0 && Math.abs(a - currentPanelAlpha) < 0.02);

        if (a >= 0.45 && !isScriptDefaultBodyBlack && !isOurCustomContainerDark) {
          const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
          if (luminance < 100) {
            detectedNativeDark = true;
          }
          break;
        }
      }

      hasNativeDarkTheme = detectedNativeDark;

      if (!detectedNativeDark) {
        htmlEl.classList.add('hfs-custom-dark-mode');
      }

      applyDirectVisualStyles();
    } finally {
      setTimeout(() => {
        isMeasuringTheme = false;
      }, 50);
    }
  }

  function startThemeExposureObserver() {
    if (themeObserver || !window.__pulo1DayActive) return;
    let debounceTimer = null;

    themeObserver = new MutationObserver(() => {
      if (!window.__pulo1DayActive || isWallpaperPaused || isMeasuringTheme) return;
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(autoMeasureThemeExposure, 200);
    });

    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-theme', 'style']
    });

    if (document.head) {
      themeObserver.observe(document.head, {
        childList: true,
        subtree: true
      });
    }

    if (document.body) {
      themeObserver.observe(document.body, {
        attributes: true,
        attributeFilter: ['class', 'data-theme', 'style']
      });
    }
  }

  function initLayers() {
    if (!window.__pulo1DayActive) return;
    if (layer1 && layer2) return;
    if (!document.body) return;

    syncConfigFromHfs(false);

    layer1 = document.createElement('div');
    layer2 = document.createElement('div');
    layer1.className = 'bg-layer';
    layer2.className = 'bg-layer';
    layer1.id = 'bg-layer-1';

    overlayEl = document.createElement('div');
    overlayEl.className = 'bg-overlay';

    document.body.appendChild(layer1);
    document.body.appendChild(layer2);
    document.body.appendChild(overlayEl);

    if (isWallpaperPaused) {
      document.documentElement.classList.add('pulo-paused-mode');
      document.documentElement.classList.remove('hfs-custom-dark-mode');
      overlayEl.style.setProperty('opacity', '0', 'important');
    } else {
      autoMeasureThemeExposure();
    }
    startThemeExposureObserver();
  }

  function createRotatedImageBlobUrl(img) {
    return new Promise((resolve) => {
      if (!img || !img.naturalWidth || !img.naturalHeight) {
        resolve(null);
        return;
      }
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalHeight;
        canvas.height = img.naturalWidth;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.translate(canvas.width, 0);
        ctx.rotate(Math.PI / 2);
        ctx.drawImage(img, 0, 0);

        canvas.toBlob((blob) => {
          if (blob) {
            resolve(URL.createObjectURL(blob));
          } else {
            try {
              canvas.toBlob((pngBlob) => {
                resolve(pngBlob ? URL.createObjectURL(pngBlob) : null);
              }, 'image/png');
            } catch (e2) {
              resolve(null);
            }
          }
        }, 'image/webp', 0.92);
      } catch (e) {
        resolve(null);
      }
    });
  }

  function trimMemoryCache(keepDay) {
    let guard = 0;
    const maxIterations = imageCache.size + 2;
    while (imageCache.size > 4 && guard < maxIterations) {
      guard++;
      const oldestKey = imageCache.keys().next().value;
      if (oldestKey === undefined) break;
      if (oldestKey !== keepDay) {
        const oldItem = imageCache.get(oldestKey);
        if (oldItem && oldItem.rotatedBlobUrl) {
          URL.revokeObjectURL(oldItem.rotatedBlobUrl);
        }
        imageCache.delete(oldestKey);
      } else {
        const currentItem = imageCache.get(oldestKey);
        imageCache.delete(oldestKey);
        imageCache.set(oldestKey, currentItem);
      }
    }
  }

  function getOrLoadDayImage(dayNum) {
    if (imageCache.has(dayNum)) {
      const cached = imageCache.get(dayNum);
      return Promise.resolve({ ...cached, success: true });
    }

    return new Promise((resolve) => {
      const imgUrl = `${folder}${dayNum}${ext}`;
      const img = new Image();

      img.onload = async function() {
        const isPortrait = img.naturalHeight > img.naturalWidth;
        const allowRotate = shouldRotatePortraitImage();
        let rotatedBlobUrl = null;

        if (allowRotate && isPortrait) {
          try {
            rotatedBlobUrl = await createRotatedImageBlobUrl(img);
          } catch (e) {}
        }

        const item = { num: dayNum, url: imgUrl, rotatedBlobUrl: rotatedBlobUrl };
        noAvailableImagesUntil = 0;
        imageCache.set(dayNum, item);
        trimMemoryCache(dayNum);
        resolve({ ...item, success: true });
      };

      img.onerror = function() {
        resolve({ success: false });
      };

      img.src = imgUrl;
    });
  }

  async function loadDayWithFallback(targetDay, forceRetry = false) {
    const now = Date.now();
    if (!forceRetry && noAvailableImagesUntil > now) {
      return { success: false, cooledDown: true };
    }

    for (let offset = 0; offset < 31; offset++) {
      if (!window.__pulo1DayActive) return { success: false };
      let candidate = targetDay - offset;
      if (candidate < 1) candidate += 31;
      const res = await getOrLoadDayImage(candidate);
      if (res.success) return res;
    }

    noAvailableImagesUntil = Date.now() + EMPTY_FOLDER_COOLDOWN_MS;
    return { success: false, cooledDown: false };
  }

  function getNextPreviewDayNumber() {
    const anchorDay = previewDayOverride !== null
      ? previewDayOverride
      : (currentDisplayedDay > 0 ? currentDisplayedDay : (activeRequestedDay > 0 ? activeRequestedDay : getTodayDayOfMonth()));
    return anchorDay >= 31 ? 1 : anchorDay + 1;
  }

  async function updateCurrentWallpaper(forceCrossfade = false) {
    if (!window.__pulo1DayActive) return;
    if (currentDisplayedDay === -1 || !imageCache.has(currentDisplayedDay) || !layer1 || !layer2) return;
    const item = imageCache.get(currentDisplayedDay);
    const allowRotate = shouldRotatePortraitImage();

    if (allowRotate && !item.rotatedBlobUrl) {
      const img = new Image();
      img.onload = async () => {
        if (!window.__pulo1DayActive || !layer1 || !layer2) return;
        if (img.naturalHeight > img.naturalWidth) {
          item.rotatedBlobUrl = await createRotatedImageBlobUrl(img);
          const currentEl = activeLayer === 0 ? layer1 : layer2;
          const useRotated = shouldRotatePortraitImage() && item.rotatedBlobUrl;
          currentEl.style.backgroundImage = `url("${String(useRotated ? item.rotatedBlobUrl : item.url).replace(/"/g, '%22')}")`;
        }
      };
      img.src = item.url;
    }

    const targetUrl = (allowRotate && item.rotatedBlobUrl) || item.url;
    const currentEl = activeLayer === 0 ? layer1 : layer2;
    if (forceCrossfade) {
      const nextEl = activeLayer === 0 ? layer2 : layer1;
      nextEl.style.transition = 'none';
      nextEl.style.opacity = isWallpaperPaused ? '0' : '1';
      nextEl.style.transform = 'scale(1.06)';
      nextEl.style.backgroundImage = `url("${String(targetUrl).replace(/"/g, '%22')}")`;
      void nextEl.offsetWidth;
      nextEl.style.transition = '';
      nextEl.style.opacity = isWallpaperPaused ? '0' : '1';
      nextEl.style.transform = 'scale(1)';
      currentEl.style.opacity = '0';
      activeLayer = activeLayer === 0 ? 1 : 0;
    } else {
      currentEl.style.backgroundImage = `url("${String(targetUrl).replace(/"/g, '%22')}")`;
    }
  }

  async function switchToDayWallpaper(targetDay, instant = false, forceRetry = false) {
    if (!window.__pulo1DayActive || !layer1 || !layer2) return;
    if (isTransitioning) {
      pendingDayRequest = { targetDay, instant, forceRetry };
      return;
    }
    isTransitioning = true;
    let scheduledUnlock = false;

    try {
      const res = await loadDayWithFallback(targetDay, forceRetry);
      if (!window.__pulo1DayActive || !layer1 || !layer2) {
        return;
      }
      if (!res.success) {
        return;
      }

      activeRequestedDay = res.num;
      const allowRotate = shouldRotatePortraitImage();
      const targetUrl = (allowRotate && res.rotatedBlobUrl) || res.url;

      if (instant) {
        currentDisplayedDay = res.num;
        activeLayer = 0;
        layer2.style.opacity = '0';
        layer1.style.transition = 'none';
        layer1.style.transform = 'scale(1)';
        layer1.style.backgroundImage = `url("${String(targetUrl).replace(/"/g, '%22')}")`;
        layer1.style.opacity = isWallpaperPaused ? '0' : '1';
        void layer1.offsetWidth;
        layer1.style.transition = '';
        return;
      }

      if (res.num === currentDisplayedDay) {
        return;
      }

      const currentEl = activeLayer === 0 ? layer1 : layer2;
      const nextEl = activeLayer === 0 ? layer2 : layer1;

      nextEl.style.transition = 'none';
      nextEl.style.opacity = '0';
      nextEl.style.transform = 'scale(1.08)';
      nextEl.style.backgroundImage = `url("${String(targetUrl).replace(/"/g, '%22')}")`;
      void nextEl.offsetWidth;

      nextEl.style.transition = '';
      nextEl.style.opacity = isWallpaperPaused ? '0' : '1';
      nextEl.style.transform = 'scale(1)';

      currentEl.style.opacity = '0';
      currentEl.style.transform = 'scale(1.03)';

      activeLayer = activeLayer === 0 ? 1 : 0;
      currentDisplayedDay = res.num;

      scheduledUnlock = true;
      setTimeout(() => {
        isTransitioning = false;
        if (!window.__pulo1DayActive) return;
        if (pendingDayRequest) {
          const nextReq = pendingDayRequest;
          pendingDayRequest = null;
          switchToDayWallpaper(nextReq.targetDay, nextReq.instant, nextReq.forceRetry);
        }
      }, 2520);
    } finally {
      if (!scheduledUnlock) {
        isTransitioning = false;
        if (window.__pulo1DayActive && pendingDayRequest) {
          const nextReq = pendingDayRequest;
          pendingDayRequest = null;
          switchToDayWallpaper(nextReq.targetDay, nextReq.instant, nextReq.forceRetry);
        }
      }
    }
  }

  function startMidnightWatcher() {
    if (midnightCheckTimer || !window.__pulo1DayActive) return;
    midnightCheckTimer = setInterval(() => {
      if (!window.__pulo1DayActive || previewDayOverride !== null) return;
      const today = getTodayDayOfMonth();
      if (today !== activeRequestedDay) {
        switchToDayWallpaper(today, false, false);
      }
    }, 30000);
  }

  async function refreshBackendState() {
    if (!window.__pulo1DayActive) return;
    if (!window.HFS || typeof window.HFS.customRestCall !== 'function') return;
    try {
      const res = await window.HFS.customRestCall('getState');
      if (!window.__pulo1DayActive) return;
      if (res && typeof res.isAdmin === 'boolean') {
        verifiedAdminFromBackend = res.isAdmin;
      }
      if (res && typeof res.adminUsername === 'string') {
        verifiedAdminUsername = res.adminUsername.trim();
      }
      if (res && res.config && typeof res.config === 'object') {
        latestServerOverrides = { ...latestServerOverrides, ...res.config };
        configSignature = buildConfigSignature(latestServerOverrides);
        syncConfigFromHfs(true);
      }
    } catch (e) {}
  }

  async function initWallpaperSystem() {
    deactivateOtherWallpaperEngine();
    if (!window.__pulo1DayActive || wallpaperSystemStarted) return;
    wallpaperSystemStarted = true;

    await refreshBackendState();
    if (!window.__pulo1DayActive) return;

    syncConfigFromHfs(false);
    initLayers();

    const today = getTodayDayOfMonth();
    const res = await loadDayWithFallback(today, true);
    if (!window.__pulo1DayActive || !layer1) return;

    if (res && res.success) {
      currentDisplayedDay = res.num;
      activeRequestedDay = res.num;
      activeLayer = 0;
      const allowRotate = shouldRotatePortraitImage();
      const targetUrl = (allowRotate && res.rotatedBlobUrl) || res.url;
      layer1.style.transition = 'none';
      layer1.style.transform = 'scale(1)';
      layer1.style.backgroundImage = `url("${String(targetUrl).replace(/"/g, '%22')}")`;
      layer1.style.opacity = isWallpaperPaused ? '0' : '1';
      void layer1.offsetWidth;
      layer1.style.transition = '';
    }

    if (!isWallpaperPaused) {
      autoMeasureThemeExposure();
    }

    startMidnightWatcher();
  }

  const PARAM_DEFS = [
    { key: 'overlayOpacity', min: 0, max: 1, step: 0.05, isSlider: true, scope: 'desktop-native', deviceGroup: 'desktop' },
    { key: 'darkModeOverlayOpacity', min: 0, max: 1, step: 0.05, isSlider: true, scope: 'desktop-auto', deviceGroup: 'desktop' },
    { key: 'darkModeOpacity', min: 0, max: 1, step: 0.05, isSlider: true, scope: 'desktop-auto', deviceGroup: 'desktop' },

    { key: 'mobileOverlayOpacity', min: 0, max: 1, step: 0.05, isSlider: true, scope: 'phone-native', deviceGroup: 'phone' },
    { key: 'mobileDarkOverlayOpacity', min: 0, max: 1, step: 0.05, isSlider: true, scope: 'phone-auto', deviceGroup: 'phone' },
    { key: 'mobileContainerOpacity', min: 0, max: 1, step: 0.05, isSlider: true, scope: 'phone-auto', deviceGroup: 'phone' },

    { key: 'tabletOverlayOpacity', min: 0, max: 1, step: 0.05, isSlider: true, scope: 'tablet-native', deviceGroup: 'tablet' },
    { key: 'tabletDarkOverlayOpacity', min: 0, max: 1, step: 0.05, isSlider: true, scope: 'tablet-auto', deviceGroup: 'tablet' },
    { key: 'tabletContainerOpacity', min: 0, max: 1, step: 0.05, isSlider: true, scope: 'tablet-auto', deviceGroup: 'tablet' },

    { key: 'tvOverlayOpacity', min: 0, max: 1, step: 0.05, isSlider: true, scope: 'tv-native', deviceGroup: 'tv' },
    { key: 'tvDarkOverlayOpacity', min: 0, max: 1, step: 0.05, isSlider: true, scope: 'tv-auto', deviceGroup: 'tv' },
    { key: 'tvContainerOpacity', min: 0, max: 1, step: 0.05, isSlider: true, scope: 'tv-auto', deviceGroup: 'tv' }
  ];

  function isParamVisibleForConnectedDevices(def, connectedCategories) {
    if (def.scope === 'all' || def.deviceGroup === 'all') return true;
    return connectedCategories.includes(def.deviceGroup);
  }

  function isParamActiveNow(scope) {
    if (scope === 'all') return true;
    const cat = detectDeviceCategory();
    const isAutoDark = !hasNativeDarkTheme;
    if (scope === 'desktop-native') return cat === 'desktop' && !isAutoDark;
    if (scope === 'desktop-auto') return cat === 'desktop' && isAutoDark;
    if (scope === 'phone-native') return cat === 'phone' && !isAutoDark;
    if (scope === 'phone-auto') return cat === 'phone' && isAutoDark;
    if (scope === 'tablet-native') return cat === 'tablet' && !isAutoDark;
    if (scope === 'tablet-auto') return cat === 'tablet' && isAutoDark;
    if (scope === 'tv-native') return cat === 'tv' && !isAutoDark;
    if (scope === 'tv-auto') return cat === 'tv' && isAutoDark;
    return false;
  }

  function applyRemoteConfigNow(cfg) {
    if (!window.__pulo1DayActive || !cfg || typeof cfg !== 'object') return;
    latestServerOverrides = { ...latestServerOverrides, ...cfg };
    configSignature = buildConfigSignature(latestServerOverrides);
    syncConfigFromHfs(true);
  }

  function showSaveToast(message, type = 'success') {
    const text = String(message || '').trim();
    if (!text) return;

    if (window.HFS && typeof window.HFS.toast === 'function') {
      window.HFS.toast(text, type);
      return;
    }

    if (!document.body) return;
    let container = document.querySelector('.toasts');
    if (!container) {
      container = document.createElement('div');
      container.className = 'toasts';
      document.body.appendChild(container);
    }

    const typeClass = type === 'success'
      ? 'toast-success'
      : type === 'error'
        ? 'toast-error'
        : type === 'warning'
          ? 'toast-warning'
          : 'toast-info';

    const toastEl = document.createElement('div');
    toastEl.className = `toast ${typeClass}`;

    const msgEl = document.createElement('div');
    msgEl.textContent = text;
    toastEl.appendChild(msgEl);

    container.appendChild(toastEl);

    window.setTimeout(() => {
      if (toastEl && toastEl.isConnected) {
        toastEl.remove();
      }
    }, 3600);
  }

  let activeModalEscHandler = null;

  function closeSettingsModal() {
    if (activeModalEscHandler) {
      document.removeEventListener('keydown', activeModalEscHandler);
      activeModalEscHandler = null;
    }
    const existing = document.getElementById('pulo-settings-backdrop');
    if (existing) {
      existing.remove();
    }
    if (pendingRemoteConfig) {
      const cfgToApply = pendingRemoteConfig;
      pendingRemoteConfig = null;
      applyRemoteConfigNow(cfgToApply);
    }
    if (previewDayOverride !== null) {
      previewDayOverride = null;
      if (!isWallpaperPaused) {
        switchToDayWallpaper(getTodayDayOfMonth(), false, false);
      }
    }
  }

  function openSettingsModal() {
    if (isSettingsModalOpening) return;
    isSettingsModalOpening = true;
    try {
      deactivateOtherWallpaperEngine();
      if (!window.__pulo1DayActive || !hasAdminPermission() || isWallpaperPaused) return;
      closeSettingsModal();

      currentLang = detectCurrentLang();
      const dict = t();
      const currentVals = readMergedConfig();
      reportCurrentDeviceConnection();
      const { categories: connectedCategories, devices: connectedDevices } = getActiveConnectedState();
      lastRenderedStateKey = `${currentLang}::${buildConnectedStateSignature(connectedCategories, connectedDevices)}`;
      setTimeout(() => {
        if (window.__pulo1DayActive && document.getElementById('pulo-settings-backdrop')) {
          syncRemotePresence('status');
        }
      }, 60);

      const usersByCat = buildUsersByCategoryMap(connectedDevices);
      const presenceChipsHtml = buildPresenceChipsHtml(dict, connectedCategories, connectedDevices);

      const backdrop = document.createElement('div');
      backdrop.id = 'pulo-settings-backdrop';
      backdrop.className = 'pulo-modal-backdrop';

      const modal = document.createElement('div');
      modal.className = 'pulo-modal-card';

      const header = document.createElement('div');
      header.className = 'pulo-modal-header';

      const titleWrap = document.createElement('div');
      titleWrap.className = 'pulo-modal-title-wrap';
      titleWrap.innerHTML = `
        <span class="pulo-modal-title">${dict.modalTitle}</span>
        <div class="pulo-modal-env" id="pulo-modal-env-text">${presenceChipsHtml}</div>
      `;

      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'pulo-modal-close';
      closeBtn.title = dict.closeTitle;
      closeBtn.textContent = '✕';

      header.appendChild(titleWrap);
      header.appendChild(closeBtn);

      const body = document.createElement('div');
      body.className = 'pulo-modal-body';

      const inputsMap = {};
      const visibleDefs = PARAM_DEFS.filter(def => isParamVisibleForConnectedDevices(def, connectedCategories));
      let lastRenderedGroup = '';

      visibleDefs.forEach(def => {
        if (def.deviceGroup && def.deviceGroup !== 'all' && def.deviceGroup !== lastRenderedGroup) {
          lastRenderedGroup = def.deviceGroup;
          const sectionHeader = document.createElement('div');
          sectionHeader.className = 'pulo-group-header';
          sectionHeader.setAttribute('data-device-group', def.deviceGroup);

          const groupTitleSpan = document.createElement('span');
          groupTitleSpan.className = 'pulo-group-title';
          groupTitleSpan.textContent = formatDeviceBadge(dict, def.deviceGroup, usersByCat);

          const groupRoleTag = document.createElement('span');
          groupRoleTag.className = 'pulo-group-role ' + (def.deviceGroup === 'desktop' ? 'is-baseline' : 'is-connected');
          groupRoleTag.textContent = def.deviceGroup === 'desktop' ? dict.baselineTag : dict.connectedTag;

          sectionHeader.appendChild(groupTitleSpan);
          sectionHeader.appendChild(groupRoleTag);
          body.appendChild(sectionHeader);
        }

        const activeNow = isParamActiveNow(def.scope);
        const row = document.createElement('div');
        row.className = 'pulo-field-row' + (activeNow ? ' pulo-field-active' : '');
        row.setAttribute('data-param-key', def.key);

        const labelWrap = document.createElement('div');
        labelWrap.className = 'pulo-field-label-wrap';

        const label = document.createElement('label');
        label.className = 'pulo-field-label';
        const baseParamTitle = dict.params[def.key] || def.key;
        const titleTextNode = document.createElement('span');
        titleTextNode.className = 'pulo-param-title-text';
        titleTextNode.textContent = baseParamTitle;
        label.appendChild(titleTextNode);

        if (activeNow) {
          const activeTag = document.createElement('span');
          activeTag.className = 'pulo-active-tag';
          activeTag.textContent = dict.activeTag;
          label.appendChild(activeTag);
        }

        const valBadge = document.createElement('span');
        valBadge.className = 'pulo-field-badge';
        valBadge.textContent = formatParamValue(currentVals[def.key]);

        labelWrap.appendChild(label);
        if (def.isSlider) {
          labelWrap.appendChild(valBadge);
        }

        const input = document.createElement('input');
        input.type = def.isSlider ? 'range' : 'number';
        input.className = def.isSlider ? 'pulo-field-range' : 'pulo-field-number';
        input.min = String(def.min);
        input.max = String(def.max);
        input.step = String(def.step);
        input.value = String(currentVals[def.key]);

        input.addEventListener('input', () => {
          if (!window.__pulo1DayActive || !hasAdminPermission()) return;
          const numVal = Number(input.value);
          if (!Number.isFinite(numVal)) return;
          if (def.isSlider) {
            valBadge.textContent = formatParamValue(numVal);
          }

          const overrides = readAdminPreviewOverrides();
          overrides[def.key] = numVal;
          writeAdminPreviewOverrides(overrides);

          syncConfigFromHfs(true);
        });

        inputsMap[def.key] = { input, valBadge, def };
        row.appendChild(labelWrap);
        row.appendChild(input);
        body.appendChild(row);
      });

      const footer = document.createElement('div');
      footer.className = 'pulo-modal-footer';

      const updateEnvHeader = () => {
        const envSpan = document.getElementById('pulo-modal-env-text');
        if (envSpan) {
          const { categories: latestCats, devices: latestDevs } = getActiveConnectedState();
          envSpan.innerHTML = buildPresenceChipsHtml(dict, latestCats, latestDevs);
        }
      };

      const nextDayBtn = document.createElement('button');
      nextDayBtn.id = 'pulo-modal-next-day-btn';
      nextDayBtn.type = 'button';
      nextDayBtn.className = 'pulo-btn pulo-btn-secondary';
      nextDayBtn.textContent = dict.previewNextDayBtn;
      nextDayBtn.disabled = isWallpaperPaused;
      nextDayBtn.onclick = async () => {
        if (isWallpaperPaused) return;
        const nextDay = getNextPreviewDayNumber();
        previewDayOverride = nextDay;
        await switchToDayWallpaper(nextDay, false, true);
        updateEnvHeader();
      };

      const backTodayBtn = document.createElement('button');
      backTodayBtn.id = 'pulo-modal-today-btn';
      backTodayBtn.type = 'button';
      backTodayBtn.className = 'pulo-btn pulo-btn-secondary';
      backTodayBtn.textContent = dict.backTodayBtn;
      backTodayBtn.disabled = isWallpaperPaused;
      backTodayBtn.onclick = async () => {
        if (isWallpaperPaused) return;
        previewDayOverride = null;
        await switchToDayWallpaper(getTodayDayOfMonth(), false, true);
        updateEnvHeader();
      };

      const resetBtn = document.createElement('button');
      resetBtn.id = 'pulo-modal-reset-btn';
      resetBtn.type = 'button';
      resetBtn.className = 'pulo-btn pulo-btn-secondary';
      resetBtn.textContent = dict.resetBtn;
      resetBtn.onclick = () => {
        clearAdminPreviewOverrides();
        const restored = readMergedConfig();
        Object.keys(inputsMap).forEach(key => {
          const { input, valBadge, def } = inputsMap[key];
          input.value = String(restored[def.key]);
          if (def.isSlider) {
            valBadge.textContent = formatParamValue(restored[def.key]);
          }
        });
        syncConfigFromHfs(true);
        showSaveToast(dict.restoredToast, 'info');
      };

      footer.appendChild(nextDayBtn);
      footer.appendChild(backTodayBtn);
      footer.appendChild(resetBtn);

      activeModalEscHandler = (e) => {
        if (e.key === 'Escape' || e.key === 'Esc') {
          if (!document.getElementById('pulo-settings-backdrop')) return;
          e.preventDefault();
          e.stopPropagation();
          closeSettingsModal();
        }
      };
      document.addEventListener('keydown', activeModalEscHandler);

      if (window.HFS && typeof window.HFS.customRestCall === 'function') {
        const saveServerBtn = document.createElement('button');
        saveServerBtn.id = 'pulo-modal-save-btn';
        saveServerBtn.type = 'button';
        saveServerBtn.className = 'pulo-btn pulo-btn-primary';
        saveServerBtn.textContent = dict.saveBtn;
        saveServerBtn.onclick = async () => {
          const payload = {};
          Object.keys(inputsMap).forEach(key => {
            const { input, def } = inputsMap[key];
            payload[def.key] = Number(input.value);
          });
          saveServerBtn.disabled = true;
          saveServerBtn.textContent = dict.savingBtn;
          try {
            const res = await window.HFS.customRestCall('saveConfig', payload);
            if (res && res.ok) {
              clearAdminPreviewOverrides();
              const savedCfg = res.config || payload;
              latestServerOverrides = { ...latestServerOverrides, ...savedCfg };
              configSignature = buildConfigSignature(latestServerOverrides);
              pendingRemoteConfig = null;
              syncConfigFromHfs(true);
              showSaveToast(dict.savedToast, 'success');
              closeSettingsModal();
              return;
            }
            showSaveToast((res && res.error) || dict.saveErrToast, 'error');
          } catch (err) {
            showSaveToast(dict.netErrToast, 'error');
          } finally {
            if (document.getElementById('pulo-settings-backdrop')) {
              saveServerBtn.disabled = false;
              saveServerBtn.textContent = dict.saveBtn;
            }
          }
        };
        footer.appendChild(saveServerBtn);
      }

      closeBtn.onclick = closeSettingsModal;
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closeSettingsModal();
      });

      modal.appendChild(header);
      modal.appendChild(body);
      modal.appendChild(footer);
      backdrop.appendChild(modal);
      document.body.appendChild(backdrop);
    } finally {
      isSettingsModalOpening = false;
    }
  }

  const PULO_PLUGIN_BTN_ORDER = 1;

  function isVisibleElement(el) {
    if (!el || !el.isConnected) return false;
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden' || parseFloat(style.opacity) === 0) {
      return false;
    }
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  }

  function isPluginInjectedBtn(el) {
    if (!el) return false;
    return (
      el.classList.contains('pulo-menubar-group') ||
      el.classList.contains('pulo-menubar-injected') ||
      el.hasAttribute('data-pulo-plugin-btn') ||
      Boolean(el.closest('[data-pulo-plugin-btn]'))
    );
  }

  function findNavigationRowAnchor() {
    const viewportW = window.innerWidth || document.documentElement.clientWidth || 1280;
    const candidates = Array.from(document.querySelectorAll(
      'header button, header a, #menu-bar button, #menu-bar a, .menu-bar button, .menu-bar a, .top-bar button, .top-bar a, #top-bar button, #top-bar a, nav button, nav a, [role="banner"] button, [role="navigation"] button'
    )).filter(el => {
      if (isPluginInjectedBtn(el) || !isVisibleElement(el)) return false;
      if (el.closest('#pulo-settings-backdrop')) return false;
      if (el.closest('[class*="file"], [class*="item"], [class*="card"], [class*="grid"], [class*="list"]')) {
        const inHeader = el.closest('header, nav, #menu-bar, .menu-bar, .top-bar, #top-bar, [role="banner"], [role="navigation"]');
        if (!inHeader) return false;
      }
      const rect = el.getBoundingClientRect();
      if (rect.top < 0 || rect.top > 110) return false;
      if (rect.left > viewportW * 0.85) return false;
      return true;
    });

    for (const btn of candidates) {
      const label = [
        btn.getAttribute('title') || '',
        btn.getAttribute('aria-label') || '',
        btn.textContent || '',
        btn.className || ''
      ].join(' ');
      if (/返回|上一層|首頁|主頁|磚塊|方塊|網格|縮圖|清單|列表|back|up|parent|home|root|tile|tiles|brick|grid|list|view-mode|view_mode/i.test(label)) {
        return btn;
      }
      const icon = btn.querySelector('svg, .icon, i');
      if (icon) {
        const iconHint = [
          icon.getAttribute('class') || '',
          icon.getAttribute('data-icon') || '',
          icon.getAttribute('aria-label') || ''
        ].join(' ');
        if (/arrow-left|back|home|house|grid|tile|brick|list|bars|menu|layout|th-large|apps/i.test(iconHint)) {
          return btn;
        }
      }
    }

    if (candidates.length === 0) return null;
    candidates.sort((a, b) => {
      const ra = a.getBoundingClientRect();
      const rb = b.getBoundingClientRect();
      if (Math.abs(ra.top - rb.top) > 12) return ra.top - rb.top;
      return ra.left - rb.left;
    });
    return candidates[0];
  }

  function findRowContainerForButton(btn) {
    if (!btn || !btn.parentElement) return null;
    let curr = btn.parentElement;
    while (curr && curr !== document.body && curr !== document.documentElement) {
      const style = window.getComputedStyle(curr);
      const isFlexRow = (style.display === 'flex' || style.display === 'inline-flex') &&
        (style.flexDirection === 'row' || style.flexDirection === 'row-reverse' || !style.flexDirection);
      const rect = curr.getBoundingClientRect();
      if (isFlexRow && rect.height > 0 && rect.height <= 90) {
        return curr;
      }
      curr = curr.parentElement;
    }
    return btn.parentElement;
  }

  function placePluginBtnInNavRow(groupEl, anchorBtn) {
    if (!groupEl || !anchorBtn) return;
    const rowContainer = findRowContainerForButton(anchorBtn) || anchorBtn.parentElement;
    if (!rowContainer) return;

    if (groupEl.parentElement !== rowContainer || rowContainer.firstElementChild !== groupEl) {
      rowContainer.insertAdjacentElement('afterbegin', groupEl);
    }
  }

  function createSettingsButton(refBtnClass, dict) {
    const btn = document.createElement('button');
    btn.id = 'pulo-menubar-btn';
    btn.type = 'button';
    btn.disabled = isWallpaperPaused;
    btn.hidden = isWallpaperPaused;
    btn.title = dict.btnTooltip;
    btn.onclick = (e) => {
      if (isWallpaperPaused) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      openSettingsModal();
    };
    btn.className = (refBtnClass ? refBtnClass + ' ' : '') + 'pulo-menubar-injected' + (isWallpaperPaused ? ' is-hidden-when-paused' : '');

    const textSpan = document.createElement('span');
    textSpan.className = 'pulo-btn-label-text';
    textSpan.textContent = dict.btnLabel;
    btn.appendChild(textSpan);
    return btn;
  }

  function syncMenuBarButton() {
    if (!window.__pulo1DayActive) return;

    const newLang = detectCurrentLang();
    const langChanged = (newLang !== currentLang);
    currentLang = newLang;
    const dict = t();
    const isAdmin = hasAdminPermission();

    const allDomGroups = Array.from(document.querySelectorAll('.pulo-menubar-group'));
    const allDomBtns = Array.from(document.querySelectorAll('.pulo-menubar-injected'));

    if (!isAdmin) {
      clearAdminPreviewOverrides();
      closeSettingsModal();
    }

    let primaryGroup = document.getElementById('pulo-menubar-group');
    allDomGroups.forEach(el => {
      if (!document.body.contains(el) || el !== primaryGroup) {
        el.remove();
      }
    });
    allDomBtns.forEach(el => {
      if (!el.closest('#pulo-menubar-group')) {
        el.remove();
      }
    });
    primaryGroup = document.getElementById('pulo-menubar-group');

    if (langChanged && document.getElementById('pulo-settings-backdrop')) {
      refreshSettingsModalContent();
    }

    const anchorBtn = findNavigationRowAnchor();
    if (!anchorBtn) return;
    const refBtnClass = anchorBtn.className || '';

    if (primaryGroup && document.body.contains(primaryGroup)) {
      const stopBtn = primaryGroup.querySelector('#pulo-menubar-stop-btn');
      const settingsBtn = primaryGroup.querySelector('#pulo-menubar-btn');
      const nextBtn = primaryGroup.querySelector('#pulo-menubar-next-btn');

      if (stopBtn) {
        if (stopBtn.textContent !== '◉') stopBtn.textContent = '◉';
        const nextStopTitle = isWallpaperPaused ? dict.pauseActiveTooltip : dict.pauseTooltip;
        if (stopBtn.title !== nextStopTitle) stopBtn.title = nextStopTitle;
        stopBtn.classList.toggle('is-paused-active', isWallpaperPaused);
        stopBtn.classList.toggle('is-running-active', !isWallpaperPaused);
        const nextPressed = String(!isWallpaperPaused);
        if (stopBtn.getAttribute('aria-pressed') !== nextPressed) {
          stopBtn.setAttribute('aria-pressed', nextPressed);
        }
      }

      if (isAdmin) {
        if (!settingsBtn) {
          const btn = createSettingsButton(refBtnClass, dict);
          if (nextBtn) {
            primaryGroup.insertBefore(btn, nextBtn);
          } else {
            primaryGroup.appendChild(btn);
          }
        } else {
          if (settingsBtn.getAttribute('data-pulo-plugin-btn') !== 'pulo-1day-1pic') {
            settingsBtn.setAttribute('data-pulo-plugin-btn', 'pulo-1day-1pic');
          }
          if (settingsBtn.getAttribute('data-pulo-order') !== String(PULO_PLUGIN_BTN_ORDER)) {
            settingsBtn.setAttribute('data-pulo-order', String(PULO_PLUGIN_BTN_ORDER));
          }
          if (settingsBtn.disabled !== isWallpaperPaused) settingsBtn.disabled = isWallpaperPaused;
          if (settingsBtn.hidden !== isWallpaperPaused) settingsBtn.hidden = isWallpaperPaused;
          settingsBtn.classList.toggle('is-hidden-when-paused', isWallpaperPaused);
          if (settingsBtn.title !== dict.btnTooltip) settingsBtn.title = dict.btnTooltip;
          const labelSpan = settingsBtn.querySelector('.pulo-btn-label-text');
          if (labelSpan) {
            if (labelSpan.textContent !== dict.btnLabel) labelSpan.textContent = dict.btnLabel;
          } else if (settingsBtn.textContent !== dict.btnLabel) {
            settingsBtn.textContent = dict.btnLabel;
          }
        }
      } else if (settingsBtn) {
        settingsBtn.remove();
      }

      if (nextBtn) {
        if (nextBtn.textContent !== '>>') nextBtn.textContent = '>>';
        if (nextBtn.disabled !== isWallpaperPaused) nextBtn.disabled = isWallpaperPaused;
        if (nextBtn.hidden !== isWallpaperPaused) nextBtn.hidden = isWallpaperPaused;
        nextBtn.classList.toggle('is-hidden-when-paused', isWallpaperPaused);
        if (nextBtn.title !== dict.nextDayTooltip) nextBtn.title = dict.nextDayTooltip;
      }

      placePluginBtnInNavRow(primaryGroup, anchorBtn);
      return;
    }

    const group = document.createElement('div');
    group.id = 'pulo-menubar-group';
    group.className = 'pulo-menubar-group';
    group.setAttribute('data-pulo-plugin-btn', 'pulo-1day-1pic');
    group.setAttribute('data-pulo-order', String(PULO_PLUGIN_BTN_ORDER));

    const stopBtn = document.createElement('button');
    stopBtn.id = 'pulo-menubar-stop-btn';
    stopBtn.type = 'button';
    stopBtn.className = (refBtnClass ? refBtnClass + ' ' : '') + 'pulo-menubar-injected pulo-menubar-subbtn pulo-menubar-toggle-btn ' + (isWallpaperPaused ? 'is-paused-active' : 'is-running-active');
    stopBtn.textContent = '◉';
    stopBtn.setAttribute('aria-pressed', String(!isWallpaperPaused));
    stopBtn.title = isWallpaperPaused ? dict.pauseActiveTooltip : dict.pauseTooltip;
    stopBtn.onclick = () => {
      setWallpaperPausedState(!isWallpaperPaused);
    };

    group.appendChild(stopBtn);

    if (isAdmin) {
      const btn = createSettingsButton(refBtnClass, dict);
      group.appendChild(btn);
    }

    const nextBtn = document.createElement('button');
    nextBtn.id = 'pulo-menubar-next-btn';
    nextBtn.type = 'button';
    nextBtn.className = (refBtnClass ? refBtnClass + ' ' : '') + 'pulo-menubar-injected pulo-menubar-subbtn pulo-menubar-next-btn' + (isWallpaperPaused ? ' is-hidden-when-paused' : '');
    nextBtn.textContent = '>>';
    nextBtn.disabled = isWallpaperPaused;
    nextBtn.hidden = isWallpaperPaused;
    nextBtn.title = dict.nextDayTooltip;
    nextBtn.onclick = async (e) => {
      if (isWallpaperPaused) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      const nextDay = getNextPreviewDayNumber();
      previewDayOverride = nextDay;
      await switchToDayWallpaper(nextDay, false, true);
    };

    group.appendChild(nextBtn);

    placePluginBtnInNavRow(group, anchorBtn);
  }

  if (window.HFS && typeof window.HFS.watchState === 'function') {
    window.HFS.watchState('username', async () => {
      if (!window.__pulo1DayActive) return;
      if (!hasLoggedInUser()) {
        verifiedAdminFromBackend = false;
        verifiedAdminUsername = '';
        removeCurrentDeviceConnection();
        syncMenuBarButton();
        syncConfigFromHfs(true);
        return;
      }
      await refreshBackendState();
      if (!hasAdminPermission()) {
        removeCurrentDeviceConnection();
      } else {
        reportCurrentDeviceConnection();
      }
      syncMenuBarButton();
      setTimeout(syncMenuBarButton, 150);
    });

    window.HFS.watchState('lang', () => {
      if (!window.__pulo1DayActive) return;
      scheduleLangCheck(60);
      startLangBurstCheck(3500);
    });
  }

  let menuWatchTimer = null;
  const menuDomObserver = new MutationObserver((mutations) => {
    if (!window.__pulo1DayActive) return;
    const isSelfOnly = mutations.every(m => {
      const target = m.target && m.target.nodeType === 1 ? m.target : m.target && m.target.parentElement;
      return target && (target.id === 'pulo-menubar-group' || Boolean(target.closest && target.closest('#pulo-menubar-group')));
    });
    if (isSelfOnly) return;

    clearTimeout(menuWatchTimer);
    menuWatchTimer = setTimeout(() => {
      syncMenuBarButton();
    }, 120);
  });

  let langPollTimer = null;
  let langBurstTimer = null;
  function scheduleLangCheck(delay = 300) {
    if (!window.__pulo1DayActive) return;
    clearTimeout(langPollTimer);
    langPollTimer = setTimeout(() => {
      if (!window.__pulo1DayActive) return;
      const detected = detectCurrentLang();
      if (detected !== currentLang) {
        syncMenuBarButton();
      }
    }, delay);
  }

  function startLangBurstCheck(durationMs = 4500) {
    if (!window.__pulo1DayActive) return;
    clearInterval(langBurstTimer);
    const startAt = Date.now();
    langBurstTimer = setInterval(() => {
      if (!window.__pulo1DayActive || Date.now() - startAt > durationMs) {
        clearInterval(langBurstTimer);
        langBurstTimer = null;
        return;
      }
      const detected = detectCurrentLang();
      if (detected !== currentLang) {
        syncMenuBarButton();
      }
    }, 250);
  }

  function startMenuBarWatcher() {
    if (!window.__pulo1DayActive) return;
    const target = document.getElementById('root') || document.body;
    if (target) {
      menuDomObserver.observe(target, { childList: true, subtree: true });
    }
    menuDomObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['lang']
    });
  }

  const SWITCH_STATE_STORAGE_KEY_1DAY = 'pulo_1day_last_enabled_plugins_v1';
  let lastKnown1DayPluginsJson = null;
  let candidate1DaySwitchSig = null;
  let candidate1DaySwitchCount = 0;

  function buildConfigSignature(cfg) {
    if (!cfg || typeof cfg !== 'object') return '';
    const keys = Object.keys(cfg).sort();
    const normalized = {};
    for (const k of keys) {
      normalized[k] = cfg[k];
    }
    return JSON.stringify(normalized);
  }

  function readSaved1DayPluginsJson() {
    try {
      const raw = sessionStorage.getItem(SWITCH_STATE_STORAGE_KEY_1DAY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return JSON.stringify(parsed.map(String).sort());
        }
      }
    } catch (e) {}
    return null;
  }

  function writeSaved1DayPluginsJson(list) {
    if (!Array.isArray(list)) return null;
    const norm = JSON.stringify(list.map(String).sort());
    try {
      sessionStorage.setItem(SWITCH_STATE_STORAGE_KEY_1DAY, JSON.stringify(list.map(String).sort()));
    } catch (e) {}
    return norm;
  }

  async function probe1DayPluginReachable(pluginName) {
    if (typeof fetch !== 'function') return null;
    try {
      const prefix = getHfsPrefixUrl();
      const resp = await fetch(`${prefix}/plugins/${encodeURIComponent(pluginName)}/client.js?_=${Date.now()}`, {
        method: 'HEAD',
        cache: 'no-store',
        credentials: 'same-origin'
      });
      return Boolean(resp && resp.ok);
    } catch (e) {
      return null;
    }
  }

  async function collectPluginSwitchSnapshot() {
    let cachedStateRes = null;
    const collected = new Set();
    let gotExplicitList = false;

    if (window.HFS && typeof window.HFS.customRestCall === 'function') {
      try {
        const res = await window.HFS.customRestCall('getState');
        cachedStateRes = res;
        if (res && typeof res === 'object') {
          if (typeof res.isAdmin === 'boolean' && window.__pulo1DayActive) {
            verifiedAdminFromBackend = res.isAdmin;
          }
          if (typeof res.adminUsername === 'string' && window.__pulo1DayActive) {
            verifiedAdminUsername = res.adminUsername.trim();
          }
          if (Array.isArray(res.enabledPlugins)) {
            gotExplicitList = true;
            res.enabledPlugins.map(String).filter(Boolean).forEach(x => collected.add(`en:${x}`));
          }
          if (typeof res.activePlugin === 'string' && res.activePlugin.trim()) {
            collected.add(`activePlugin:${res.activePlugin.trim()}`);
          }
          if (Array.isArray(res.plugins)) {
            gotExplicitList = true;
            res.plugins
              .filter(p => p && (p.enabled === true || p.state === 'running' || p.active === true))
              .map(p => p.id || p.name || p.plugin)
              .filter(Boolean)
              .map(String)
              .forEach(x => collected.add(`en:${x}`));
          }
        }
      } catch (e) {}
    }

    try {
      const hfsState = window.HFS && window.HFS.state;
      if (hfsState && typeof hfsState === 'object') {
        if (Array.isArray(hfsState.enabledPlugins)) {
          gotExplicitList = true;
          hfsState.enabledPlugins.map(String).filter(Boolean).forEach(x => collected.add(`en:${x}`));
        }
        if (typeof hfsState.activePlugin === 'string' && hfsState.activePlugin.trim()) {
          collected.add(`activePlugin:${hfsState.activePlugin.trim()}`);
        }
        if (Array.isArray(hfsState.plugins)) {
          gotExplicitList = true;
          hfsState.plugins
            .filter(p => p && (p.enabled === true || p.state === 'running' || p.active === true))
            .map(p => p.id || p.name || p.plugin)
            .filter(Boolean)
            .map(String)
            .forEach(x => collected.add(`en:${x}`));
        }
      }
    } catch (e) {}

    if (!gotExplicitList && typeof fetch === 'function') {
      try {
        const prefix = getHfsPrefixUrl();
        const resp = await fetch(`${prefix}/~/api/plugins?_=${Date.now()}`, {
          method: 'GET',
          cache: 'no-store',
          credentials: 'same-origin'
        });
        if (resp && resp.ok) {
          const data = await resp.json();
          if (Array.isArray(data)) {
            gotExplicitList = true;
            data
              .filter(item => item && (item.enabled === true || item.state === 'running' || item.active === true))
              .map(item => item.id || item.name || item.plugin)
              .filter(Boolean)
              .map(String)
              .forEach(x => collected.add(`en:${x}`));
          } else if (data && typeof data === 'object') {
            if (Array.isArray(data.enabledPlugins)) {
              gotExplicitList = true;
              data.enabledPlugins.map(String).filter(Boolean).forEach(x => collected.add(`en:${x}`));
            }
            if (Array.isArray(data.plugins)) {
              gotExplicitList = true;
              data.plugins
                .filter(p => p && (p.enabled === true || p.state === 'running' || p.active === true))
                .map(p => p.id || p.name || p.plugin)
                .filter(Boolean)
                .map(String)
                .forEach(x => collected.add(`en:${x}`));
            }
          }
        }
      } catch (e) {}
    }

    if (!gotExplicitList) {
      for (const name of ['pulo-1day-1pic', 'pulo-desktop']) {
        const reachable = await probe1DayPluginReachable(name);
        if (reachable !== null) {
          collected.add(`reach:${name}:${reachable ? 1 : 0}`);
        }
      }
    }

    const list = Array.from(collected);
    const norm = JSON.stringify(list.slice().sort());
    return { list, norm, gotExplicitList, stateRes: cachedStateRes };
  }

  async function checkPluginAndConfigUpdates() {
    if (!window.__pulo1DayActive || isPluginReloading || document.hidden) return;

    try {
      const { list, norm, gotExplicitList, stateRes } = await collectPluginSwitchSnapshot();
      if (!window.__pulo1DayActive) return;

      if (lastKnown1DayPluginsJson === null) {
        const saved = readSaved1DayPluginsJson();
        lastKnown1DayPluginsJson = norm;
        candidate1DaySwitchSig = null;
        candidate1DaySwitchCount = 0;
        if (gotExplicitList && saved !== norm) {
          writeSaved1DayPluginsJson(list);
        } else if (gotExplicitList) {
          writeSaved1DayPluginsJson(list);
        }
      } else if (norm !== lastKnown1DayPluginsJson) {
        if (candidate1DaySwitchSig === norm) {
          candidate1DaySwitchCount++;
        } else {
          candidate1DaySwitchSig = norm;
          candidate1DaySwitchCount = 1;
        }

        if (candidate1DaySwitchCount >= 2) {
          isPluginReloading = true;
          lastKnown1DayPluginsJson = norm;
          candidate1DaySwitchSig = null;
          candidate1DaySwitchCount = 0;
          if (gotExplicitList) {
            writeSaved1DayPluginsJson(list);
          }
          if (pluginWatchTimer) {
            clearInterval(pluginWatchTimer);
            pluginWatchTimer = null;
          }
          window.location.reload();
          return;
        }
      } else {
        candidate1DaySwitchSig = null;
        candidate1DaySwitchCount = 0;
      }

      if (stateRes && stateRes.config && typeof stateRes.config === 'object') {
        const nextCfgSig = buildConfigSignature(stateRes.config);
        if (configSignature === null) {
          configSignature = nextCfgSig;
        } else if (nextCfgSig !== configSignature) {
          configSignature = nextCfgSig;
          if (document.getElementById('pulo-settings-backdrop')) {
            pendingRemoteConfig = stateRes.config;
          } else {
            applyRemoteConfigNow(stateRes.config);
          }
        }
      }
    } catch (e) {}
  }

  function startPluginAndConfigWatcher() {
    if (pluginWatchTimer) return;
    lastKnown1DayPluginsJson = readSaved1DayPluginsJson();
    checkPluginAndConfigUpdates();
    pluginWatchTimer = setInterval(checkPluginAndConfigUpdates, 1500);
  }

  const handleVisibilityChange = () => {
    if (!window.__pulo1DayActive) return;
    if (!document.hidden) {
      if (previewDayOverride === null && !isWallpaperPaused) {
        const today = getTodayDayOfMonth();
        if (today !== activeRequestedDay) {
          switchToDayWallpaper(today, false, false);
        }
      }
      checkPluginAndConfigUpdates();
      setTimeout(() => {
        if (!document.hidden) checkPluginAndConfigUpdates();
      }, 600);
      reportCurrentDeviceConnection();
    }
  };

  const handlePageShowOrFocus = () => {
    if (!window.__pulo1DayActive || document.hidden) return;
    setTimeout(checkPluginAndConfigUpdates, 80);
    setTimeout(() => {
      if (!document.hidden) checkPluginAndConfigUpdates();
    }, 600);
  };

  const handleResize = () => {
    if (!window.__pulo1DayActive) return;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      syncConfigFromHfs(false);
      const nowMobile = isMobileDevice();
      const crossedBreakpoint = nowMobile !== lastMobileState;
      lastMobileState = nowMobile;
      updateCurrentWallpaper(crossedBreakpoint);
      if (!isWallpaperPaused) {
        autoMeasureThemeExposure();
      }
      syncMenuBarButton();
      if (document.getElementById('pulo-settings-backdrop')) {
        refreshSettingsModalContent();
      }
    }, 250);
  };

  const handlePageHide = () => {
    removeCurrentDeviceConnection();
  };

  const handleStorageEvent = (e) => {
    if (!window.__pulo1DayActive || !e) return;
    if (e.key === 'hfs_settings') {
      scheduleLangCheck(60);
      startLangBurstCheck(3500);
      return;
    }
    if (e.key === PAUSED_STORAGE_KEY) {
      const nextPaused = readPersistedPausedState();
      if (nextPaused !== isWallpaperPaused) {
        setWallpaperPausedState(nextPaused);
      }
      return;
    }
    if (!hasAdminPermission()) return;
    if (e.key === CONNECTED_DEVICES_KEY && document.getElementById('pulo-settings-backdrop')) {
      refreshSettingsModalContent();
    }
  };

  const handleBeforeUnload = () => {
    removeCurrentDeviceConnection();
  };

  const handleLangClickTrigger = () => {
    if (!window.__pulo1DayActive) return;
    scheduleLangCheck(180);
    startLangBurstCheck(2500);
  };

  window.__pulo1DayDeactivate = function() {
    window.__pulo1DayActive = false;
    window.__hfsWallpaperEngineInitialized = false;
    wallpaperSystemStarted = false;
    isWallpaperPaused = false;

    clearInterval(midnightCheckTimer);
    clearTimeout(pauseCleanupTimer);
    clearInterval(deviceHeartbeatTimer);
    clearTimeout(resizeTimer);
    clearTimeout(langPollTimer);
    clearTimeout(langBurstTimer);
    langBurstTimer = null;
    clearTimeout(menuWatchTimer);
    clearInterval(pluginWatchTimer);
    midnightCheckTimer = null;
    deviceHeartbeatTimer = null;
    pluginWatchTimer = null;
    lastKnown1DayPluginsJson = null;
    candidate1DaySwitchSig = null;
    candidate1DaySwitchCount = 0;
    isPluginReloading = false;
    pendingRemoteConfig = null;

    if (themeObserver) {
      themeObserver.disconnect();
      themeObserver = null;
    }
    if (menuDomObserver) {
      menuDomObserver.disconnect();
    }

    window.removeEventListener('mousedown', handleLangClickTrigger);
    window.removeEventListener('click', handleLangClickTrigger);
    document.removeEventListener('visibilitychange', handleVisibilityChange);
    window.removeEventListener('pageshow', handlePageShowOrFocus);
    window.removeEventListener('focus', handlePageShowOrFocus);
    window.removeEventListener('pagehide', handlePageHide);
    window.removeEventListener('resize', handleResize);
    window.removeEventListener('storage', handleStorageEvent);
    window.removeEventListener('beforeunload', handleBeforeUnload);

    for (const val of imageCache.values()) {
      if (val && val.rotatedBlobUrl) {
        URL.revokeObjectURL(val.rotatedBlobUrl);
      }
    }
    imageCache.clear();
    currentDisplayedDay = -1;
    activeRequestedDay = -1;
    previewDayOverride = null;
    pendingDayRequest = null;

    if (layer1 && layer1.parentNode) layer1.parentNode.removeChild(layer1);
    if (layer2 && layer2.parentNode) layer2.parentNode.removeChild(layer2);
    if (overlayEl && overlayEl.parentNode) overlayEl.parentNode.removeChild(overlayEl);
    layer1 = null;
    layer2 = null;
    overlayEl = null;

    document.querySelectorAll('.pulo-menubar-group, .pulo-menubar-injected').forEach(el => el.remove());
    document.querySelectorAll('.pulo-menubar-host-row').forEach(el => el.classList.remove('pulo-menubar-host-row'));
    closeSettingsModal();

    document.documentElement.classList.remove('hfs-custom-dark-mode', 'pulo-paused-mode');
    clearCustomContainerInlineStyles();
  };

  window.addEventListener('mousedown', handleLangClickTrigger, { passive: true });
  window.addEventListener('click', handleLangClickTrigger, { passive: true });
  document.addEventListener('visibilitychange', handleVisibilityChange);
  window.addEventListener('pageshow', handlePageShowOrFocus);
  window.addEventListener('focus', handlePageShowOrFocus, { passive: true });
  window.addEventListener('pagehide', handlePageHide);
  window.addEventListener('resize', handleResize);
  window.addEventListener('storage', handleStorageEvent);
  window.addEventListener('beforeunload', handleBeforeUnload);

  function bootstrapPlugin() {
    if (!window.__pulo1DayActive) return;
    syncConfigFromHfs(false);
    initLayers();
    startMenuBarWatcher();
    syncMenuBarButton();
    initWallpaperSystem();
    setTimeout(startPluginAndConfigWatcher, 800);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrapPlugin, { once: true });
  } else {
    bootstrapPlugin();
  }

  reportCurrentDeviceConnection();
  deviceHeartbeatTimer = setInterval(() => {
    if (!window.__pulo1DayActive) return;
    reportCurrentDeviceConnection();
    if (hasAdminPermission() && document.getElementById('pulo-settings-backdrop')) {
      refreshSettingsModalContent();
    }
  }, 5000);

  window.addEventListener('load', () => {
    if (!window.__pulo1DayActive) return;
    if (!wallpaperSystemStarted) {
      initWallpaperSystem();
    }
    setTimeout(() => {
      if (!window.__pulo1DayActive) return;
      syncMenuBarButton();
    }, 400);
  });

  const __pulo1DayOrigSyncMenuBarButton = typeof syncMenuBarButton === 'function' ? syncMenuBarButton : null;
  if (__pulo1DayOrigSyncMenuBarButton) {
    syncMenuBarButton = function patched1DaySyncMenuBarButton() {
      __pulo1DayOrigSyncMenuBarButton();
      if (!window.__pulo1DayActive) return;

      const dict = t();
      const settingsBtn = document.getElementById('pulo-menubar-btn');
      if (settingsBtn) {
        const labelSpan = settingsBtn.querySelector('.pulo-btn-label-text');
        if (labelSpan && labelSpan.textContent !== dict.btnLabel) {
          labelSpan.textContent = dict.btnLabel;
        }
        if (settingsBtn.title !== dict.btnTooltip) {
          settingsBtn.title = dict.btnTooltip;
        }
      }

      const nextBtn = document.getElementById('pulo-menubar-next-btn');
      if (nextBtn) {
        const nextTitle = isWallpaperPaused ? dict.nextDayDisabledTooltip : dict.nextDayTooltip;
        if (nextBtn.title !== nextTitle) {
          nextBtn.title = nextTitle;
        }
      }

      if (document.getElementById('pulo-settings-backdrop')) {
        refreshSettingsModalContent();
      }
    };
  }

})();
