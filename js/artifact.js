// ============================================================================
// Top Creator - Artifact Collection Module (PDF Page 2-3 Exact Spec)
// Clean 4x3 light-brown tile grid (12 artifacts) + right-side hover preview
// panel displaying floating icon, artifact name, divider, and effect details.
// ============================================================================
(function () {
  window.TopCreatorModules = window.TopCreatorModules || {};

  let container = null;
  let gridEl = null;
  let detailIconEl = null;
  let detailNameEl = null;
  let detailDescEl = null;

  const tileDomMap = new Map();
  let activeArtifactId = 'energy_drink';
  let unsubState = null;

  function getArtifacts() {
    return (window.TopCreatorState && window.TopCreatorState.ARTIFACTS) || [];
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

  function updateDetailPanel(artifact) {
    if (!artifact || !detailIconEl || !detailNameEl || !detailDescEl) return;

    if (detailIconEl.getAttribute('src') !== artifact.icon) {
      detailIconEl.src = artifact.icon;
    }
    detailIconEl.alt = artifact.name;
    detailNameEl.textContent = artifact.name;
    detailDescEl.textContent = artifact.desc;
  }

  function selectArtifact(artifactId) {
    const art = resolveArtifact(artifactId);
    if (!art) return;

    activeArtifactId = art.id;

    tileDomMap.forEach((tileEl, id) => {
      if (id === activeArtifactId) {
        tileEl.classList.add('is-active');
        tileEl.setAttribute('aria-pressed', 'true');
      } else {
        tileEl.classList.remove('is-active');
        tileEl.setAttribute('aria-pressed', 'false');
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
      const tile = document.createElement('button');
      tile.type = 'button';
      tile.dataset.artifactId = art.id;
      tile.setAttribute('aria-label', art.name);
      tile.className =
        'group artifact-tile rounded-xl flex items-center justify-center p-3 relative cursor-pointer overflow-hidden min-h-0 min-w-0 focus:outline-none';

      const img = document.createElement('img');
      img.src = art.icon;
      img.alt = art.name;
      img.draggable = false;
      img.className =
        'max-w-[78%] max-h-[78%] object-contain drop-shadow-[0_3px_6px_rgba(44,37,35,0.12)] transition-transform duration-200 group-hover:scale-110 pointer-events-none select-none';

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
      tileDomMap.set(art.id, tile);
    });
  }

  function render() {
    if (!container) return;
    if (tileDomMap.size !== getArtifacts().length) {
      buildGrid();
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
              <!-- Upper Display Zone: Floating Icon + Bold Name -->
              <div class="flex-1 flex flex-col items-center justify-center w-full gap-4 min-h-0">
                <img
                  id="artifact-detail-icon"
                  src=""
                  alt=""
                  draggable="false"
                  class="w-40 h-40 xl:w-48 xl:h-48 object-contain animate-float-artifact drop-shadow-[0_10px_18px_rgba(44,37,35,0.15)] select-none"
                />
                <h3
                  id="artifact-detail-name"
                  class="text-lg font-black text-[#2C2523] text-center tracking-tight break-keep"
                ></h3>
              </div>

              <!-- Horizontal Divider -->
              <div class="w-full border-t-2 border-[#D6C7B3] my-3 shrink-0"></div>

              <!-- Lower Effect Zone -->
              <div class="w-full flex-1 flex flex-col min-h-0">
                <span class="text-sm font-black text-[#2C2523] mb-3 shrink-0">보유 효과</span>
                <div class="flex-1 flex items-center justify-center px-2 overflow-y-auto">
                  <p
                    id="artifact-detail-desc"
                    class="text-sm font-bold text-[#6E6156] text-center leading-relaxed break-keep"
                  ></p>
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
    detailDescEl = container.querySelector('#artifact-detail-desc');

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
