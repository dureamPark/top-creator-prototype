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

  function isInsideChannelScreen() {
    if (window.TopCreatorApp) {
      if (typeof window.TopCreatorApp.getCurrentScreen === 'function') {
        return window.TopCreatorApp.getCurrentScreen() !== 'title';
      }
      if (typeof window.TopCreatorApp.currentScreen === 'string') {
        return window.TopCreatorApp.currentScreen !== 'title';
      }
    }
    const titleScreen = document.getElementById('screen-title');
    if (titleScreen) {
      return !titleScreen.classList.contains('is-active');
    }
    const channelScreen = document.getElementById('screen-channel');
    if (channelScreen) {
      return channelScreen.classList.contains('is-active');
    }
    return false;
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

  function bindGlobalEscape() {
    if (globalKeyBound) return;
    globalKeyBound = true;
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (settingsModalEl && !settingsModalEl.classList.contains('hidden')) {
        closeSettings();
      } else if (resetModalEl && !resetModalEl.classList.contains('hidden')) {
        closeResetModal();
      }
    });
  }

  // --------------------------------------------------------------------------
  // Reusable Settings Modal (mounted once on document.body)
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
    modal.className = 'hidden fixed inset-0 z-[240] bg-[#2C2523]/45 backdrop-blur-[2px] flex items-center justify-center p-4';
    modal.innerHTML = `
      <div class="bg-[#FFFCF8] border-2 border-[#E2D4C3] rounded-3xl shadow-2xl w-[min(440px,94vw)] overflow-hidden" role="dialog" aria-modal="true" aria-labelledby="settings-modal-title">
        <div class="bg-[#FAF4EC] border-b-2 border-[#E2D4C3] px-6 py-4 flex items-center justify-between">
          <div class="flex items-center gap-2.5">
            <span class="w-8 h-8 rounded-xl bg-[#E76F51]/15 text-[#E76F51] flex items-center justify-center">
              <i class="fa-solid fa-gear text-sm"></i>
            </span>
            <h2 id="settings-modal-title" class="text-base font-black text-[#2C2523] tracking-tight">환경 설정</h2>
          </div>
          <button type="button" id="settings-close-x" aria-label="설정 닫기" class="w-8 h-8 rounded-xl bg-[#EFE6D9] hover:bg-[#E2D4C3] text-[#7C6F64] hover:text-[#2C2523] flex items-center justify-center transition cursor-pointer">
            <i class="fa-solid fa-xmark text-sm"></i>
          </button>
        </div>

        <div class="p-6 space-y-5">
          <!-- BGM Volume -->
          <div class="space-y-2">
            <div class="flex items-center justify-between">
              <label for="settings-bgm-slider" class="text-xs font-extrabold text-[#2C2523] flex items-center gap-2">
                <i class="fa-solid fa-music text-[#E76F51] w-4 text-center"></i>
                <span>BGM 볼륨</span>
              </label>
              <span id="settings-bgm-value" class="text-xs font-black text-[#7C6F64] bg-[#FAF4EC] border border-[#E2D4C3] px-2 py-0.5 rounded-lg min-w-[46px] text-center">70%</span>
            </div>
            <input id="settings-bgm-slider" type="range" min="0" max="100" value="70" class="cozy-slider w-full" />
          </div>

          <!-- SFX Volume -->
          <div class="space-y-2">
            <div class="flex items-center justify-between">
              <label for="settings-sfx-slider" class="text-xs font-extrabold text-[#2C2523] flex items-center gap-2">
                <i class="fa-solid fa-volume-high text-[#E9C46A] w-4 text-center"></i>
                <span>SFX 볼륨</span>
              </label>
              <span id="settings-sfx-value" class="text-xs font-black text-[#7C6F64] bg-[#FAF4EC] border border-[#E2D4C3] px-2 py-0.5 rounded-lg min-w-[46px] text-center">85%</span>
            </div>
            <input id="settings-sfx-slider" type="range" min="0" max="100" value="85" class="cozy-slider w-full" />
          </div>

          <!-- Display Mode & Language -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
            <div class="space-y-1.5">
              <label for="settings-display-mode" class="text-xs font-extrabold text-[#2C2523] flex items-center gap-1.5">
                <i class="fa-solid fa-display text-[#7C6F64] text-[11px]"></i>
                <span>화면 모드</span>
              </label>
              <select id="settings-display-mode" class="w-full bg-[#FAF4EC] border-2 border-[#E2D4C3] focus:border-[#E76F51] rounded-xl px-3 py-2 text-xs font-extrabold text-[#2C2523] outline-none cursor-pointer transition">
                <option value="windowed">창 모드</option>
                <option value="fullscreen">전체 화면</option>
              </select>
            </div>

            <div class="space-y-1.5">
              <label for="settings-language" class="text-xs font-extrabold text-[#2C2523] flex items-center gap-1.5">
                <i class="fa-solid fa-globe text-[#7C6F64] text-[11px]"></i>
                <span>언어</span>
              </label>
              <select id="settings-language" class="w-full bg-[#FAF4EC] border-2 border-[#E2D4C3] focus:border-[#E76F51] rounded-xl px-3 py-2 text-xs font-extrabold text-[#2C2523] outline-none cursor-pointer transition">
                <option value="ko">한국어</option>
                <option value="en">English</option>
              </select>
            </div>
          </div>

          <!-- Return to Main Title (Channel Screen Only) -->
          <div id="settings-return-title-wrap" class="hidden pt-2 border-t border-[#EFE6D9]">
            <button type="button" id="settings-return-title-btn" class="cozy-btn-normal w-full py-2.5 rounded-xl font-extrabold text-xs text-[#2C2523] flex items-center justify-center gap-2 cursor-pointer">
              <i class="fa-solid fa-house text-xs"></i>
              <span>메인 타이틀로 돌아가기</span>
            </button>
          </div>
        </div>

        <div class="px-6 pb-6 pt-1">
          <button type="button" id="settings-save-btn" class="cozy-btn-coral w-full py-3 rounded-xl font-black text-sm text-white flex items-center justify-center gap-2 cursor-pointer">
            <i class="fa-solid fa-check text-xs"></i>
            <span>저장 및 닫기</span>
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(modal);
    settingsModalEl = modal;

    const bgmSlider = modal.querySelector('#settings-bgm-slider');
    const bgmVal = modal.querySelector('#settings-bgm-value');
    const sfxSlider = modal.querySelector('#settings-sfx-slider');
    const sfxVal = modal.querySelector('#settings-sfx-value');
    const displaySelect = modal.querySelector('#settings-display-mode');
    const langSelect = modal.querySelector('#settings-language');
    const closeXBtn = modal.querySelector('#settings-close-x');
    const saveBtn = modal.querySelector('#settings-save-btn');
    const returnTitleBtn = modal.querySelector('#settings-return-title-btn');

    bgmSlider.addEventListener('input', () => {
      bgmVal.textContent = `${bgmSlider.value}%`;
    });

    sfxSlider.addEventListener('input', () => {
      sfxVal.textContent = `${sfxSlider.value}%`;
    });

    closeXBtn.addEventListener('click', closeSettings);

    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeSettings();
    });

    returnTitleBtn.addEventListener('click', () => {
      const api = getStateApi();
      if (api) api.save();
      closeSettings();
      navigateToTitle();
      if (api) api.showToast('메인 타이틀 화면으로 이동했습니다.');
    });

    saveBtn.addEventListener('click', () => {
      const api = getStateApi();
      if (api && api.state && api.state.settings) {
        api.state.settings.bgmVolume = Number(bgmSlider.value);
        api.state.settings.sfxVolume = Number(sfxSlider.value);
        api.state.settings.displayMode = displaySelect.value;
        api.state.settings.language = langSelect.value;
        api.save();
        api.emit('settings', api.state.settings);
        api.emit('change', 'settings');
        applyDisplayMode(displaySelect.value);
        api.showToast('환경 설정이 저장되었습니다.', 'teal');
      }
      closeSettings();
    });

    bindGlobalEscape();
    return settingsModalEl;
  }

  function openSettings(options) {
    const modal = ensureSettingsModal();
    const api = getStateApi();
    const s = (api && api.state && api.state.settings) || {
      bgmVolume: 70,
      sfxVolume: 85,
      displayMode: 'windowed',
      language: 'ko'
    };

    const bgmSlider = modal.querySelector('#settings-bgm-slider');
    const bgmVal = modal.querySelector('#settings-bgm-value');
    const sfxSlider = modal.querySelector('#settings-sfx-slider');
    const sfxVal = modal.querySelector('#settings-sfx-value');
    const displaySelect = modal.querySelector('#settings-display-mode');
    const langSelect = modal.querySelector('#settings-language');
    const returnWrap = modal.querySelector('#settings-return-title-wrap');

    bgmSlider.value = String(s.bgmVolume ?? 70);
    bgmVal.textContent = `${bgmSlider.value}%`;
    sfxSlider.value = String(s.sfxVolume ?? 85);
    sfxVal.textContent = `${sfxSlider.value}%`;
    displaySelect.value = s.displayMode || 'windowed';
    langSelect.value = s.language || 'ko';

    const showReturn = options && typeof options.showReturnToTitle === 'boolean'
      ? options.showReturnToTitle
      : isInsideChannelScreen();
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
          <button type="button" id="reset-confirm-btn" class="cozy-btn-coral flex-1 py-2.5 rounded-xl font-black text-xs text-white cursor-pointer">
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
    openResetModal,
    closeResetModal
  };
})();
