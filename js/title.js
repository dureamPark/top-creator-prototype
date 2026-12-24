// ============================================================================
// Top Creator - Title Screen & Reusable Settings Modal
// Registers: window.TopCreatorModules.title
// ============================================================================
(function () {
  'use strict';

  window.TopCreatorModules = window.TopCreatorModules || {};

  let titleContainer = null;
  let settingsModalEl = null;
  let resetModalEl = null;
  let unsubState = null;
  let globalKeyBound = false;

  function getStateApi() {
    return window.TopCreatorState;
  }

  function getCurrentScreenName() {
    if (window.TopCreatorApp) {
      if (typeof window.TopCreatorApp.getCurrentScreen === 'function') {
        return window.TopCreatorApp.getCurrentScreen();
      }
      if (typeof window.TopCreatorApp.currentScreen === 'string') {
        return window.TopCreatorApp.currentScreen;
      }
    }
    const ingameScreen = document.getElementById('screen-ingame');
    if (ingameScreen && ingameScreen.classList.contains('is-active')) {
      return 'ingame';
    }
    const channelScreen = document.getElementById('screen-channel');
    if (channelScreen && channelScreen.classList.contains('is-active')) {
      return 'channel';
    }
    return 'title';
  }

  function isInsideChannelScreen() {
    return getCurrentScreenName() === 'channel';
  }

  function isInsideInGameScreen() {
    return getCurrentScreenName() === 'ingame';
  }

  function navigateToChannel(tab) {
    if (window.TopCreatorApp && typeof window.TopCreatorApp.openChannel === 'function') {
      window.TopCreatorApp.openChannel(tab || 'dashboard');
      return;
    }
    const screens = document.querySelectorAll('.app-screen');
    screens.forEach((el) => el.classList.remove('is-active'));
    const channelEl = document.getElementById('screen-channel');
    if (channelEl) channelEl.classList.add('is-active');
  }

  function navigateToTitle() {
    if (window.TopCreatorApp && typeof window.TopCreatorApp.openTitle === 'function') {
      window.TopCreatorApp.openTitle();
      return;
    }
    if (window.TopCreatorApp && typeof window.TopCreatorApp.showScreen === 'function') {
      window.TopCreatorApp.showScreen('title');
      return;
    }
    const screens = document.querySelectorAll('.app-screen');
    screens.forEach((el) => el.classList.remove('is-active'));
    const titleEl = document.getElementById('screen-title');
    if (titleEl) titleEl.classList.add('is-active');
    refresh();
  }

  function applyDisplayMode(mode) {
    try {
      if (mode === 'fullscreen') {
        if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
          const res = document.documentElement.requestFullscreen();
          if (res && typeof res.catch === 'function') res.catch(() => {});
        }
      } else if (document.fullscreenElement && document.exitFullscreen) {
        const res = document.exitFullscreen();
        if (res && typeof res.catch === 'function') res.catch(() => {});
      }
    } catch (e) {
      // Gracefully ignore fullscreen permission restrictions
    }
  }

  function isSettingsOpen() {
    return Boolean(settingsModalEl && !settingsModalEl.classList.contains('hidden'));
  }

  function bindGlobalEscape() {
    if (globalKeyBound) return;
    globalKeyBound = true;
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (isSettingsOpen()) {
        e.stopImmediatePropagation();
        closeSettings();
      } else if (resetModalEl && !resetModalEl.classList.contains('hidden')) {
        e.stopImmediatePropagation();
        closeResetModal();
      }
    });
  }

  // --------------------------------------------------------------------------
  // Reusable Settings Modal (PDF Revision Item 8: Cozy 2-Column Layout)
  // --------------------------------------------------------------------------
  function ensureSettingsModal() {
    if (settingsModalEl && document.body.contains(settingsModalEl)) {
      return settingsModalEl;
    }

    const existing = document.getElementById('cozy-settings-modal');
    if (existing) {
      settingsModalEl = existing;
      return settingsModalEl;
    }

    const modal = document.createElement('div');
    modal.id = 'cozy-settings-modal';
    modal.className = 'hidden fixed inset-0 z-[260] bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4';
    modal.innerHTML = `
      <div class="cozy-setting-panel w-full max-w-[460px] p-5 relative" role="dialog" aria-modal="true" aria-labelledby="settings-modal-title">
        <!-- Top Header Row: Centered '설정' Pill + Top-Right Coral '✕' Button -->
        <div class="h-9 flex items-center justify-center">
          <h2 id="settings-modal-title" class="cozy-setting-label-pill px-10 py-1.5 text-sm font-black tracking-tight">설정</h2>
        </div>
        <button type="button" id="settings-close-x" aria-label="설정 닫기" class="cozy-btn-coral w-9 h-9 rounded-lg flex items-center justify-center text-[#FFFCF8] font-black text-base cursor-pointer absolute right-5 top-5">
          ✕
        </button>

        <!-- 6 Exact Rows in Clean 2-Column Cozy Grid -->
        <div class="space-y-3 mt-5">
          <!-- 1. 디스플레이 설정 -->
          <div class="grid grid-cols-[138px_1fr] sm:grid-cols-[152px_1fr] items-center gap-3">
            <label for="setting-display-mode" class="cozy-setting-label-pill py-2 px-2 text-center text-xs font-black">디스플레이 설정</label>
            <select id="setting-display-mode" class="cozy-setting-control-box w-full py-2 px-3 text-xs font-black text-center cursor-pointer outline-none">
              <option value="windowed">창모드</option>
              <option value="fullscreen">전체화면</option>
            </select>
          </div>

          <!-- 2. 해상도 -->
          <div class="grid grid-cols-[138px_1fr] sm:grid-cols-[152px_1fr] items-center gap-3">
            <label for="setting-resolution" class="cozy-setting-label-pill py-2 px-2 text-center text-xs font-black">해상도</label>
            <select id="setting-resolution" class="cozy-setting-control-box w-full py-2 px-3 text-xs font-black text-center cursor-pointer outline-none">
              <option value="1920x1080">1920x1080</option>
              <option value="1600x900">1600x900</option>
              <option value="1280x720">1280x720</option>
              <option value="4X3">4X3</option>
            </select>
          </div>

          <!-- 3. 언어 -->
          <div class="grid grid-cols-[138px_1fr] sm:grid-cols-[152px_1fr] items-center gap-3">
            <label for="setting-language" class="cozy-setting-label-pill py-2 px-2 text-center text-xs font-black">언어</label>
            <select id="setting-language" class="cozy-setting-control-box w-full py-2 px-3 text-xs font-black text-center cursor-pointer outline-none">
              <option value="ko">한국어</option>
              <option value="en">English</option>
            </select>
          </div>

          <!-- 4. 전체 볼륨 -->
          <div class="grid grid-cols-[138px_1fr] sm:grid-cols-[152px_1fr] items-center gap-3">
            <label for="setting-master-vol" class="cozy-setting-label-pill py-2 px-2 text-center text-xs font-black">전체 볼륨</label>
            <div class="flex items-center gap-2.5 px-1">
              <input id="setting-master-vol" type="range" min="0" max="100" value="80" class="cozy-slider-warm w-full" />
              <span id="setting-master-vol-val" class="text-[11px] font-black text-[#7C6F64] tabular-nums w-9 text-right shrink-0">80%</span>
            </div>
          </div>

          <!-- 5. 음악 -->
          <div class="grid grid-cols-[138px_1fr] sm:grid-cols-[152px_1fr] items-center gap-3">
            <label for="setting-bgm-vol" class="cozy-setting-label-pill py-2 px-2 text-center text-xs font-black">음악</label>
            <div class="flex items-center gap-2.5 px-1">
              <input id="setting-bgm-vol" type="range" min="0" max="100" value="70" class="cozy-slider-warm w-full" />
              <span id="setting-bgm-vol-val" class="text-[11px] font-black text-[#7C6F64] tabular-nums w-9 text-right shrink-0">70%</span>
            </div>
          </div>

          <!-- 6. 효과음 -->
          <div class="grid grid-cols-[138px_1fr] sm:grid-cols-[152px_1fr] items-center gap-3">
            <label for="setting-sfx-vol" class="cozy-setting-label-pill py-2 px-2 text-center text-xs font-black">효과음</label>
            <div class="flex items-center gap-2.5 px-1">
              <input id="setting-sfx-vol" type="range" min="0" max="100" value="85" class="cozy-slider-warm w-full" />
              <span id="setting-sfx-vol-val" class="text-[11px] font-black text-[#7C6F64] tabular-nums w-9 text-right shrink-0">85%</span>
            </div>
          </div>
        </div>

        <!-- Channel Studio Only: Return to Main Title -->
        <div id="settings-return-title-wrap" class="hidden mt-5 pt-4 border-t border-[#C9B9A4]">
          <button type="button" id="settings-return-title-btn" class="cozy-btn-normal w-full py-2.5 rounded-xl font-black text-xs text-[#2C2523] flex items-center justify-center gap-2 cursor-pointer">
            <span>메인 타이틀로 돌아가기</span>
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(modal);
    settingsModalEl = modal;

    const displaySelect = modal.querySelector('#setting-display-mode');
    const resolutionSelect = modal.querySelector('#setting-resolution');
    const langSelect = modal.querySelector('#setting-language');
    const masterSlider = modal.querySelector('#setting-master-vol');
    const masterVal = modal.querySelector('#setting-master-vol-val');
    const bgmSlider = modal.querySelector('#setting-bgm-vol');
    const bgmVal = modal.querySelector('#setting-bgm-vol-val');
    const sfxSlider = modal.querySelector('#setting-sfx-vol');
    const sfxVal = modal.querySelector('#setting-sfx-vol-val');
    const closeXBtn = modal.querySelector('#settings-close-x');
    const returnTitleBtn = modal.querySelector('#settings-return-title-btn');

    function updateSetting(key, value, shouldEmit) {
      const api = getStateApi();
      if (!api || !api.state || !api.state.settings) return;
      api.state.settings[key] = value;
      api.save();
      if (shouldEmit) {
        api.emit('settings', api.state.settings);
      }
    }

    displaySelect.addEventListener('change', () => {
      const mode = displaySelect.value;
      updateSetting('displayMode', mode, true);
      applyDisplayMode(mode);
    });

    resolutionSelect.addEventListener('change', () => {
      updateSetting('resolution', resolutionSelect.value, true);
    });

    langSelect.addEventListener('change', () => {
      updateSetting('language', langSelect.value, true);
    });

    function bindVolumeSlider(slider, readoutEl, stateKey) {
      slider.addEventListener('input', () => {
        const val = Number(slider.value);
        readoutEl.textContent = `${val}%`;
        updateSetting(stateKey, val, false);
      });
      slider.addEventListener('change', () => {
        const val = Number(slider.value);
        readoutEl.textContent = `${val}%`;
        updateSetting(stateKey, val, true);
      });
    }

    bindVolumeSlider(masterSlider, masterVal, 'masterVolume');
    bindVolumeSlider(bgmSlider, bgmVal, 'bgmVolume');
    bindVolumeSlider(sfxSlider, sfxVal, 'sfxVolume');

    closeXBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      closeSettings();
    });

    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        e.stopPropagation();
        closeSettings();
      }
    });

    returnTitleBtn.addEventListener('click', () => {
      const api = getStateApi();
      if (api) api.save();
      closeSettings();
      navigateToTitle();
      if (api) api.showToast('메인 타이틀 화면으로 이동했습니다.');
    });

    bindGlobalEscape();
    return settingsModalEl;
  }

  function openSettings(options) {
    const modal = ensureSettingsModal();
    const api = getStateApi();
    const s = (api && api.state && api.state.settings) || {
      displayMode: 'windowed',
      resolution: '1920x1080',
      language: 'ko',
      masterVolume: 80,
      bgmVolume: 70,
      sfxVolume: 85
    };

    const displaySelect = modal.querySelector('#setting-display-mode');
    const resolutionSelect = modal.querySelector('#setting-resolution');
    const langSelect = modal.querySelector('#setting-language');
    const masterSlider = modal.querySelector('#setting-master-vol');
    const masterVal = modal.querySelector('#setting-master-vol-val');
    const bgmSlider = modal.querySelector('#setting-bgm-vol');
    const bgmVal = modal.querySelector('#setting-bgm-vol-val');
    const sfxSlider = modal.querySelector('#setting-sfx-vol');
    const sfxVal = modal.querySelector('#setting-sfx-vol-val');
    const returnWrap = modal.querySelector('#settings-return-title-wrap');

    displaySelect.value = s.displayMode === 'fullscreen' ? 'fullscreen' : 'windowed';
    const validResolutions = ['1920x1080', '1600x900', '1280x720', '4X3'];
    resolutionSelect.value = validResolutions.includes(s.resolution) ? s.resolution : '1920x1080';
    langSelect.value = s.language === 'en' ? 'en' : 'ko';

    const masterNum = Number.isFinite(Number(s.masterVolume)) ? Number(s.masterVolume) : 80;
    const bgmNum = Number.isFinite(Number(s.bgmVolume)) ? Number(s.bgmVolume) : 70;
    const sfxNum = Number.isFinite(Number(s.sfxVolume)) ? Number(s.sfxVolume) : 85;

    masterSlider.value = String(masterNum);
    masterVal.textContent = `${masterNum}%`;
    bgmSlider.value = String(bgmNum);
    bgmVal.textContent = `${bgmNum}%`;
    sfxSlider.value = String(sfxNum);
    sfxVal.textContent = `${sfxNum}%`;

    const fromInGame = Boolean(options && options.fromInGame) || isInsideInGameScreen();
    const wantsReturn = options && typeof options.showReturnToTitle === 'boolean'
      ? options.showReturnToTitle
      : isInsideChannelScreen();
    const showReturn = wantsReturn && !fromInGame;
    returnWrap.classList.toggle('hidden', !showReturn);

    modal.classList.remove('hidden');
  }

  function closeSettings() {
    if (settingsModalEl) {
      settingsModalEl.classList.add('hidden');
    }
  }

  // --------------------------------------------------------------------------
  // Cozy Inline Reset Confirmation Modal (for '포기하기')
  // --------------------------------------------------------------------------
  function ensureResetModal() {
    if (resetModalEl && document.body.contains(resetModalEl)) {
      return resetModalEl;
    }

    const existing = document.getElementById('cozy-reset-confirm-modal');
    if (existing) {
      resetModalEl = existing;
      return resetModalEl;
    }

    const modal = document.createElement('div');
    modal.id = 'cozy-reset-confirm-modal';
    modal.className = 'hidden fixed inset-0 z-[245] bg-[#2C2523]/45 backdrop-blur-[2px] flex items-center justify-center p-4';
    modal.innerHTML = `
      <div class="bg-[#FFFCF8] border-2 border-[#E2D4C3] rounded-3xl shadow-2xl w-[min(380px,92vw)] p-6 text-center space-y-4" role="dialog" aria-modal="true" aria-labelledby="reset-modal-title">
        <div class="w-12 h-12 rounded-2xl bg-[#FBE9E3] border-2 border-[#E76F51]/25 text-[#E76F51] flex items-center justify-center mx-auto">
          <i class="fa-solid fa-rotate-left text-lg"></i>
        </div>
        <div class="space-y-1.5">
          <h3 id="reset-modal-title" class="text-base font-black text-[#2C2523]">진행 데이터를 초기화할까요?</h3>
          <p class="text-xs font-semibold text-[#7C6F64] leading-relaxed">
            저장된 채널 구독자, 골드, 업그레이드, 아티팩트 및<br />
            스토리보드 기록이 모두 초기 상태로 되돌아갑니다.
          </p>
        </div>
        <div class="flex items-center gap-2.5 pt-2">
          <button type="button" id="reset-cancel-btn" class="cozy-btn-normal flex-1 py-2.5 rounded-xl font-extrabold text-xs text-[#2C2523] cursor-pointer">
            취소
          </button>
          <button type="button" id="reset-confirm-btn" class="cozy-btn-coral flex-1 py-2.5 rounded-xl font-black text-xs text-[#FFFCF8] cursor-pointer">
            초기화하기
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(modal);
    resetModalEl = modal;

    const cancelBtn = modal.querySelector('#reset-cancel-btn');
    const confirmBtn = modal.querySelector('#reset-confirm-btn');

    cancelBtn.addEventListener('click', closeResetModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeResetModal();
    });

    confirmBtn.addEventListener('click', () => {
      const api = getStateApi();
      if (api) {
        api.resetSave();
        api.showToast('저장된 진행 데이터가 초기화되었습니다.', 'coral');
      }
      closeResetModal();
      refresh();
    });

    bindGlobalEscape();
    return resetModalEl;
  }

  function openResetModal() {
    const modal = ensureResetModal();
    modal.classList.remove('hidden');
  }

  function closeResetModal() {
    if (resetModalEl) {
      resetModalEl.classList.add('hidden');
    }
  }

  // --------------------------------------------------------------------------
  // Title Screen Mount & Refresh
  // --------------------------------------------------------------------------
  function refresh() {
    if (!titleContainer) return;
    const api = getStateApi();
    const dot = titleContainer.querySelector('#title-save-dot');
    if (dot && api) {
      const hasSave = api.hasSavedGame();
      dot.classList.toggle('hidden', !hasSave);
    }
  }

  function mount(containerEl) {
    if (!containerEl) return;
    titleContainer = containerEl;

    ensureSettingsModal();
    ensureResetModal();

    containerEl.innerHTML = `
      <div class="title-bg relative w-full h-full flex items-center justify-center overflow-hidden">
        <!-- Soft studio lighting polish -->
        <div class="absolute inset-0 bg-gradient-to-b from-[#2C2523]/10 via-transparent to-[#2C2523]/15 pointer-events-none"></div>

        <!-- Centered Logo & Cozy Menu Buttons above desk/keyboard -->
        <div class="relative z-10 flex flex-col items-center text-center -translate-y-[8vh] sm:-translate-y-[9vh] px-4 w-full max-w-xl">
          <img
            src="assets/title_logo.png"
            alt="Top Creator"
            class="w-[min(460px,78vw)] h-auto drop-shadow-[0_4px_12px_rgba(44,37,35,0.28)] mx-auto mb-7 select-none pointer-events-none"
          />

          <div class="w-[260px] mx-auto space-y-3">
            <button type="button" id="title-btn-new" class="title-menu-btn title-menu-btn-normal h-11 w-full text-sm">
              새 게임
            </button>

            <button type="button" id="title-btn-continue" class="title-menu-btn title-menu-btn-normal h-11 w-full text-sm relative gap-2">
              <span>이어하기</span>
              <span id="title-save-dot" class="hidden w-2 h-2 rounded-full bg-[#E76F51] ring-2 ring-[#FFFCF8]/80" title="저장 데이터 있음"></span>
            </button>

            <div class="flex gap-2.5">
              <button type="button" id="title-btn-giveup" class="title-menu-btn title-menu-btn-normal h-11 text-sm flex-[2.2]">
                포기하기
              </button>
              <button type="button" id="title-btn-settings" class="title-menu-btn title-menu-btn-coral h-11 text-sm flex-1">
                설정
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    const btnNew = containerEl.querySelector('#title-btn-new');
    const btnContinue = containerEl.querySelector('#title-btn-continue');
    const btnGiveup = containerEl.querySelector('#title-btn-giveup');
    const btnSettings = containerEl.querySelector('#title-btn-settings');

    btnNew.addEventListener('click', () => {
      const channelMod = window.TopCreatorModules && window.TopCreatorModules.channel;
      if (channelMod && typeof channelMod.openProfileEditModal === 'function') {
        // Transition out of Main Title into Channel Studio first, then prompt profile setup
        navigateToChannel('dashboard');
        channelMod.openProfileEditModal({
          mode: 'newGame',
          onComplete: (profileData) => {
            const api = getStateApi();
            if (api) {
              api.startNewGame();
              api.state.profile.name = profileData.name;
              api.state.profile.badge = profileData.badge;
              api.state.profile.avatarColor = profileData.avatarColor;
              api.save();
              api.emit('profileUpdated', api.state.profile);
              api.emit('change', 'profileUpdated');
              api.showToast(`'${profileData.name}' 채널이 개설되었습니다!`, 'gold');
            }
            if (typeof channelMod.renderDashboard === 'function') {
              channelMod.renderDashboard();
            }
          },
          onCancel: () => {
            navigateToTitle();
          }
        });
        return;
      }

      const api = getStateApi();
      if (api) {
        api.startNewGame();
        api.showToast('새 크리에이터 채널을 개설했습니다!', 'gold');
      }
      navigateToChannel('dashboard');
    });

    btnContinue.addEventListener('click', () => {
      const api = getStateApi();
      if (api) {
        const loaded = api.loadSavedGame();
        if (loaded) {
          api.showToast('저장된 채널을 불러왔습니다.', 'teal');
        } else {
          api.save();
          api.showToast('현재 채널 스튜디오로 입장합니다.');
        }
      }
      navigateToChannel('dashboard');
    });

    btnGiveup.addEventListener('click', () => {
      openResetModal();
    });

    btnSettings.addEventListener('click', () => {
      openSettings({ showReturnToTitle: false });
    });

    const api = getStateApi();
    if (api && !unsubState) {
      unsubState = api.subscribe(() => {
        refresh();
      });
    }

    refresh();
  }

  window.TopCreatorModules.title = {
    mount,
    refresh,
    openSettings,
    closeSettings,
    isSettingsOpen,
    openResetModal,
    closeResetModal
  };
})();
