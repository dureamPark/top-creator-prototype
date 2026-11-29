// ============================================================================
// Top Creator - Artifact Collection Module (PDF Page 1-3 + Revision Item 2)
// Clean 4x3 light-brown tile grid (12 artifacts: full-color when owned, dark
// charcoal silhouette when unowned) + right-side hover preview panel.
// ============================================================================
(function () {
  window.TopCreatorModules = window.TopCreatorModules || {};

  let container = null;
  let gridEl = null;
  let detailIconEl = null;
  let detailNameEl = null;
  let detailUnownedPillEl = null;
  let detailDescEl = null;
  let detailUnownedNoteEl = null;

  const tileDomMap = new Map();
  let activeArtifactId = 'energy_drink';
  let unsubState = null;

  function getArtifacts() {
    return (window.TopCreatorState && window.TopCreatorState.ARTIFACTS) || [];
  }

  function isArtifactOwned(artifactId) {
    return (window.TopCreatorState?.state?.ownedArtifacts || []).includes(artifactId);
  }

  function resolveArtifact(id) {
    const list = getArtifacts();
    return (
      list.find((item) => item.id === id) ||
      list.find((item) => item.id === 'energy_drink') ||
      list[0] ||
      null
    );
  }

  function applyOwnershipVisual(imgEl, isOwned, ownedShadowClass) {
    if (!imgEl) return;
    if (isOwned) {
      imgEl.classList.remove('artifact-unowned-silhouette');
      if (ownedShadowClass) imgEl.classList.add(ownedShadowClass);
    } else {
      if (ownedShadowClass) imgEl.classList.remove(ownedShadowClass);
      imgEl.classList.add('artifact-unowned-silhouette');
    }
  }

  function syncGridOwnership() {
    tileDomMap.forEach((entry, id) => {
      const isOwned = isArtifactOwned(id);
      entry.tile.dataset.owned = String(isOwned);
      applyOwnershipVisual(entry.img, isOwned, 'drop-shadow-[0_3px_6px_rgba(44,37,35,0.12)]');
    });
  }

  function updateDetailPanel(artifact) {
    if (!artifact || !detailIconEl || !detailNameEl || !detailDescEl) return;

    const isOwned = isArtifactOwned(artifact.id);

    if (detailIconEl.getAttribute('src') !== artifact.icon) {
      detailIconEl.src = artifact.icon;
    }
    detailIconEl.alt = artifact.name;
    applyOwnershipVisual(detailIconEl, isOwned, 'drop-shadow-[0_10px_18px_rgba(44,37,35,0.15)]');

    detailNameEl.textContent = artifact.name;
    detailDescEl.textContent = artifact.desc;

    if (detailUnownedPillEl) {
      detailUnownedPillEl.classList.toggle('hidden', isOwned);
      detailUnownedPillEl.classList.toggle('inline-flex', !isOwned);
    }
    if (detailUnownedNoteEl) {
      detailUnownedNoteEl.classList.toggle('hidden', isOwned);
    }
  }

  function selectArtifact(artifactId) {
    const art = resolveArtifact(artifactId);
    if (!art) return;

    activeArtifactId = art.id;

    tileDomMap.forEach((entry, id) => {
      if (id === activeArtifactId) {
        entry.tile.classList.add('is-active');
        entry.tile.setAttribute('aria-pressed', 'true');
      } else {
        entry.tile.classList.remove('is-active');
        entry.tile.setAttribute('aria-pressed', 'false');
      }
    });

    updateDetailPanel(art);
  }

  function buildGrid() {
    if (!gridEl) return;
    const artifacts = getArtifacts();
    gridEl.innerHTML = '';
    tileDomMap.clear();

    artifacts.forEach((art) => {
      const isOwned = isArtifactOwned(art.id);

      const tile = document.createElement('button');
      tile.type = 'button';
      tile.dataset.artifactId = art.id;
      tile.dataset.owned = String(isOwned);
      tile.setAttribute('aria-label', isOwned ? art.name : `${art.name} (미보유)`);
      tile.className =
        'group artifact-tile rounded-xl flex items-center justify-center p-3 relative cursor-pointer overflow-hidden min-h-0 min-w-0 focus:outline-none';

      const img = document.createElement('img');
      img.src = art.icon;
      img.alt = art.name;
      img.draggable = false;
      img.className =
        'max-w-[78%] max-h-[78%] object-contain transition-transform duration-200 group-hover:scale-110 pointer-events-none select-none';
      applyOwnershipVisual(img, isOwned, 'drop-shadow-[0_3px_6px_rgba(44,37,35,0.12)]');

      tile.appendChild(img);

      tile.addEventListener('mouseenter', () => {
        selectArtifact(art.id);
      });
      tile.addEventListener('focus', () => {
        selectArtifact(art.id);
      });
      tile.addEventListener('click', () => {
        selectArtifact(art.id);
      });

      gridEl.appendChild(tile);
      tileDomMap.set(art.id, { tile, img });
    });
  }

  function render() {
    if (!container) return;
    if (tileDomMap.size !== getArtifacts().length) {
      buildGrid();
    } else {
      syncGridOwnership();
    }
    selectArtifact(activeArtifactId);
  }

  function mount(containerEl) {
    if (!containerEl) return;

    if (unsubState) {
      unsubState();
      unsubState = null;
    }

    container = containerEl;
    activeArtifactId = 'energy_drink';

    container.innerHTML = `
      <div class="h-full w-full px-4 pt-4 pb-[88px] flex">
        <div class="w-full h-full bg-[#FFFCF8] border-2 border-[#E2D4C3] rounded-2xl p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 shadow-xs overflow-hidden">
          <!-- Left Side: Exact 4x3 Grid of 12 Light-Brown Rectangular Artifact Blocks -->
          <div class="lg:col-span-8 h-full min-h-0">
            <div id="artifact-grid" class="grid grid-cols-4 grid-rows-3 gap-3.5 h-full w-full"></div>
          </div>

          <!-- Right Side: Full-Height Warm Tan Hover Detail Panel -->
          <div class="lg:col-span-4 h-full min-h-0">
            <div class="bg-[#EAE1D3] border-2 border-[#DDD0BC] rounded-xl p-6 flex flex-col items-center justify-between h-full">
              <!-- Upper Display Zone: Floating Icon + Bold Name (+ optional 미보유 pill) -->
              <div class="flex-1 flex flex-col items-center justify-center w-full gap-4 min-h-0">
                <img
                  id="artifact-detail-icon"
                  src=""
                  alt=""
                  draggable="false"
                  class="w-40 h-40 xl:w-48 xl:h-48 object-contain animate-float-artifact select-none"
                />
                <div class="flex flex-wrap items-center justify-center gap-2 px-1">
                  <h3
                    id="artifact-detail-name"
                    class="text-lg font-black text-[#2C2523] text-center tracking-tight break-keep"
                  ></h3>
                  <span
                    id="artifact-detail-unowned-pill"
                    class="hidden items-center px-2 py-0.5 rounded-full bg-[#3A322E] text-[#F5EFE6] text-[10px] font-black tracking-wide shrink-0"
                  >미보유</span>
                </div>
              </div>

              <!-- Horizontal Divider -->
              <div class="w-full border-t-2 border-[#D6C7B3] my-3 shrink-0"></div>

              <!-- Lower Effect Zone -->
              <div class="w-full flex-1 flex flex-col min-h-0">
                <span class="text-sm font-black text-[#2C2523] mb-3 shrink-0">보유 효과</span>
                <div class="flex-1 flex flex-col items-center justify-center px-2 overflow-y-auto">
                  <p
                    id="artifact-detail-desc"
                    class="text-sm font-bold text-[#6E6156] text-center leading-relaxed break-keep"
                  ></p>
                  <p
                    id="artifact-detail-unowned-note"
                    class="hidden mt-3 text-[11px] font-semibold text-[#8E8176] text-center leading-snug break-keep"
                  >세션 플레이 중 시청자 전환 시 일정 확률로 획득 가능</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    gridEl = container.querySelector('#artifact-grid');
    detailIconEl = container.querySelector('#artifact-detail-icon');
    detailNameEl = container.querySelector('#artifact-detail-name');
    detailUnownedPillEl = container.querySelector('#artifact-detail-unowned-pill');
    detailDescEl = container.querySelector('#artifact-detail-desc');
    detailUnownedNoteEl = container.querySelector('#artifact-detail-unowned-note');

    buildGrid();
    selectArtifact(activeArtifactId);

    if (window.TopCreatorState && typeof window.TopCreatorState.subscribe === 'function') {
      unsubState = window.TopCreatorState.subscribe(() => {
        render();
      });
    }
  }

  window.TopCreatorModules.artifact = {
    mount,
    render
  };
})();
