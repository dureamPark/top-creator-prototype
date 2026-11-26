// ============================================================================
// Top Creator - Master Application Router & Lifecycle Controller
// Coordinates: Main Title -> Channel Studio (5 Tabs) -> In-Game Session -> Channel
// ============================================================================
(function () {
  let currentScreen = 'title';
  let currentTab = 'dashboard';
  let sidebarCollapsed = false;

  const screens = {
    title: () => document.getElementById('screen-title'),
    channel: () => document.getElementById('screen-channel'),
    ingame: () => document.getElementById('screen-ingame')
  };

  function showScreen(name) {
    currentScreen = name;
    Object.entries(screens).forEach(([key, getter]) => {
      const el = getter();
      if (!el) return;
      if (key === name) {
        el.classList.add('is-active');
      } else {
        el.classList.remove('is-active');
      }
    });
  }

  function toggleMemoPopover(forceState) {
    const popover = document.getElementById('memo-popover');
    if (!popover) return;
    const willOpen = typeof forceState === 'boolean' ? forceState : popover.classList.contains('hidden');
    if (willOpen) {
      if (window.TopCreatorModules?.channel?.renderMemoPopover) {
        window.TopCreatorModules.channel.renderMemoPopover();
      }
      popover.classList.remove('hidden');
    } else {
      popover.classList.add('hidden');
    }
  }

  function refreshAllChannelViews() {
    const M = window.TopCreatorModules || {};
    M.channel?.renderHeaderResources?.();
    M.channel?.renderMemoPopover?.();
    M.channel?.renderDashboard?.();
    M.upgrade?.render?.();
    M.artifact?.render?.();
    M.storyboard?.render?.();
    M.stats?.render?.();
  }

  function switchTab(tabId) {
    currentTab = tabId;
    document.querySelectorAll('.tab-content').forEach((el) => el.classList.add('hidden'));
    const target = document.getElementById(`tab-${tabId}`);
    if (target) target.classList.remove('hidden');

    // Update LNB active button styling
    document.querySelectorAll('.nav-btn').forEach((btn) => {
      const isMatch = btn.getAttribute('data-tab') === tabId;
      const icon = btn.querySelector('i');
      if (isMatch) {
        btn.classList.remove('font-bold', 'text-cozy-textSub', 'border-transparent', 'hover:bg-[#F3E9DC]');
        btn.classList.add('font-black', 'bg-[#E8DCC9]', 'text-cozy-textMain', 'border-cozy-cardBorderDark', 'shadow-2xs');
        if (icon) {
          icon.classList.remove('text-cozy-textSub');
          icon.classList.add('text-[#E76F51]');
        }
      } else {
        btn.classList.remove('font-black', 'bg-[#E8DCC9]', 'text-cozy-textMain', 'border-cozy-cardBorderDark', 'shadow-2xs');
        btn.classList.add('font-bold', 'text-cozy-textSub', 'border-transparent', 'hover:bg-[#F3E9DC]');
        if (icon) {
          icon.classList.remove('text-[#E76F51]');
          icon.classList.add('text-cozy-textSub');
        }
      }
    });

    // Notify tab-specific lifecycle hooks (layout resize / recenter)
    const M = window.TopCreatorModules || {};
    if (tabId === 'dashboard') M.channel?.renderDashboard?.();
    if (tabId === 'upgrade') M.upgrade?.onShow?.();
    if (tabId === 'artifact') M.artifact?.render?.();
    if (tabId === 'storyboard') M.storyboard?.onShow?.();
    if (tabId === 'stats') M.stats?.render?.();
  }

  function openTitle() {
    toggleMemoPopover(false);
    if (window.TopCreatorModules?.ingame?.isRunning?.()) {
      window.TopCreatorModules.ingame.stopSession(true);
    }
    showScreen('title');
  }

  function openChannel(tabId) {
    toggleMemoPopover(false);
    if (window.TopCreatorModules?.ingame?.isRunning?.()) {
      window.TopCreatorModules.ingame.stopSession(true);
    }
    showScreen('channel');
    refreshAllChannelViews();
    switchTab(tabId || currentTab || 'dashboard');
  }

  function changeSessionLevel(delta) {
    const s = window.TopCreatorState.state.session;
    const next = Math.max(1, Math.min(20, (s.selected || 1) + delta));
    s.selected = next;
    window.TopCreatorState.save();
    window.TopCreatorState.emit('sessionSelect', next);
    window.TopCreatorModules?.channel?.renderHeaderResources?.();
  }

  function startInGameSession(sessionOverride) {
    toggleMemoPopover(false);
    const sNum = sessionOverride || window.TopCreatorState.state.session.selected || 1;
    showScreen('ingame');
    if (window.TopCreatorModules?.ingame?.startSession) {
      window.TopCreatorModules.ingame.startSession(sNum);
    }
  }

  function bindShellEvents() {
    // LNB navigation clicks
    document.querySelectorAll('.nav-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tab = btn.getAttribute('data-tab');
        if (tab) switchTab(tab);
      });
    });

    // LNB collapse toggle
    const toggleBtn = document.getElementById('lnb-toggle-btn');
    const sidebar = document.getElementById('sidebar');
    if (toggleBtn && sidebar) {
      toggleBtn.addEventListener('click', () => {
        sidebarCollapsed = !sidebarCollapsed;
        if (sidebarCollapsed) {
          sidebar.classList.remove('w-56');
          sidebar.classList.add('w-[68px]');
          sidebar.querySelectorAll('.sidebar-text').forEach((el) => el.classList.add('hidden'));
        } else {
          sidebar.classList.remove('w-[68px]');
          sidebar.classList.add('w-56');
          sidebar.querySelectorAll('.sidebar-text').forEach((el) => el.classList.remove('hidden'));
        }
        // Recalculate storyboard board size if open
        if (currentTab === 'storyboard') {
          setTimeout(() => window.TopCreatorModules?.storyboard?.onShow?.(), 220);
        }
      });
    }

    // Top-right Message Envelope icon -> toggles speech-bubble memo popover
    const missionBtn = document.getElementById('mission-btn');
    if (missionBtn) {
      missionBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleMemoPopover();
      });
    }

    // Click outside memo popover closes it cleanly
    document.addEventListener('click', (e) => {
      const popover = document.getElementById('memo-popover');
      const anchor = document.getElementById('memo-popover-anchor');
      if (popover && !popover.classList.contains('hidden') && anchor && !anchor.contains(e.target)) {
        toggleMemoPopover(false);
      }
    });

    // Top-right Settings button
    const settingsBtn = document.getElementById('gnb-settings-btn');
    if (settingsBtn) {
      settingsBtn.addEventListener('click', () => {
        toggleMemoPopover(false);
        window.TopCreatorModules?.title?.openSettings?.();
      });
    }

    // Bottom Session Selector & Upload (Start Session) button
    document.getElementById('session-prev-btn')?.addEventListener('click', () => changeSessionLevel(-1));
    document.getElementById('session-next-btn')?.addEventListener('click', () => changeSessionLevel(1));
    document.getElementById('session-upload-btn')?.addEventListener('click', () => startInGameSession());

    // ESC key handling
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      const popover = document.getElementById('memo-popover');
      if (popover && !popover.classList.contains('hidden')) {
        toggleMemoPopover(false);
        return;
      }
      if (window.TopCreatorModules?.title?.isSettingsOpen?.()) {
        window.TopCreatorModules.title.closeSettings();
        return;
      }
      if (currentScreen === 'ingame' && window.TopCreatorModules?.ingame?.handleEscape) {
        window.TopCreatorModules.ingame.handleEscape();
      }
    });
  }

  function bootstrap() {
    const M = window.TopCreatorModules || {};

    M.title?.mount?.(document.getElementById('screen-title'));
    M.channel?.mountDashboard?.(document.getElementById('tab-dashboard'));
    M.upgrade?.mount?.(document.getElementById('tab-upgrade'));
    M.artifact?.mount?.(document.getElementById('tab-artifact'));
    M.storyboard?.mount?.(document.getElementById('tab-storyboard'));
    M.stats?.mount?.(document.getElementById('tab-stats'));
    M.ingame?.mount?.(document.getElementById('screen-ingame'));

    bindShellEvents();

    // Keep GNB & active panels synced whenever state changes
    window.TopCreatorState.subscribe((eventName) => {
      M.channel?.renderHeaderResources?.();
      if (eventName !== 'storyboard') {
        M.storyboard?.render?.();
      }
      if (currentScreen === 'channel') {
        if (currentTab === 'dashboard') M.channel?.renderDashboard?.();
        if (currentTab === 'stats') M.stats?.render?.();
        if (currentTab === 'upgrade' && eventName !== 'upgrade') M.upgrade?.render?.();
        if (currentTab === 'artifact') M.artifact?.render?.();
      }
      const popover = document.getElementById('memo-popover');
      if (popover && !popover.classList.contains('hidden')) {
        M.channel?.renderMemoPopover?.();
      }
    });

    // Always start on Main Title Screen when index.html is opened (PDF Page 5 requirement!)
    refreshAllChannelViews();
    showScreen('title');
  }

  window.TopCreatorApp = {
    openTitle,
    openChannel,
    switchTab,
    startInGameSession,
    startSession: startInGameSession,
    changeSessionLevel,
    toggleMemoPopover,
    refreshAllChannelViews,
    getCurrentScreen: () => currentScreen,
    getCurrentTab: () => currentTab
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }
})();
