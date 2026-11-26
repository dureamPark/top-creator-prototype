// ============================================================================
// Top Creator - Storyboard (Block Content) Module
// Faithfully ports block_content.html (10x10 Polyomino Board, 5-Tier Creator
// Award Badges, Seamless SVG Renderer, Shop, Trash, Synergy Bar, Block Bag)
// into the unified Channel Window shell with full TopCreatorState sync.
// ============================================================================
(function () {
  window.TopCreatorModules = window.TopCreatorModules || {};

  const GRID_SIZE = 10;
  const SLOT_UNLOCK_COST = 500;
  const BAG_EXPAND_COST = 10000;
  const BAG_EXPAND_STEP = 2;

  // --------------------------------------------------------------------------
  // 1) 5-Tier Creator Award Palette & Styles (exact match to block_content.html)
  // --------------------------------------------------------------------------
  const CREATOR_AWARDS = {
    1: { name: '플레이', label: '기본 플레이 배지', top: '#E9DFD0', bottom: '#C8B59C', block: '#BEA88D', edge: '#A38C70', face: '#B3997C', play: '#FFF9EE' },
    2: { name: '실버', label: '실버 버튼', top: '#F4F7F8', bottom: '#B6C3CD', block: '#AFBDC7', edge: '#8C9EA9', face: '#7D909C', play: '#F5FAFC' },
    3: { name: '골드', label: '골드 버튼', top: '#F8DFA1', bottom: '#D0A255', block: '#D5AD62', edge: '#AF833B', face: '#B58A3F', play: '#FFF7DC' },
    4: { name: '다이아', label: '다이아 버튼', top: '#F1FAFD', bottom: '#B4D1DF', block: '#A7CBDB', edge: '#7FA5BB', face: '#83A6B9', play: '#F8FDFF' },
    5: { name: '루비', label: '루비 버튼', top: '#EFA394', bottom: '#BF6264', block: '#C87979', edge: '#9C5057', face: '#A44C55', play: '#FFF4E9' }
  };

  const TIER_STYLES = {
    1: {
      name: '일반', colorName: '웜 베이지',
      base: CREATOR_AWARDS[1].block, lip: CREATOR_AWARDS[1].edge, shadow: 'rgba(71, 57, 43, 0.12)',
      accentBar: CREATOR_AWARDS[1].block, textColor: 'text-[#886E53]',
      cardClass: 'bg-[#FAF6F0] hover:bg-[#FFFCF8] border-[#DFD1BE] hover:border-[#BEA88D]',
      shopSlotClass: 'bg-[#FAF6F0] hover:bg-[#FFFCF8] border-[#DFD1BE] hover:border-[#BEA88D]',
      previewBg: 'bg-[#EEE5D8]'
    },
    2: {
      name: '고급', colorName: '소프트 실버',
      base: CREATOR_AWARDS[2].block, lip: CREATOR_AWARDS[2].edge, shadow: 'rgba(54, 66, 77, 0.12)',
      accentBar: CREATOR_AWARDS[2].block, textColor: 'text-[#627681]',
      cardClass: 'bg-[#FAF9F6] hover:bg-[#FFFCF8] border-[#D4DCE1] hover:border-[#AFBDC7]',
      shopSlotClass: 'bg-[#FAF9F6] hover:bg-[#FFFCF8] border-[#D4DCE1] hover:border-[#AFBDC7]',
      previewBg: 'bg-[#ECF0F2]'
    },
    3: {
      name: '희귀', colorName: '샴페인 골드',
      base: CREATOR_AWARDS[3].block, lip: CREATOR_AWARDS[3].edge, shadow: 'rgba(87, 65, 29, 0.12)',
      accentBar: CREATOR_AWARDS[3].block, textColor: 'text-[#916A2B]',
      cardClass: 'bg-[#FCF8F0] hover:bg-[#FFFCF8] border-[#E5D5B3] hover:border-[#D5AD62]',
      shopSlotClass: 'bg-[#FCF8F0] hover:bg-[#FFFCF8] border-[#E5D5B3] hover:border-[#D5AD62]',
      previewBg: 'bg-[#F5EACF]'
    },
    4: {
      name: '영웅', colorName: '아이스 블루',
      base: CREATOR_AWARDS[4].block, lip: CREATOR_AWARDS[4].edge, shadow: 'rgba(52, 80, 93, 0.12)',
      accentBar: CREATOR_AWARDS[4].block, textColor: 'text-[#557E93]',
      cardClass: 'bg-[#F8FAF8] hover:bg-[#FFFCF8] border-[#C5DCE4] hover:border-[#A7CBDB]',
      shopSlotClass: 'bg-[#F8FAF8] hover:bg-[#FFFCF8] border-[#C5DCE4] hover:border-[#A7CBDB]',
      previewBg: 'bg-[#E8F2F4]'
    },
    5: {
      name: '전설', colorName: '더스티 루비',
      base: CREATOR_AWARDS[5].block, lip: CREATOR_AWARDS[5].edge, shadow: 'rgba(93, 44, 51, 0.12)',
      accentBar: CREATOR_AWARDS[5].block, textColor: 'text-[#96565E]',
      cardClass: 'tier5-card-surface', shopSlotClass: 'tier5-card-surface',
      previewBg: 'bg-[#F5E4E0]'
    }
  };

  // Shop refresh block generation templates
  const SHOP_SHAPES = [
    { suffix: 'L-앵글', shape: [[0, 0], [1, 0], [1, 1]] },
    { suffix: '브릿지', shape: [[0, 0], [0, 1], [1, 1]] },
    { suffix: '미니 레일', shape: [[0, 0], [0, 1], [0, 2]] },
    { suffix: 'T-코어', shape: [[0, 0], [0, 1], [0, 2], [1, 1]] },
    { suffix: '롱 레일', shape: [[0, 0], [0, 1], [0, 2], [0, 3]] },
    { suffix: '앵글 코어', shape: [[0, 0], [1, 0], [2, 0], [2, 1]] },
    { suffix: 'Z-웨이브', shape: [[0, 0], [0, 1], [1, 1], [1, 2]] },
    { suffix: '크라운 큐브', shape: [[0, 0], [0, 1], [1, 0], [1, 1]] }
  ];

  const TIER_SHOP_CONFIG = {
    1: { minVal: 0.95, maxVal: 1.45, priceVal: 800, priceText: '0.8K G' },
    2: { minVal: 2.15, maxVal: 2.95, priceVal: 2000, priceText: '2K G' },
    3: { minVal: 3.85, maxVal: 4.85, priceVal: 4000, priceText: '4K G' },
    4: { minVal: 6.30, maxVal: 7.75, priceVal: 8000, priceText: '8K G' },
    5: { minVal: 10.90, maxVal: 13.40, priceVal: 15000, priceText: '15K G' }
  };

  // Module runtime state
  let rootContainer = null;
  let activeFilter = 'all';
  let dragContext = null; // { source: 'inventory', block: {...} }
  let lastPreviewCoord = null; // [r, c]
  let activeSlotHover = null;
  let awardBadgeSequence = 0;
  let resizeObserver = null;
  let globalListenersBound = false;
  let unsubscribeState = null;

  // --------------------------------------------------------------------------
  // State Access Helpers
  // --------------------------------------------------------------------------
  function getState() {
    return window.TopCreatorState.state;
  }

  function ensureStoryboardState() {
    const st = getState();
    if (!st.storyboard) {
      const def = window.TopCreatorState.createDefaultState().storyboard;
      st.storyboard = def;
    }
    const sb = st.storyboard;
    if (typeof sb.shopLevel !== 'number' || sb.shopLevel < 1) sb.shopLevel = 3;
    if (typeof sb.bagCapacity !== 'number' || sb.bagCapacity < 6) sb.bagCapacity = 12;
    if (!Array.isArray(sb.unlockedGrid) || sb.unlockedGrid.length !== GRID_SIZE) {
      sb.unlockedGrid = Array.from({ length: GRID_SIZE }, (_, r) =>
        Array.from({ length: GRID_SIZE }, (_, c) => (r >= 2 && r <= 7 && c >= 2 && c <= 7))
      );
    }
    if (!Array.isArray(sb.placedBlocks)) sb.placedBlocks = [];
    if (!Array.isArray(sb.inventoryBlocks)) sb.inventoryBlocks = [];
    if (!Array.isArray(sb.shopBlocks)) sb.shopBlocks = [];
    if (!sb.synergy) sb.synergy = { atk: 0, crit: 0, gold: 0, total: 0 };
    return sb;
  }

  function getGold() {
    return Number(getState().resources.gold) || 0;
  }

  function persistAndNotify(reason) {
    window.TopCreatorState.save();
    window.TopCreatorState.emit('change', reason || 'storyboard');
  }

  function toast(msg, tone) {
    if (window.TopCreatorState && typeof window.TopCreatorState.showToast === 'function') {
      window.TopCreatorState.showToast(msg, tone || 'default');
    }
  }

  function formatGoldPriceText(priceVal) {
    const num = Number(priceVal) || 0;
    if (num >= 1000) {
      return `${(num / 1000).toFixed(1).replace(/\.0$/, '')}K G`;
    }
    return `${num} G`;
  }

  function cloneShape(shape) {
    return shape.map((pt) => [pt[0], pt[1]]);
  }

  function rotateShapeCW(shape) {
    const rotated = shape.map(([r, c]) => [c, -r]);
    const minR = Math.min(...rotated.map(([r]) => r));
    const minC = Math.min(...rotated.map(([, c]) => c));
    return rotated.map(([r, c]) => [r - minR, c - minC]);
  }

  // --------------------------------------------------------------------------
  // 2) Seamless Polyomino SVG Renderer & 5-Tier Award Badges
  // --------------------------------------------------------------------------
  function buildSeamlessBlockSVGContent(cells, tier, cellSize, pad) {
    const cs = typeof cellSize === 'number' ? cellSize : 10;
    const padding = typeof pad === 'number' ? pad : 0.52;
    const style = TIER_STYLES[tier] || TIER_STYLES[1];
    const cellSet = new Set(cells.map(([r, c]) => `${r},${c}`));
    const has = (r, c) => cellSet.has(`${r},${c}`);

    function buildUnionLayer(inset, yOffset, radiusRatio, fillAttr) {
      const rad = Math.max(0, cs * radiusRatio);
      const overlap = cs * 0.025;
      let out = '';

      cells.forEach(([r, c]) => {
        const hasT = has(r - 1, c);
        const hasB = has(r + 1, c);
        const hasL = has(r, c - 1);
        const hasR = has(r, c + 1);

        const x1 = c * cs + (hasL ? -overlap : inset);
        const y1 = r * cs + (hasT ? -overlap : inset) + yOffset;
        const x2 = (c + 1) * cs - (hasR ? -overlap : inset);
        const y2 = (r + 1) * cs - (hasB ? -overlap : inset) + yOffset;
        const w = x2 - x1;
        const h = y2 - y1;
        if (w <= 0 || h <= 0) return;

        out += `<rect x="${x1.toFixed(2)}" y="${y1.toFixed(2)}" width="${w.toFixed(2)}" height="${h.toFixed(2)}" rx="${rad.toFixed(2)}" fill="${fillAttr}" />`;

        if (hasR && rad > 0) {
          const rHasT = has(r - 1, c + 1);
          const rHasB = has(r + 1, c + 1);
          const by1 = r * cs + ((hasT && rHasT) ? -overlap : inset) + yOffset;
          const by2 = (r + 1) * cs - ((hasB && rHasB) ? -overlap : inset) + yOffset;
          const bx = (c + 1) * cs - rad * 1.15;
          const bw = rad * 2.3;
          const bh = by2 - by1;
          if (bh > 0) {
            out += `<rect x="${bx.toFixed(2)}" y="${by1.toFixed(2)}" width="${bw.toFixed(2)}" height="${bh.toFixed(2)}" fill="${fillAttr}" />`;
          }
        }

        if (hasB && rad > 0) {
          const bHasL = has(r + 1, c - 1);
          const bHasR = has(r + 1, c + 1);
          const bx1 = c * cs + ((hasL && bHasL) ? -overlap : inset);
          const bx2 = (c + 1) * cs - ((hasR && bHasR) ? -overlap : inset);
          const by = (r + 1) * cs - rad * 1.15 + yOffset;
          const bh = rad * 2.3;
          const bw = bx2 - bx1;
          if (bw > 0) {
            out += `<rect x="${bx1.toFixed(2)}" y="${by.toFixed(2)}" width="${bw.toFixed(2)}" height="${bh.toFixed(2)}" fill="${fillAttr}" />`;
          }
        }

        if (hasR && hasB && has(r + 1, c + 1) && rad > 0) {
          const jx = (c + 1) * cs - rad * 1.15;
          const jy = (r + 1) * cs - rad * 1.15 + yOffset;
          const js = rad * 2.3;
          out += `<rect x="${jx.toFixed(2)}" y="${jy.toFixed(2)}" width="${js.toFixed(2)}" height="${js.toFixed(2)}" fill="${fillAttr}" />`;
        }
      });

      return out;
    }

    let svgParts = '';

    // 1) Soft contact shadow
    svgParts += buildUnionLayer(padding, cs * 0.085, 0.21, style.shadow);

    // 2) 2.5D matte lower lip
    svgParts += buildUnionLayer(padding, cs * 0.048, 0.21, style.lip);

    // 3) Main matte body
    svgParts += buildUnionLayer(padding, 0, 0.21, style.base);

    // 4) Uniform warm cream top highlight across all tiers
    cells.forEach(([r, c]) => {
      if (!has(r - 1, c)) {
        const hasL = has(r, c - 1);
        const hasR = has(r, c + 1);
        const x1 = c * cs + (hasL ? 0 : padding + cs * 0.16);
        const x2 = (c + 1) * cs - (hasR ? 0 : padding + cs * 0.16);
        const hlW = x2 - x1;
        if (hlW > 0) {
          const hlColor = 'rgba(255, 252, 246, 0.28)';
          svgParts += `<rect x="${x1.toFixed(2)}" y="${(r * cs + padding + cs * 0.035).toFixed(2)}" width="${hlW.toFixed(2)}" height="${(cs * 0.045).toFixed(2)}" rx="${(cs * 0.02).toFixed(2)}" fill="${hlColor}" />`;
        }
      }
    });

    return svgParts;
  }

  function createMiniSeamlessSVG(shape, tier) {
    const maxR = Math.max(...shape.map((p) => p[0])) + 1;
    const maxC = Math.max(...shape.map((p) => p[1])) + 1;
    const cs = 18;
    const vw = maxC * cs;
    const vh = maxR * cs;
    const rawContent = buildSeamlessBlockSVGContent(shape, tier, cs, 1.0);

    return `
      <svg viewBox="-2 -2 ${vw + 4} ${vh + 6}" class="max-w-full max-h-full overflow-visible" style="width: ${Math.min(58, maxC * 17)}px; height: ${Math.min(48, maxR * 17)}px;">
        ${rawContent}
      </svg>
    `;
  }

  function renderTierPipsHTML(tier) {
    const style = TIER_STYLES[tier] || TIER_STYLES[1];
    const award = CREATOR_AWARDS[tier] || CREATOR_AWARDS[1];
    const uid = `creator-award-${++awardBadgeSequence}`;
    const gradient = `url(#${uid}-metal)`;
    let plaque;

    if (tier === 4) {
      // Diamond: octagonal plaque with faceted pearl sheen
      plaque = `
        <path d="M10 3.5H22L28 9.5V22.5L22 28.5H10L4 22.5V9.5Z" fill="${award.edge}" opacity="0.2" transform="translate(0 1)"/>
        <path d="M10 3H22L28 9V22L22 28H10L4 22V9Z" fill="${gradient}" stroke="${award.edge}" stroke-width="1"/>
        <path d="M10 3L12 7H20L22 3Z M4 9L8 11V20L4 22Z" fill="#FFFFFF" opacity="0.62"/>
        <path d="M28 9L24 11V20L28 22Z M10 28L12 24H20L22 28Z" fill="${award.edge}" opacity="0.25"/>
        <path d="M12 7H20L24 11V20L20 24H12L8 20V11Z" fill="#EFF8FA" fill-opacity="0.45" stroke="#FFFFFF" stroke-opacity="0.72" stroke-width="0.7"/>
        <rect x="9.5" y="10.5" width="13" height="10" rx="3" fill="${award.face}"/>
        <path d="M14.5 12.8L19 15.5L14.5 18.2Z" fill="${award.play}"/>
        <path d="M12.5 23H19.5" stroke="${award.edge}" stroke-width="0.9" stroke-linecap="round" opacity="0.55"/>
      `;
    } else if (tier === 5) {
      // Ruby: faceted coral gem plaque with bold play mark
      plaque = `
        <path d="M16 2.5L26 7.5L28 19.5L23 27L16 30L9 27L4 19.5L6 7.5Z" fill="${award.edge}" opacity="0.22" transform="translate(0 0.5)"/>
        <path d="M16 2L26 7L28 19L23 26.5L16 29.5L9 26.5L4 19L6 7Z" fill="${gradient}" stroke="${award.edge}" stroke-width="1" stroke-linejoin="round"/>
        <path d="M16 2L12 8L6 7Z M16 2L20 8L26 7Z M6 7L9 12L4 19Z" fill="#FFDFCE" opacity="0.55"/>
        <path d="M26 7L23 12L28 19L23 26.5L20 22L16 29.5L9 26.5L12 22" fill="${award.edge}" opacity="0.25"/>
        <path d="M12 8H20L23 12V20L20 23H12L9 20V12Z" fill="#F6B1A2" fill-opacity="0.26" stroke="#FFD2BF" stroke-width="0.65"/>
        <rect x="8.5" y="10.5" width="15" height="10.5" rx="3.5" fill="${award.face}"/>
        <path d="M14.2 12.7L19.5 15.75L14.2 18.8Z" fill="${award.play}"/>
        <path d="M13 24L16 25.5L19 24" fill="none" stroke="#FFE0C9" stroke-width="0.85" stroke-linecap="round" opacity="0.8"/>
      `;
    } else {
      // Play / Silver / Gold classic vertical plaque
      plaque = `
        <rect x="5" y="3.5" width="22" height="26" rx="4.5" fill="${award.edge}" opacity="0.22"/>
        <rect x="5" y="2.5" width="22" height="26" rx="4.5" fill="${gradient}" stroke="${award.edge}" stroke-width="1"/>
        <rect x="7" y="4.5" width="18" height="22" rx="3" fill="none" stroke="#FFFEF9" stroke-width="0.7" opacity="0.55"/>
        <path d="M7 5H21L11 26H8Z" fill="#FFFFFF" opacity="${tier === 1 ? '0.08' : '0.18'}"/>
        <rect x="8" y="10" width="16" height="11" rx="3.5" fill="${award.face}"/>
        <path d="M14 12.6L19 15.5L14 18.4Z" fill="${award.play}"/>
        <path d="M12.5 24H19.5" stroke="${award.edge}" stroke-width="1" stroke-linecap="round" opacity="0.55"/>
      `;
    }

    return `
      <span class="tier-badge" role="img" data-award-tier="${tier}" aria-label="티어 ${tier} · ${award.label} · ${style.name}" title="Tier ${tier} · ${award.label} · ${style.name}">
        <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">
          <defs><linearGradient id="${uid}-metal" x1="0" y1="0" x2="0.8" y2="1"><stop offset="0" stop-color="${award.top}"/><stop offset="0.46" stop-color="${award.top}"/><stop offset="1" stop-color="${award.bottom}"/></linearGradient></defs>
          ${plaque}
        </svg>
      </span>`;
  }

  // --------------------------------------------------------------------------
  // 3) Tooltip Management (Mounted directly on document.body so fixed never clips)
  // --------------------------------------------------------------------------
  function ensureSlotTooltip() {
    let tip = document.getElementById('slot-unlock-tooltip');
    if (!tip) {
      tip = document.createElement('div');
      tip.id = 'slot-unlock-tooltip';
      tip.className = 'slot-unlock-tooltip';
      tip.setAttribute('role', 'tooltip');
      tip.hidden = true;
      document.body.appendChild(tip);
    }
    return tip;
  }

  function showSlotUnlockTooltip(tile) {
    if (!tile || !tile.isConnected || dragContext) return;
    if (activeSlotHover && activeSlotHover !== tile) {
      activeSlotHover.removeAttribute('aria-describedby');
    }
    activeSlotHover = tile;

    const currentGold = getGold();
    const affordable = currentGold >= SLOT_UNLOCK_COST;
    const tip = ensureSlotTooltip();
    tip.dataset.state = affordable ? 'available' : 'insufficient';
    tip.innerHTML = `
      <div class="slot-tooltip-heading"><span>슬롯 해금</span><span class="slot-tooltip-state">${affordable ? '구매 가능' : '구매 불가'}</span></div>
      <div class="slot-tooltip-price">${SLOT_UNLOCK_COST.toLocaleString('ko-KR')} G</div>
      <div class="slot-tooltip-hint">${affordable ? '클릭하여 해금' : `골드 부족 · ${(SLOT_UNLOCK_COST - currentGold).toLocaleString('ko-KR')} G 더 필요해요`}</div>
    `;
    tip.hidden = false;
    tile.setAttribute('aria-describedby', 'slot-unlock-tooltip');

    const rect = tile.getBoundingClientRect();
    const bounds = tip.getBoundingClientRect();
    const left = Math.min(
      Math.max(8, rect.left + rect.width / 2 - bounds.width / 2),
      Math.max(8, window.innerWidth - bounds.width - 8)
    );
    const top = rect.top >= bounds.height + 12 ? rect.top - bounds.height - 8 : rect.bottom + 8;
    tip.style.left = `${left}px`;
    tip.style.top = `${Math.max(8, Math.min(top, window.innerHeight - bounds.height - 8))}px`;
  }

  function hideSlotUnlockTooltip() {
    if (activeSlotHover) {
      activeSlotHover.removeAttribute('aria-describedby');
      activeSlotHover = null;
    }
    const tip = document.getElementById('slot-unlock-tooltip');
    if (tip) tip.hidden = true;
  }

  function hideBoardHoverTooltip() {
    const tip = document.getElementById('board-hover-tooltip');
    if (tip) {
      tip.classList.add('hidden');
      tip.classList.remove('flex');
    }
  }

  function setPlacedBlocksDragPassThrough(enabled) {
    const svg = document.getElementById('placed-blocks-svg');
    if (!svg) return;
    svg.querySelectorAll('.placed-block-group').forEach((g) => {
      g.style.pointerEvents = enabled ? 'none' : '';
    });
  }

  // --------------------------------------------------------------------------
  // 4) 10x10 Board Logic & Rendering
  // --------------------------------------------------------------------------
  function isCellOccupied(r, c, ignoreBlockId) {
    const sb = ensureStoryboardState();
    return sb.placedBlocks.some((b) => {
      if (ignoreBlockId && b.id === ignoreBlockId) return false;
      return b.shape.some(([dr, dc]) => b.anchor[0] + dr === r && b.anchor[1] + dc === c);
    });
  }

  function canPlaceShapeAt(shape, anchorR, anchorC, ignoreBlockId) {
    const sb = ensureStoryboardState();
    return shape.every(([dr, dc]) => {
      const r = anchorR + dr;
      const c = anchorC + dc;
      if (r < 0 || r >= GRID_SIZE || c < 0 || c >= GRID_SIZE) return false;
      if (!sb.unlockedGrid[r] || !sb.unlockedGrid[r][c]) return false;
      if (isCellOccupied(r, c, ignoreBlockId)) return false;
      return true;
    });
  }

  function refreshLockedSlotAffordability() {
    const affordable = String(getGold() >= SLOT_UNLOCK_COST);
    const scope = rootContainer || document;
    scope.querySelectorAll('[data-slot-lock="true"]').forEach((tile) => {
      tile.dataset.slotAffordable = affordable;
    });
    if (activeSlotHover && activeSlotHover.isConnected) {
      showSlotUnlockTooltip(activeSlotHover);
    }
  }

  function updateSynergySummary() {
    const sb = ensureStoryboardState();
    let atk = 0;
    let crit = 0;
    let gold = 0;

    sb.placedBlocks.forEach((b) => {
      const label = String(b.statLabel || '');
      const match = label.match(/[\d.]+/);
      const val = parseFloat(match ? match[0] : '0') || 0;
      if (label.includes('올스탯')) {
        const share = val / 3;
        atk += share;
        crit += share;
        gold += share;
      } else if (b.category === 'crit') {
        crit += val;
      } else if (b.category === 'gold') {
        gold += val;
      } else {
        atk += val;
      }
    });

    const total = atk + crit + gold;

    // Persist exact synergy numbers into TopCreatorState for In-Game Session combat stats
    sb.synergy = {
      atk: Number(atk.toFixed(2)),
      crit: Number(crit.toFixed(2)),
      gold: Number(gold.toFixed(2)),
      total: Number(total.toFixed(2))
    };

    const atkEl = document.getElementById('stat-atk-val');
    const critEl = document.getElementById('stat-crit-val');
    const goldEl = document.getElementById('stat-gold-val');
    const totalEl = document.getElementById('total-bonus-pct');
    if (atkEl) atkEl.textContent = `+${atk.toFixed(2)}%`;
    if (critEl) critEl.textContent = `+${crit.toFixed(2)}%`;
    if (goldEl) goldEl.textContent = `+${gold.toFixed(2)}%`;
    if (totalEl) totalEl.textContent = `+${total.toFixed(2)}%`;
  }

  function renderPlacedBlocksSVG() {
    const svg = document.getElementById('placed-blocks-svg');
    if (!svg) return;
    const sb = ensureStoryboardState();

    svg.querySelectorAll('.placed-block-group, .preview-group').forEach((el) => el.remove());

    sb.placedBlocks.forEach((block) => {
      const absCells = block.shape.map(([dr, dc]) => [block.anchor[0] + dr, block.anchor[1] + dc]);
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g.setAttribute('class', `placed-block-group tier-block-${block.tier} pointer-events-auto`);
      g.innerHTML = buildSeamlessBlockSVGContent(absCells, block.tier, 10, 0.52);

      // Hover tooltip above placed block
      g.addEventListener('mouseenter', () => {
        if (dragContext) return;
        const tip = document.getElementById('board-hover-tooltip');
        if (!tip) return;
        const minR = Math.min(...absCells.map((p) => p[0]));
        const avgC = absCells.reduce((s, p) => s + p[1], 0) / absCells.length + 0.5;
        const award = CREATOR_AWARDS[block.tier] || CREATOR_AWARDS[1];
        tip.innerHTML = `<span class="text-white/70">${award.label}</span> <span>${block.name} · ${block.statLabel}</span> <span class="text-white/55 ml-1">(클릭 회수)</span>`;
        tip.style.left = `${avgC * 10}%`;
        tip.style.top = `${Math.max(4, minR * 10 - 1)}%`;
        tip.classList.remove('hidden');
        tip.classList.add('flex');
      });

      g.addEventListener('mouseleave', () => {
        hideBoardHoverTooltip();
      });

      // Click to recall back into bag
      g.addEventListener('click', () => {
        hideBoardHoverTooltip();
        recallBlockToInventory(block.id);
      });

      svg.appendChild(g);
    });
  }

  function renderBoardGrid() {
    hideSlotUnlockTooltip();
    const gridContainer = document.getElementById('main-storyboard-grid');
    if (!gridContainer) return;

    const sb = ensureStoryboardState();
    gridContainer.innerHTML = '';

    let unlockedTotal = 0;

    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        const isUnlocked = Boolean(sb.unlockedGrid[r] && sb.unlockedGrid[r][c]);
        if (isUnlocked) unlockedTotal++;

        const cellWrap = document.createElement('div');
        cellWrap.className = 'w-full h-full p-[2px] relative';
        cellWrap.dataset.row = r;
        cellWrap.dataset.col = c;

        const tile = document.createElement('div');
        tile.className = 'w-full h-full rounded-md transition duration-150 flex items-center justify-center relative';

        if (isUnlocked) {
          tile.classList.add('bg-[#F8F4ED]', 'border', 'border-[#E7DFD3]', 'hover:bg-white');
          tile.addEventListener('dragover', (e) => {
            e.preventDefault();
            highlightDropPreview(r, c);
          });
          tile.addEventListener('drop', (e) => {
            e.preventDefault();
            clearDropPreview();
            handleDropOnBoard(r, c);
          });
        } else {
          tile.classList.add('bg-[#E4DCD0]', 'border', 'border-[#D4C9B9]', 'hover:bg-[#EBD9AE]/70', 'cursor-pointer', 'group');
          tile.innerHTML = `<i class="fa-solid fa-lock text-[#A39684] text-xs sm:text-sm group-hover:scale-110 transition"></i>`;
          tile.dataset.slotLock = 'true';
          tile.addEventListener('mouseenter', () => showSlotUnlockTooltip(tile));
          tile.addEventListener('mouseleave', hideSlotUnlockTooltip);
          tile.addEventListener('click', () => unlockSlot(r, c));
          // Show red preview cleanly if dragging a block over locked cells
          tile.addEventListener('dragover', (e) => {
            if (!dragContext) return;
            e.preventDefault();
            highlightDropPreview(r, c);
          });
          tile.addEventListener('drop', (e) => {
            if (!dragContext) return;
            e.preventDefault();
            clearDropPreview();
            handleDropOnBoard(r, c);
          });
        }

        cellWrap.appendChild(tile);
        gridContainer.appendChild(cellWrap);
      }
    }

    const slotCountEl = document.getElementById('unlocked-slot-count');
    if (slotCountEl) slotCountEl.textContent = `${unlockedTotal} / 100`;

    const summaryEl = document.getElementById('board-status-summary');
    if (summaryEl) summaryEl.textContent = `배치된 블록 ${sb.placedBlocks.length}개 (${unlockedTotal} / 100 칸 해금)`;

    refreshLockedSlotAffordability();
    updateSynergySummary();
    renderPlacedBlocksSVG();
  }

  function highlightDropPreview(r, c) {
    if (!dragContext) return;
    lastPreviewCoord = [r, c];
    const svg = document.getElementById('placed-blocks-svg');
    if (!svg) return;
    svg.querySelectorAll('.preview-group').forEach((el) => el.remove());

    const valid = canPlaceShapeAt(dragContext.block.shape, r, c);
    const absCells = dragContext.block.shape.map(([dr, dc]) => [r + dr, c + dc]);
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('class', 'preview-group pointer-events-none');

    absCells.forEach(([cr, cc]) => {
      if (cr >= 0 && cr < GRID_SIZE && cc >= 0 && cc < GRID_SIZE) {
        g.innerHTML += `<rect x="${cc * 10 + 0.6}" y="${cr * 10 + 0.6}" width="8.8" height="8.8" rx="1.6" fill="${valid ? 'rgba(106, 174, 152, 0.42)' : 'rgba(217, 114, 100, 0.48)'}" stroke="${valid ? '#50917B' : '#B9584B'}" stroke-width="0.55" />`;
      }
    });
    svg.appendChild(g);
  }

  function clearDropPreview() {
    lastPreviewCoord = null;
    const svg = document.getElementById('placed-blocks-svg');
    if (svg) svg.querySelectorAll('.preview-group').forEach((el) => el.remove());
  }

  function resetTrashHighlight() {
    const trash = document.getElementById('trash-dropzone');
    if (trash) {
      trash.classList.remove('border-[#DF715A]', 'bg-[#FBE9E3]', 'trash-zone-active');
    }
  }

  function handleDropOnBoard(r, c) {
    if (!dragContext) return;
    const sb = ensureStoryboardState();
    const b = dragContext.block;

    if (!canPlaceShapeAt(b.shape, r, c)) {
      toast('해당 위치에는 배치할 수 없습니다! (잠긴 칸이거나 다른 블록과 겹칩니다)', 'coral');
      dragContext = null;
      setPlacedBlocksDragPassThrough(false);
      resetTrashHighlight();
      return;
    }

    if (dragContext.source === 'inventory') {
      sb.inventoryBlocks = sb.inventoryBlocks.filter((item) => item.id !== b.id);
      const sellPrice = Number(b.sellPrice) || 800;
      const basePrice = Math.round(sellPrice / 0.8);
      sb.placedBlocks.push({
        id: 'pb-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
        name: b.name,
        tier: b.tier,
        statLabel: b.statLabel,
        price: basePrice,
        sellPrice: sellPrice,
        category: b.category,
        shape: cloneShape(b.shape),
        anchor: [r, c]
      });

      dragContext = null;
      setPlacedBlocksDragPassThrough(false);
      resetTrashHighlight();
      renderBoardGrid();
      renderInventory();
      persistAndNotify('storyboard');
      toast(`[${b.name}] 배치 완료! (${b.statLabel})`, 'teal');
    } else {
      dragContext = null;
      setPlacedBlocksDragPassThrough(false);
      resetTrashHighlight();
    }
  }

  function recallBlockToInventory(blockId) {
    const sb = ensureStoryboardState();
    const idx = sb.placedBlocks.findIndex((b) => b.id === blockId);
    if (idx === -1) return;

    if (sb.inventoryBlocks.length >= sb.bagCapacity) {
      toast(`가방이 가득 차서 회수할 수 없습니다! (${sb.inventoryBlocks.length} / ${sb.bagCapacity})`, 'coral');
      return;
    }

    const [removed] = sb.placedBlocks.splice(idx, 1);
    const basePrice = Number(removed.price) || 1000;
    const sellPrice = Number(removed.sellPrice) || Math.round(basePrice * 0.8);
    const statMatch = String(removed.statLabel || '').match(/\+[\d.]+/);

    sb.inventoryBlocks.unshift({
      id: 'inv-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      name: removed.name,
      tier: removed.tier,
      category: removed.category,
      statShort: statMatch ? statMatch[0] : '+1.50',
      statLabel: removed.statLabel,
      price: formatGoldPriceText(basePrice),
      sellPrice: sellPrice,
      shape: cloneShape(removed.shape)
    });

    renderBoardGrid();
    renderInventory();
    persistAndNotify('storyboard');
    toast(`[${removed.name}] 가방으로 회수 완료`, 'default');
  }

  function unlockSlot(r, c) {
    hideSlotUnlockTooltip();
    const st = getState();
    const sb = ensureStoryboardState();
    if (sb.unlockedGrid[r] && sb.unlockedGrid[r][c]) return;

    if (getGold() < SLOT_UNLOCK_COST) {
      toast(`골드가 부족합니다! (${(SLOT_UNLOCK_COST - getGold()).toLocaleString('ko-KR')} G 더 필요)`, 'coral');
      return;
    }

    st.resources.gold -= SLOT_UNLOCK_COST;
    sb.unlockedGrid[r][c] = true;
    renderBoardGrid();
    persistAndNotify('storyboard');
    toast(`슬롯 (${r + 1}, ${c + 1}) 해금 완료! (-${SLOT_UNLOCK_COST.toLocaleString('ko-KR')} G)`, 'teal');
  }

  // --------------------------------------------------------------------------
  // 5) Block Bag (Inventory) & Shop Rendering
  // --------------------------------------------------------------------------
  function syncFilterButtonsUI() {
    const scope = rootContainer || document;
    scope.querySelectorAll('.inv-filter-btn').forEach((btn) => {
      const isMatch = btn.dataset.filter === activeFilter;
      btn.className = isMatch
        ? 'inv-filter-btn px-2.5 py-1 rounded-lg text-[10px] font-black bg-[#E8DCC9] text-[#2C2523] border border-[#C9B9A4] cursor-pointer'
        : 'inv-filter-btn px-2.5 py-1 rounded-lg text-[10px] font-bold text-[#7C6F64] hover:bg-[#F3E9DC] cursor-pointer';
    });
  }

  function renderInventory() {
    const container = document.getElementById('inventory-container');
    if (!container) return;

    const prevScrollTop = container.scrollTop;
    const sb = ensureStoryboardState();
    container.innerHTML = '';

    const filtered = activeFilter === 'all'
      ? sb.inventoryBlocks
      : sb.inventoryBlocks.filter((b) => b.category === activeFilter);

    filtered.forEach((block) => {
      const style = TIER_STYLES[block.tier] || TIER_STYLES[1];
      const award = CREATOR_AWARDS[block.tier] || CREATOR_AWARDS[1];
      const card = document.createElement('div');
      card.draggable = true;
      card.className = `inventory-card border-2 rounded-2xl p-2.5 pt-3 flex flex-col justify-between h-36 cursor-grab active:cursor-grabbing transition shadow-2xs relative group overflow-visible ${style.cardClass}`;

      card.addEventListener('dragstart', (e) => {
        hideSlotUnlockTooltip();
        hideBoardHoverTooltip();
        dragContext = { source: 'inventory', block };
        setPlacedBlocksDragPassThrough(true);
        if (e.dataTransfer) {
          e.dataTransfer.setData('text/plain', block.id);
          e.dataTransfer.effectAllowed = 'move';
        }
        const trash = document.getElementById('trash-dropzone');
        if (trash) trash.classList.add('border-[#DF715A]', 'bg-[#FBE9E3]');
      });

      card.addEventListener('dragend', () => {
        dragContext = null;
        clearDropPreview();
        setPlacedBlocksDragPassThrough(false);
        resetTrashHighlight();
      });

      // Right-click smoothly rotates block shape 90 deg clockwise
      card.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        block.shape = rotateShapeCW(block.shape);
        renderInventory();
        persistAndNotify('storyboard');
        toast(`[${block.name}] 90° 회전`, 'default');
      });

      card.innerHTML = `
        <div class="absolute top-0 left-3 right-3 h-[3.5px] rounded-b-full" style="background-color: ${style.accentBar};"></div>

        <div class="flex items-center justify-between w-full">
          <span class="tier-award-name text-[#7C6F64]">${award.name}</span>
          ${renderTierPipsHTML(block.tier)}
        </div>

        <div class="flex items-center justify-center flex-1 py-1">
          ${createMiniSeamlessSVG(block.shape, block.tier)}
        </div>

        <div class="flex items-center justify-between text-[11px] font-black text-[#2C2523] border-t border-[#E2D4C3]/60 pt-1">
          <span class="text-[#7C6F64] text-[9px] font-bold">${block.price}</span>
          <span class="${style.textColor}">${block.statShort}</span>
        </div>

        <div class="hidden group-hover:flex absolute -top-8 left-1/2 -translate-x-1/2 bg-[#2C2523] text-white text-[10px] font-bold px-2.5 py-1 rounded-lg shadow-lg whitespace-nowrap z-50 items-center gap-1.5 pointer-events-none">
          ${renderTierPipsHTML(block.tier)}
          <span>${award.name} · ${block.statLabel}</span>
          <span class="text-white/55">(우클릭 회전)</span>
        </div>
      `;
      container.appendChild(card);
    });

    // Keep at least 6 slot boxes visible for clean 2-column grid cadence
    const emptyCount = Math.max(0, 6 - filtered.length);
    for (let i = 0; i < emptyCount; i++) {
      const empty = document.createElement('div');
      empty.className = 'bg-[#FAF4EC]/40 border-2 border-dashed border-[#E2D4C3] rounded-2xl h-36 flex flex-col items-center justify-center opacity-60';
      empty.innerHTML = `
        <i class="fa-solid fa-plus text-[#C9B9A4] text-base"></i>
        <span class="text-[10px] text-[#7C6F64] font-bold mt-1">빈 가방 슬롯</span>
      `;
      container.appendChild(empty);
    }

    const badge = document.getElementById('inventory-count-badge');
    if (badge) badge.textContent = `슬롯: ${sb.inventoryBlocks.length} / ${sb.bagCapacity}`;
    container.scrollTop = prevScrollTop;
  }

  function renderShop() {
    const container = document.getElementById('shop-slots-container');
    if (!container) return;

    const prevScrollTop = container.scrollTop;
    const st = getState();
    const sb = ensureStoryboardState();
    container.innerHTML = '';

    const shopLvEl = document.getElementById('sb-shop-level-badge');
    if (shopLvEl) shopLvEl.textContent = `Shop Lv. ${sb.shopLevel}`;

    const rerollEl = document.getElementById('refresh-ticket-count');
    if (rerollEl) rerollEl.textContent = `🎫 ${st.resources.rerollTickets || 0}장`;

    const levelEl = document.getElementById('levelup-ticket-count');
    if (levelEl) levelEl.textContent = `⚡ ${st.resources.levelTickets || 0}개`;

    sb.shopBlocks.forEach((item) => {
      const style = TIER_STYLES[item.tier] || TIER_STYLES[1];
      const slot = document.createElement('div');
      slot.className = `border-2 p-2.5 pl-3.5 rounded-2xl flex items-center justify-between cursor-pointer transition shadow-2xs group relative overflow-hidden ${style.shopSlotClass}`;
      slot.addEventListener('click', () => buyShopBlock(item));

      slot.innerHTML = `
        <div class="absolute left-0 top-2 bottom-2 w-1.5 rounded-r-full" style="background-color: ${style.accentBar};"></div>

        <div class="flex items-center gap-2.5 min-w-0">
          <div class="w-12 h-11 rounded-xl flex items-center justify-center p-1.5 shrink-0 ${style.previewBg}">
            ${createMiniSeamlessSVG(item.shape, item.tier)}
          </div>
          <div class="min-w-0">
            <div class="flex items-center gap-1.5">
              <span class="text-xs font-black text-[#2C2523] truncate">${item.name}</span>
              ${renderTierPipsHTML(item.tier)}
            </div>
            <p class="text-[10px] ${style.textColor} font-bold mt-0.5 truncate">${item.statLabel}</p>
          </div>
        </div>
        <button type="button" class="px-2.5 py-1.5 ${item.tier === 5 ? 'bg-[#D79790] text-[#5E3035] border-[#B56C70] group-hover:bg-[#E0A89E]' : 'bg-[#EADCC9] group-hover:bg-[#E8BD62] text-[#2C2523] border-[#C9B9A4]'} font-black text-[11px] rounded-xl border transition shadow-2xs shrink-0 ml-2 pointer-events-none">
          ${item.priceText}
        </button>
      `;
      container.appendChild(slot);
    });
    container.scrollTop = prevScrollTop;
  }

  // --------------------------------------------------------------------------
  // 6) Shop / Bag / Trash Actions
  // --------------------------------------------------------------------------
  function rollTierForShopLevel(shopLevel) {
    const lv = Math.max(1, shopLevel || 3);
    const weights = [
      Math.max(8, 36 - lv * 5),  // Tier 1
      Math.max(14, 30 - lv * 2), // Tier 2
      22 + lv * 2,               // Tier 3
      10 + lv * 3,               // Tier 4
      4 + lv * 2.5               // Tier 5
    ];
    const sum = weights.reduce((a, b) => a + b, 0);
    let r = Math.random() * sum;
    for (let i = 0; i < weights.length; i++) {
      r -= weights[i];
      if (r <= 0) return i + 1;
    }
    return 3;
  }

  function generateShopBlocks(shopLevel) {
    const cats = ['atk', 'crit', 'gold'];
    const result = [];
    for (let i = 0; i < 5; i++) {
      const tier = rollTierForShopLevel(shopLevel);
      const award = CREATOR_AWARDS[tier];
      const cfg = TIER_SHOP_CONFIG[tier];
      const template = SHOP_SHAPES[Math.floor(Math.random() * SHOP_SHAPES.length)];
      const cat = tier === 5 ? 'gold' : cats[Math.floor(Math.random() * cats.length)];
      const val = (cfg.minVal + Math.random() * (cfg.maxVal - cfg.minVal)).toFixed(2);
      const statLabel = tier === 5
        ? `올스탯 +${val}%`
        : cat === 'atk'
          ? `공격력 +${val}%`
          : cat === 'crit'
            ? (Math.random() < 0.5 ? `크리티컬 +${val}%` : `공속 +${val}%`)
            : `골드 획득 +${val}%`;

      result.push({
        id: 'shop-' + Date.now() + '-' + i + '-' + Math.floor(Math.random() * 1000),
        name: `${award.name} ${template.suffix}`,
        tier,
        category: cat,
        statShort: `+${val}`,
        statLabel,
        priceText: cfg.priceText,
        priceVal: cfg.priceVal,
        shape: cloneShape(template.shape)
      });
    }
    result.sort((a, b) => a.tier - b.tier);
    return result;
  }

  function buyShopBlock(item) {
    const st = getState();
    const sb = ensureStoryboardState();

    if (sb.inventoryBlocks.length >= sb.bagCapacity) {
      toast(`가방이 가득 찼습니다! (${sb.inventoryBlocks.length} / ${sb.bagCapacity}) 가방을 확장하거나 블록을 배치/판매하세요.`, 'coral');
      return;
    }

    if (getGold() < item.priceVal) {
      toast(`골드가 부족합니다! (필요: ${item.priceText})`, 'coral');
      return;
    }

    st.resources.gold -= item.priceVal;
    sb.inventoryBlocks.unshift({
      id: 'inv-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      name: item.name,
      tier: item.tier,
      category: item.category,
      statShort: item.statShort,
      statLabel: item.statLabel,
      price: item.priceText,
      sellPrice: Math.round(item.priceVal * 0.8),
      shape: cloneShape(item.shape)
    });

    renderInventory();
    refreshLockedSlotAffordability();
    persistAndNotify('storyboard');
    toast(`[${item.name}] 구매 완료! 가방에 추가되었습니다. (-${item.priceText})`, 'gold');
  }

  function dropToTrash(event) {
    event.preventDefault();
    resetTrashHighlight();
    clearDropPreview();
    setPlacedBlocksDragPassThrough(false);

    if (!dragContext || dragContext.source !== 'inventory') {
      dragContext = null;
      return;
    }

    const st = getState();
    const sb = ensureStoryboardState();
    const b = dragContext.block;
    const refund = Number(b.sellPrice) || 800;

    sb.inventoryBlocks = sb.inventoryBlocks.filter((item) => item.id !== b.id);
    st.resources.gold += refund;
    dragContext = null;

    renderInventory();
    refreshLockedSlotAffordability();
    persistAndNotify('storyboard');
    toast(`[${b.name}] 분해 완료! +${refund.toLocaleString('ko-KR')} G 환급`, 'gold');
  }

  function refreshShop() {
    const st = getState();
    const sb = ensureStoryboardState();
    const tickets = Number(st.resources.rerollTickets) || 0;

    if (tickets <= 0) {
      toast('새로고침권(🎫)이 부족합니다! 세션 플레이로 획득해보세요.', 'coral');
      return;
    }

    st.resources.rerollTickets = tickets - 1;
    sb.shopBlocks = generateShopBlocks(sb.shopLevel);
    renderShop();
    persistAndNotify('storyboard');
    toast(`상점 진열을 새로고침했습니다! (남은 새로고침권: ${st.resources.rerollTickets}장)`, 'gold');
  }

  function levelUpShop() {
    const st = getState();
    const sb = ensureStoryboardState();
    const tickets = Number(st.resources.levelTickets) || 0;

    if (tickets <= 0) {
      toast('상점 강화권(⚡)이 부족합니다! 세션 플레이로 획득해보세요.', 'coral');
      return;
    }

    st.resources.levelTickets = tickets - 1;
    sb.shopLevel += 1;
    renderShop();
    persistAndNotify('storyboard');
    toast(`✨ 상점 레벨이 Lv.${sb.shopLevel}로 상승했습니다! (고티어 블록 등장 확률 증가)`, 'teal');
  }

  function expandBag() {
    const st = getState();
    const sb = ensureStoryboardState();

    if (getGold() < BAG_EXPAND_COST) {
      toast(`골드가 부족합니다! (가방 ${BAG_EXPAND_STEP}칸 확장: ${BAG_EXPAND_COST.toLocaleString('ko-KR')} G)`, 'coral');
      return;
    }

    st.resources.gold -= BAG_EXPAND_COST;
    sb.bagCapacity += BAG_EXPAND_STEP;
    renderInventory();
    refreshLockedSlotAffordability();
    persistAndNotify('storyboard');
    toast(`가방 용량 +${BAG_EXPAND_STEP}칸 확장 완료! (총 ${sb.bagCapacity}칸, -10,000 G)`, 'gold');
  }

  // --------------------------------------------------------------------------
  // 7) Square 10x10 Board Responsive Sizing
  // --------------------------------------------------------------------------
  function syncBoardSquareSize() {
    const stage = document.getElementById('board-stage');
    const box = document.getElementById('board-square-box');
    if (!stage || !box) return;

    const w = stage.clientWidth;
    const h = stage.clientHeight;
    if (w <= 0 || h <= 0) return; // Hidden tab — wait for onShow()

    const available = Math.floor(Math.min(w, h));
    const size = available < 280 ? Math.max(180, available) : available;
    box.style.width = `${size}px`;
    box.style.height = `${size}px`;

    const headerRow = document.getElementById('board-header-row');
    const footerRow = document.getElementById('board-footer-row');
    const synergyWrap = document.getElementById('synergy-bar-wrap');
    if (headerRow) headerRow.style.maxWidth = `${size}px`;
    if (footerRow) footerRow.style.maxWidth = `${size}px`;
    if (synergyWrap) synergyWrap.style.maxWidth = `${Math.max(size, 560)}px`;
  }

  // --------------------------------------------------------------------------
  // 8) Mount, Render & onShow Lifecycle
  // --------------------------------------------------------------------------
  function buildMarkup() {
    return `
      <div id="storyboard-root" class="h-full w-full overflow-hidden px-3 sm:px-4 pt-3 sm:pt-4 pb-[88px] flex gap-4 max-w-[1600px] mx-auto relative">

        <!-- [좌측 영역] 1. 블록 상점 + 2. 휴지통 -->
        <section class="w-72 xl:w-80 flex flex-col gap-3.5 shrink-0 min-h-0">

          <!-- 상점 메인 패널 -->
          <div class="bg-[#FFFCF8] border-2 border-[#E2D4C3] rounded-3xl p-4 flex-1 flex flex-col justify-between shadow-xs overflow-hidden min-h-0">
            <div class="flex flex-col h-full min-h-0">
              <!-- 상점 헤더 -->
              <div class="flex items-center justify-between border-b-2 border-[#E2D4C3] pb-3 mb-3 shrink-0">
                <div class="flex items-center gap-2">
                  <div class="w-7 h-7 rounded-lg bg-[#E9C46A] text-amber-950 flex items-center justify-center text-xs shadow-2xs font-bold">
                    <i class="fa-solid fa-store"></i>
                  </div>
                  <h3 class="font-black text-sm text-[#2C2523]">블록 상점</h3>
                </div>
                <span id="sb-shop-level-badge" class="text-[10px] font-bold text-[#7C6F64] bg-[#F0E7DB] px-2 py-0.5 rounded-md">Shop Lv. 3</span>
              </div>

              <!-- 새로고침 & 레벨업 버튼 -->
              <div class="grid grid-cols-2 gap-2 mb-3 shrink-0">
                <button type="button" id="sb-refresh-shop-btn" class="p-2.5 rounded-xl text-[#2C2523] font-black text-xs cozy-btn-gold flex flex-col items-center justify-center gap-1 relative group cursor-pointer">
                  <div class="flex items-center gap-1.5">
                    <i class="fa-solid fa-arrows-rotate group-hover:rotate-180 transition duration-300"></i>
                    <span>새로고침</span>
                  </div>
                  <div class="flex items-center gap-1 text-[10px] text-amber-950/80 bg-white/40 px-2 py-0.2 rounded-md font-bold">
                    <span>보유:</span>
                    <span id="refresh-ticket-count" class="font-black">🎫 3장</span>
                  </div>
                </button>

                <button type="button" id="sb-levelup-shop-btn" class="p-2.5 rounded-xl text-white font-black text-xs cozy-btn-teal flex flex-col items-center justify-center gap-1 relative group cursor-pointer">
                  <div class="flex items-center gap-1.5">
                    <i class="fa-solid fa-arrow-up-right-dots group-hover:-translate-y-0.5 transition"></i>
                    <span>상점 강화</span>
                  </div>
                  <div class="flex items-center gap-1 text-[10px] text-white/90 bg-black/15 px-2 py-0.2 rounded-md font-bold">
                    <span>보유:</span>
                    <span id="levelup-ticket-count" class="font-black">⚡ 1개</span>
                  </div>
                </button>
              </div>

              <!-- 상점 판매 블록 슬롯 리스트 -->
              <div class="flex items-center justify-between text-[11px] font-bold text-[#7C6F64] px-1 mb-2 shrink-0">
                <span>오늘의 추천 블록</span>
                <span class="text-[#2A9D8F]">희귀 확률 UP!</span>
              </div>

              <div class="space-y-2.5 overflow-y-auto pr-1 flex-1 min-h-0" id="shop-slots-container"></div>
            </div>

            <div class="text-[11px] text-[#7C6F64] font-medium text-center pt-2 shrink-0">
              클릭하여 블록을 가방으로 구매합니다.
            </div>
          </div>

          <!-- 휴지통 영역 -->
          <div id="trash-dropzone" class="h-24 bg-[#F0E6D8] border-2 border-dashed border-[#C9B9A4] rounded-3xl p-3 flex flex-col items-center justify-center text-center transition group cursor-pointer hover:bg-[#EADCC9] shrink-0">
            <div class="w-9 h-9 rounded-2xl bg-white/70 group-hover:bg-white flex items-center justify-center text-[#7C6F64] group-hover:text-[#E76F51] text-base shadow-2xs transition mb-1">
              <i class="fa-solid fa-trash-can"></i>
            </div>
            <span class="text-xs font-black text-[#2C2523]">블록 분해 & 판매</span>
            <span class="text-[10px] text-[#7C6F64] font-medium">블록을 끌어다 놓으면 골드로 환급</span>
          </div>

        </section>

        <!-- [중앙 영역] 1. 시너지 능력치 바 + 2. 10x10 정사각형 보드 -->
        <section class="flex-1 flex flex-col gap-3 items-center justify-between min-w-0 min-h-0">

          <!-- 상단 능력치 칸 (보드를 가리지 않는 바 내부 호버 확장형 - 차분한 세이지 톤) -->
          <div id="synergy-bar-wrap" class="w-full max-w-[740px] relative group shrink-0">
            <div class="w-full min-h-[56px] bg-[#E5F0EA] hover:bg-[#DAE9E1] border-2 border-[#B9D4C7] hover:border-[#6AAE98] rounded-2xl px-4 py-2 flex items-center justify-between gap-2 shadow-xs transition-all duration-200 cursor-pointer group-hover:scale-[1.01] group-hover:shadow-md">

              <!-- 기본 상태: 요약 라벨 (호버 시 숨김) -->
              <div class="flex group-hover:hidden items-center gap-3 min-w-0">
                <div class="w-7 h-7 rounded-xl bg-[#4F8573] text-white flex items-center justify-center text-xs font-bold shadow-2xs shrink-0">
                  <i class="fa-solid fa-chart-line"></i>
                </div>
                <div class="min-w-0">
                  <div class="flex items-center gap-1.5">
                    <span class="text-xs font-black text-[#29493E] truncate">스토리보드 시너지 능력치 합산</span>
                    <span class="text-[9px] font-bold text-[#457263] bg-white/75 px-1.5 py-0.5 rounded-md border border-[#C3DCD0] hidden sm:inline">호버 시 세부 스탯</span>
                  </div>
                  <span class="text-[10px] text-[#4E7B6C] font-bold block truncate" id="board-status-summary">배치된 블록 5개 (36 / 100 칸 해금)</span>
                </div>
              </div>

              <!-- 호버 상태: 바 내부에 세부 스탯 칩 표시 -->
              <div class="hidden group-hover:flex items-center gap-1.5 flex-1 min-w-0">
                <span class="text-[10px] font-black text-white bg-[#4F8573] px-2 py-1 rounded-lg shrink-0 flex items-center gap-1 shadow-2xs">
                  <i class="fa-solid fa-link text-[9px]"></i>
                  <span>시너지 ON</span>
                </span>
                <div class="flex items-center gap-1.5 flex-1 min-w-0">
                  <div class="flex-1 bg-[#FFFCF8] px-2 py-1 rounded-xl border border-[#C5DDD2] flex items-center justify-between gap-1 min-w-0 shadow-2xs">
                    <span class="text-[10px] text-[#7C6F64] font-bold truncate">공격/텐션</span>
                    <span class="text-[11px] font-black text-[#668096] shrink-0" id="stat-atk-val">+11.70%</span>
                  </div>
                  <div class="flex-1 bg-[#FFFCF8] px-2 py-1 rounded-xl border border-[#C5DDD2] flex items-center justify-between gap-1 min-w-0 shadow-2xs">
                    <span class="text-[10px] text-[#7C6F64] font-bold truncate">크리티컬</span>
                    <span class="text-[11px] font-black text-[#4F8573] shrink-0" id="stat-crit-val">+6.25%</span>
                  </div>
                  <div class="flex-1 bg-[#FFFCF8] px-2 py-1 rounded-xl border border-[#C5DDD2] flex items-center justify-between gap-1 min-w-0 shadow-2xs">
                    <span class="text-[10px] text-[#7C6F64] font-bold truncate">재화획득</span>
                    <span class="text-[11px] font-black text-[#B58932] shrink-0" id="stat-gold-val">+7.90%</span>
                  </div>
                </div>
              </div>

              <!-- 우측 총합 배지 (항상 유지) -->
              <div class="flex items-center gap-2 shrink-0">
                <span class="text-xs text-[#3C6658] font-bold hidden sm:inline group-hover:hidden">세션 보너스:</span>
                <div class="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white border border-[#B0CEBF] text-[#29493E] font-black text-sm shadow-2xs">
                  <i class="fa-solid fa-sparkles text-[#569480] text-xs"></i>
                  <span id="total-bonus-pct">+25.85%</span>
                </div>
              </div>
            </div>
          </div>

          <!-- 중앙: 10x10 정사각형 블록 보드 패널 -->
          <div class="bg-[#FFFCF8] border-2 border-[#E2D4C3] rounded-3xl p-3 sm:p-4 flex flex-col items-center justify-between shadow-xs w-full flex-1 relative min-h-0">

            <div id="board-header-row" class="flex items-center justify-between gap-2 w-full max-w-[680px] mb-2 text-xs shrink-0">
              <span class="font-black text-[#2C2523] flex items-center gap-1.5 shrink-0">
                <i class="fa-solid fa-shapes text-[#668096]"></i>
                <span>스토리보드 캔버스</span>
              </span>

              <div id="tier-color-guide" class="hidden sm:flex items-center gap-2 bg-[#F6F1E9] px-2.5 py-1.5 rounded-xl border border-[#E6DDD0]" role="group" aria-label="블록 티어별 색상 안내"></div>

              <span class="text-[#7C6F64] font-bold text-[11px] shrink-0">해금: <strong class="text-[#569478]" id="unlocked-slot-count">36 / 100</strong></span>
            </div>

            <!-- 보드 영역 가용 공간을 전부 쓰는 정사각형 스테이지 -->
            <div id="board-stage" class="flex-1 w-full min-h-0 overflow-hidden flex items-center justify-center">
              <div id="board-square-box" class="relative w-[min(100%,680px)] aspect-square bg-[#E5DDD1] border-2 border-[#D4C9B9] rounded-2xl p-2 shadow-inner">
                <div class="relative w-full h-full">
                  <div class="grid grid-cols-10 grid-rows-10 w-full h-full gap-0" id="main-storyboard-grid"></div>
                  <svg id="placed-blocks-svg" viewBox="0 0 100 100" class="absolute inset-0 w-full h-full pointer-events-none z-20 overflow-visible"></svg>
                  <div id="board-hover-tooltip" class="hidden absolute bg-[#2C2523] text-white text-[10px] font-bold px-2.5 py-1 rounded-lg shadow-lg whitespace-nowrap z-40 pointer-events-none items-center gap-1.5 -translate-x-1/2 -translate-y-full"></div>
                </div>
              </div>
            </div>

            <!-- 하단 보드 안내문 -->
            <div id="board-footer-row" class="mt-2 flex items-center justify-between w-full max-w-[680px] text-[11px] text-[#7C6F64] font-semibold shrink-0">
              <span class="flex items-center gap-1"><i class="fa-solid fa-lock text-[#9F9282]"></i> 잠긴 자물쇠 칸 클릭 시 골드로 해금</span>
              <span class="flex items-center gap-1"><i class="fa-solid fa-hand-pointer text-[#569480]"></i> 가방에서 드래그 배치 / 블록 클릭 시 회수</span>
            </div>

          </div>

        </section>

        <!-- [우측 영역] 블록 가방 -->
        <section class="w-72 xl:w-80 bg-[#FFFCF8] border-2 border-[#E2D4C3] rounded-3xl p-4 flex flex-col justify-between shadow-xs shrink-0 min-h-0">

          <div class="flex flex-col h-full min-h-0">
            <!-- 가방 헤더 -->
            <div class="flex items-center justify-between border-b-2 border-[#E2D4C3] pb-3 mb-3 shrink-0">
              <div class="flex items-center gap-2">
                <div class="w-7 h-7 rounded-lg bg-[#E76F51] text-white flex items-center justify-center text-xs shadow-2xs font-bold">
                  <i class="fa-solid fa-box-archive"></i>
                </div>
                <h3 class="font-black text-sm text-[#2C2523]">블록 가방</h3>
              </div>
              <span class="text-[11px] font-bold text-[#7C6F64] bg-[#F0E7DB] px-2 py-0.5 rounded-md" id="inventory-count-badge">슬롯: 5 / 12</span>
            </div>

            <!-- 필터 칩 -->
            <div class="flex items-center gap-1.5 mb-3 shrink-0">
              <button type="button" data-filter="all" class="inv-filter-btn px-2.5 py-1 rounded-lg text-[10px] font-black bg-[#E8DCC9] text-[#2C2523] border border-[#C9B9A4] cursor-pointer">전체</button>
              <button type="button" data-filter="atk" class="inv-filter-btn px-2.5 py-1 rounded-lg text-[10px] font-bold text-[#7C6F64] hover:bg-[#F3E9DC] cursor-pointer">공격형</button>
              <button type="button" data-filter="crit" class="inv-filter-btn px-2.5 py-1 rounded-lg text-[10px] font-bold text-[#7C6F64] hover:bg-[#F3E9DC] cursor-pointer">유틸형</button>
              <button type="button" data-filter="gold" class="inv-filter-btn px-2.5 py-1 rounded-lg text-[10px] font-bold text-[#7C6F64] hover:bg-[#F3E9DC] cursor-pointer">골드형</button>
            </div>

            <!-- 가방 슬롯 리스트 -->
            <div class="grid grid-cols-2 gap-2.5 overflow-y-auto pr-1 pt-1 flex-1 content-start min-h-0" id="inventory-container"></div>
          </div>

          <!-- 가방 하단 용량 확장 -->
          <div class="p-2.5 rounded-xl bg-[#F0E6D8] border border-[#E2D4C3] flex items-center justify-between text-[10px] text-[#7C6F64] font-bold mt-3 shrink-0">
            <span>가방 용량 확장</span>
            <button type="button" id="sb-expand-bag-btn" class="px-2 py-1 bg-[#FFFCF8] hover:bg-[#E9C46A] text-[#2C2523] rounded-md border border-[#C9B9A4] transition font-black cursor-pointer">
              + 확장 (10K G)
            </button>
          </div>

        </section>

      </div>
    `;
  }

  function bindGlobalListenersOnce() {
    if (globalListenersBound) return;
    globalListenersBound = true;

    window.addEventListener('resize', () => {
      hideSlotUnlockTooltip();
      syncBoardSquareSize();
    });

    window.addEventListener('scroll', hideSlotUnlockTooltip, true);

    // Optional R key rotation while dragging a block (in addition to right-click in bag)
    window.addEventListener('keydown', (e) => {
      if (!dragContext) return;
      if (e.key === 'r' || e.key === 'R') {
        dragContext.block.shape = rotateShapeCW(dragContext.block.shape);
        if (lastPreviewCoord) {
          highlightDropPreview(lastPreviewCoord[0], lastPreviewCoord[1]);
        }
      }
    });
  }

  function mount(container) {
    const target = typeof container === 'string'
      ? document.querySelector(container)
      : (container || document.getElementById('tab-storyboard'));
    if (!target) return;

    rootContainer = target;
    ensureSlotTooltip();
    ensureStoryboardState();

    target.innerHTML = buildMarkup();

    // Populate tier color swatches guide
    const guideEl = document.getElementById('tier-color-guide');
    if (guideEl) {
      guideEl.innerHTML = Object.entries(TIER_STYLES).map(([tier, style]) =>
        `<span class="tier-color-swatch" role="img" aria-label="티어 ${tier} · ${CREATOR_AWARDS[tier].label} · ${style.colorName}" title="Tier ${tier} · ${CREATOR_AWARDS[tier].label} · ${style.colorName}" style="background: ${style.base}; box-shadow: 0 1.5px 0 ${style.lip};"></span>`
      ).join('');
    }

    // Bind Shop controls
    const refreshBtn = document.getElementById('sb-refresh-shop-btn');
    if (refreshBtn) refreshBtn.addEventListener('click', refreshShop);

    const levelUpBtn = document.getElementById('sb-levelup-shop-btn');
    if (levelUpBtn) levelUpBtn.addEventListener('click', levelUpShop);

    // Bind Trash dropzone
    const trashEl = document.getElementById('trash-dropzone');
    if (trashEl) {
      trashEl.addEventListener('dragover', (e) => {
        e.preventDefault();
        trashEl.classList.add('trash-zone-active');
      });
      trashEl.addEventListener('dragleave', () => {
        trashEl.classList.remove('trash-zone-active');
      });
      trashEl.addEventListener('drop', dropToTrash);
      trashEl.addEventListener('click', () => {
        toast('가방의 블록을 휴지통으로 드래그하면 골드로 환급됩니다!', 'default');
      });
    }

    // Clear board drag preview when cursor leaves the board box
    const boardBox = document.getElementById('board-square-box');
    if (boardBox) {
      boardBox.addEventListener('dragleave', (e) => {
        if (!boardBox.contains(e.relatedTarget)) {
          clearDropPreview();
        }
      });
    }

    // Bind Inventory filter chips
    target.querySelectorAll('.inv-filter-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeFilter = btn.dataset.filter || 'all';
        syncFilterButtonsUI();
        renderInventory();
      });
    });

    // Bind Bag expand button
    const expandBtn = document.getElementById('sb-expand-bag-btn');
    if (expandBtn) expandBtn.addEventListener('click', expandBag);

    // Observe board stage resizing
    if (resizeObserver) {
      resizeObserver.disconnect();
      resizeObserver = null;
    }
    if (typeof ResizeObserver !== 'undefined') {
      const stageEl = document.getElementById('board-stage');
      if (stageEl) {
        resizeObserver = new ResizeObserver(syncBoardSquareSize);
        resizeObserver.observe(stageEl);
      }
    }

    bindGlobalListenersOnce();

    // Subscribe to shared game state updates (gold/tickets earned in sessions, resets, etc.)
    if (unsubscribeState) {
      unsubscribeState();
      unsubscribeState = null;
    }
    if (window.TopCreatorState && typeof window.TopCreatorState.subscribe === 'function') {
      unsubscribeState = window.TopCreatorState.subscribe((event, payload) => {
        if (!rootContainer) return;
        if (event === 'load' || event === 'newGame' || event === 'reset') {
          activeFilter = 'all';
          render();
          syncBoardSquareSize();
        } else if (event === 'change' && payload !== 'storyboard') {
          refreshLockedSlotAffordability();
          renderShop();
        }
      });
    }

    render();
    syncBoardSquareSize();
  }

  function render() {
    if (!rootContainer) return;
    ensureStoryboardState();
    syncFilterButtonsUI();
    renderBoardGrid();
    renderShop();
    renderInventory();
  }

  function onShow() {
    hideSlotUnlockTooltip();
    hideBoardHoverTooltip();
    render();
    syncBoardSquareSize();
    requestAnimationFrame(() => {
      syncBoardSquareSize();
      requestAnimationFrame(syncBoardSquareSize);
    });
  }

  window.TopCreatorModules.storyboard = {
    mount,
    render,
    onShow
  };
})();
