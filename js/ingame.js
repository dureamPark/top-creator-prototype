// ============================================================================
// Top Creator - In-Game Session Screen (Crown-Jewel Interactive Canvas Module)
// 1) Korea-Centered Radial World Map Zoom-Out with Seamless Horizontal Tiling
// 2) Real Curved Earth Day-to-Night Solar Terminator Shadow (East -> West)
// 3) All 5 Sub-Attacks: SuperChat Bomb, 16:9 Collab Frame, Share Chain,
//    Algorithm Blackhole Vortex, and Cozy Studio HYPE! Mega Laser
// 4) Cozy ESC Pause Menu (PDF Page 5 Right Mockup) & Minimal Bottom-Left HUD
// ============================================================================
(function () {
  'use strict';

  window.TopCreatorModules = window.TopCreatorModules || {};

  // --------------------------------------------------------------------------
  // Sprite & Sub-Attack Icon Manifest
  // --------------------------------------------------------------------------
  const FALLBACK_MAP_SRC = 'assets/world_map_cozy.png';

  const SPRITE_SPECS = {
    // 4-frame horizontal sprite sheets (repacked 1024x320 -> 256x320 per isolated frame with 16px transparent margin)
    bed:            { src: 'assets/viewers/bed.png',            frames: 4, fw: 256, fh: 320, fps: 2.6, mobile: false, defaultFacing: 1,  scaleBoost: 1.08 },
    hammock:        { src: 'assets/viewers/hammock.png',        frames: 4, fw: 256, fh: 320, fps: 3.1, mobile: false, defaultFacing: 1,  scaleBoost: 1.32 },
    walk_yellow:    { src: 'assets/viewers/walk_yellow.png',    frames: 4, fw: 256, fh: 320, fps: 6.8, mobile: true,  defaultFacing: 1,  scaleBoost: 1.06 },
    walk_green:     { src: 'assets/viewers/walk_green.png',     frames: 4, fw: 256, fh: 320, fps: 6.8, mobile: true,  defaultFacing: 1,  scaleBoost: 1.06 },
    walk_purple:    { src: 'assets/viewers/walk_purple.png',    frames: 4, fw: 256, fh: 320, fps: 6.8, mobile: true,  defaultFacing: -1, scaleBoost: 1.06 },
    // Static top-down cozy illustrations (256x256)
    armchair:       { src: 'assets/viewers/armchair.png',       frames: 1, fw: 256, fh: 256, fps: 0,   mobile: false, defaultFacing: 1,  scaleBoost: 1.04 },
    desk_chair:     { src: 'assets/viewers/desk_chair.png',     frames: 1, fw: 256, fh: 256, fps: 0,   mobile: false, defaultFacing: 1,  scaleBoost: 1.04 },
    sofa_red:       { src: 'assets/viewers/sofa_red.png',       frames: 1, fw: 256, fh: 256, fps: 0,   mobile: false, defaultFacing: 1,  scaleBoost: 1.10 },
    beanbag_purple: { src: 'assets/viewers/beanbag_purple.png', frames: 1, fw: 256, fh: 256, fps: 0,   mobile: false, defaultFacing: 1,  scaleBoost: 0.98 },
    beanbag_green:  { src: 'assets/viewers/beanbag_green.png',  frames: 1, fw: 256, fh: 256, fps: 0,   mobile: false, defaultFacing: 1,  scaleBoost: 0.98 }
  };

  const SUB_ICON_SRCS = {
    bomb: 'assets/upgrade_icons/bomb_unlock.png',
    collab: 'assets/upgrade_icons/collab_unlock.png',
    blackhole: 'assets/upgrade_icons/blackhole_unlock.png',
    chain: 'assets/upgrade_icons/chain_unlock.png',
    laser: 'assets/upgrade_icons/laser_unlock.png'
  };

  const NORMAL_SPRITES = ['bed', 'armchair', 'desk_chair', 'sofa_red', 'beanbag_purple', 'beanbag_green'];
  const COZY_CONFETTI = ['#E76F51', '#E9C46A', '#63A389', '#4A90E2', '#F4A261', '#FFFCF8'];

  // Deterministic warm night-side starlight / city-light sparkles
  const NIGHT_SPARKLES = Array.from({ length: 58 }, (_, i) => {
    const s1 = Math.sin(i * 127.1 + 311.7) * 43758.5453;
    const s2 = Math.sin(i * 269.5 + 183.3) * 43758.5453;
    const s3 = Math.sin(i * 419.2 + 97.1) * 43758.5453;
    const rx = s1 - Math.floor(s1);
    const ry = s2 - Math.floor(s2);
    const sz = s3 - Math.floor(s3);
    return {
      rx: 0.03 + rx * 0.94,
      ry: 0.04 + ry * 0.92,
      radius: 1.2 + sz * 1.9,
      phase: (i * 1.73) % (Math.PI * 2),
      speed: 1.6 + (i % 7) * 0.42,
      isCross: i % 4 === 0,
      color: i % 5 === 0 ? '#FFE6A3' : (i % 3 === 0 ? '#F9C784' : '#FFF7DC')
    };
  });

  // Shared preloaded images
  let worldMapImg = null;
  const spriteImages = {};
  const subIcons = {};
  let assetsInitialized = false;

  function preloadAssets() {
    if (assetsInitialized) return;
    assetsInitialized = true;

    const mapApi = window.TopCreatorMapData;
    const primaryMapSrc = (mapApi && mapApi.mapAsset) || 'assets/world_map_korea_center.png';

    worldMapImg = new Image();
    let triedFallback = false;
    worldMapImg.onerror = () => {
      if (!triedFallback && worldMapImg.src.indexOf(FALLBACK_MAP_SRC) === -1) {
        triedFallback = true;
        worldMapImg.src = FALLBACK_MAP_SRC;
      }
    };
    worldMapImg.src = primaryMapSrc;

    Object.keys(SPRITE_SPECS).forEach((key) => {
      const img = new Image();
      img.src = SPRITE_SPECS[key].src;
      spriteImages[key] = img;
    });

    Object.keys(SUB_ICON_SRCS).forEach((key) => {
      const img = new Image();
      img.src = SUB_ICON_SRCS[key];
      subIcons[key] = img;
    });
  }

  // --------------------------------------------------------------------------
  // Module DOM & Runtime State
  // --------------------------------------------------------------------------
  let rootEl = null;
  let canvas = null;
  let ctx = null;
  let hudEl = null;
  let hudSessionEl = null;
  let hudSubsEl = null;
  let hudLikesEl = null;
  let hudCommentsEl = null;
  let hudViewsEl = null;
  let escOverlayEl = null;
  let resultOverlayEl = null;
  let resultCardEl = null;

  let listenersBound = false;
  let rafId = null;
  let lastFrameTime = 0;

  let canvasW = 1280;
  let canvasH = 720;
  let dpr = 1;

  // ESC coordination guards (prevents closing Settings Modal from unpausing game)
  let settingsWasOpenOnEsc = false;
  let escHandledThisTick = false;

  // Active session state
  let running = false;
  let paused = false;
  let ended = false;
  let hasCommittedResult = false;
  let sessionNumber = 1;
  let combat = null;
  let targetCam = null;
  let ownedSet = new Set();
  let triggeredArtifactIds = new Set();

  // Camera intro settle glide (0.65s ease-out from scale * 1.12 -> scale)
  const GLIDE_DURATION = 0.65;
  let sessionElapsed = 0;
  let curCamScale = 8.4;
  let curCamCx = 0.3597;
  let curCamCy = 0.406;

  // Time (strictly represented via Earth solar terminator shadow — ZERO timer UI)
  let maxDuration = 25;
  let remainingTime = 25;
  let totalRegenAdded = 0;
  let energyDrinkUsed = false;
  let sunBurstFlash = 0;
  let algorithmBurstActive = false;

  // Cursor & combat timers
  let pointerX = 640;
  let pointerY = 360;
  let trailX = 640;
  let trailY = 360;
  let pointerInside = true;
  let autoAttackTimer = 0;
  let clickCooldown = 0;
  let spawnTimer = 0;
  let cursorPulse = 0;

  // Fever momentum (displayed directly on the 16:9 video frame bottom progress bar)
  const FEVER_CHARGE_MAX = 12;
  let feverCharge = 0;
  let feverTimeLeft = 0;
  let feverMaxDuration = 3.0;
  let feverDisplayRatio = 0;
  let feverPowerBonus = 0;

  // --------------------------------------------------------------------------
  // 5 Sub-Attack Runtime State
  // --------------------------------------------------------------------------
  // 1. 폭탄형 (슈퍼챗)
  let superchatBombs = [];
  let bombSpawnTimer = 2.0;
  let bombBursts = [];
  let nextBombId = 1;

  // 2. 합방형 (드론 대체: 다른 크리에이터 공격 공간)
  let collabAgents = [];
  let collabCooldownTimer = 3.0;

  // 3. 체인(전이)형 (공유: 전환 충전 -> 다음 기본 공격 시 연쇄 튕김)
  let chainGauge = 0;
  let chainReady = false;
  let chainArcs = [];

  // 4. 설치 및 블랙홀형 (알고리즘 블랙홀: 중앙 코어 -> 커서 접촉 시 흡인 + 범위 확장)
  let blackholeState = {
    cooldownTimer: 4.5,
    orb: null,
    active: null
  };

  // 5. 대형 광선형 (인기 급상승 동영상 HYPE!: 자동+전환 충전 -> 순차 발사)
  let laserGauge = 0;
  let laserQueueRemaining = 0;
  let activeLaser = null;

  // Session counters
  let earned = {
    views: 0,
    likes: 0,
    comments: 0,
    subs: 0,
    gold: 0,
    kills: 0,
    subKills: 0,
    attacks: 0,
    crits: 0,
    killsBySource: {
      basic: 0,
      bomb: 0,
      collab: 0,
      chain: 0,
      laser: 0,
      chainDeath: 0
    },
    bonusKills: 0,
    bonusUpgradeGold: 0,
    bonusArtifactGold: 0
  };
  let displayedHud = {
    views: 0,
    likes: 0,
    comments: 0,
    subs: 0
  };
  let finalResultPayload = null;
  let settlementAnimTimers = [];
  let settlementAnimRafs = [];

  function clearSettlementAnimations() {
    for (let i = 0; i < settlementAnimTimers.length; i++) {
      clearTimeout(settlementAnimTimers[i]);
    }
    settlementAnimTimers = [];
    for (let i = 0; i < settlementAnimRafs.length; i++) {
      window.cancelAnimationFrame(settlementAnimRafs[i]);
    }
    settlementAnimRafs = [];
  }

  // Dynamic entities & visual effects
  let nextViewerId = 1;
  let viewers = [];
  let popGhosts = [];
  let particles = [];
  let ripples = [];
  let floatingTexts = [];
  let flyingOrbs = [];

  // --------------------------------------------------------------------------
  // Helpers
  // --------------------------------------------------------------------------
  function clamp(v, min, max) {
    return v < min ? min : (v > max ? max : v);
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  }

  function randRange(min, max) {
    return min + Math.random() * (max - min);
  }

  function fmtCompact(n) {
    if (window.TopCreatorState && window.TopCreatorState.formatCompact) {
      return window.TopCreatorState.formatCompact(n);
    }
    return Math.floor(n).toLocaleString('ko-KR');
  }

  function fmtNumber(n) {
    if (window.TopCreatorState && window.TopCreatorState.formatNumber) {
      return window.TopCreatorState.formatNumber(n);
    }
    return Math.floor(n).toLocaleString('ko-KR');
  }

  function isSettingsModalCurrentlyOpen() {
    if (window.TopCreatorModules?.title?.isSettingsOpen?.()) return true;
    const modal = document.getElementById('cozy-settings-modal');
    if (modal && !modal.classList.contains('hidden')) return true;
    const resetModal = document.getElementById('cozy-reset-confirm-modal');
    if (resetModal && !resetModal.classList.contains('hidden')) return true;
    return false;
  }

  // --------------------------------------------------------------------------
  // Astronomically Accurate Earth Solar Terminator (23.4° Axial Tilt on 2D Map)
  // Uses real spherical sunset equation: cos(Δλ) = -tan(φ)·tan(δ)
  //   - Session 1 (Korea ~36°N): sleek ~28° tilted diagonal sunset sweep (East -> West)
  //   - Session 20 (Full World): authentic NASA Earth day/night S-curve across latitudes
  // --------------------------------------------------------------------------
  const SOLAR_DECLINATION_RAD = 21.5 * Math.PI / 180; // ~21.5° N (realistic late-spring/summer tilt)
  const TAN_SOLAR_DECL = Math.tan(SOLAR_DECLINATION_RAD);
  const TERM_TEX_W = 200;
  const TERM_TEX_H = 112;
  let termOffCanvas = null;
  let termOffCtx = null;
  let termImageData = null;

  // Precomputed 256-step cozy atmospheric twilight LUT (Day -> Sunset -> Dusk -> Cozy Night)
  const TERM_LUT = (() => {
    const stops = [
      { t: 0.00, r: 255, g: 226, b: 168, a: 0.00 },
      { t: 0.22, r: 244, g: 182, b: 104, a: 0.11 },
      { t: 0.40, r: 224, g: 128, b: 72,  a: 0.25 },
      { t: 0.56, r: 74,  g: 46,  b: 58,  a: 0.46 },
      { t: 0.76, r: 24,  g: 19,  b: 34,  a: 0.68 },
      { t: 1.00, r: 15,  g: 13,  b: 22,  a: 0.78 }
    ];
    const lut = new Uint8ClampedArray(256 * 4);
    for (let i = 0; i < 256; i++) {
      const u = i / 255;
      let s0 = stops[0];
      let s1 = stops[stops.length - 1];
      for (let k = 0; k < stops.length - 1; k++) {
        if (u >= stops[k].t && u <= stops[k + 1].t) {
          s0 = stops[k];
          s1 = stops[k + 1];
          break;
        }
      }
      const f = s1.t > s0.t ? (u - s0.t) / (s1.t - s0.t) : 0;
      const o = i * 4;
      lut[o]     = Math.round(s0.r + (s1.r - s0.r) * f);
      lut[o + 1] = Math.round(s0.g + (s1.g - s0.g) * f);
      lut[o + 2] = Math.round(s0.b + (s1.b - s0.b) * f);
      lut[o + 3] = Math.round((s0.a + (s1.a - s0.a) * f) * 255);
    }
    return lut;
  })();

  function getTerminatorProgress() {
    if (maxDuration <= 0) return 1;
    return clamp(1 - remainingTime / maxDuration, 0, 1);
  }

  // Exact astronomical longitude offset (in screen px) for screen row y
  function getAstroTerminatorOffsetPx(y, metrics) {
    const ny = (metrics && metrics.drawH > 0 && Number.isFinite(metrics.imgY))
      ? (y - metrics.imgY) / metrics.drawH
      : (y / Math.max(1, canvasH));
    // Map normalized Y to true geographic latitude (Miller Cylindrical inverse when available)
    const md = window.TopCreatorMapData;
    const rawLat = (md && typeof md.normYToLatRad === 'function')
      ? md.normYToLatRad(ny)
      : (0.5 - ny) * Math.PI;
    const lat = clamp(rawLat, -0.45 * Math.PI, 0.45 * Math.PI);
    // C-infinity smooth polar transition (tanh avoids any sharp Arctic/Antarctic clamp knee!)
    const raw = Math.tan(lat) * TAN_SOLAR_DECL;
    const sinArg = Math.tanh(raw * 0.82) * 0.96;
    // Positive declination (Northern summer): northern latitudes darken later (curve shifts East/+x)
    const deltaNormX = Math.asin(sinArg) / (2 * Math.PI);
    const drawW = (metrics && Number.isFinite(metrics.drawW) && metrics.drawW > 0) ? metrics.drawW : canvasW;
    return deltaNormX * drawW;
  }

  function getTerminatorGeometry(progress, metricsOverride) {
    const p = clamp(progress, 0, 1);
    const metrics = metricsOverride || getMapMetrics();
    const bandFront = canvasW * 0.125;
    const bandBack = canvasW * 0.175;

    // Sample vertical extrema across current viewport so p=0 is 100% sunlit day and p=1 is 100% night
    const midOff = getAstroTerminatorOffsetPx(canvasH * 0.5, metrics);
    let minRel = Infinity;
    let maxRel = -Infinity;
    for (let i = 0; i <= 12; i++) {
      const sy = (i / 12) * canvasH;
      const rel = getAstroTerminatorOffsetPx(sy, metrics) - midOff;
      if (rel < minRel) minRel = rel;
      if (rel > maxRel) maxRel = rel;
    }

    const startBaseX = canvasW + bandFront - minRel + 16;
    const endBaseX = -bandBack - maxRel - 16;
    const termX = startBaseX + (endBaseX - startBaseX) * p;
    return { termX, midOff, bandFront, bandBack, metrics };
  }

  function getTerminatorCurveX(y, geom) {
    return geom.termX + (getAstroTerminatorOffsetPx(y, geom.metrics) - geom.midOff);
  }

  // --------------------------------------------------------------------------
  // Aspect-Correct World Map Projection (Norm <-> Screen)
  // --------------------------------------------------------------------------
  function getMapMetrics(scaleOverride, cxOverride, cyOverride) {
    const md = window.TopCreatorMapData || { imageWidth: 1920, imageHeight: 1080 };
    const mapW = md.imageWidth || 1920;
    const mapH = md.imageHeight || 1080;
    const sc = scaleOverride !== undefined ? scaleOverride : curCamScale;
    const cx = cxOverride !== undefined ? cxOverride : curCamCx;
    const cy = cyOverride !== undefined ? cyOverride : curCamCy;

    // Fit full 1920x1080 world map cleanly at Session 20 (scale = 1.0)
    // while tiling horizontally keeps South Korea DEAD CENTER across Sessions 1..14!
    const baseScale = Math.min(canvasW / mapW, canvasH / mapH);
    const drawW = mapW * baseScale * sc;
    const drawH = mapH * baseScale * sc;
    const imgX = canvasW * 0.5 - cx * drawW;
    const imgY = canvasH * 0.5 - cy * drawH;
    return { mapW, mapH, baseScale, drawW, drawH, imgX, imgY, cx, cy, sc };
  }

  function normToScreen(nx, ny, metrics) {
    const m = metrics || getMapMetrics();
    return {
      x: canvasW * 0.5 + (nx - m.cx) * m.drawW,
      y: canvasH * 0.5 + (ny - m.cy) * m.drawH
    };
  }

  function screenToNorm(sx, sy, metrics) {
    const m = metrics || getMapMetrics();
    return {
      x: m.cx + (sx - canvasW * 0.5) / m.drawW,
      y: m.cy + (sy - canvasH * 0.5) / m.drawH
    };
  }

  function getViewerBaseSize() {
    const t = targetCam ? targetCam.t : 0;
    const responsiveScale = clamp(Math.min(canvasW / 1280, canvasH / 720), 0.78, 1.18);
    return Math.round(lerp(64, 44, t) * responsiveScale);
  }

  function getMaxViewersOnMap() {
    const t = targetCam ? targetCam.t : 0;
    return Math.round(lerp(42, 96, t));
  }

  function isInsideHudAvoidZone(sx, sy) {
    return sx < 192 && sy > canvasH - 186;
  }

  function getHudOrbTarget() {
    if (hudEl) {
      const rect = hudEl.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        return { x: rect.left + rect.width * 0.5, y: rect.top + rect.height * 0.5 };
      }
    }
    return { x: 86, y: canvasH - 86 };
  }

  // --------------------------------------------------------------------------
  // Viewer Spawning (Horizontally Wrapped Land-Aware Viewport Sampling)
  // --------------------------------------------------------------------------
  function pickViewerArchetype() {
    const subUpgradeLv = (window.TopCreatorState && window.TopCreatorState.state.upgradeLevels.sub_unlock) || 0;
    const subChance = clamp(0.13 + subUpgradeLv * 0.01, 0.13, 0.24);
    const likeChance = 0.12;
    const commentChance = 0.11;
    const r = Math.random();

    if (r < subChance) {
      const spriteKey = Math.random() < 0.52 ? 'walk_yellow' : 'hammock';
      return { type: 'sub_bonus', spriteKey };
    }
    if (r < subChance + likeChance) {
      const spriteKey = Math.random() < 0.58 ? 'walk_green' : (Math.random() < 0.5 ? 'beanbag_green' : 'armchair');
      return { type: 'like_bonus', spriteKey };
    }
    if (r < subChance + likeChance + commentChance) {
      const spriteKey = Math.random() < 0.58 ? 'walk_purple' : (Math.random() < 0.5 ? 'beanbag_purple' : 'sofa_red');
      return { type: 'comment_bonus', spriteKey };
    }

    const spriteKey = NORMAL_SPRITES[Math.floor(Math.random() * NORMAL_SPRITES.length)];
    return { type: 'normal', spriteKey };
  }

  function findSpawnNormPoint(viewerSize, avoidPoints) {
    const mapApi = window.TopCreatorMapData;
    const settledMetrics = getMapMetrics(targetCam.scale, targetCam.cx, targetCam.cy);
    const margin = Math.max(44, viewerSize * 0.72);
    const minSpacing = viewerSize * 0.52;
    const isEarlyKorea = sessionNumber <= 2;

    let bestFallback = null;

    for (let attempt = 0; attempt < 28; attempt++) {
      let sx;
      let sy;

      // For Session 1..2 gently bias ~40% of early attempts near center (Korean peninsula)
      if (isEarlyKorea && attempt < 8 && Math.random() < 0.42) {
        sx = canvasW * 0.5 + randRange(-canvasW * 0.24, canvasW * 0.24);
        sy = canvasH * 0.5 + randRange(-canvasH * 0.24, canvasH * 0.24);
      } else {
        sx = randRange(margin, Math.max(margin + 10, canvasW - margin));
        sy = randRange(margin, Math.max(margin + 10, canvasH - margin));
      }

      if (isInsideHudAvoidZone(sx, sy)) continue;

      const norm = screenToNorm(sx, sy, settledMetrics);
      // norm.x wraps seamlessly across horizontal tiles (mapApi.isLand wraps normX mod 1)
      if (norm.y < 0.025 || norm.y > 0.975) continue;

      const onLand = mapApi && typeof mapApi.isLand === 'function' ? mapApi.isLand(norm.x, norm.y) : true;
      if (!onLand) continue;

      if (!bestFallback) bestFallback = norm;

      // Optional extra spacing away from existing entities (e.g., SuperChat bombs)
      if (avoidPoints && avoidPoints.length > 0 && attempt < 18) {
        let tooCloseAvoid = false;
        for (let a = 0; a < avoidPoints.length; a++) {
          const ap = avoidPoints[a];
          const dx = ap.x - sx;
          const dy = ap.y - sy;
          if (dx * dx + dy * dy < 95 * 95) {
            tooCloseAvoid = true;
            break;
          }
        }
        if (tooCloseAvoid) continue;
      }

      // Prefer cozy spacing away from existing viewers on early attempts
      if (attempt < 14 && !avoidPoints) {
        let tooClose = false;
        for (let i = 0; i < viewers.length; i++) {
          const vp = normToScreen(viewers[i].nx, viewers[i].ny, settledMetrics);
          const dx = vp.x - sx;
          const dy = vp.y - sy;
          if (dx * dx + dy * dy < minSpacing * minSpacing) {
            tooClose = true;
            break;
          }
        }
        if (tooClose) continue;
      }

      return norm;
    }

    if (bestFallback) return bestFallback;

    // Clean center-biased fallback if land sampling was crowded
    for (let k = 0; k < 10; k++) {
      const fx = canvasW * 0.5 + randRange(-canvasW * 0.28, canvasW * 0.28);
      const fy = canvasH * 0.5 + randRange(-canvasH * 0.26, canvasH * 0.26);
      if (!isInsideHudAvoidZone(fx, fy)) {
        const n = screenToNorm(fx, fy, settledMetrics);
        return { x: n.x, y: clamp(n.y, 0.05, 0.95) };
      }
    }
    return { x: targetCam.cx, y: targetCam.cy };
  }

  function spawnViewer(forcedType, forcedSpriteKey) {
    if (viewers.length >= getMaxViewersOnMap()) return null;

    const arch = forcedType
      ? { type: forcedType, spriteKey: forcedSpriteKey || NORMAL_SPRITES[0] }
      : pickViewerArchetype();
    const spec = SPRITE_SPECS[arch.spriteKey] || SPRITE_SPECS.bed;
    const baseSize = getViewerBaseSize();
    const size = baseSize * randRange(0.93, 1.07);
    const pos = findSpawnNormPoint(size);

    const hpBase = combat.session.viewerHp || 2;
    const typeHpMult = arch.type === 'normal' ? 1.0 : 1.35;
    const maxHp = Math.max(1, hpBase * typeHpMult);
    const isLuckyCat = Boolean(combat.hasLuckyCat && Math.random() < 0.04);

    let vxPx = 0;
    let vyPx = 0;
    let facing = Math.random() < 0.5 ? 1 : -1;
    if (spec.mobile) {
      const angle = randRange(0, Math.PI * 2);
      const speed = randRange(24, 38);
      vxPx = Math.cos(angle) * speed;
      vyPx = Math.sin(angle) * speed;
      facing = vxPx >= 0 ? 1 : -1;
    }

    const v = {
      id: nextViewerId++,
      type: arch.type,
      spriteKey: arch.spriteKey,
      nx: pos.x,
      ny: pos.y,
      vxPx,
      vyPx,
      facing,
      walkSteerTimer: randRange(1.8, 3.8),
      size,
      hitRadius: size * 0.36,
      maxHp,
      hp: maxHp,
      isLuckyCat,
      spawnScale: 0.05,
      animPhase: randRange(0, Math.PI * 2),
      animTime: randRange(0, 4),
      hitFlash: 0,
      squash: 0,
      knockX: 0,
      knockY: 0
    };

    viewers.push(v);
    return v;
  }

  // --------------------------------------------------------------------------
  // Combat Radius & Active Blackhole Scale
  // --------------------------------------------------------------------------
  function getBlackholeRadiusBoost() {
    const active = blackholeState.active;
    if (!active) return 1;
    const inT = clamp(active.age / 0.22, 0, 1);
    const outT = clamp((active.duration - active.age) / 0.26, 0, 1);
    const blend = Math.min(easeOutCubic(inT), easeOutCubic(outT));
    return lerp(1, active.radiusMultiplier || 1.35, blend);
  }

  function getEffectiveAttackRadius() {
    const feverScale = feverTimeLeft > 0 ? (1 + 0.12 + feverPowerBonus * 0.003) : 1;
    const bhScale = getBlackholeRadiusBoost();
    return combat.attackRadius * feverScale * bhScale;
  }

  // 16:9 YouTube Video Frame attack dimensions (area-matched to effective radius)
  const VIDEO_FRAME_WIDTH_SCALE = 1.185;
  const VIDEO_FRAME_ASPECT = 16 / 9;

  function getEffectiveAttackBox(radiusOverride) {
    const r = typeof radiusOverride === 'number' ? radiusOverride : getEffectiveAttackRadius();
    const halfW = r * VIDEO_FRAME_WIDTH_SCALE;
    const halfH = halfW / VIDEO_FRAME_ASPECT;
    const cornerR = clamp(halfH * 0.22, 8, 18);
    return { r, halfW, halfH, w: halfW * 2, h: halfH * 2, cornerR };
  }

  // Exact rounded-rectangle vs circle hit test so visual video frame matches attack hitbox 1:1
  function isPointInAttackBox(px, py, cx, cy, extraPad, boxOverride) {
    const box = boxOverride || getEffectiveAttackBox();
    const innerHalfW = Math.max(0, box.halfW - box.cornerR);
    const innerHalfH = Math.max(0, box.halfH - box.cornerR);
    const dx = Math.max(Math.abs(px - cx) - innerHalfW, 0);
    const dy = Math.max(Math.abs(py - cy) - innerHalfH, 0);
    const reach = box.cornerR + (extraPad || 0);
    return dx * dx + dy * dy <= reach * reach;
  }

  // Parametric point gliding cleanly around a rounded rectangle perimeter (for chain/fever accents)
  function getRoundedRectPerimeterPoint(u, halfW, halfH, cornerR) {
    const t = ((u % 1) + 1) % 1;
    const sw = Math.max(1, (halfW - cornerR) * 2);
    const sh = Math.max(1, (halfH - cornerR) * 2);
    const arcLen = Math.PI * 0.5 * cornerR;
    const total = sw * 2 + sh * 2 + arcLen * 4;
    let d = t * total;

    if (d < sw) return { x: -halfW + cornerR + d, y: -halfH };
    d -= sw;
    if (d < arcLen) {
      const a = -Math.PI * 0.5 + (d / arcLen) * (Math.PI * 0.5);
      return { x: halfW - cornerR + Math.cos(a) * cornerR, y: -halfH + cornerR + Math.sin(a) * cornerR };
    }
    d -= arcLen;
    if (d < sh) return { x: halfW, y: -halfH + cornerR + d };
    d -= sh;
    if (d < arcLen) {
      const a = (d / arcLen) * (Math.PI * 0.5);
      return { x: halfW - cornerR + Math.cos(a) * cornerR, y: halfH - cornerR + Math.sin(a) * cornerR };
    }
    d -= arcLen;
    if (d < sw) return { x: halfW - cornerR - d, y: halfH };
    d -= sw;
    if (d < arcLen) {
      const a = Math.PI * 0.5 + (d / arcLen) * (Math.PI * 0.5);
      return { x: -halfW + cornerR + Math.cos(a) * cornerR, y: halfH - cornerR + Math.sin(a) * cornerR };
    }
    d -= arcLen;
    if (d < sh) return { x: -halfW, y: halfH - cornerR - d };
    d -= sh;
    const a = Math.PI + (d / Math.max(0.001, arcLen)) * (Math.PI * 0.5);
    return { x: -halfW + cornerR + Math.cos(a) * cornerR, y: -halfH + cornerR + Math.sin(a) * cornerR };
  }

  // --------------------------------------------------------------------------
  // Core Player Attack, Damage & Viewer Conversion
  // --------------------------------------------------------------------------
  function performAttack(cx, cy, isManualClick) {
    if (!running || paused || ended || !combat) return;

    const attackBox = getEffectiveAttackBox();
    const radius = attackBox.r;
    const metrics = getMapMetrics();
    const isFever = feverTimeLeft > 0;
    const isBhActive = Boolean(blackholeState.active);
    const feverDmgMult = isFever ? (1.3 + feverPowerBonus * 0.005) : 1.0;

    earned.attacks += 1;
    cursorPulse = isManualClick ? 1.0 : 0.72;

    // Cozy expanding 16:9 video-frame attack ripple
    ripples.push({
      shape: 'videoFrame',
      x: cx,
      y: cy,
      r: radius * 0.94,
      maxR: radius * (isManualClick ? 1.15 : 1.08),
      alpha: isManualClick ? 0.62 : 0.40,
      color: isBhActive ? '#6A809E' : (isFever ? '#E9C46A' : '#E76F51'),
      lineWidth: isManualClick ? 2.6 : 1.8
    });
    if (isManualClick) {
      ripples.push({
        shape: 'videoFrame',
        x: cx,
        y: cy,
        r: radius * 0.88,
        maxR: radius * 1.04,
        alpha: 0.48,
        color: '#FFFCF8',
        lineWidth: 1.6
      });
    }

    let firstHitId = null;
    let firstHitPos = null;

    // Iterate backwards because conversions remove viewers from array
    for (let i = viewers.length - 1; i >= 0; i--) {
      const v = viewers[i];
      const sp = normToScreen(v.nx, v.ny, metrics);
      if (isPointInAttackBox(sp.x, sp.y, cx, cy, v.hitRadius, attackBox)) {
        if (firstHitPos === null) {
          firstHitId = v.id;
          firstHitPos = { x: sp.x, y: sp.y };
        }
        const isCrit = Math.random() * 100 < combat.critChance;
        const dmg = combat.damage * feverDmgMult * (isCrit ? combat.critMult : 1) * (isManualClick ? 1.05 : 1.0);
        damageViewer(v, dmg, isCrit, cx, cy, 'basic');
      }
    }

    // Sub-Attack 3: Share Chain triggers on the next basic attack hit when charged!
    if (chainReady && firstHitPos && combat.chain && combat.chain.unlocked) {
      chainReady = false;
      chainGauge = 0;
      triggerShareChain(firstHitId, firstHitPos, metrics);
    }
  }

  function damageViewer(v, dmg, isCrit, srcX, srcY, source) {
    if (!v || v.hp <= 0) return;

    const metrics = getMapMetrics();
    const sp = normToScreen(v.nx, v.ny, metrics);

    if (isCrit) {
      earned.crits += 1;
    }

    v.hitFlash = 0.14;
    v.squash = 1.0;
    const dx = sp.x - srcX;
    const dy = sp.y - srcY;
    const dist = Math.hypot(dx, dy) || 1;
    v.knockX = (dx / dist) * (source === 'laser' ? 8.0 : 5.5);
    v.knockY = (dy / dist) * (source === 'laser' ? 8.0 : 5.5);

    // Lucky Cat artifact: instant 1-hit conversion!
    if (v.isLuckyCat) {
      v.hp = 0;
      spawnFloatingText(sp.x, sp.y - v.size * 0.46, '★ LUCKY!', true, '#E76F51');
      convertViewer(v, sp.x, sp.y, source || 'basic');
      return;
    }

    v.hp -= dmg;
    const dmgLabel = dmg >= 100 ? fmtCompact(dmg) : (dmg >= 10 ? String(Math.round(dmg)) : dmg.toFixed(1).replace(/\.0$/, ''));
    const textColor =
      source === 'chain' ? '#3584F2' :
      source === 'laser' ? '#FF5D47' :
      source === 'collab' ? '#5A78C2' :
      isCrit ? '#E76F51' : '#3E322C';

    spawnFloatingText(
      sp.x + randRange(-10, 10),
      sp.y - v.size * 0.42,
      isCrit ? `${dmgLabel}!` : dmgLabel,
      isCrit,
      textColor
    );

    if (v.hp <= 0) {
      convertViewer(v, sp.x, sp.y, source || 'basic');
    }
  }

  function convertViewer(v, sx, sy, source) {
    const idx = viewers.indexOf(v);
    if (idx !== -1) viewers.splice(idx, 1);

    const srcKey = (source && earned.killsBySource && Object.prototype.hasOwnProperty.call(earned.killsBySource, source))
      ? source
      : 'basic';
    earned.kills += 1;
    if (earned.killsBySource) {
      earned.killsBySource[srcKey] = (earned.killsBySource[srcKey] || 0) + 1;
    }
    if (feverTimeLeft > 0 || Boolean(blackholeState.active)) {
      earned.bonusKills = (earned.bonusKills || 0) + 1;
    }
    if (v.type === 'sub_bonus') earned.subKills += 1;

    // Kill time regeneration (bounded so night always arrives naturally)
    if (combat.killTimeRegen > 0 && remainingTime > 0) {
      const maxRegenAllowed = maxDuration * 0.45;
      if (totalRegenAdded < maxRegenAllowed) {
        const gain = Math.min(combat.killTimeRegen, maxRegenAllowed - totalRegenAdded);
        remainingTime = Math.min(maxDuration, remainingTime + gain);
        totalRegenAdded += gain;
      }
    }

    // Sub-Attack 3: Share Chain gauge charge (+1 per viewer conversion)
    if (combat.chain && combat.chain.unlocked && !chainReady) {
      chainGauge += 1;
      if (chainGauge >= combat.chain.requiredGauge) {
        chainReady = true;
        ripples.push({
          shape: 'videoFrame',
          x: pointerX,
          y: pointerY,
          r: getEffectiveAttackRadius() * 0.96,
          maxR: getEffectiveAttackRadius() * 1.24,
          alpha: 0.72,
          color: '#3584F2',
          lineWidth: 3.0
        });
      }
    }

    // Sub-Attack 5: HYPE! Mega Laser gauge charge on viewer conversion
    if (combat.laser && combat.laser.unlocked && !activeLaser && laserQueueRemaining === 0 && !ended) {
      laserGauge = Math.min(combat.laser.requiredGauge || 100, laserGauge + (combat.laser.killCharge || 12));
    }

    // Fever gauge charge (displayed on the 16:9 video frame bottom progress bar)
    if (feverTimeLeft <= 0) {
      feverCharge += 1;
      if (feverCharge >= FEVER_CHARGE_MAX) {
        feverCharge = 0;
        const baseFever = 3.0 * (ownedSet.has('premium_mic') ? 1.05 : 1.0);
        feverMaxDuration = baseFever;
        feverTimeLeft = baseFever;
        feverDisplayRatio = 1.0;
        ripples.push({
          shape: 'videoFrame',
          x: pointerX,
          y: pointerY,
          r: getEffectiveAttackRadius() * 0.95,
          maxR: getEffectiveAttackRadius() * 1.42,
          alpha: 0.82,
          color: '#E9C46A',
          lineWidth: 3.6
        });
        spawnFloatingText(pointerX, pointerY - getEffectiveAttackBox().halfH - 12, 'FEVER!', true, '#E9A825');
      }
    }

    // Calculate resource drops
    const mult = combat.resourceMult;
    const subMult = combat.subBonusMult;
    let viewsDrop = 0;
    let likesDrop = 0;
    let commentsDrop = 0;
    let subsDrop = 0;
    let goldDrop = 0;

    if (v.type === 'sub_bonus') {
      viewsDrop = Math.round(randRange(20, 32) * mult);
      subsDrop = Math.max(2, Math.round(randRange(4, 7) * subMult * Math.pow(mult, 0.72)));
      likesDrop = Math.max(1, Math.round(1.6 * Math.sqrt(mult)));
      goldDrop = Math.round(randRange(145, 215) * mult);
    } else if (v.type === 'like_bonus') {
      viewsDrop = Math.round(randRange(18, 28) * mult);
      likesDrop = Math.max(3, Math.round(randRange(6, 10) * Math.pow(mult, 0.72)));
      subsDrop = Math.random() < 0.28 ? Math.max(1, Math.round(1.2 * subMult)) : 0;
      goldDrop = Math.round(randRange(125, 185) * mult);
    } else if (v.type === 'comment_bonus') {
      viewsDrop = Math.round(randRange(18, 28) * mult);
      commentsDrop = Math.max(2, Math.round(randRange(4, 7) * Math.pow(mult, 0.72)));
      likesDrop = Math.random() < 0.30 ? Math.max(1, Math.round(1.5 * Math.sqrt(mult))) : 0;
      goldDrop = Math.round(randRange(135, 195) * mult);
    } else {
      viewsDrop = Math.round(randRange(11, 21) * mult);
      goldDrop = Math.round(randRange(62, 102) * mult);
      if (Math.random() < 0.36) likesDrop = Math.max(1, Math.round(randRange(1, 2.5) * Math.sqrt(mult)));
      if (Math.random() < 0.22) subsDrop = Math.max(1, Math.round(1 * subMult * Math.sqrt(mult)));
      if (Math.random() < 0.18) commentsDrop = Math.max(1, Math.round(1 * Math.sqrt(mult)));
    }

    // Track upgrade bonus portion of goldDrop (growth_boost + storyboard gold synergy)
    const baseSessionMult = (combat && combat.session && combat.session.dropMult) ? combat.session.dropMult : 1;
    const upgradeFactor = baseSessionMult > 0 ? Math.max(1, mult / baseSessionMult) : 1;
    const baseGoldBeforeUpgrades = Math.round(goldDrop / upgradeFactor);
    const upgradeExtraGold = Math.max(0, goldDrop - baseGoldBeforeUpgrades);

    // Artifact bonuses (track exact artifact bonus resources for settlement screen)
    const preArtifactGold = goldDrop;
    if (v.isLuckyCat) {
      goldDrop = Math.round(goldDrop * 2.5);
      viewsDrop = Math.round(viewsDrop * 1.5);
      subsDrop += Math.max(1, Math.round(2 * subMult));
      triggeredArtifactIds.add('lucky_cat');
    }
    if (ownedSet.has('sponsorship_contract') && Math.random() < 0.08) {
      viewsDrop = Math.round(viewsDrop * 1.2);
      likesDrop = Math.round(likesDrop * 1.2);
      commentsDrop = Math.round(commentsDrop * 1.2);
      subsDrop = Math.round(subsDrop * 1.2);
      goldDrop = Math.round(goldDrop * 1.2);
      triggeredArtifactIds.add('sponsorship_contract');
    }
    if (ownedSet.has('captivating_font') && earned.kills % 15 === 0) {
      viewsDrop = Math.round(viewsDrop * 1.15);
      likesDrop = Math.round(likesDrop * 1.15);
      commentsDrop = Math.round(commentsDrop * 1.15);
      subsDrop = Math.round(subsDrop * 1.15);
      goldDrop = Math.round(goldDrop * 1.15);
      triggeredArtifactIds.add('captivating_font');
    }
    const artifactExtraGold = Math.max(0, goldDrop - preArtifactGold);

    // Credit immediately so no rewards are lost if night falls mid-flight
    earned.views += viewsDrop;
    earned.likes += likesDrop;
    earned.comments += commentsDrop;
    earned.subs += subsDrop;
    earned.gold += goldDrop;
    earned.bonusUpgradeGold += upgradeExtraGold;
    earned.bonusArtifactGold += artifactExtraGold;

    // Pop-out ghost of converted viewer sprite
    popGhosts.push({
      spriteKey: v.spriteKey,
      x: sx,
      y: sy,
      size: v.size,
      facing: v.facing,
      age: 0,
      duration: 0.24
    });

    // Cozy confetti / sparkle burst
    spawnParticles(sx, sy, v.type === 'normal' ? 7 : 12, COZY_CONFETTI);

    // Launch flying icon orbs curving cleanly toward the bottom-left HUD
    const orbSpecs = [];
    if (subsDrop > 0)     orbSpecs.push({ kind: 'subs',     amount: subsDrop,     color: '#E9A825' });
    if (likesDrop > 0)    orbSpecs.push({ kind: 'likes',    amount: likesDrop,    color: '#4A90E2' });
    if (commentsDrop > 0) orbSpecs.push({ kind: 'comments', amount: commentsDrop, color: '#E76F51' });
    orbSpecs.push({ kind: 'views', amount: viewsDrop, color: '#C9B39A' });

    const target = getHudOrbTarget();
    orbSpecs.forEach((os, oi) => {
      const startX = sx + randRange(-10, 10);
      const startY = sy + randRange(-10, 10);
      const midX = (startX + target.x) * 0.5 + randRange(-75, 55);
      const midY = Math.min(startY, target.y) - randRange(35, 115);
      flyingOrbs.push({
        kind: os.kind,
        amount: os.amount,
        color: os.color,
        sx: startX,
        sy: startY,
        cx: midX,
        cy: midY,
        tx: target.x,
        ty: target.y,
        age: -oi * 0.045,
        duration: randRange(0.52, 0.72)
      });
    });

    // Chain Death (연쇄 죽음): single-hop viral chain death to 1 nearby viewer (non-recursive)
    if (srcKey !== 'chainDeath' && !ended && viewers.length > 0 && Math.random() < 0.09) {
      const metricsNow = getMapMetrics();
      let nearV = null;
      let nearDist = 92;
      let nearSp = null;
      for (let ci = 0; ci < viewers.length; ci++) {
        const cand = viewers[ci];
        if (!cand || cand.hp <= 0) continue;
        const csp = normToScreen(cand.nx, cand.ny, metricsNow);
        const d = Math.hypot(csp.x - sx, csp.y - sy);
        if (d < nearDist) {
          nearDist = d;
          nearV = cand;
          nearSp = csp;
        }
      }
      if (nearV && nearSp) {
        nearV.hp = 0;
        chainArcs.push({
          points: [{ x: sx, y: sy }, { x: nearSp.x, y: nearSp.y }],
          age: 0,
          duration: 0.24
        });
        spawnFloatingText(nearSp.x, nearSp.y - nearV.size * 0.48, '연쇄!', false, '#E76F51');
        convertViewer(nearV, nearSp.x, nearSp.y, 'chainDeath');
      }
    }

    // Addictive BGM artifact: 1% chance to respawn same type at random visible land
    if (combat.hasAddictiveBgm && Math.random() < 0.01) {
      triggeredArtifactIds.add('addictive_bgm');
      spawnViewer(v.type, v.spriteKey);
    }
  }

  function spawnParticles(x, y, count, palette, speedScale) {
    const spdMult = speedScale || 1;
    for (let p = 0; p < count; p++) {
      const ang = (Math.PI * 2 * p) / Math.max(1, count) + randRange(-0.28, 0.28);
      const spd = randRange(48, 128) * spdMult;
      particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - randRange(12, 34),
        size: randRange(3.2, 6.2),
        color: palette[Math.floor(Math.random() * palette.length)],
        rot: randRange(0, Math.PI * 2),
        vrot: randRange(-6, 6),
        age: 0,
        duration: randRange(0.38, 0.68),
        shape: Math.random() < 0.5 ? 'circle' : 'diamond'
      });
    }
  }

  function spawnFloatingText(x, y, text, isCrit, color) {
    if (floatingTexts.length > 56) floatingTexts.shift();
    floatingTexts.push({
      x,
      y,
      text,
      isCrit,
      color,
      age: 0,
      duration: isCrit ? 0.72 : 0.52,
      vy: isCrit ? -48 : -34
    });
  }

  // --------------------------------------------------------------------------
  // Sub-Attack 1: 폭탄형 (슈퍼챗)
  // --------------------------------------------------------------------------
  function updateSuperchatBombs(dt, metrics) {
    if (!combat || !combat.bomb || !combat.bomb.unlocked) return;

    if (!ended) {
      bombSpawnTimer -= dt;
      if (bombSpawnTimer <= 0) {
        bombSpawnTimer = combat.bomb.spawnInterval || 4.8;
        const spawnCount = combat.bomb.spawnCount || 1;
        for (let c = 0; c < spawnCount && superchatBombs.length < 4; c++) {
          const avoid = superchatBombs.map((b) => normToScreen(b.nx, b.ny, metrics));
          const pos = findSpawnNormPoint(56, avoid);
          superchatBombs.push({
            id: nextBombId++,
            nx: pos.x,
            ny: pos.y,
            age: 0,
            autoExplode: Boolean(combat.bomb.autoExplode),
            fuseDuration: combat.bomb.autoExplodeDelay || 3.2,
            pulsePhase: randRange(0, Math.PI * 2)
          });
        }
      }
    }

    const attackBox = getEffectiveAttackBox();
    for (let i = superchatBombs.length - 1; i >= 0; i--) {
      const b = superchatBombs[i];
      b.age += dt;
      if (ended) continue;

      const sp = normToScreen(b.nx, b.ny, metrics);
      const touched = pointerInside && isPointInAttackBox(sp.x, sp.y, pointerX, pointerY, 22, attackBox);
      const autoDet = b.autoExplode && b.age >= b.fuseDuration;

      if (touched || autoDet) {
        detonateSuperchatBomb(i, sp, metrics);
      }
    }
  }

  function detonateSuperchatBomb(index, sp, metrics) {
    superchatBombs.splice(index, 1);

    const radius = combat.bomb.radius || 122;
    const dmg = combat.damage * (combat.bomb.damageMult || 2.6);

    bombBursts.push({
      x: sp.x,
      y: sp.y,
      maxR: radius,
      age: 0,
      duration: 0.52
    });

    ripples.push({
      x: sp.x,
      y: sp.y,
      r: 18,
      maxR: radius * 1.12,
      alpha: 0.85,
      color: '#F59E0B',
      lineWidth: 4.0
    });

    spawnParticles(sp.x, sp.y, 18, ['#FCD34D', '#F59E0B', '#FF5D47', '#364152', '#FFFCF8'], 1.35);
    spawnFloatingText(sp.x, sp.y - 26, 'BOOM!', true, '#F59E0B');

    for (let i = viewers.length - 1; i >= 0; i--) {
      const v = viewers[i];
      const vp = normToScreen(v.nx, v.ny, metrics);
      const dx = vp.x - sp.x;
      const dy = vp.y - sp.y;
      const reach = radius + v.hitRadius;
      if (dx * dx + dy * dy <= reach * reach) {
        damageViewer(v, dmg, true, sp.x, sp.y, 'bomb');
      }
    }
  }

  // --------------------------------------------------------------------------
  // Sub-Attack 2: 합방형 (드론 대체: 다른 크리에이터 공격 공간)
  // --------------------------------------------------------------------------
  function pickCollabClusterTarget(agent, metrics) {
    if (viewers.length === 0) {
      const ang = sessionElapsed * 0.7 + agent.angleOffset;
      return {
        x: clamp(canvasW * 0.5 + Math.cos(ang) * 165, 80, canvasW - 80),
        y: clamp(canvasH * 0.5 + Math.sin(ang) * 110, 80, canvasH - 80)
      };
    }

    let bestPos = null;
    let bestScore = -Infinity;
    const searchR = Math.max(95, agent.radius * 1.45);
    const sampleCount = Math.min(viewers.length, 16);

    for (let s = 0; s < sampleCount; s++) {
      const cand = viewers[Math.floor(Math.random() * viewers.length)];
      const cp = normToScreen(cand.nx, cand.ny, metrics);
      if (cp.x < 45 || cp.x > canvasW - 45 || cp.y < 45 || cp.y > canvasH - 45) continue;

      let clusterScore = 0;
      for (let j = 0; j < viewers.length; j++) {
        const vp = normToScreen(viewers[j].nx, viewers[j].ny, metrics);
        const dx = vp.x - cp.x;
        const dy = vp.y - cp.y;
        if (dx * dx + dy * dy <= searchR * searchR) {
          clusterScore += 1.0;
        }
      }

      // Gently separate multiple collab creators so they cover different viewer clusters
      for (let k = 0; k < collabAgents.length; k++) {
        const other = collabAgents[k];
        if (other === agent || other.state !== 'roaming') continue;
        const distOther = Math.hypot(other.targetX - cp.x, other.targetY - cp.y);
        if (distOther < agent.radius * 1.8) {
          clusterScore -= 2.4;
        }
      }

      // Mild proximity bias so collab glides naturally between nearby clusters
      const distSelf = Math.hypot(cp.x - agent.x, cp.y - agent.y);
      clusterScore -= distSelf * 0.0022;

      if (clusterScore > bestScore) {
        bestScore = clusterScore;
        bestPos = cp;
      }
    }

    return bestPos || { x: canvasW * 0.5, y: canvasH * 0.5 };
  }

  function updateCollabAgents(dt, metrics) {
    if (!combat || !combat.collab || !combat.collab.unlocked) return;

    const spec = combat.collab;
    if (!ended) {
      collabCooldownTimer -= dt;
      if (collabCooldownTimer <= 0) {
        collabCooldownTimer = spec.cooldown || 8.0;
        const roamingCount = collabAgents.filter((a) => a.state === 'roaming').length;
        const toSpawn = Math.max(0, (spec.count || 1) - roamingCount);
        if (toSpawn > 0) {
          for (let i = 0; i < toSpawn; i++) {
            const ang = (Math.PI * 2 * i) / Math.max(1, toSpawn) + randRange(-0.5, 0.5);
            const agent = {
              x: pointerX,
              y: pointerY,
              vx: Math.cos(ang) * (spec.moveSpeed || 200) * 0.65,
              vy: Math.sin(ang) * (spec.moveSpeed || 200) * 0.65,
              radius: spec.radius || 61,
              age: 0,
              duration: spec.duration || 7.2,
              attackTimer: 0.25,
              attackPulse: 0,
              state: 'roaming',
              targetX: pointerX + Math.cos(ang) * 140,
              targetY: pointerY + Math.sin(ang) * 140,
              retargetTimer: 0.1,
              angleOffset: ang,
              phase: randRange(0, Math.PI * 2)
            };
            collabAgents.push(agent);
          }
          spawnFloatingText(pointerX, pointerY - getEffectiveAttackBox().halfH - 12, '합방 출격!', true, '#5A78C2');
        }
      }
    }

    const moveSpeed = spec.moveSpeed || 200;
    const attackInterval = 1 / Math.max(0.5, spec.attackSpeed || 2.0);
    const margin = 52;

    for (let i = collabAgents.length - 1; i >= 0; i--) {
      const a = collabAgents[i];
      a.age += dt;
      if (a.attackPulse > 0) a.attackPulse = Math.max(0, a.attackPulse - dt * 4.2);

      if (a.state === 'roaming') {
        if (ended || a.age >= a.duration) {
          a.state = 'returning';
          continue;
        }

        // Smartly steer toward live viewer clusters
        a.retargetTimer -= dt;
        const distToTarget = Math.hypot(a.targetX - a.x, a.targetY - a.y);
        if (a.retargetTimer <= 0 || distToTarget < 24) {
          a.retargetTimer = 0.45;
          const nextT = pickCollabClusterTarget(a, metrics);
          a.targetX = clamp(nextT.x, margin, canvasW - margin);
          a.targetY = clamp(nextT.y, margin, canvasH - margin);
        }

        const dx = a.targetX - a.x;
        const dy = a.targetY - a.y;
        const d = Math.hypot(dx, dy) || 1;
        const desiredSpeed = d < 36 ? moveSpeed * (d / 36) : moveSpeed;
        const desiredVx = (dx / d) * desiredSpeed;
        const desiredVy = (dy / d) * desiredSpeed;
        const steer = 1 - Math.exp(-6.5 * dt);
        a.vx = lerp(a.vx, desiredVx, steer);
        a.vy = lerp(a.vy, desiredVy, steer);

        a.x = clamp(a.x + a.vx * dt, margin, canvasW - margin);
        a.y = clamp(a.y + a.vy * dt, margin, canvasH - margin);

        // Automatic attacks on viewers inside 16:9 collab video frame hitbox
        a.attackTimer += dt;
        if (a.attackTimer >= attackInterval) {
          a.attackTimer -= attackInterval;
          a.attackPulse = 1.0;

          const collabBox = getEffectiveAttackBox(a.radius);
          ripples.push({
            shape: 'videoFrame',
            x: a.x,
            y: a.y,
            r: a.radius * 0.94,
            maxR: a.radius * 1.12,
            alpha: 0.52,
            color: '#6B86C9',
            lineWidth: 2.2
          });

          for (let vIdx = viewers.length - 1; vIdx >= 0; vIdx--) {
            const v = viewers[vIdx];
            const vp = normToScreen(v.nx, v.ny, metrics);
            if (isPointInAttackBox(vp.x, vp.y, a.x, a.y, v.hitRadius, collabBox)) {
              const isCrit = Math.random() * 100 < combat.critChance;
              const dmg = combat.damage * (spec.damageMult || 0.9) * (isCrit ? combat.critMult : 1);
              damageViewer(v, dmg, isCrit, a.x, a.y, 'collab');
            }
          }
        }
      } else {
        // Returning smoothly to player cursor and vanishing upon arrival
        const dx = pointerX - a.x;
        const dy = pointerY - a.y;
        const dist = Math.hypot(dx, dy);
        const returnSpeed = Math.max(moveSpeed * 1.9, 380);
        if (dist <= 26 || a.age >= a.duration + 2.6) {
          spawnParticles(pointerX, pointerY, 6, ['#6B86C9', '#38A6F5', '#F6C344', '#FFFCF8'], 0.75);
          collabAgents.splice(i, 1);
          continue;
        }
        const step = Math.min(dist, returnSpeed * dt);
        a.x += (dx / dist) * step;
        a.y += (dy / dist) * step;
      }
    }
  }

  // --------------------------------------------------------------------------
  // Sub-Attack 3: 체인(전이)형 (공유 — 코지 바이럴 공유 시그널 리본)
  // --------------------------------------------------------------------------
  function buildCozyShareArcPoints(x1, y1, x2, y2) {
    const pts = [];
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    // Gentle bouncy arc curve so viral shares look lively & cozy (not jagged sci-fi lightning)
    const archDir = (x1 + y1) % 2 > 1 ? 1 : -1;
    const archHeight = clamp(len * 0.20, 14, 42) * archDir;
    const cx = (x1 + x2) * 0.5 + nx * archHeight;
    const cy = (y1 + y2) * 0.5 + ny * archHeight - Math.min(18, len * 0.08);
    const steps = 10;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const inv = 1 - t;
      pts.push({
        x: inv * inv * x1 + 2 * inv * t * cx + t * t * x2,
        y: inv * inv * y1 + 2 * inv * t * cy + t * t * y2
      });
    }
    return pts;
  }

  function triggerShareChain(originViewerId, originPos, metrics) {
    const spec = combat.chain;
    if (!spec || !spec.unlocked) return;

    const visited = new Set();
    if (originViewerId !== null && originViewerId !== undefined) {
      visited.add(originViewerId);
    }

    let curPos = { x: originPos.x, y: originPos.y };
    const maxBounces = spec.bounceCount || 5;
    const chainDmg = combat.damage * (spec.damageMult || 1.55);
    const maxJumpSq = 310 * 310;
    let bounced = 0;

    for (let step = 0; step < maxBounces; step++) {
      let nearest = null;
      let nearestPos = null;
      let bestDistSq = maxJumpSq;

      for (let i = 0; i < viewers.length; i++) {
        const cand = viewers[i];
        if (cand.hp <= 0 || visited.has(cand.id)) continue;
        const cp = normToScreen(cand.nx, cand.ny, metrics);
        const dx = cp.x - curPos.x;
        const dy = cp.y - curPos.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < bestDistSq) {
          bestDistSq = d2;
          nearest = cand;
          nearestPos = cp;
        }
      }

      if (!nearest || !nearestPos) break;
      visited.add(nearest.id);
      bounced += 1;

      chainArcs.push({
        points: buildCozyShareArcPoints(curPos.x, curPos.y, nearestPos.x, nearestPos.y),
        age: -step * 0.036,
        duration: 0.42
      });

      spawnParticles(nearestPos.x, nearestPos.y, 4, ['#3584F2', '#69B0FF', '#FFFCF8'], 0.78);
      damageViewer(nearest, chainDmg, false, curPos.x, curPos.y, 'chain');
      curPos = nearestPos;
    }

    if (bounced > 0) {
      spawnFloatingText(originPos.x, originPos.y - 30, `공유 ×${bounced}!`, true, '#3584F2');
    }
  }

  // --------------------------------------------------------------------------
  // Sub-Attack 4: 설치 및 블랙홀형 (알고리즘 블랙홀 — blackhole_unlock.png 1:1 스타일)
  // --------------------------------------------------------------------------
  function updateBlackhole(dt, metrics) {
    if (!combat || !combat.blackhole || !combat.blackhole.unlocked) return;

    const spec = combat.blackhole;

    // Cooldown ticks ONLY while no blackhole orb or active vortex exists
    if (!blackholeState.orb && !blackholeState.active) {
      if (!ended) {
        blackholeState.cooldownTimer -= dt;
        if (blackholeState.cooldownTimer <= 0) {
          const ox = canvasW * 0.5 + randRange(-58, 58);
          const oy = canvasH * 0.5 + randRange(-42, 42);
          blackholeState.orb = {
            x: ox,
            y: oy,
            age: 0
          };
          ripples.push({
            x: ox,
            y: oy,
            r: 14,
            maxR: 68,
            alpha: 0.72,
            color: '#6A809E',
            lineWidth: 2.6
          });
          spawnFloatingText(ox, oy - 34, '블랙홀!', true, '#4A5D78');
        }
      }
      return;
    }

    // Smoothly spinning slate-navy blackhole vortex pickup near center awaiting player cursor contact
    if (blackholeState.orb) {
      const orb = blackholeState.orb;
      orb.age += dt;
      if (!ended && pointerInside) {
        if (isPointInAttackBox(orb.x, orb.y, pointerX, pointerY, 24)) {
          const dust = Array.from({ length: 24 }, (_, idx) => ({
            angle: (Math.PI * 2 * idx) / 24 + randRange(-0.2, 0.2),
            dist: randRange(44, 200),
            speed: randRange(95, 165),
            size: randRange(2.0, 3.8),
            color: idx % 3 === 0 ? '#FFFFFF' : (idx % 2 === 0 ? '#9EB2CC' : '#5A6D88')
          }));
          blackholeState.active = {
            x: orb.x,
            y: orb.y,
            age: 0,
            duration: spec.duration || 3.65,
            gravityForce: spec.gravityForce || 172,
            radiusMultiplier: spec.radiusMultiplier || 1.41,
            dust
          };
          blackholeState.orb = null;

          ripples.push({
            x: orb.x,
            y: orb.y,
            r: 20,
            maxR: 185,
            alpha: 0.78,
            color: '#6A809E',
            lineWidth: 3.4
          });
          spawnParticles(orb.x, orb.y, 14, ['#2D3748', '#5A6D88', '#8FA3BE', '#FFFFFF'], 1.2);
          spawnFloatingText(orb.x, orb.y - 34, '알고리즘 블랙홀!', true, '#3C4E68');
        }
      }
      return;
    }

    // Active Blackhole Vortex: pulls ALL viewers toward center + expands cursor radius
    if (blackholeState.active) {
      const active = blackholeState.active;
      active.age += dt;

      // Animate inward vortex dust streaks
      for (let d = 0; d < active.dust.length; d++) {
        const pt = active.dust[d];
        pt.dist -= pt.speed * dt;
        pt.angle += (2.4 + (1 - clamp(pt.dist / 220, 0, 1)) * 4.5) * dt;
        if (pt.dist < 14) {
          pt.dist = randRange(155, 225);
          pt.angle = randRange(0, Math.PI * 2);
        }
      }

      // Pull ALL active viewers smoothly toward blackhole center
      if (!ended) {
        const force = active.gravityForce;
        for (let i = 0; i < viewers.length; i++) {
          const v = viewers[i];
          const sp = normToScreen(v.nx, v.ny, metrics);
          const dx = active.x - sp.x;
          const dy = active.y - sp.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 14) {
            const pull = Math.min(dist - 10, force * dt);
            const ux = dx / dist;
            const uy = dy / dist;
            // Subtle swirl tangent for organic vortex feel
            const swirl = pull * 0.22;
            const moveX = ux * pull - uy * swirl;
            const moveY = uy * pull + ux * swirl;
            v.nx += moveX / metrics.drawW;
            v.ny = clamp(v.ny + moveY / metrics.drawH, 0.02, 0.98);
          }
        }
      }

      if (active.age >= active.duration) {
        blackholeState.active = null;
        blackholeState.cooldownTimer = spec.cooldown || 9.5;
      }
    }
  }

  // --------------------------------------------------------------------------
  // Sub-Attack 5: 대형 광선형 (인기 급상승 동영상 — Sequential HYPE! Mega Laser)
  // --------------------------------------------------------------------------
  function spawnNextHypeLaser(metrics) {
    const spec = combat.laser;
    if (!spec || !spec.unlocked) return;

    // Aim straight through a live viewer cluster (or near center)
    let tx = canvasW * 0.5 + randRange(-140, 140);
    let ty = canvasH * 0.5 + randRange(-95, 95);
    if (viewers.length > 0) {
      let bestScore = -1;
      const samples = Math.min(viewers.length, 14);
      for (let s = 0; s < samples; s++) {
        const cand = viewers[Math.floor(Math.random() * viewers.length)];
        const cp = normToScreen(cand.nx, cand.ny, metrics);
        if (cp.x < 60 || cp.x > canvasW - 60 || cp.y < 60 || cp.y > canvasH - 60) continue;
        let near = 0;
        for (let j = 0; j < viewers.length; j++) {
          const vp = normToScreen(viewers[j].nx, viewers[j].ny, metrics);
          const dx = vp.x - cp.x;
          const dy = vp.y - cp.y;
          if (dx * dx + dy * dy <= 140 * 140) near += 1;
        }
        if (near > bestScore) {
          bestScore = near;
          tx = cp.x;
          ty = cp.y;
        }
      }
    }

    // Choose a dramatic diagonal direction from a random point just OUTSIDE screen perimeter
    const baseQuad = Math.floor(Math.random() * 4);
    const diagAngles = [
      randRange(0.26, 0.72),                  // Top-Left -> Bottom-Right
      randRange(Math.PI - 0.72, Math.PI - 0.26), // Top-Right -> Bottom-Left
      randRange(-0.72, -0.26),                // Bottom-Left -> Top-Right
      randRange(-Math.PI + 0.26, -Math.PI + 0.72) // Bottom-Right -> Top-Left
    ];
    const ang = diagAngles[baseQuad];
    const ux = Math.cos(ang);
    const uy = Math.sin(ang);

    // Backtrack from (tx, ty) along (-ux, -uy) to find exact point just outside viewport perimeter
    const padOut = 95;
    let backDist = Math.hypot(canvasW, canvasH);
    const candidates = [];
    if (ux > 0.001) candidates.push((tx - (-padOut)) / ux);
    if (ux < -0.001) candidates.push((tx - (canvasW + padOut)) / ux);
    if (uy > 0.001) candidates.push((ty - (-padOut)) / uy);
    if (uy < -0.001) candidates.push((ty - (canvasH + padOut)) / uy);
    const posDists = candidates.filter((d) => d > 0);
    if (posDists.length > 0) {
      backDist = Math.min.apply(null, posDists);
    }

    const ox = tx - ux * backDist;
    const oy = ty - uy * backDist;
    const len = Math.hypot(canvasW, canvasH) + 380;

    // Keep HYPE! text readable right-side-up along the beam
    let textAngle = ang;
    if (textAngle > Math.PI * 0.5) textAngle -= Math.PI;
    if (textAngle < -Math.PI * 0.5) textAngle += Math.PI;

    // Deterministic organic spray droplets & trailing foam bubbles for smooth zero-flicker illustration
    const sprayDrops = Array.from({ length: 26 }, (_, idx) => ({
      yNorm: -0.96 + (idx / 25) * 1.92 + randRange(-0.06, 0.06),
      ahead: idx % 3 !== 0 ? randRange(10, 56) : randRange(-175, -18),
      r: idx % 3 !== 0 ? randRange(2.4, 5.6) : randRange(2.8, 7.2),
      phase: randRange(0, Math.PI * 2),
      speed: randRange(5.5, 11.0),
      isStreak: idx % 4 === 0,
      tone: idx % 3 === 0 ? '#FFE8A3' : (idx % 5 === 0 ? '#F4A261' : '#FFFCF8')
    }));

    activeLaser = {
      ox,
      oy,
      ux,
      uy,
      tx,
      ty,
      len,
      ang,
      textAngle,
      width: spec.width || 90,
      age: 0,
      telegraphDur: 0.14,
      fireDur: 0.62,
      fadeDur: 0.24,
      hitIds: new Set(),
      finalizedHits: false,
      sprayTimer: 0,
      wavePhase: randRange(0, Math.PI * 2),
      sprayDrops
    };
  }

  function getWaveHeadPosition(L) {
    const sweepAge = Math.max(0, L.age - L.telegraphDur);
    const sweepT = clamp(sweepAge / Math.max(0.05, L.fireDur), 0, 1);
    // Energetic surging wave curve: quick swell entry -> powerful rush across map -> smooth finish
    const eased = 1 - Math.pow(1 - sweepT, 1.65);
    const headX = lerp(-48, L.len + 90, eased);
    return { sweepT, headX };
  }

  function updateHypeLaser(dt, metrics) {
    if (!combat || !combat.laser || !combat.laser.unlocked) return;

    const spec = combat.laser;

    // Passive charge only when no wave sequence is actively sweeping
    if (!activeLaser && laserQueueRemaining === 0 && !ended) {
      laserGauge += (spec.autoChargePerSec || 9.2) * dt;
      if (laserGauge >= (spec.requiredGauge || 100)) {
        laserGauge = 0;
        const totalBeams = Math.max(1, spec.count || 2);
        laserQueueRemaining = totalBeams - 1;
        spawnNextHypeLaser(metrics);
      }
      return;
    }

    if (activeLaser) {
      const L = activeLaser;
      L.age += dt;

      // Sweep-synced beam hitbox: hits each viewer in the corridor ONCE right as the wave crest sweeps over them
      if (L.age >= L.telegraphDur && !L.finalizedHits) {
        const { sweepT, headX } = getWaveHeadPosition(L);
        const halfW = L.width * 0.5;
        const laserDmg = combat.damage * (spec.damageMult || 4.45);
        const { ox, oy, ux, uy, len } = L;
        const maxAlong = sweepT >= 0.99 ? len : Math.min(len, headX + 16);

        // Emit soft cream-gold wave spray droplets right along the advancing crest
        L.sprayTimer -= dt;
        if (sweepT < 0.96 && L.sprayTimer <= 0) {
          L.sprayTimer = 0.045;
          const crestDist = clamp(headX, 20, len - 20);
          for (let s = 0; s < 3; s++) {
            const perpOff = randRange(-halfW * 0.92, halfW * 0.92);
            const px = ox + ux * crestDist - uy * perpOff;
            const py = oy + uy * crestDist + ux * perpOff;
            if (px >= -10 && px <= canvasW + 10 && py >= -10 && py <= canvasH + 10) {
              spawnParticles(px, py, 1, ['#FFFCF8', '#FFF1C9', '#E9C46A', '#F4A261'], 0.85);
            }
          }
        }

        for (let i = viewers.length - 1; i >= 0; i--) {
          const v = viewers[i];
          if (L.hitIds.has(v.id)) continue;
          const sp = normToScreen(v.nx, v.ny, metrics);
          const rx = sp.x - ox;
          const ry = sp.y - oy;
          const along = rx * ux + ry * uy;
          const perp = Math.abs(-rx * uy + ry * ux);
          if (along >= 0 && along <= maxAlong && perp <= halfW + v.hitRadius) {
            L.hitIds.add(v.id);
            damageViewer(v, laserDmg, true, sp.x - ux * 28, sp.y - uy * 28, 'laser');
          }
        }

        if (sweepT >= 0.99) {
          L.finalizedHits = true;
        }
      }

      const totalDur = L.telegraphDur + L.fireDur + L.fadeDur;
      if (L.age >= totalDur) {
        activeLaser = null;
        // Trigger next queued wave SEQUENTIALLY (not simultaneously!)
        if (laserQueueRemaining > 0 && !ended) {
          laserQueueRemaining -= 1;
          spawnNextHypeLaser(metrics);
        } else {
          laserQueueRemaining = 0;
        }
      }
    }
  }

  // --------------------------------------------------------------------------
  // HUD Updates & Proximity Ghosting (NEVER Obscures Gameplay)
  // --------------------------------------------------------------------------
  function refreshHudNumbers() {
    if (!hudSubsEl) return;
    hudSubsEl.textContent = fmtCompact(displayedHud.subs);
    hudLikesEl.textContent = fmtCompact(displayedHud.likes);
    hudCommentsEl.textContent = fmtCompact(displayedHud.comments);
    hudViewsEl.textContent = fmtCompact(displayedHud.views);
  }

  function updateHudGhosting() {
    if (!hudEl) return;
    if (!pointerInside || ended || paused) {
      hudEl.classList.remove('is-ghosted');
      return;
    }
    const rect = hudEl.getBoundingClientRect();
    const nearestX = clamp(pointerX, rect.left, rect.right);
    const nearestY = clamp(pointerY, rect.top, rect.bottom);
    const dist = Math.hypot(pointerX - nearestX, pointerY - nearestY);
    if (dist < 150) {
      hudEl.classList.add('is-ghosted');
    } else {
      hudEl.classList.remove('is-ghosted');
    }
  }

  // --------------------------------------------------------------------------
  // Update Simulation Step
  // --------------------------------------------------------------------------
  function update(dt) {
    if (!running || paused) return;

    // Smooth camera settle glide (0.65s ease-out from scale * 1.12 -> scale)
    sessionElapsed += dt;
    const glideT = clamp(sessionElapsed / GLIDE_DURATION, 0, 1);
    const glideEased = easeOutCubic(glideT);
    curCamScale = lerp(targetCam.scale * 1.12, targetCam.scale, glideEased);
    curCamCx = targetCam.cx;
    curCamCy = targetCam.cy;

    // Smooth trailing aura
    const trailLerp = 1 - Math.exp(-20 * dt);
    trailX = lerp(trailX, pointerX, trailLerp);
    trailY = lerp(trailY, pointerY, trailLerp);

    if (sunBurstFlash > 0) sunBurstFlash = Math.max(0, sunBurstFlash - dt * 0.85);
    if (cursorPulse > 0) cursorPulse = Math.max(0, cursorPulse - dt * 4.5);
    if (clickCooldown > 0) clickCooldown = Math.max(0, clickCooldown - dt);

    const metrics = getMapMetrics();

    // Update active gameplay while session daylight remains
    if (!ended) {
      const mildScaleDecay = 1 + (sessionNumber - 1) * 0.01;
      remainingTime = Math.max(0, remainingTime - dt * mildScaleDecay);

      // Energy Drink artifact: once when <= 5% daylight left, push back night with golden sunrise flash!
      const timeRatio = maxDuration > 0 ? remainingTime / maxDuration : 0;
      if (combat.hasEnergyDrink && !energyDrinkUsed && timeRatio <= 0.05 && remainingTime > 0) {
        energyDrinkUsed = true;
        triggeredArtifactIds.add('energy_drink');
        remainingTime = Math.min(maxDuration, remainingTime + maxDuration * 0.14);
        sunBurstFlash = 1.0;
        spawnFloatingText(canvasW * 0.5, canvasH * 0.28, '에너지 드링크! 낮 연장!', true, '#E9A825');
      }

      // Fever timer & smooth progress-bar display interpolation
      if (feverTimeLeft > 0) {
        feverTimeLeft = Math.max(0, feverTimeLeft - dt);
      } else if (feverCharge > 0) {
        feverCharge = Math.max(0, feverCharge - dt * 0.65);
      }
      const targetFeverRatio = feverTimeLeft > 0
        ? clamp(feverTimeLeft / Math.max(0.1, feverMaxDuration), 0, 1)
        : clamp(feverCharge / FEVER_CHARGE_MAX, 0, 1);
      feverDisplayRatio = lerp(feverDisplayRatio, targetFeverRatio, 1 - Math.exp(-14 * dt));

      // Player auto-attack pulse
      const feverSpd = feverTimeLeft > 0 ? 1.3 : 1.0;
      const attackInterval = 1 / Math.max(0.5, combat.attackSpeed * feverSpd);
      autoAttackTimer += dt;
      if (autoAttackTimer >= attackInterval) {
        autoAttackTimer -= attackInterval;
        if (pointerInside) {
          performAttack(pointerX, pointerY, false);
        }
      }

      // Periodic viewer spawns
      spawnTimer += dt;
      const interval = combat.session.spawnInterval || 1.0;
      if (spawnTimer >= interval) {
        spawnTimer -= interval;
        const batch = (combat.session.periodicSpawn || 2) + (algorithmBurstActive ? 3 : 0);
        for (let b = 0; b < batch; b++) {
          spawnViewer();
        }
      }

      // Check session end when Earth solar terminator fully covers the map
      if (remainingTime <= 0) {
        finishSession();
      }
    }

    // Update ALL 5 Sub-Attacks cleanly
    updateSuperchatBombs(dt, metrics);
    updateCollabAgents(dt, metrics);
    updateBlackhole(dt, metrics);
    updateHypeLaser(dt, metrics);

    // Update viewers (animations, gentle walking, hit recovery)
    const mapApi = window.TopCreatorMapData;
    const pad = 42;
    for (let i = 0; i < viewers.length; i++) {
      const v = viewers[i];
      const spec = SPRITE_SPECS[v.spriteKey] || SPRITE_SPECS.bed;
      v.animTime += dt;
      if (v.spawnScale < 1) {
        v.spawnScale = Math.min(1, v.spawnScale + dt * 5.2);
      }
      if (v.hitFlash > 0) v.hitFlash = Math.max(0, v.hitFlash - dt);
      if (v.squash > 0) v.squash = Math.max(0, v.squash - dt * 6.5);
      if (Math.abs(v.knockX) > 0.05 || Math.abs(v.knockY) > 0.05) {
        const decay = Math.exp(-14 * dt);
        v.knockX *= decay;
        v.knockY *= decay;
      }

      // Walking viewers gently roam across visible land (unless actively pulled by blackhole)
      if (spec.mobile && !ended && !blackholeState.active) {
        v.walkSteerTimer -= dt;
        if (v.walkSteerTimer <= 0) {
          v.walkSteerTimer = randRange(1.8, 4.0);
          const curAng = Math.atan2(v.vyPx, v.vxPx) + randRange(-0.9, 0.9);
          const spd = Math.hypot(v.vxPx, v.vyPx) || 30;
          v.vxPx = Math.cos(curAng) * spd;
          v.vyPx = Math.sin(curAng) * spd;
        }

        const nextNx = v.nx + (v.vxPx * dt) / metrics.drawW;
        const nextNy = v.ny + (v.vyPx * dt) / metrics.drawH;
        const nextSp = normToScreen(nextNx, nextNy, metrics);

        let bounced = false;
        if (nextSp.x < pad || nextSp.x > canvasW - pad) {
          v.vxPx = -v.vxPx;
          bounced = true;
        }
        if (nextSp.y < pad || nextSp.y > canvasH - pad) {
          v.vyPx = -v.vyPx;
          bounced = true;
        }
        if (isInsideHudAvoidZone(nextSp.x, nextSp.y)) {
          v.vxPx = Math.abs(v.vxPx);
          v.vyPx = -Math.abs(v.vyPx);
          bounced = true;
        }

        // Gently keep walkers on land (mapApi.isLand wraps normX mod 1)
        if (!bounced && mapApi && typeof mapApi.isLand === 'function') {
          const curOnLand = mapApi.isLand(v.nx, v.ny);
          const nextOnLand = mapApi.isLand(nextNx, nextNy);
          if (curOnLand && !nextOnLand) {
            const turnAng = Math.atan2(v.vyPx, v.vxPx) + Math.PI * randRange(0.7, 1.3);
            const spd = Math.hypot(v.vxPx, v.vyPx) || 30;
            v.vxPx = Math.cos(turnAng) * spd;
            v.vyPx = Math.sin(turnAng) * spd;
            bounced = true;
          }
        }

        if (!bounced) {
          v.nx = nextNx;
          v.ny = clamp(nextNy, 0.015, 0.985);
        }
        if (Math.abs(v.vxPx) > 1) {
          v.facing = v.vxPx >= 0 ? 1 : -1;
        }
      }
    }

    // Update pop ghosts
    for (let i = popGhosts.length - 1; i >= 0; i--) {
      popGhosts[i].age += dt;
      if (popGhosts[i].age >= popGhosts[i].duration) popGhosts.splice(i, 1);
    }

    // Update confetti particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.age += dt;
      if (p.age >= p.duration) {
        particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 155 * dt;
      p.vx *= Math.exp(-2.8 * dt);
      p.rot += p.vrot * dt;
    }

    // Update ripples
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.r += (rp.maxR - rp.r) * Math.min(1, dt * 13);
      rp.alpha -= dt * 2.15;
      if (rp.alpha <= 0.01) ripples.splice(i, 1);
    }

    // Update floating texts
    for (let i = floatingTexts.length - 1; i >= 0; i--) {
      const ft = floatingTexts[i];
      ft.age += dt;
      ft.y += ft.vy * dt;
      ft.vy *= Math.exp(-3.2 * dt);
      if (ft.age >= ft.duration) floatingTexts.splice(i, 1);
    }

    // Update Share Chain arcs
    for (let i = chainArcs.length - 1; i >= 0; i--) {
      chainArcs[i].age += dt;
      if (chainArcs[i].age >= chainArcs[i].duration) chainArcs.splice(i, 1);
    }

    // Update SuperChat Bomb bursts
    for (let i = bombBursts.length - 1; i >= 0; i--) {
      bombBursts[i].age += dt;
      if (bombBursts[i].age >= bombBursts[i].duration) bombBursts.splice(i, 1);
    }

    // Update flying resource orbs toward bottom-left HUD
    let hudDirty = false;
    for (let i = flyingOrbs.length - 1; i >= 0; i--) {
      const orb = flyingOrbs[i];
      orb.age += dt;
      if (orb.age >= orb.duration) {
        displayedHud[orb.kind] = Math.min(earned[orb.kind], displayedHud[orb.kind] + orb.amount);
        flyingOrbs.splice(i, 1);
        hudDirty = true;
      }
    }
    if (flyingOrbs.length === 0 && (
      displayedHud.views !== earned.views ||
      displayedHud.likes !== earned.likes ||
      displayedHud.comments !== earned.comments ||
      displayedHud.subs !== earned.subs
    )) {
      displayedHud.views = earned.views;
      displayedHud.likes = earned.likes;
      displayedHud.comments = earned.comments;
      displayedHud.subs = earned.subs;
      hudDirty = true;
    }
    if (hudDirty) refreshHudNumbers();

    updateHudGhosting();
  }

  // --------------------------------------------------------------------------
  // Rendering Helpers
  // --------------------------------------------------------------------------
  function roundRectPath(c, x, y, w, h, r) {
    const rr = Math.min(r, w * 0.5, h * 0.5);
    c.beginPath();
    c.moveTo(x + rr, y);
    c.lineTo(x + w - rr, y);
    c.quadraticCurveTo(x + w, y, x + w, y + rr);
    c.lineTo(x + w, y + h - rr);
    c.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    c.lineTo(x + rr, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - rr);
    c.lineTo(x, y + rr);
    c.quadraticCurveTo(x, y, x + rr, y);
    c.closePath();
  }

  // --------------------------------------------------------------------------
  // 1) Korea-Centered Radial World Map with Seamless Horizontal Tiling
  // --------------------------------------------------------------------------
  function drawWorldMap(metrics) {
    // Warm cozy parchment ocean fill
    ctx.fillStyle = '#F5EFE6';
    ctx.fillRect(0, 0, canvasW, canvasH);

    // Tile horizontally (-1, 0, +1) around camera so South Korea stays DEAD CENTER
    // while zooming out radially in all 360 degrees with zero seam or drift!
    if (worldMapImg && worldMapImg.complete && worldMapImg.naturalWidth > 0) {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      const drawW = metrics.drawW;
      const drawH = metrics.drawH;
      for (let tile = -1; tile <= 1; tile++) {
        const tx = metrics.imgX + tile * drawW;
        if (tx + drawW < -2 || tx > canvasW + 2) continue;
        // Slight 0.6px horizontal overlap avoids any subpixel hairline between wrapped tiles
        ctx.drawImage(worldMapImg, tx, metrics.imgY, drawW + 0.6, drawH);
      }
    }

    // Subtle cartographic latitude/longitude hairlines (~4.5% mocha alpha)
    ctx.save();
    const step = curCamScale > 3.6 ? 0.025 : 0.05;
    ctx.strokeStyle = 'rgba(124, 111, 100, 0.045)';
    ctx.lineWidth = 1;
    ctx.beginPath();

    const topLeft = screenToNorm(0, 0, metrics);
    const botRight = screenToNorm(canvasW, canvasH, metrics);
    const startX = Math.floor(topLeft.x / step) * step;
    const endX = Math.ceil(botRight.x / step) * step;
    const startY = Math.floor(topLeft.y / step) * step;
    const endY = Math.ceil(botRight.y / step) * step;

    for (let nx = startX; nx <= endX + 0.0001; nx += step) {
      const sx = Math.round(normToScreen(nx, 0.5, metrics).x) + 0.5;
      ctx.moveTo(sx, 0);
      ctx.lineTo(sx, canvasH);
    }
    for (let ny = startY; ny <= endY + 0.0001; ny += step) {
      const sy = Math.round(normToScreen(0.5, ny, metrics).y) + 0.5;
      ctx.moveTo(0, sy);
      ctx.lineTo(canvasW, sy);
    }
    ctx.stroke();
    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // Viewers Rendering
  // --------------------------------------------------------------------------
  function drawViewerSprite(spriteKey, x, y, drawSize, facing, animTime, alpha, hitFlash, squash, isStaticBreathing, animPhase) {
    const spec = SPRITE_SPECS[spriteKey] || SPRITE_SPECS.bed;
    const img = spriteImages[spriteKey];

    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = alpha;

    let sx = 1;
    let sy = 1;
    let rot = 0;

    if (isStaticBreathing && spec.frames === 1) {
      const breath = Math.sin(animTime * 2.5 + animPhase);
      sx = 1 + breath * 0.028;
      sy = 1 - breath * 0.024;
      rot = Math.sin(animTime * 1.85 + animPhase) * 0.032;
    } else if (spec.mobile) {
      rot = Math.sin(animTime * 10 + animPhase) * 0.035;
    }

    if (squash > 0) {
      const sq = Math.sin(squash * Math.PI);
      sx *= 1 + sq * 0.19;
      sy *= 1 - sq * 0.16;
    }

    const flipX = spec.mobile && (facing * spec.defaultFacing < 0) ? -1 : 1;

    ctx.rotate(rot);
    ctx.scale(sx * flipX, sy);

    const finalH = drawSize * (spec.scaleBoost || 1);
    const finalW = finalH * (spec.fw / spec.fh);

    if (img && img.complete && img.naturalWidth > 0) {
      const frameIdx = spec.frames > 1 ? (Math.floor(animTime * spec.fps) % spec.frames) : 0;
      const cellW = img.naturalWidth / spec.frames;
      const cellH = img.naturalHeight;
      const inset = spec.frames > 1 ? 2 : 0;
      const srcX = frameIdx * cellW + inset;
      const srcY = inset;
      const srcW = cellW - inset * 2;
      const srcH = cellH - inset * 2;
      ctx.drawImage(
        img,
        srcX, srcY, srcW, srcH,
        -finalW * 0.5, -finalH * 0.5, finalW, finalH
      );

      if (hitFlash > 0) {
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = clamp(hitFlash * 3.8, 0, 0.55);
        ctx.drawImage(
          img,
          srcX, srcY, srcW, srcH,
          -finalW * 0.5, -finalH * 0.5, finalW, finalH
        );
      }
    } else {
      ctx.fillStyle = '#E2D4C3';
      ctx.beginPath();
      ctx.arc(0, 0, drawSize * 0.34, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawPawBadge(x, y, r) {
    ctx.save();
    ctx.translate(x, y);

    ctx.fillStyle = '#E76F51';
    ctx.strokeStyle = '#FFFCF8';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FFFCF8';
    ctx.beginPath();
    ctx.ellipse(0, r * 0.16, r * 0.36, r * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();

    const toes = [
      { tx: -r * 0.36, ty: -r * 0.20 },
      { tx: 0,         ty: -r * 0.34 },
      { tx: r * 0.36,  ty: -r * 0.20 }
    ];
    for (let t = 0; t < toes.length; t++) {
      ctx.beginPath();
      ctx.arc(toes[t].tx, toes[t].ty, r * 0.14, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawViewers(metrics) {
    const sorted = viewers.slice().sort((a, b) => a.ny - b.ny);

    for (let i = 0; i < sorted.length; i++) {
      const v = sorted[i];
      const sp = normToScreen(v.nx, v.ny, metrics);
      const drawX = sp.x + v.knockX;
      const drawY = sp.y + v.knockY;
      const scaleIn = easeOutCubic(v.spawnScale);
      const curSize = v.size * scaleIn;

      // Ground contact shadow
      ctx.save();
      ctx.fillStyle = 'rgba(74, 58, 45, 0.15)';
      ctx.beginPath();
      ctx.ellipse(drawX, drawY + curSize * 0.34, curSize * 0.34, curSize * 0.14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Subtle cozy type halo
      if (v.type !== 'normal' || v.isLuckyCat) {
        const pulse = 0.92 + Math.sin(sessionElapsed * 4.2 + v.animPhase) * 0.08;
        const haloR = curSize * 0.48 * pulse;
        let fillCol = 'rgba(233, 196, 106, 0.28)';
        let strokeCol = 'rgba(233, 168, 37, 0.72)';

        if (v.type === 'like_bonus') {
          fillCol = 'rgba(74, 144, 226, 0.22)';
          strokeCol = 'rgba(74, 144, 226, 0.65)';
        } else if (v.type === 'comment_bonus') {
          fillCol = 'rgba(231, 111, 81, 0.22)';
          strokeCol = 'rgba(231, 111, 81, 0.68)';
        }

        ctx.save();
        ctx.fillStyle = fillCol;
        ctx.beginPath();
        ctx.ellipse(drawX, drawY + curSize * 0.18, haloR, haloR * 0.62, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = strokeCol;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(drawX, drawY + curSize * 0.18, haloR, haloR * 0.62, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      drawViewerSprite(
        v.spriteKey,
        drawX,
        drawY,
        curSize,
        v.facing,
        v.animTime,
        clamp(v.spawnScale * 1.3, 0, 1),
        v.hitFlash,
        v.squash,
        true,
        v.animPhase
      );

      if (v.isLuckyCat) {
        const bob = Math.sin(sessionElapsed * 5.0 + v.animPhase) * 2.5;
        drawPawBadge(drawX + curSize * 0.34, drawY - curSize * 0.32 + bob, Math.max(7.5, curSize * 0.15));
      }

      // Ultra-slim rounded HP bar only under damaged viewers
      if (v.hp < v.maxHp && v.hp > 0) {
        const hpRatio = clamp(v.hp / v.maxHp, 0, 1);
        const barW = Math.max(28, curSize * 0.56);
        const barH = 4.5;
        const bx = drawX - barW * 0.5;
        const by = drawY + curSize * 0.44;
        const rad = barH * 0.5;

        ctx.save();
        ctx.fillStyle = 'rgba(44, 37, 35, 0.38)';
        roundRectPath(ctx, bx, by, barW, barH, rad);
        ctx.fill();

        const fillCol = v.type === 'sub_bonus' ? '#E9C46A' : (v.type === 'like_bonus' ? '#4A90E2' : '#E76F51');
        ctx.fillStyle = fillCol;
        roundRectPath(ctx, bx, by, Math.max(barH, barW * hpRatio), barH, rad);
        ctx.fill();
        ctx.restore();
      }
    }

    // Pop-out ghosts on conversion
    for (let i = 0; i < popGhosts.length; i++) {
      const g = popGhosts[i];
      const p = clamp(g.age / g.duration, 0, 1);
      const popScale = p < 0.35 ? lerp(1.0, 1.26, p / 0.35) : lerp(1.26, 0.25, (p - 0.35) / 0.65);
      drawViewerSprite(g.spriteKey, g.x, g.y - p * 12, g.size * popScale, g.facing, 0, (1 - p) * 0.85, 0.2, 0, false, 0);
    }
  }

  // --------------------------------------------------------------------------
  // Sub-Attack Renderers (1:1 Faithful to Official Upgrade Icons & Soft Lineless Vector Style)
  // 1) SuperChat Bomb (bomb_unlock.png)
  // 2) 16:9 Collab Video Frame (collab_unlock.png)
  // 3) Algorithm Blackhole Vortex (blackhole_unlock.png)
  // 4) HYPE! Coral Capsule Laser (laser_unlock.png)
  // --------------------------------------------------------------------------
  function drawSuperchatBombs(metrics) {
    if (superchatBombs.length === 0) return;

    const bombImg = subIcons.bomb;
    for (let i = 0; i < superchatBombs.length; i++) {
      const b = superchatBombs[i];
      const sp = normToScreen(b.nx, b.ny, metrics);
      const spawnEase = easeOutCubic(clamp(b.age / 0.25, 0, 1));
      const bobY = Math.sin(sessionElapsed * 4.2 + b.pulsePhase) * 2.8;
      const fuseRatio = b.autoExplode ? clamp(1 - b.age / Math.max(0.1, b.fuseDuration), 0, 1) : 1;
      const urgent = b.autoExplode && fuseRatio < 0.32;
      const pulse = 1 + Math.sin(sessionElapsed * (urgent ? 18 : 5.4) + b.pulsePhase) * (urgent ? 0.08 : 0.045);

      const x = sp.x;
      const y = sp.y + bobY;
      const sz = 44 * spawnEase * pulse;

      ctx.save();

      // Soft ground contact shadow (matches viewer shadows)
      ctx.fillStyle = 'rgba(74, 58, 45, 0.16)';
      ctx.beginPath();
      ctx.ellipse(sp.x, sp.y + 18 * spawnEase, 16 * spawnEase, 6 * spawnEase, 0, 0, Math.PI * 2);
      ctx.fill();

      // Subtle lineless warm amber ground invitation ring (no harsh black border!)
      ctx.strokeStyle = urgent ? 'rgba(255, 93, 71, 0.55)' : 'rgba(245, 158, 11, 0.36)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(sp.x, sp.y + 16 * spawnEase, 23 * spawnEase * pulse, 11 * spawnEase * pulse, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Clean auto-explode countdown arc nestled gently around the base
      if (b.autoExplode) {
        ctx.strokeStyle = urgent ? '#FF5D47' : '#F59E0B';
        ctx.lineWidth = 3.0;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(x, y + 2, 24 * spawnEase, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * fuseRatio);
        ctx.stroke();
      }

      // Draw the clean lineless bomb_unlock.png icon directly (zero bulky card box or cartoon outline!)
      if (bombImg && bombImg.complete && bombImg.naturalWidth > 0) {
        ctx.save();
        ctx.translate(x, y);
        const tilt = Math.sin(sessionElapsed * (urgent ? 24 : 3.2) + b.pulsePhase) * (urgent ? 0.11 : 0.045);
        ctx.rotate(tilt);
        ctx.drawImage(bombImg, -sz * 0.5, -sz * 0.5, sz, sz);

        // Live flickering golden-orange capsule spark dancing at the fuse tip (matches bomb_unlock.png!)
        const sparkGlow = 0.55 + 0.45 * Math.sin(sessionElapsed * 16 + b.pulsePhase);
        ctx.globalAlpha = sparkGlow;
        ctx.fillStyle = '#FCD34D';
        ctx.beginPath();
        ctx.arc(sz * 0.32, -sz * 0.28, (3.2 + sparkGlow * 2.0) * spawnEase, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        // Fallback lineless vector bomb matching bomb_unlock.png
        ctx.fillStyle = '#364152';
        ctx.beginPath();
        ctx.arc(x, y + 2, 15 * spawnEase, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#F59E0B';
        ctx.lineWidth = 3.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x + 6, y - 10);
        ctx.quadraticCurveTo(x + 12, y - 18, x + 17, y - 14);
        ctx.stroke();
      }

      ctx.restore();
    }
  }

  function drawCollabAgents() {
    if (collabAgents.length === 0) return;

    for (let i = 0; i < collabAgents.length; i++) {
      const a = collabAgents[i];
      const isReturning = a.state === 'returning';
      const enterScale = easeOutCubic(clamp(a.age / 0.24, 0, 1));
      const pulseScale = 1 + a.attackPulse * 0.042;
      const box = getEffectiveAttackBox(a.radius * enterScale * pulseScale);
      const { halfW, halfH, w, h, cornerR } = box;
      const frameX = a.x - halfW;
      const frameY = a.y - halfH;

      ctx.save();
      ctx.globalAlpha = isReturning ? 0.68 : 1.0;

      // Soft periwinkle dashed tether when returning to player's 16:9 frame
      if (isReturning) {
        ctx.strokeStyle = 'rgba(107, 134, 201, 0.48)';
        ctx.lineWidth = 2.0;
        ctx.lineCap = 'round';
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(pointerX, pointerY);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // 1. Clean soft shadow + Periwinkle-Blue -> Sky-Blue 16:9 rounded frame (direct evolution of collab_unlock.png!)
      const frameGrad = ctx.createLinearGradient(frameX, frameY, frameX + w, frameY + h);
      frameGrad.addColorStop(0, '#6B86C9');
      frameGrad.addColorStop(0.55, '#5992E6');
      frameGrad.addColorStop(1, '#38A6F5');

      ctx.save();
      ctx.shadowColor = 'rgba(54, 65, 82, 0.22)';
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 2;
      ctx.strokeStyle = frameGrad;
      ctx.lineWidth = 3.2;
      roundRectPath(ctx, frameX, frameY, w, h, cornerR);
      ctx.stroke();
      ctx.restore();

      // Subtle clean white inner highlight hairline (no dark cartoon border!)
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.lineWidth = 1.0;
      roundRectPath(ctx, frameX + 1.6, frameY + 1.6, w - 3.2, h - 3.2, Math.max(4, cornerR - 1.6));
      ctx.stroke();

      // 2. Signature 3 colorful capsule rays popping above top-center (exact motif from collab_unlock.png!)
      const rayPop = 1 + a.attackPulse * 0.35;
      const rayBaseY = frameY - 5;
      const raySpecs = [
        { dx: -11, ang: -0.42, len: 8.5 * rayPop, color: '#F6C344' }, // Warm yellow
        { dx: 0,   ang: 0,     len: 10.5 * rayPop, color: '#FF5D47' }, // Coral red
        { dx: 11,  ang: 0.42,  len: 8.5 * rayPop, color: '#38A6F5' }  // Sky blue
      ];
      ctx.lineCap = 'round';
      ctx.lineWidth = 3.2;
      for (let r = 0; r < raySpecs.length; r++) {
        const rs = raySpecs[r];
        const rx = a.x + rs.dx;
        ctx.strokeStyle = rs.color;
        ctx.beginPath();
        ctx.moveTo(rx, rayBaseY);
        ctx.lineTo(rx + Math.sin(rs.ang) * rs.len, rayBaseY - Math.cos(rs.ang) * rs.len);
        ctx.stroke();
      }

      // 3. Bottom translucent Periwinkle Player Control Bar (exact bottom bar motif of collab_unlock.png!)
      const lifeRatio = isReturning ? 0 : clamp(1 - a.age / Math.max(0.1, a.duration), 0, 1);
      const barAreaH = clamp(h * 0.145, 10, 13.5);
      const inset = 1.5;
      const innerW = Math.max(1, w - inset * 2);
      const barAreaY = frameY + h - inset - barAreaH;

      ctx.save();
      roundRectPath(ctx, frameX + inset, frameY + inset, innerW, h - inset * 2, Math.max(4, cornerR - inset));
      ctx.clip();

      // Translucent soft periwinkle bar strip so viewers underneath remain subtly visible
      ctx.fillStyle = 'rgba(107, 134, 201, 0.78)';
      ctx.fillRect(frameX + inset, barAreaY, innerW, barAreaH);

      // Tiny crisp white Play triangle on the left of the bottom bar (from collab_unlock.png)
      const playX = frameX + inset + Math.max(10, cornerR * 0.85);
      const playY = barAreaY + barAreaH * 0.5;
      const pr = clamp(barAreaH * 0.27, 2.5, 3.6);
      ctx.fillStyle = '#FFFCF8';
      ctx.beginPath();
      ctx.moveTo(playX - pr * 0.55, playY - pr * 0.85);
      ctx.lineTo(playX + pr * 0.95, playY);
      ctx.lineTo(playX - pr * 0.55, playY + pr * 0.85);
      ctx.closePath();
      ctx.fill();

      // Rounded pill duration scrubber bar across the right side of the bottom strip
      const trackX = playX + pr + 7;
      const trackW = Math.max(16, (frameX + w - inset - Math.max(10, cornerR * 0.75)) - trackX);
      const trackH = clamp(barAreaH * 0.34, 3.2, 4.4);
      const trackY = playY - trackH * 0.5;

      ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
      roundRectPath(ctx, trackX, trackY, trackW, trackH, trackH * 0.5);
      ctx.fill();

      if (lifeRatio > 0.015) {
        const fillGrad = ctx.createLinearGradient(trackX, trackY, trackX + trackW, trackY);
        fillGrad.addColorStop(0, '#FFFCF8');
        fillGrad.addColorStop(1, '#F6C344');
        ctx.fillStyle = fillGrad;
        roundRectPath(ctx, trackX, trackY, Math.max(trackH, trackW * lifeRatio), trackH, trackH * 0.5);
        ctx.fill();
      }
      ctx.restore();

      // 4. Clean minimal '합방' badge at top-left (soft periwinkle pill, zero dark border!)
      const badgeH = 14;
      const badgeW = 36;
      const badgeX = frameX + Math.max(cornerR * 0.75, 8);
      const badgeY = frameY - badgeH * 0.5;

      ctx.fillStyle = '#6B86C9';
      roundRectPath(ctx, badgeX, badgeY, badgeW, badgeH, 7);
      ctx.fill();

      ctx.fillStyle = '#FFFCF8';
      ctx.font = '800 8.5px Pretendard, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('합방', badgeX + badgeW * 0.5, badgeY + badgeH * 0.5 + 0.4);

      ctx.restore();
    }
  }

  function drawBlackholeVortex() {
    const active = blackholeState.active;
    if (!active) return;

    const enterT = easeOutCubic(clamp(active.age / 0.25, 0, 1));
    const exitT = easeOutCubic(clamp((active.duration - active.age) / 0.30, 0, 1));
    const scale = Math.min(enterT, exitT);
    const maxR = 172 * scale;

    ctx.save();
    ctx.translate(active.x, active.y);

    // Soft lineless cool slate-navy gravity field (1:1 palette of blackhole_unlock.png!)
    const wellGrad = ctx.createRadialGradient(0, 0, 12, 0, 0, Math.max(16, maxR));
    wellGrad.addColorStop(0, 'rgba(43, 53, 71, 0.52)');
    wellGrad.addColorStop(0.32, 'rgba(90, 109, 136, 0.24)');
    wellGrad.addColorStop(0.68, 'rgba(143, 163, 190, 0.11)');
    wellGrad.addColorStop(1, 'rgba(143, 163, 190, 0)');
    ctx.fillStyle = wellGrad;
    ctx.beginPath();
    ctx.arc(0, 0, maxR, 0, Math.PI * 2);
    ctx.fill();

    // 4 sculpted crescent swirl arcs matching blackhole_unlock.png's sleek spiral blades
    ctx.save();
    ctx.rotate(-sessionElapsed * 2.2);
    for (let arm = 0; arm < 4; arm++) {
      const baseA = (Math.PI * 2 * arm) / 4;
      ctx.beginPath();
      for (let s = 0; s <= 18; s++) {
        const u = s / 18;
        const rr = lerp(24 * scale, maxR * 0.88, u);
        const theta = baseA + u * 2.15;
        const px = Math.cos(theta) * rr;
        const py = Math.sin(theta) * rr;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = arm % 2 === 0 ? 'rgba(90, 109, 136, 0.42)' : 'rgba(143, 163, 190, 0.36)';
      ctx.lineWidth = (arm % 2 === 0 ? 5.2 : 3.4) * scale;
      ctx.lineCap = 'round';
      ctx.stroke();
    }
    ctx.restore();

    // Inward sleek slate & soft-white wind streaks spiraling into core
    for (let d = 0; d < active.dust.length; d++) {
      const pt = active.dust[d];
      const dist = pt.dist * scale;
      const x1 = Math.cos(pt.angle) * dist;
      const y1 = Math.sin(pt.angle) * dist;
      const x2 = Math.cos(pt.angle - 0.16) * (dist + 15);
      const y2 = Math.sin(pt.angle - 0.16) * (dist + 15);
      ctx.strokeStyle = pt.color;
      ctx.globalAlpha = clamp(1 - dist / 225, 0.14, 0.72) * scale;
      ctx.lineWidth = pt.size * 0.72;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x1, y1);
      ctx.stroke();
    }

    // Center smoothly spinning blackhole_unlock.png vortex core (lineless, zero neon/gold box!)
    ctx.globalAlpha = scale;
    const bhImg = subIcons.blackhole;
    if (bhImg && bhImg.complete && bhImg.naturalWidth > 0) {
      ctx.save();
      ctx.rotate(-sessionElapsed * 3.4);
      const s = 74 * scale;
      ctx.drawImage(bhImg, -s * 0.5, -s * 0.5, s, s);
      ctx.restore();
    } else {
      ctx.fillStyle = '#2B3547';
      ctx.beginPath();
      ctx.arc(0, 0, 22 * scale, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawBlackholeOrb() {
    const orb = blackholeState.orb;
    if (!orb) return;

    const enter = easeOutCubic(clamp(orb.age / 0.30, 0, 1));
    const bob = Math.sin(sessionElapsed * 3.6) * 3.0;
    const pulse = 1 + Math.sin(sessionElapsed * 4.8) * 0.06;
    const x = orb.x;
    const y = orb.y + bob;
    const sz = 52 * enter * pulse;

    ctx.save();

    // Soft ground contact shadow
    ctx.fillStyle = 'rgba(74, 58, 45, 0.16)';
    ctx.beginPath();
    ctx.ellipse(orb.x, orb.y + 22 * enter, 18 * enter, 6.5 * enter, 0, 0, Math.PI * 2);
    ctx.fill();

    // Delicate pulsing cool slate-blue gravity aura rings (lineless & airy!)
    const aura = ctx.createRadialGradient(x, y, 8, x, y, 42 * enter * pulse);
    aura.addColorStop(0, 'rgba(90, 109, 136, 0.28)');
    aura.addColorStop(0.65, 'rgba(143, 163, 190, 0.12)');
    aura.addColorStop(1, 'rgba(143, 163, 190, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(x, y, 42 * enter * pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(143, 163, 190, 0.55)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(x, y, 29 * enter * pulse, 0, Math.PI * 2);
    ctx.stroke();

    // Draw the clean, gently spinning blackhole_unlock.png icon directly (no box, no text pill!)
    const bhImg = subIcons.blackhole;
    if (bhImg && bhImg.complete && bhImg.naturalWidth > 0) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-sessionElapsed * 1.9);
      ctx.drawImage(bhImg, -sz * 0.5, -sz * 0.5, sz, sz);
      ctx.restore();
    } else {
      ctx.fillStyle = '#2B3547';
      ctx.beginPath();
      ctx.arc(x, y, 18 * enter, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  // Beam-local coordinates: +x follows the sweep and y spans its hit corridor.
  function drawLaserStroke(c, from, to, y, thickness, color) {
    c.beginPath();
    c.moveTo(from, y);
    c.lineTo(to, y);
    c.strokeStyle = color;
    c.lineWidth = thickness;
    c.stroke();
  }

  function drawLaserFlash(c, x, y, radius, color) {
    c.save();
    c.translate(x, y);
    c.scale(radius * 0.84, radius);
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(0, -1);
    c.quadraticCurveTo(0.15, -0.15, 1, 0);
    c.quadraticCurveTo(0.15, 0.15, 0, 1);
    c.quadraticCurveTo(-0.15, 0.15, -1, 0);
    c.quadraticCurveTo(-0.15, -0.15, 0, -1);
    c.fill();
    c.restore();
  }

  // The two halves of the pressure ring pass behind and in front of the beam.
  function traceCrescentWaveSwell(c, crestX, depthLen, halfW, archDepth, phase) {
    c.beginPath();
    c.ellipse(crestX - depthLen, 0, archDepth, halfW, 0, phase, phase + Math.PI);
  }

  // Keep the original crest hook at the hit front for the starburst and sparks.
  function drawWaveCrestFoam(c, crestX, halfW, archDepth, phase, foamScale, alphaMult) {
    c.save();
    c.globalAlpha *= alphaMult;
    const radius = halfW * foamScale;
    drawLaserFlash(c, crestX, 0, radius, '#E9C46A');
    drawLaserFlash(c, crestX, 0, radius * 0.78, '#FFFCF8');
    c.strokeStyle = '#E9C46A';
    c.lineWidth = Math.max(2, halfW * 0.075);
    for (const side of [-1, 1]) {
      const reach = 1 + 0.12 * Math.cos(phase + side);
      c.beginPath();
      c.moveTo(crestX + radius * 0.49, side * radius * 0.48);
      c.lineTo(crestX + radius * 0.86 * reach, side * radius * 0.85 * reach);
      c.moveTo(crestX + radius * 0.65, side * radius * 0.28);
      c.lineTo(crestX + radius * 1.04 * reach, side * radius * 0.39 * reach);
      c.stroke();
      drawLaserFlash(c, crestX - archDepth, side * halfW * 0.88, halfW * 0.15 * reach, '#E9C46A');
    }
    c.restore();
  }

  function drawHypeCallout(c, laser, tip, size, fade) {
    // Settle the lettering inside the visible segment instead of chasing the tip offscreen.
    const { ox, oy, ux, uy, ang, textAngle } = laser;
    const entry = Math.max(0, ux ? (ux > 0 ? -ox : canvasW - ox) / ux : 0,
      uy ? (uy > 0 ? -oy : canvasH - oy) / uy : 0);
    const exit = Math.min(ux ? (ux > 0 ? canvasW - ox : -ox) / ux : laser.len,
      uy ? (uy > 0 ? canvasH - oy : -oy) / uy : laser.len);
    const fontSize = Math.min(size, (exit - entry) / 6);
    if (fontSize < 16) return;
    // Leave the middle of the screen clear for the live camera frame.
    const anchor = entry + Math.max(fontSize * 2.85, (exit - entry) * 0.24);
    const pop = clamp((tip - anchor - fontSize * 2.4) / (fontSize * 3), 0, 1);
    if (!pop || fade >= 1) return;
    const scale = (0.72 + 0.28 * pop + 0.16 * Math.sin(pop * Math.PI)) * fontSize;
    c.save();
    c.globalAlpha *= pop * (1 - fade);
    c.translate(anchor, 0);
    c.rotate(textAngle - ang);
    c.scale(scale / 100, scale / 100);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = 'italic 900 100px "Arial Black", Arial, sans-serif';
    c.lineJoin = 'round';
    c.strokeStyle = '#BA4F36';
    c.lineWidth = 14;
    c.strokeText('HYPE!', 4, 9);
    c.strokeText('HYPE!', 0, 0);
    c.fillStyle = '#FFFCF8';
    c.fillText('HYPE!', 0, 0);
    const offset = c.measureText('HYPE!').width * 0.5 + 57;
    c.scale(ux < 0 ? -1 : 1, 1);
    for (const side of [-1, 1]) {
      for (let i = 0; i < 2; i++) {
        const x = side * offset + i * 32 - 25;
        c.beginPath();
        c.moveTo(x, -16);
        c.lineTo(x + 18, 1);
        c.lineTo(x, 18);
        c.lineWidth = 24;
        c.strokeStyle = '#BA4F36';
        c.stroke();
        c.lineWidth = 12;
        c.strokeStyle = '#FFFCF8';
        c.stroke();
      }
    }
    c.restore();
  }

  // Small die-cut reactions stay upright even on a leftward or steep sweep.
  const laserHeart = new Path2D('M0 13 C-3 11 -15 3 -15 -5 C-15 -14 -5 -17 0 -10 C5 -17 15 -14 15 -5 C15 3 3 11 0 13 Z');
  const laserLike = new Path2D('M-6 -3 Q-1 -8 1 -14 C2 -18 8 -16 7 -11 L6 -6 H12 Q17 -6 15 0 L12 10 Q11 13 7 13 H-6 Z M-13 -3 H-10 Q-8 -3 -8 -1 V11 Q-8 13 -10 13 H-13 Q-16 13 -16 10 V0 Q-16 -3 -13 -3 Z');
  const laserSmile = new Path2D();
  laserSmile.arc(0, 0, 15, 0, Math.PI * 2);
  const laserReactions = [laserHeart, laserLike, laserSmile];

  function drawLaserReaction(c, shape) {
    c.lineJoin = 'round';
    c.lineWidth = 5;
    c.strokeStyle = '#FFFCF8';
    c.stroke(shape);
    c.fillStyle = shape === laserHeart ? '#E76F51' : shape === laserLike ? '#4A90E2' : '#E9C46A';
    c.fill(shape);
    if (shape === laserSmile) {
      c.strokeStyle = '#2C2523';
      c.lineWidth = 2.2;
      c.beginPath();
      c.moveTo(-9, -3);
      c.quadraticCurveTo(-6, -9, -3, -3);
      c.moveTo(3, -3);
      c.quadraticCurveTo(6, -9, 9, -3);
      c.stroke();
      c.fillStyle = '#2C2523';
      c.beginPath();
      c.moveTo(-8, 1);
      c.quadraticCurveTo(0, 3, 8, 1);
      c.bezierCurveTo(7, 13, -7, 13, -8, 1);
      c.fill();
      c.fillStyle = '#E76F51';
      c.beginPath();
      c.ellipse(0, 7.5, 4.4, 2, 0, 0, Math.PI * 2);
      c.fill();
    } else if (shape === laserHeart) {
      c.strokeStyle = '#FFFCF8';
      c.lineWidth = 2.6;
      c.beginPath();
      c.moveTo(-10, -5);
      c.quadraticCurveTo(-10, -9, -6, -9);
      c.stroke();
    }
  }

  function drawLaserReactions(c, laser, fireAge, headX, ringBack) {
    // Sample earlier sweep positions so reactions trail the hit front without
    // adding particle state or consuming the combat random number stream.
    const { len, width, ang, fireDur, telegraphDur, wavePhase } = laser;
    const interval = clamp(fireDur * 88 / len, 0.018, 0.045);
    const lifetime = 0.39;
    const first = Math.max(1, Math.ceil((fireAge - lifetime) / interval));
    const last = Math.floor(Math.min(fireAge, fireDur) / interval);
    const size = clamp(width * 0.24, 25, 35);
    const lane = Math.min(width * 0.49, 86) * 0.8;
    for (let i = first; i <= last; i++) {
      const born = i * interval;
      const t = (fireAge - born) / lifetime;
      const origin = getWaveHeadPosition({ len, fireDur, telegraphDur, age: telegraphDur + born }).headX;
      const side = i % 2 ? 1 : -1;
      const phase = wavePhase + i * 2.4;
      const pop = easeOutCubic(clamp(t / 0.17, 0, 1));
      const fade = clamp((1 - t) / 0.38, 0, 1);
      const drift = (headX - origin) * 0.16 + 90 * t;
      const x = origin + drift - ringBack - size * 0.6;
      const y = side * (lane + 14 + pop * 12 + t * 28 + 8 * Math.sin(phase + t * 5));
      if (x < 0 || x > headX || !fade || !pop) continue;
      const scale = size / 35 * pop * (0.68 + 0.32 * fade + 0.1 * Math.sin(phase));
      c.save();
      c.globalAlpha *= fade;
      c.translate(x, y);
      c.rotate(-ang + 0.2 * Math.sin(phase + t * 6));
      c.scale(scale, scale);
      drawLaserReaction(c, laserReactions[(i + Math.floor(wavePhase)) % laserReactions.length]);
      c.restore();
    }
  }

  function drawHypeLaser() {
    if (!activeLaser) return;
    const L = activeLaser;
    const { ox, oy, ang, len, width, age, telegraphDur, fireDur, fadeDur, wavePhase } = L;
    const halfW = width * 0.5;
    const fireAge = age - telegraphDur;
    const phase = fireAge * 24 + wavePhase;
    const { headX, sweepT } = getWaveHeadPosition(L);
    const tip = headX + 16; // Same leading edge as updateHypeLaser.
    ctx.save();
    ctx.translate(ox, oy);
    ctx.rotate(ang);
    ctx.lineCap = 'round';

    // A fine aiming line charges up, then clears just ahead of the advancing core.
    const charge = clamp(age / telegraphDur, 0, 1);
    const guide = charge * clamp(1 - fireAge / 0.12, 0, 1);
    if (guide > 0) {
      ctx.save();
      ctx.globalAlpha *= guide;
      const from = Math.max(0, tip);
      drawLaserStroke(ctx, from, len, 0, width, 'rgba(244,162,97,0.10)');
      drawLaserStroke(ctx, from, len, 0, 2 + charge * 2, '#E76F51');
      drawLaserStroke(ctx, from, len, 0, 1.5, '#FFFCF8');
      ctx.setLineDash([12, 21]);
      ctx.lineDashOffset = from - age * 190;
      for (const side of [-1, 1]) {
        drawLaserStroke(ctx, from, len, side * halfW, 1.6, 'rgba(231,111,81,0.7)');
      }
      ctx.restore();
    }

    if (tip > 0) {
      const fade = clamp((fireAge - fireDur) / fadeDur, 0, 1);
      const release = clamp((sweepT - 0.62) / 0.38, 0, 1);
      const beam = Math.min(width * 0.49, 86) * (1 - 0.48 * release) * (1 - 0.94 * fade);
      const cap = Math.max(0, tip - beam * 0.5);
      const ringX = beam * 1.22;
      const ringY = halfW * (1.02 + 0.06 * Math.sin(phase));
      const ringRadius = ringY * 0.26;
      const ringStroke = clamp(width * 0.029, 2.5, 5);
      ctx.globalAlpha *= (1 - fade) * (1 - 0.26 * release);

      // A translucent halo marks the full width without hiding viewers behind the core.
      const glow = ctx.createLinearGradient(0, -halfW, 0, halfW);
      glow.addColorStop(0, 'rgba(244,162,97,0)');
      glow.addColorStop(0.5, 'rgba(244,162,97,0.62)');
      glow.addColorStop(1, 'rgba(244,162,97,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, -halfW, cap, width);
      const halo = ctx.createRadialGradient(cap, 0, 0, cap, 0, halfW);
      halo.addColorStop(0, 'rgba(244,162,97,0.62)');
      halo.addColorStop(1, 'rgba(244,162,97,0)');
      ctx.fillStyle = halo;
      ctx.fillRect(cap, -halfW, halfW, width);
      ctx.strokeStyle = '#E9C46A';
      ctx.lineWidth = ringStroke;
      traceCrescentWaveSwell(ctx, tip, ringX, ringY, ringRadius, -Math.PI / 2);
      ctx.stroke();

      // Rounded coral shell, apricot inner band and continuous hot core.
      const down = Math.cos(ang) < 0 ? -1 : 1;
      drawLaserStroke(ctx, 0, cap, down * beam * 0.055, beam, '#BA4F36');
      drawLaserStroke(ctx, 0, cap, 0, beam, '#E76F51');
      drawLaserStroke(ctx, 0, cap, 0, beam * 0.59, '#F4A261');
      drawLaserStroke(ctx, 0, cap, 0, beam * (0.20 + 0.025 * Math.sin(phase)), '#FFFCF8');

      // Paired streaks repeat the detached marks on laser_unlock.png.
      for (const side of [-1, 1]) {
        const y = side * beam * 0.77;
        const spacing = Math.max(360, beam * 7);
        const offset = (fireAge * 620 + (side > 0 ? spacing * 0.5 : 0)) % spacing;
        for (let x = offset; x < cap - beam * 2; x += spacing) {
          drawLaserStroke(ctx, x - 96, x - 32, y, 4.5, '#E76F51');
          drawLaserStroke(ctx, x - 20, x, y, 4.5, '#E76F51');
          drawLaserFlash(ctx, x + 44, y, 8 + 2 * Math.sin(phase + x * 0.01), '#E9C46A');
        }
      }

      ctx.strokeStyle = '#E9C46A';
      ctx.lineWidth = ringStroke;
      traceCrescentWaveSwell(ctx, tip, ringX, ringY, ringRadius, Math.PI / 2);
      ctx.stroke();
      drawWaveCrestFoam(ctx, tip - beam * 0.28, halfW, ringRadius, phase, 0.76 + 0.05 * Math.sin(phase), 1);
      drawLaserReactions(ctx, L, fireAge, headX, ringX + ringRadius);
      drawHypeCallout(ctx, L, tip, clamp(width * 0.38, 32, 46), release);
    }
    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // Combat VFX Passes (Ground Layer & Bright Overlay Layer)
  // --------------------------------------------------------------------------
  function drawGroundCombatEffects() {
    // 1. Expanding attack ripples (16:9 video frame for basic attacks, circular for sub-attacks)
    for (let i = 0; i < ripples.length; i++) {
      const rp = ripples[i];
      ctx.save();
      ctx.globalAlpha = clamp(rp.alpha, 0, 1);
      ctx.strokeStyle = rp.color;
      ctx.lineWidth = rp.lineWidth;
      if (rp.shape === 'videoFrame') {
        const box = getEffectiveAttackBox(rp.r);
        roundRectPath(ctx, rp.x - box.halfW, rp.y - box.halfH, box.w, box.h, box.cornerR);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 2. SuperChat Bomb lineless soft-vector shockwave (matches bomb_unlock.png fuse palette)
    for (let i = 0; i < bombBursts.length; i++) {
      const b = bombBursts[i];
      const p = clamp(b.age / b.duration, 0, 1);
      const eased = easeOutCubic(p);
      const curR = b.maxR * eased;
      ctx.save();

      const grad = ctx.createRadialGradient(b.x, b.y, curR * 0.10, b.x, b.y, Math.max(8, curR));
      grad.addColorStop(0, `rgba(255, 251, 235, ${((1 - p) * 0.50).toFixed(3)})`);
      grad.addColorStop(0.50, `rgba(252, 211, 77, ${((1 - p) * 0.34).toFixed(3)})`);
      grad.addColorStop(0.84, `rgba(245, 158, 11, ${((1 - p) * 0.28).toFixed(3)})`);
      grad.addColorStop(1, `rgba(255, 93, 71, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(b.x, b.y, curR, 0, Math.PI * 2);
      ctx.fill();

      // Clean lineless amber-coral outer shock ring
      ctx.globalAlpha = (1 - p) * 0.85;
      ctx.strokeStyle = '#FF5D47';
      ctx.lineWidth = 4.2 * (1 - p * 0.50);
      ctx.beginPath();
      ctx.arc(b.x, b.y, curR, 0, Math.PI * 2);
      ctx.stroke();

      // 8 radiating rounded yellow-orange capsule sparks (exact motif of bomb_unlock.png!)
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.lineCap = 'round';
      const sparkR = curR * 0.86;
      const sparkLen = Math.max(4, curR * 0.14 * (1 - p * 0.5));
      for (let s = 0; s < 8; s++) {
        const sa = (Math.PI * 2 * s) / 8 + p * 0.35;
        ctx.strokeStyle = s % 2 === 0 ? '#FCD34D' : '#F59E0B';
        ctx.lineWidth = 4.0 * (1 - p * 0.45);
        ctx.beginPath();
        ctx.moveTo(Math.cos(sa) * (sparkR - sparkLen), Math.sin(sa) * (sparkR - sparkLen));
        ctx.lineTo(Math.cos(sa) * sparkR, Math.sin(sa) * sparkR);
        ctx.stroke();
      }
      ctx.restore();

      ctx.restore();
    }

    // 3. Cozy confetti / sparkle particles
    for (let i = 0; i < particles.length; i++) {
      const pt = particles[i];
      const p = clamp(pt.age / pt.duration, 0, 1);
      ctx.save();
      ctx.translate(pt.x, pt.y);
      ctx.rotate(pt.rot);
      ctx.globalAlpha = 1 - p;
      ctx.fillStyle = pt.color;
      if (pt.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(0, 0, pt.size * 0.5 * (1 - p * 0.35), 0, Math.PI * 2);
        ctx.fill();
      } else {
        const s = pt.size * (1 - p * 0.3);
        ctx.fillRect(-s * 0.5, -s * 0.5, s, s);
      }
      ctx.restore();
    }
  }

  function drawBrightOverlayEffects() {
    // 1. Clean Lineless Sky-Blue Share Chain Arcs (1:1 Palette & Pill Link Motif of chain_unlock.png)
    const chainImg = subIcons.chain;
    for (let i = 0; i < chainArcs.length; i++) {
      const arc = chainArcs[i];
      if (arc.age < 0) continue;
      const p = clamp(arc.age / arc.duration, 0, 1);
      const pts = arc.points;
      if (!pts || pts.length < 2) continue;

      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let k = 1; k < pts.length; k++) ctx.lineTo(pts[k].x, pts[k].y);

      // Soft airy sky-blue glow
      ctx.globalAlpha = (1 - p) * 0.28;
      ctx.strokeStyle = '#69B0FF';
      ctx.lineWidth = 9.0 * (1 - p * 0.35);
      ctx.stroke();

      // Main clean Cobalt-Sky ribbon (#3584F2 from chain_unlock.png, zero black border!)
      ctx.globalAlpha = (1 - p) * 0.92;
      ctx.strokeStyle = '#3584F2';
      ctx.lineWidth = 4.2 * (1 - p * 0.35);
      ctx.stroke();

      // Luminous soft white inner core
      ctx.globalAlpha = (1 - p) * 0.85;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Travelling mini chain_unlock.png link emblem gliding smoothly along the share arc
      const orbIdx = clamp(Math.floor(easeOutCubic(p) * (pts.length - 1)), 0, pts.length - 1);
      const orbPt = pts[orbIdx];
      const nextPt = pts[Math.min(pts.length - 1, orbIdx + 1)];
      const linkAng = Math.atan2(nextPt.y - orbPt.y, nextPt.x - orbPt.x);
      ctx.globalAlpha = 1 - p * 0.65;
      if (chainImg && chainImg.complete && chainImg.naturalWidth > 0) {
        ctx.save();
        ctx.translate(orbPt.x, orbPt.y);
        ctx.rotate(linkAng + Math.PI * 0.25);
        const s = 18 * (1 - p * 0.25);
        ctx.drawImage(chainImg, -s * 0.5, -s * 0.5, s, s);
        ctx.restore();
      } else {
        ctx.fillStyle = '#3584F2';
        ctx.beginPath();
        ctx.arc(orbPt.x, orbPt.y, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Soft sky-blue ping ring at target viewer
      const endPt = pts[pts.length - 1];
      ctx.globalAlpha = (1 - p) * 0.82;
      ctx.strokeStyle = '#3584F2';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(endPt.x, endPt.y, 5 + p * 14, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(endPt.x, endPt.y, 3.6 * (1 - p * 0.5), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 2. Sequential HYPE! Mega Laser
    drawHypeLaser();

    // 3. Flying icon orbs curving smoothly into the bottom-left HUD
    for (let i = 0; i < flyingOrbs.length; i++) {
      const orb = flyingOrbs[i];
      if (orb.age < 0) continue;
      const t = clamp(orb.age / orb.duration, 0, 1);
      const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const inv = 1 - ease;
      const x = inv * inv * orb.sx + 2 * inv * ease * orb.cx + ease * ease * orb.tx;
      const y = inv * inv * orb.sy + 2 * inv * ease * orb.cy + ease * ease * orb.ty;

      const r = orb.kind === 'views' ? 4.2 : 6.2;
      ctx.save();
      ctx.globalAlpha = t > 0.85 ? (1 - (t - 0.85) / 0.15) : 0.94;
      ctx.fillStyle = orb.color;
      ctx.strokeStyle = '#FFFCF8';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 252, 248, 0.85)';
      ctx.beginPath();
      ctx.arc(x - r * 0.25, y - r * 0.25, r * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 4. Floating damage & sub-attack popups
    for (let i = 0; i < floatingTexts.length; i++) {
      const ft = floatingTexts[i];
      const p = clamp(ft.age / ft.duration, 0, 1);
      const pop = p < 0.2 ? lerp(0.7, 1.15, p / 0.2) : lerp(1.15, 0.96, (p - 0.2) / 0.8);
      ctx.save();
      ctx.translate(ft.x, ft.y);
      ctx.scale(pop, pop);
      ctx.globalAlpha = p > 0.55 ? (1 - (p - 0.55) / 0.45) : 1;
      ctx.font = ft.isCrit ? '900 17px Pretendard, sans-serif' : '800 13px Pretendard, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = ft.isCrit ? 3.8 : 3.0;
      ctx.strokeStyle = '#FFFCF8';
      ctx.strokeText(ft.text, 0, 0);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, 0, 0);
      ctx.restore();
    }
  }

  // --------------------------------------------------------------------------
  // 2) Real Astronomical Earth Solar Terminator Shadow (23.4° Axial Tilt, East -> West)
  // Zero timer bars, zero timer numbers — pure atmospheric Earth shadow sweep!
  // --------------------------------------------------------------------------
  function ensureTerminatorOffscreen() {
    if (termOffCanvas) return;
    termOffCanvas = document.createElement('canvas');
    termOffCanvas.width = TERM_TEX_W;
    termOffCanvas.height = TERM_TEX_H;
    termOffCtx = termOffCanvas.getContext('2d');
    if (termOffCtx) {
      termImageData = termOffCtx.createImageData(TERM_TEX_W, TERM_TEX_H);
    }
  }

  function drawEarthTerminator(progress, metrics) {
    const p = clamp(progress, 0, 1);
    const geom = getTerminatorGeometry(p, metrics);
    const { termX, bandFront, bandBack } = geom;

    // 1. Subtle warm daylight sheen on the sunlit western side early in the session
    if (p < 0.72) {
      const sunStrength = clamp(1 - p / 0.72, 0, 1);
      const sunX = clamp(termX - canvasW * 0.42, canvasW * 0.14, canvasW * 0.62);
      const sunGrad = ctx.createRadialGradient(
        sunX, canvasH * 0.20, 16,
        sunX, canvasH * 0.35, Math.hypot(canvasW, canvasH) * 0.58
      );
      sunGrad.addColorStop(0, `rgba(255, 246, 218, ${(0.15 * sunStrength).toFixed(3)})`);
      sunGrad.addColorStop(1, 'rgba(255, 246, 218, 0)');
      ctx.fillStyle = sunGrad;
      ctx.fillRect(0, 0, canvasW, canvasH);
    }

    // 2. Astronomically accurate tilted / S-curve Earth terminator rendered via 256-step twilight LUT
    //    - Session 1 (Korea): sleek natural ~28° diagonal twilight sweep
    //    - Session 20 (World): iconic NASA axial-tilt day/night S-curve across hemispheres
    if (p > 0.001) {
      ensureTerminatorOffscreen();
      if (termOffCtx && termImageData) {
        const data = termImageData.data;
        const bandTotal = Math.max(1, bandFront + bandBack);
        const invBand = 255 / bandTotal;
        const stepX = canvasW / TERM_TEX_W;

        for (let ry = 0; ry < TERM_TEX_H; ry++) {
          const sy = ((ry + 0.5) / TERM_TEX_H) * canvasH;
          const cx = getTerminatorCurveX(sy, geom);
          const startX = cx - bandFront;
          const rowBase = ry * TERM_TEX_W * 4;

          for (let rx = 0; rx < TERM_TEX_W; rx++) {
            const sx = (rx + 0.5) * stepX;
            let idx = ((sx - startX) * invBand) | 0;
            if (idx < 0) idx = 0;
            else if (idx > 255) idx = 255;
            const lo = idx * 4;
            const po = rowBase + rx * 4;
            data[po]     = TERM_LUT[lo];
            data[po + 1] = TERM_LUT[lo + 1];
            data[po + 2] = TERM_LUT[lo + 2];
            data[po + 3] = TERM_LUT[lo + 3];
          }
        }

        termOffCtx.putImageData(termImageData, 0, 0);
        ctx.save();
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(termOffCanvas, 0, 0, canvasW, canvasH);
        ctx.restore();
      }
    }

    // 3. Tiny warm golden twinkling starlight / city-light sparkles inside darkened night region
    if (p > 0.06) {
      ctx.save();
      for (let i = 0; i < NIGHT_SPARKLES.length; i++) {
        const star = NIGHT_SPARKLES[i];
        const sx = star.rx * canvasW;
        const sy = star.ry * canvasH;
        const curveX = getTerminatorCurveX(sy, geom);
        if (sx <= curveX + 55) continue;

        const nightDepth = clamp((sx - (curveX + 55)) / 140, 0, 1);
        const twinkle = 0.34 + 0.66 * (0.5 + 0.5 * Math.sin(sessionElapsed * star.speed + star.phase));
        const alpha = nightDepth * twinkle * 0.78;
        if (alpha <= 0.02) continue;

        ctx.globalAlpha = alpha * 0.36;
        ctx.fillStyle = star.color;
        ctx.beginPath();
        ctx.arc(sx, sy, star.radius * 2.4, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = alpha;
        ctx.fillStyle = '#FFFDF5';
        if (star.isCross) {
          const arm = star.radius * 2.1;
          ctx.fillRect(sx - arm, sy - 0.65, arm * 2, 1.3);
          ctx.fillRect(sx - 0.65, sy - arm, 1.3, arm * 2);
        } else {
          ctx.beginPath();
          ctx.arc(sx, sy, star.radius * 0.72, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    // 4. Energy Drink brief warm golden sunrise pushback flash from the West
    if (sunBurstFlash > 0) {
      const flashGrad = ctx.createLinearGradient(0, 0, canvasW, 0);
      flashGrad.addColorStop(0, `rgba(255, 224, 138, ${(sunBurstFlash * 0.44).toFixed(3)})`);
      flashGrad.addColorStop(0.55, `rgba(244, 162, 97, ${(sunBurstFlash * 0.24).toFixed(3)})`);
      flashGrad.addColorStop(1, 'rgba(255, 224, 138, 0)');
      ctx.fillStyle = flashGrad;
      ctx.fillRect(0, 0, canvasW, canvasH);
    }

    // 5. Gentle breathing dusk urgency at edges when night is nearly complete (final 10%)
    if (p > 0.90 && p < 1.0 && !ended) {
      const urgency = (p - 0.90) / 0.10;
      const breath = (Math.sin(sessionElapsed * 5.2) * 0.5 + 0.5) * 0.10 * urgency;
      const maxDim = Math.hypot(canvasW, canvasH);
      const vig = ctx.createRadialGradient(
        canvasW * 0.5, canvasH * 0.5, maxDim * 0.24,
        canvasW * 0.5, canvasH * 0.5, maxDim * 0.56
      );
      vig.addColorStop(0, 'rgba(12, 10, 18, 0)');
      vig.addColorStop(1, `rgba(12, 10, 18, ${breath.toFixed(3)})`);
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, canvasW, canvasH);
    }
  }

  // --------------------------------------------------------------------------
  // Player Cursor Attack Range: Top Creator Cozy 16:9 Studio Broadcast Frame
  // 100% Transparent interior + Full-Perimeter Coral/Gold Gradient Outliner
  // + Compact Top-Left LIVE/FEVER Badge + Bottom Chapter-Ticked Fever Bar
  // + Mini Play-Button Aiming Reticle
  // --------------------------------------------------------------------------
  function drawCursorAttackAura(progress) {
    if (!pointerInside || ended || paused || !combat) return;

    const isFever = feverTimeLeft > 0;
    const isBhExpanded = Boolean(blackholeState.active);
    const pulseScale = 1 + cursorPulse * 0.036;
    const baseBox = getEffectiveAttackBox();
    const box = getEffectiveAttackBox(baseBox.r * pulseScale);
    const { halfW, halfH, w, h, cornerR } = box;
    const frameX = pointerX - halfW;
    const frameY = pointerY - halfH;

    const accentColor = isBhExpanded ? '#5A6D88' : (isFever ? '#E9C46A' : '#E76F51');

    // Full-perimeter Top Creator warm gradient border (Coral -> Gold normally, Gold -> Coral in Fever, Cool Slate -> Steel Blue in Blackhole Wide)
    const frameGrad = ctx.createLinearGradient(frameX, frameY, frameX + w, frameY + h);
    if (isBhExpanded) {
      frameGrad.addColorStop(0, '#4C607C');
      frameGrad.addColorStop(0.55, '#7389A8');
      frameGrad.addColorStop(1, '#A9BCD6');
    } else if (isFever) {
      frameGrad.addColorStop(0, '#FFF1A8');
      frameGrad.addColorStop(0.5, '#E9C46A');
      frameGrad.addColorStop(1, '#E76F51');
    } else {
      frameGrad.addColorStop(0, '#E76F51');
      frameGrad.addColorStop(0.55, '#F09060');
      frameGrad.addColorStop(1, '#E9C46A');
    }

    ctx.save();

    // 1. Gentle trailing cozy broadcast frame echo (transparent interior)
    const trailScale = 0.985;
    const tw = w * trailScale;
    const th = h * trailScale;
    ctx.strokeStyle = isBhExpanded
      ? 'rgba(90, 109, 136, 0.26)'
      : (isFever ? 'rgba(233, 196, 106, 0.26)' : 'rgba(231, 111, 81, 0.22)');
    ctx.lineWidth = 1.4;
    roundRectPath(ctx, trailX - tw * 0.5, trailY - th * 0.5, tw, th, cornerR * trailScale);
    ctx.stroke();

    // 2. Soft outer atmospheric glow ONLY along the border when Fever or Blackhole is active
    if (isBhExpanded || isFever) {
      ctx.save();
      ctx.shadowColor = isBhExpanded ? 'rgba(90, 109, 136, 0.48)' : 'rgba(233, 196, 106, 0.52)';
      ctx.shadowBlur = 14;
      ctx.strokeStyle = isBhExpanded ? 'rgba(143, 163, 190, 0.45)' : 'rgba(233, 196, 106, 0.45)';
      ctx.lineWidth = 4.6;
      roundRectPath(ctx, frameX, frameY, w, h, cornerR);
      ctx.stroke();
      ctx.restore();
    }

    // 3. Cozy illustrated espresso backing stroke (ensures crisp readability on day land & starry night)
    ctx.strokeStyle = 'rgba(44, 37, 35, 0.54)';
    ctx.lineWidth = isBhExpanded || isFever ? 5.2 : 4.8;
    roundRectPath(ctx, frameX, frameY, w, h, cornerR);
    ctx.stroke();

    // 4. Full-perimeter Coral/Gold gradient studio outliner (100% transparent interior!)
    ctx.strokeStyle = frameGrad;
    ctx.lineWidth = isBhExpanded || isFever ? 2.9 : 2.6;
    roundRectPath(ctx, frameX, frameY, w, h, cornerR);
    ctx.stroke();

    // Subtle warm-cream inner highlight hairline for tactile matte-bevel depth
    ctx.strokeStyle = 'rgba(255, 252, 248, 0.36)';
    ctx.lineWidth = 0.9;
    roundRectPath(ctx, frameX + 1.2, frameY + 1.2, w - 2.4, h - 2.4, Math.max(4, cornerR - 1.2));
    ctx.stroke();

    // 5. Bottom Cozy Fever Video Progress Bar (clipped neatly to inner rounded bottom edge)
    const feverRatio = clamp(feverDisplayRatio, 0, 1);
    const barH = clamp(h * 0.062, 5.0, 6.8);
    const inset = 1.3;
    const innerW = Math.max(1, w - inset * 2);
    const barY = frameY + h - inset - barH;
    const playedW = innerW * feverRatio;

    ctx.save();
    roundRectPath(ctx, frameX + inset, frameY + inset, innerW, h - inset * 2, Math.max(4, cornerR - inset));
    ctx.clip();

    // Frosted warm-espresso video scrubber track
    ctx.fillStyle = 'rgba(44, 37, 35, 0.52)';
    ctx.fillRect(frameX + inset, barY, innerW, barH);

    // Subtle warm-cream top separator hairline on the scrubber bar
    ctx.fillStyle = 'rgba(255, 252, 248, 0.30)';
    ctx.fillRect(frameX + inset, barY, innerW, 1);

    // Cozy Top Creator Fever Fill: Coral -> Sunset Gold (charging), Creator Gold -> Coral (Fever active)
    if (playedW > 0.5) {
      const progGrad = ctx.createLinearGradient(frameX + inset, barY, frameX + inset + Math.max(18, playedW), barY);
      if (isFever) {
        progGrad.addColorStop(0, '#FFF1A8');
        progGrad.addColorStop(0.5, '#E9C46A');
        progGrad.addColorStop(1, '#E76F51');
      } else {
        progGrad.addColorStop(0, '#D65A3E');
        progGrad.addColorStop(0.65, '#E76F51');
        progGrad.addColorStop(1, '#F4A261');
      }
      ctx.fillStyle = progGrad;
      ctx.fillRect(frameX + inset, barY, playedW, barH);

      // Gentle upper specular sheen along filled progress
      ctx.fillStyle = 'rgba(255, 252, 248, 0.24)';
      ctx.fillRect(frameX + inset, barY + 0.6, playedW, Math.max(1.2, barH * 0.28));
    }

    // Authentic video-player chapter ticks at 25% / 50% / 75% (helps gauge Fever charge quarters!)
    ctx.fillStyle = 'rgba(44, 37, 35, 0.45)';
    for (let q = 1; q <= 3; q++) {
      const tx = frameX + inset + innerW * (q * 0.25);
      ctx.fillRect(tx - 0.6, barY, 1.2, barH);
    }
    ctx.restore();

    // 6. Crisp Scrubber Handle at the leading edge of the Fever bar
    if (feverRatio > 0.015) {
      const knobX = clamp(frameX + inset + playedW, frameX + cornerR * 0.55, frameX + w - cornerR * 0.55);
      const knobY = barY + barH * 0.5;
      const knobR = clamp(barH * 0.72, 3.8, 5.2);

      ctx.fillStyle = 'rgba(44, 37, 35, 0.35)';
      ctx.beginPath();
      ctx.arc(knobX, knobY + 0.9, knobR + 0.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = isFever ? '#E9C46A' : '#E76F51';
      ctx.strokeStyle = '#FFFCF8';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(knobX, knobY, knobR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Tiny cream gloss pinpoint
      ctx.fillStyle = 'rgba(255, 252, 248, 0.8)';
      ctx.beginPath();
      ctx.arc(knobX - knobR * 0.26, knobY - knobR * 0.26, knobR * 0.26, 0, Math.PI * 2);
      ctx.fill();
    }

    // 8. Compact Top-Left Creator Broadcast Badge (straddles top-left border; zero interior clutter!)
    const badgeText = isFever ? 'FEVER' : (isBhExpanded ? 'WIDE' : 'LIVE');
    const badgeH = 14;
    const badgeW = isFever ? 46 : (isBhExpanded ? 42 : 38);
    const badgeX = frameX + Math.max(cornerR * 0.85, 10);
    const badgeY = frameY - badgeH * 0.5;

    ctx.save();
    ctx.fillStyle = isFever
      ? '#E76F51'
      : (isBhExpanded ? '#4C607C' : 'rgba(44, 37, 35, 0.88)');
    ctx.strokeStyle = isFever ? '#E9C46A' : (isBhExpanded ? '#CBD5E1' : 'rgba(255, 252, 248, 0.82)');
    ctx.lineWidth = 1.3;
    roundRectPath(ctx, badgeX, badgeY, badgeW, badgeH, 7);
    ctx.fill();
    ctx.stroke();

    // Softly pulsing recording / status indicator dot
    const dotPulse = 0.68 + 0.32 * Math.sin(sessionElapsed * (isFever ? 9.5 : 4.4));
    ctx.fillStyle = isFever ? '#FFF3B0' : (isBhExpanded ? '#93C5FD' : '#E76F51');
    ctx.globalAlpha = dotPulse;
    ctx.beginPath();
    ctx.arc(badgeX + 7.2, badgeY + badgeH * 0.5, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    ctx.fillStyle = '#FFFCF8';
    ctx.font = '900 8.5px Pretendard, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(badgeText, badgeX + 12.2, badgeY + badgeH * 0.5 + 0.4);
    ctx.restore();

    // 9. Share Chain Ready: clean Cobalt-Sky glow matching chain_unlock.png
    if (chainReady) {
      const pad = 4.5;
      ctx.strokeStyle = 'rgba(53, 132, 242, 0.62)';
      ctx.lineWidth = 2.0;
      roundRectPath(ctx, frameX - pad, frameY - pad, w + pad * 2, h + pad * 2, cornerR + pad * 0.6);
      ctx.stroke();

      for (let c = 0; c < 3; c++) {
        const pt = getRoundedRectPerimeterPoint(c / 3 + sessionElapsed * 0.52, halfW + pad, halfH + pad, cornerR + pad * 0.6);
        ctx.fillStyle = c % 2 === 0 ? '#3584F2' : '#7BC0FF';
        ctx.beginPath();
        ctx.arc(pointerX + pt.x, pointerY + pt.y, 3.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(pointerX + pt.x, pointerY + pt.y, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 10. Fever gliding golden sparkles along the video frame perimeter
    if (isFever) {
      const pad = 5.5;
      for (let k = 0; k < 4; k++) {
        const pt = getRoundedRectPerimeterPoint(k / 4 + sessionElapsed * 0.35, halfW + pad, halfH + pad, cornerR + pad * 0.6);
        ctx.fillStyle = k % 2 === 0 ? '#E9C46A' : '#E76F51';
        ctx.beginPath();
        ctx.arc(pointerX + pt.x, pointerY + pt.y, 3.0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFCF8';
        ctx.beginPath();
        ctx.arc(pointerX + pt.x, pointerY + pt.y, 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 11. Signature Top Creator Mini Play-Triangle Aiming Reticle at Center (subtle & clean)
    const retScale = 1 + cursorPulse * 0.22;
    const triR = 4.8 * retScale;
    ctx.save();
    ctx.translate(pointerX, pointerY);

    ctx.beginPath();
    ctx.moveTo(-triR * 0.62, -triR * 0.82);
    ctx.lineTo(triR * 0.96, 0);
    ctx.lineTo(-triR * 0.62, triR * 0.82);
    ctx.closePath();

    // Soft espresso outer shadow + coral/gold stroke + warm cream play icon fill
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(44, 37, 35, 0.55)';
    ctx.lineWidth = 3.2;
    ctx.stroke();

    ctx.strokeStyle = chainReady ? '#4A90E2' : accentColor;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.fillStyle = '#FFFCF8';
    ctx.fill();
    ctx.restore();

    ctx.restore();
  }

  function render() {
    if (!ctx || !canvas) return;
    ensureCanvasSize();

    const metrics = getMapMetrics();
    const progress = getTerminatorProgress();

    drawWorldMap(metrics);
    drawBlackholeVortex();
    drawViewers(metrics);
    drawSuperchatBombs(metrics);
    drawBlackholeOrb();
    drawCollabAgents();
    drawGroundCombatEffects();
    drawEarthTerminator(progress, metrics);
    drawBrightOverlayEffects();
    drawCursorAttackAura(progress);
  }

  // --------------------------------------------------------------------------
  // Animation Loop
  // --------------------------------------------------------------------------
  function loop(now) {
    if (!running) return;
    if (!lastFrameTime) lastFrameTime = now;
    const rawDt = (now - lastFrameTime) / 1000;
    lastFrameTime = now;
    const dt = Math.min(0.05, Math.max(0.001, rawDt));

    update(dt);
    render();

    rafId = window.requestAnimationFrame(loop);
  }

  // --------------------------------------------------------------------------
  // Session End, Artifact Discovery Roll & Return to Channel Studio
  // --------------------------------------------------------------------------
  function rollArtifactDiscovery() {
    const stateApi = window.TopCreatorState;
    if (!stateApi || !Array.isArray(stateApi.ARTIFACTS)) return null;
    if (earned.kills < 10) return null;

    const owned = new Set((stateApi.state && stateApi.state.ownedArtifacts) || []);
    const unowned = stateApi.ARTIFACTS.filter((art) => !owned.has(art.id));
    if (unowned.length === 0) return null;

    const luckLv = (stateApi.state && stateApi.state.upgradeLevels && stateApi.state.upgradeLevels.artifact_luck) || 0;
    const chance = clamp(0.35 + luckLv * 0.05, 0.35, 0.85);
    if (Math.random() < chance) {
      return unowned[Math.floor(Math.random() * unowned.length)];
    }
    return null;
  }

  function finishSession() {
    if (ended) return;
    ended = true;
    remainingTime = 0;

    // Snap displayed HUD counters to final exact earned amounts
    displayedHud.views = earned.views;
    displayedHud.likes = earned.likes;
    displayedHud.comments = earned.comments;
    displayedHud.subs = earned.subs;
    refreshHudNumbers();

    if (canvas) canvas.classList.remove('cursor-none');
    if (hudEl) hudEl.classList.remove('is-ghosted');
    if (escOverlayEl) escOverlayEl.classList.add('hidden');

    // Compute final MCP, bonus tickets & fair unowned artifact discovery
    const mcpMult = combat ? combat.mcpMult : 1;
    const mcpEarned = Math.max(15, Math.round((18 + earned.kills * 1.8 + earned.subKills * 3.5 + sessionNumber * 6) * mcpMult));
    const rerollDropped = (earned.kills >= 12 && Math.random() < 0.35) ? 1 : 0;
    const levelTicketDropped = (earned.kills >= 30 && Math.random() < 0.16) ? 1 : 0;
    const unlockedArtifact = rollArtifactDiscovery();

    finalResultPayload = {
      session: sessionNumber,
      views: earned.views,
      likes: earned.likes,
      comments: earned.comments,
      subs: earned.subs,
      goldEarned: earned.gold,
      mcpEarned,
      kills: earned.kills,
      subKills: earned.subKills,
      attacks: earned.attacks,
      crits: earned.crits,
      killsBySource: { ...earned.killsBySource },
      bonusKills: earned.bonusKills || 0,
      bonusUpgradeGold: earned.bonusUpgradeGold,
      bonusArtifactGold: earned.bonusArtifactGold,
      durationSec: Math.max(1, Math.round(sessionElapsed)),
      durationExactSec: Number(Math.max(0.1, sessionElapsed).toFixed(1)),
      rerollDropped,
      levelTicketDropped,
      triggeredArtifactIds: Array.from(triggeredArtifactIds),
      unlockedArtifactId: unlockedArtifact ? unlockedArtifact.id : null,
      unlockedArtifact
    };

    renderSessionResultCard(finalResultPayload);
  }

  function fmtSettlementCompact(n) {
    const num = Number(n) || 0;
    const abs = Math.abs(num);
    if (abs >= 1e12) return (num / 1e12).toFixed(2).replace(/\.?0+$/, '') + 'T';
    if (abs >= 1e9) return (num / 1e9).toFixed(2).replace(/\.?0+$/, '') + 'B';
    if (abs >= 1e6) return (num / 1e6).toFixed(2).replace(/\.?0+$/, '') + 'M';
    if (abs >= 1e3) return (num / 1e3).toFixed(2).replace(/\.?0+$/, '') + 'K';
    return Math.floor(num).toLocaleString('ko-KR');
  }

  function buildSettlementRerollTicketSvg() {
    return `
      <svg viewBox="0 0 36 36" class="w-full h-full block" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M7 9.5 H29 A3.5 3.5 0 0 1 32.5 13 V15.2 A2.8 2.8 0 0 0 32.5 20.8 V23 A3.5 3.5 0 0 1 29 26.5 H7 A3.5 3.5 0 0 1 3.5 23 V20.8 A2.8 2.8 0 0 0 3.5 15.2 V13 A3.5 3.5 0 0 1 7 9.5 Z" fill="#D95D43" transform="translate(0, 1.5)" opacity="0.45" />
        <path d="M7 8.5 H29 A3.5 3.5 0 0 1 32.5 12 V14.6 A2.9 2.9 0 0 0 32.5 20.4 V23 A3.5 3.5 0 0 1 29 26.5 H7 A3.5 3.5 0 0 1 3.5 23 V20.4 A2.9 2.9 0 0 0 3.5 14.6 V12 A3.5 3.5 0 0 1 7 8.5 Z" fill="#EE7156" />
        <rect x="6.5" y="10.8" width="23" height="13.4" rx="2.2" fill="none" stroke="#F9D06B" stroke-width="1.4" stroke-dasharray="2.4 2" opacity="0.9" />
        <path d="M13.6 16.4 A4.8 4.8 0 0 1 22.1 15.1" fill="none" stroke="#FFFDF9" stroke-width="2.3" stroke-linecap="round" />
        <path d="M20.1 15.6 L22.7 15.9 L22.2 13.3" fill="none" stroke="#FFFDF9" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" />
        <path d="M22.4 18.6 A4.8 4.8 0 0 1 13.9 19.9" fill="none" stroke="#FFFDF9" stroke-width="2.3" stroke-linecap="round" />
        <path d="M15.9 19.4 L13.3 19.1 L13.8 21.7" fill="none" stroke="#FFFDF9" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    `;
  }

  function buildSettlementLevelTicketSvg() {
    return `
      <svg viewBox="0 0 36 36" class="w-full h-full block" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M7 9.5 H29 A3.5 3.5 0 0 1 32.5 13 V15.2 A2.8 2.8 0 0 0 32.5 20.8 V23 A3.5 3.5 0 0 1 29 26.5 H7 A3.5 3.5 0 0 1 3.5 23 V20.8 A2.8 2.8 0 0 0 3.5 15.2 V13 A3.5 3.5 0 0 1 7 9.5 Z" fill="#3B7A57" transform="translate(0, 1.5)" opacity="0.45" />
        <path d="M7 8.5 H29 A3.5 3.5 0 0 1 32.5 12 V14.6 A2.9 2.9 0 0 0 32.5 20.4 V23 A3.5 3.5 0 0 1 29 26.5 H7 A3.5 3.5 0 0 1 3.5 23 V20.4 A2.9 2.9 0 0 0 3.5 14.6 V12 A3.5 3.5 0 0 1 7 8.5 Z" fill="#4BA272" />
        <rect x="6.5" y="10.8" width="23" height="13.4" rx="2.2" fill="none" stroke="#F8CE62" stroke-width="1.4" stroke-dasharray="2.4 2" opacity="0.92" />
        <path d="M18 12 L22.6 16.9 H19.7 V22.4 H16.3 V16.9 H13.4 Z" fill="#FFFDF9" stroke="#FFFDF9" stroke-width="1.2" stroke-linejoin="round" />
        <circle cx="24.2" cy="13.8" r="1.4" fill="#F8CE62" />
      </svg>
    `;
  }

  function renderSessionResultCard(res) {
    if (!resultOverlayEl || !resultCardEl) return;
    clearSettlementAnimations();

    const stateApi = window.TopCreatorState;
    const st = stateApi ? stateApi.state : null;
    const ks = res.killsBySource || { basic: 0, bomb: 0, collab: 0, chain: 0, laser: 0, chainDeath: 0 };
    const durationStr = (typeof res.durationExactSec === 'number' ? res.durationExactSec : (res.durationSec || 1)).toFixed(1);

    // ------------------------------------------------------------------------
    // LEFT PANEL DATA:
    //   1) VIEW + LIKE + COMMENT = Gold (+MCP) Calculation Card
    //   2) Subscribers Gained (collapses into) -> Next Session Remaining Subs Progress Bar
    //   3) Focused Active Mission Progress (bottom)
    // ------------------------------------------------------------------------
    const revenueTiles = [
      { label: 'VIEW',    val: fmtSettlementCompact(res.views),    icon: 'assets/icons/icon_view.png' },
      { label: 'LIKE',    val: fmtSettlementCompact(res.likes),    icon: 'assets/icons/icon_like.png' },
      { label: 'COMMENT', val: fmtSettlementCompact(res.comments), icon: 'assets/icons/icon_comment.png' }
    ];

    const revenueCalcRowHtml = revenueTiles.map((tile, idx) => `
      ${idx > 0 ? '<div class="w-5 h-5 rounded-full bg-[#F0E6D8] border border-[#C9B9A4] flex items-center justify-center text-[11px] font-black text-[#7C6F64] shrink-0">+</div>' : ''}
      <div class="bg-[#FFFCF8] border border-[#E2D4C3] rounded-xl px-2 py-2.5 flex flex-col items-center justify-center text-center shadow-[0_1px_0_rgba(201,185,164,0.35)] min-w-0">
        <div class="flex items-center justify-center gap-1 min-w-0 max-w-full">
          <img src="${tile.icon}" alt="${tile.label}" class="w-3.5 h-3.5 object-contain shrink-0" />
          <span class="text-[10px] font-extrabold text-[#7C6F64] tracking-wide leading-tight truncate">${tile.label}</span>
        </div>
        <div class="text-[18px] font-black text-[#2C2523] tabular-nums tracking-tight leading-snug mt-0.5">
          ${tile.val}
        </div>
      </div>
    `).join('');

    // Subscriber Before/After Calculations for Absorption Animation
    const subsGained = Math.max(0, Math.round(Number(res.subs) || 0));
    const beforeSubsTotal = Math.max(0, Math.round((st && st.resources && Number(st.resources.subscribers)) || 0));
    const afterSubsTotal = beforeSubsTotal + subsGained;
    const sessionSubTargets = [
      1247500,
      1250000, 1255000, 1265000, 1280000, 1300000,
      1330000, 1370000, 1420000, 1500000, 1600000,
      1750000, 1950000, 2200000, 2500000, 2900000,
      3400000, 4000000, 4800000, 5800000, 7000000
    ];
    const isFinalSession = res.session >= 20;
    const nextSessionNum = Math.min(20, (res.session || 1) + 1);
    const prevTarget = sessionSubTargets[Math.max(0, (res.session || 1) - 1)] || 0;
    const nextTarget = sessionSubTargets[Math.min(20, res.session || 1)] || (afterSubsTotal + 5000);
    const spanTotal = Math.max(1, nextTarget - prevTarget);

    const beforeRemaining = Math.max(0, nextTarget - beforeSubsTotal);
    const afterRemaining = Math.max(0, nextTarget - afterSubsTotal);
    const beforeSubPct = isFinalSession
      ? 100
      : Math.max(4, Math.min(100, ((beforeSubsTotal - prevTarget) / spanTotal) * 100));
    const afterSubPct = isFinalSession
      ? 100
      : Math.max(4, Math.min(100, ((afterSubsTotal - prevTarget) / spanTotal) * 100));

    const nextSessionSubsHtml = isFinalSession ? `
      <div id="settlement-next-subs-card" class="relative bg-[#E5F0EA] border border-[#B9D4C7] rounded-2xl px-4 py-3 flex items-center justify-between gap-3">
        <div id="settlement-sub-drop-badge" class="hidden pointer-events-none absolute left-1/2 -top-2 z-20 px-2.5 py-0.5 rounded-full bg-[#E9C46A] border border-[#C49F3D] text-[11px] font-black text-[#2C2523] shadow-md whitespace-nowrap">
          +${fmtSettlementCompact(subsGained)}
        </div>
        <div class="flex items-center gap-2 min-w-0">
          <img src="assets/upgrade_icons/bell.png" alt="구독자" class="w-4 h-4 object-contain shrink-0" />
          <span class="text-xs font-black text-[#29493E] truncate">최종 세션(Session 20) 해금 달성!</span>
        </div>
        <div class="flex items-center gap-1.5 shrink-0">
          <span id="settlement-sub-applied-chip" class="opacity-0 transition-opacity duration-300 px-1.5 py-0.5 rounded-full bg-[#FFFCF8] border border-[#B9D4C7] text-[10px] font-black text-[#29493E] tabular-nums">+${fmtSettlementCompact(subsGained)}</span>
          <span id="settlement-sub-ratio" class="text-xs font-black text-[#29493E] tabular-nums">${fmtNumber(beforeSubsTotal)}명</span>
        </div>
      </div>
    ` : `
      <div id="settlement-next-subs-card" class="relative bg-[#F0E6D8] border border-[#E2D4C3] rounded-2xl px-4 py-3.5 text-left transition-colors duration-300">
        <div id="settlement-sub-drop-badge" class="hidden pointer-events-none absolute left-1/2 -top-2 z-20 px-2.5 py-0.5 rounded-full bg-[#E9C46A] border border-[#C49F3D] text-[11px] font-black text-[#2C2523] shadow-md whitespace-nowrap">
          +${fmtSettlementCompact(subsGained)}
        </div>
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-1.5 min-w-0">
            <img src="assets/upgrade_icons/bell.png" alt="다음 세션 구독자" class="w-4 h-4 object-contain shrink-0" />
            <span class="text-[11px] font-extrabold text-[#7C6F64] truncate">다음 세션(Session ${nextSessionNum})까지 남은 구독자</span>
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            <span id="settlement-sub-applied-chip" class="opacity-0 transition-opacity duration-300 px-1.5 py-0.5 rounded-full bg-[#E5F0EA] border border-[#B9D4C7] text-[10px] font-black text-[#29493E] tabular-nums">+${fmtSettlementCompact(subsGained)}</span>
            <span id="settlement-sub-remaining" class="${beforeRemaining <= 0 ? 'px-2 py-0.5 rounded-full bg-[#E5F0EA] border border-[#B9D4C7] text-[10.5px] font-black text-[#29493E]' : 'text-sm font-black text-[#E76F51] tabular-nums'}">
              ${beforeRemaining <= 0 ? '해금 달성!' : `${fmtNumber(beforeRemaining)}명`}
            </span>
          </div>
        </div>
        <div class="mt-2 flex items-center gap-2.5">
          <div class="flex-1 h-2.5 rounded-full bg-[#FFFCF8] border border-[#E2D4C3] overflow-hidden">
            <div id="settlement-sub-bar" class="h-full rounded-full ${beforeRemaining <= 0 ? 'bg-[#63A389]' : 'bg-[#E9C46A]'}" style="width: ${beforeSubPct.toFixed(2)}%;"></div>
          </div>
          <span id="settlement-sub-ratio" class="text-[10px] font-bold text-[#7C6F64] tabular-nums shrink-0">${fmtNumber(beforeSubsTotal)} / ${fmtNumber(nextTarget)}</span>
        </div>
      </div>
    `;

    // Active Mission Progress (single focused mission with live post-session preview progress)
    const missions = (st && Array.isArray(st.missions)) ? st.missions : [];
    const activeMission = missions.find((m) => !m.claimed) || missions[0] || null;
    let missionHtml = '';
    if (activeMission) {
      let previewCurrent = Number(activeMission.current) || 0;
      const target = Math.max(1, Number(activeMission.target) || 1);
      if (!activeMission.claimed) {
        if (activeMission.type === 'sub_kills') previewCurrent = Math.min(target, previewCurrent + (res.subKills || 0));
        else if (activeMission.type === 'likes') previewCurrent = Math.min(target, previewCurrent + (res.likes || 0));
        else if (activeMission.type === 'session_kills') previewCurrent = Math.min(target, Math.max(previewCurrent, res.kills || 0));
        else if (activeMission.type === 'crits') previewCurrent = Math.min(target, previewCurrent + (res.crits || 0));
      }
      const missionPct = Math.max(0, Math.min(100, Math.round((previewCurrent / target) * 100)));
      const isDone = previewCurrent >= target;
      missionHtml = `
        <div class="bg-[#FAF4EC] border border-[#E2D4C3] rounded-2xl px-4 py-3.5 text-left">
          <div class="flex items-center justify-between gap-2 mb-1.5">
            <div class="flex items-center gap-1.5">
              <span class="px-2 py-0.5 rounded-md bg-[#F0E6D8] border border-[#E2D4C3] text-[10px] font-black text-[#7C6F64]">현재 미션</span>
              ${activeMission.rewardText ? `<span class="text-[10.5px] font-extrabold text-[#8A6116]">보상 ${activeMission.rewardText}</span>` : ''}
            </div>
            ${isDone
              ? '<span class="px-2 py-0.5 rounded-full bg-[#E5F0EA] border border-[#B9D4C7] text-[10px] font-black text-[#29493E]">달성 완료!</span>'
              : `<span class="text-[11px] font-black text-[#E76F51] tabular-nums">${missionPct}%</span>`
            }
          </div>
          <div class="text-[13.5px] font-black text-[#2C2523] leading-snug break-keep">
            ${activeMission.title}
          </div>
          <div class="mt-2.5 flex items-center gap-3">
            <div class="flex-1 h-2.5 rounded-full bg-[#F0E6D8] border border-[#E2D4C3] overflow-hidden">
              <div class="h-full rounded-full transition-all duration-500 ${isDone ? 'bg-[#63A389]' : 'bg-[#E76F51]'}" style="width: ${missionPct}%;"></div>
            </div>
            <span class="text-xs font-black text-[#2C2523] tabular-nums shrink-0">${fmtNumber(previewCurrent)} / ${fmtNumber(target)}</span>
          </div>
        </div>
      `;
    } else {
      missionHtml = `
        <div class="bg-[#FAF4EC] border border-[#E2D4C3] rounded-2xl px-4 py-3.5 text-center">
          <div class="text-xs font-extrabold text-[#7C6F64]">모든 미션을 완료했습니다!</div>
        </div>
      `;
    }

    // ------------------------------------------------------------------------
    // RIGHT PANEL DATA: Trend Duration -> Conversion Breakdown -> Reroll Ticket & Session Artifacts -> Session Level
    // ------------------------------------------------------------------------
    const primaryConversionTiles = [
      { label: '총 전환 사용자 수', val: fmtSettlementCompact(res.kills || 0),     icon: 'assets/upgrade_icons/spawn_count.png', accent: 'ring-1 ring-[#C9B9A4]' },
      { label: '기본 공격 전환',    val: fmtSettlementCompact(ks.basic || 0),      icon: 'assets/upgrade_icons/sword.png',       accent: '' }
    ];

    const subConversionTiles = [
      { label: '폭탄 전환',      val: fmtSettlementCompact(ks.bomb || 0),          icon: 'assets/upgrade_icons/bomb_unlock.png' },
      { label: '합방 전환',      val: fmtSettlementCompact(ks.collab || 0),        icon: 'assets/upgrade_icons/collab_unlock.png' },
      { label: '체인 공격 전환', val: fmtSettlementCompact(ks.chain || 0),         icon: 'assets/upgrade_icons/chain_unlock.png' },
      { label: '하이프 광선 전환', val: fmtSettlementCompact(ks.laser || 0),       icon: 'assets/upgrade_icons/laser_unlock.png' },
      { label: '연쇄 전환',      val: fmtSettlementCompact(ks.chainDeath || 0),    icon: 'assets/upgrade_icons/chain_kill.png' },
      { label: '추가 전환',      val: fmtSettlementCompact(res.bonusKills || 0),   icon: 'assets/upgrade_icons/reward_box.png' }
    ];

    const primaryConversionHtml = primaryConversionTiles.map((tile) => `
      <div class="bg-[#FAF4EC] border border-[#E2D4C3] ${tile.accent} rounded-2xl px-3 py-2.5 flex items-center justify-between gap-2 shadow-[0_1px_0_rgba(201,185,164,0.45)]">
        <div class="flex items-center gap-1.5 min-w-0">
          <img src="${tile.icon}" alt="${tile.label}" class="w-4 h-4 object-contain shrink-0" />
          <span class="text-[11px] font-extrabold text-[#7C6F64] truncate">${tile.label}</span>
        </div>
        <span class="text-[20px] font-black text-[#2C2523] tabular-nums tracking-tight shrink-0">${tile.val}</span>
      </div>
    `).join('');

    const subConversionHtml = subConversionTiles.map((tile) => `
      <div class="bg-[#FAF4EC] border border-[#E2D4C3] rounded-2xl px-2.5 py-2.5 flex flex-col items-center justify-center text-center shadow-[0_1px_0_rgba(201,185,164,0.45)]">
        <div class="flex items-center justify-center gap-1 min-w-0 max-w-full">
          <img src="${tile.icon}" alt="${tile.label}" class="w-4 h-4 object-contain shrink-0" />
          <span class="text-[10.5px] font-extrabold text-[#7C6F64] leading-tight truncate">${tile.label}</span>
        </div>
        <div class="text-[18px] font-black text-[#2C2523] tabular-nums tracking-tight leading-snug mt-1">
          ${tile.val}
        </div>
      </div>
    `).join('');

    // Reroll Ticket + Session-Acquired Artifacts ONLY (per PDF Page 2)
    const rerollChipHtml = `
      <div title="스토리보드 상점 리롤 티켓 (이번 세션 +${res.rerollDropped}장)" class="shrink-0 flex items-center gap-1.5 bg-[#FFFCF8] border ${res.rerollDropped > 0 ? 'border-[#E76F51] ring-1 ring-[#E76F51]/25' : 'border-[#E2D4C3]'} rounded-xl px-2.5 py-1.5 shadow-2xs">
        <div class="w-7 h-7 shrink-0">${buildSettlementRerollTicketSvg()}</div>
        <div class="flex flex-col leading-tight text-left">
          <span class="text-[9px] font-extrabold text-[#7C6F64]">리롤 티켓</span>
          <span class="text-xs font-black tabular-nums ${res.rerollDropped > 0 ? 'text-[#E76F51]' : 'text-[#7C6F64]'}">+${res.rerollDropped}장</span>
        </div>
      </div>
    `;

    const sessionArtifactHtml = res.unlockedArtifact ? `
      <div title="[신규 획득] ${res.unlockedArtifact.name} — ${res.unlockedArtifact.desc}" class="flex-1 min-w-0 flex items-center gap-2.5 bg-[#FFF8E6] border-2 border-[#E9C46A] rounded-xl px-2.5 py-1.5 shadow-2xs">
        <div class="relative shrink-0 w-9 h-9 rounded-lg bg-[#FFFCF8] border border-[#E9C46A] p-1 flex items-center justify-center">
          <img src="${res.unlockedArtifact.icon}" alt="${res.unlockedArtifact.name}" class="w-full h-full object-contain" />
          <span class="absolute -top-1.5 -right-1.5 px-1 py-[1px] rounded bg-[#E9C46A] text-[#2C2523] text-[7.5px] font-black leading-none">NEW</span>
        </div>
        <div class="min-w-0 text-left">
          <div class="text-[11px] font-black text-[#2C2523] truncate">${res.unlockedArtifact.name}</div>
          <div class="text-[9.5px] font-bold text-[#8A6116] truncate">이번 세션 신규 획득 · 보관함 등록</div>
        </div>
      </div>
    ` : `
      <div class="flex-1 min-w-0 flex items-center justify-center bg-[#FAF4EC] border border-dashed border-[#C9B9A4] rounded-xl px-3 py-2.5">
        <span class="text-[11px] font-bold text-[#9A8B7E]">이번 세션 획득한 아티팩트 없음</span>
      </div>
    `;

    resultCardEl.innerHTML = `
      <!-- 2-COLUMN MAIN SETTLEMENT PANELS -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">

        <!-- LEFT PANEL:
             1) VIEW + LIKE + COMMENT = Gold (+MCP) Calculation Card
             2) Subscribers Gained -> collapses into Next Session Remaining Subs Progress Bar
             3) Focused Active Mission Progress (bottom) -->
        <div class="lg:col-span-6 bg-[#FFFCF8] border-2 border-[#E2D4C3] rounded-3xl p-5 shadow-2xl flex flex-col justify-between gap-3">
          <div class="flex flex-col gap-3">
            <!-- Panel Title -->
            <div class="flex items-center justify-between gap-2 pb-2.5 border-b border-[#E2D4C3]">
              <span class="text-sm font-black text-[#2C2523] tracking-tight">핵심 정산</span>
              <span class="text-[11px] font-extrabold text-[#9A8B7E]">수익 환산 · 구독 · 미션</span>
            </div>

            <!-- 1. Revenue Conversion Formula Card: VIEW + LIKE + COMMENT = Gold (+MCP) -->
            <div class="bg-[#FAF4EC] border border-[#E2D4C3] rounded-2xl p-3 shadow-[0_1px_0_rgba(201,185,164,0.45)]">
              <!-- Top Row: VIEW + LIKE + COMMENT -->
              <div class="grid grid-cols-[1fr_auto_1fr_auto_1fr] items-center gap-1.5">
                ${revenueCalcRowHtml}
              </div>

              <!-- Equals Divider Line -->
              <div class="relative flex items-center justify-center my-2.5">
                <div class="w-full border-t border-dashed border-[#C9B9A4]"></div>
                <span class="absolute px-2.5 py-0.5 rounded-full bg-[#E9C46A] border border-[#C49F3D] text-[10px] font-black text-[#2C2523] leading-none shadow-2xs">
                  = 수익 환산
                </span>
              </div>

              <!-- Bottom Total Row: Converted Gold + MCP -->
              <div class="flex items-center justify-center gap-3 flex-wrap pt-0.5">
                <div class="flex items-center gap-2">
                  <img src="assets/icons/icon_gold.png" alt="Gold" class="w-7 h-7 object-contain" />
                  <span class="text-sm font-black text-[#8A6116]">Gold</span>
                  <span id="settlement-gold-val" class="text-[28px] font-black text-[#2C2523] tabular-nums tracking-tight leading-none">${fmtSettlementCompact(res.goldEarned)}</span>
                </div>
                <div class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#E5F0EA] border border-[#B9D4C7]">
                  <img src="assets/icons/icon_mcp.png" alt="MCP" class="w-3.5 h-3.5 object-contain" />
                  <span class="text-[11px] font-black text-[#29493E] tabular-nums">+${fmtSettlementCompact(res.mcpEarned)} MCP</span>
                </div>
              </div>
            </div>

            <!-- 2. Subscribers Gained (directly above) -> Absorbs into Next Session Remaining Subscribers -->
            <div class="flex flex-col">
              <div id="settlement-sub-gain-wrap" class="settlement-sub-gain-wrap">
                <div class="settlement-sub-gain-inner">
                  <div class="bg-[#FAF4EC] border border-[#E2D4C3] ring-1 ring-[#E9C46A]/65 rounded-2xl px-4 py-2.5 flex items-center justify-between gap-3 shadow-[0_1px_0_rgba(201,185,164,0.45)]">
                    <div class="flex items-center gap-2.5">
                      <div class="w-8 h-8 rounded-xl bg-[#FFFCF8] border border-[#E2D4C3] flex items-center justify-center p-1 shrink-0">
                        <img src="assets/upgrade_icons/bell.png" alt="SUBSCRIBE" class="w-full h-full object-contain" />
                      </div>
                      <div class="flex flex-col leading-tight text-left">
                        <span class="text-[11px] font-black text-[#7C6F64] tracking-wide">SUBSCRIBE</span>
                        <span class="text-[10px] font-bold text-[#9A8B7E]">이번 세션 증가 구독수</span>
                      </div>
                    </div>
                    <div class="text-2xl font-black text-[#2C2523] tabular-nums tracking-tight">
                      +${fmtSettlementCompact(subsGained)}
                    </div>
                  </div>
                </div>
              </div>

              ${nextSessionSubsHtml}
            </div>
          </div>

          <!-- 3. Focused Active Mission Progress (bottom) -->
          <div class="flex-1 flex flex-col justify-end">
            ${missionHtml}
          </div>
        </div>

        <!-- RIGHT PANEL: Trend Duration, Conversion Breakdown, Reroll Ticket & Session Artifacts, Session Level + 3 Compact Actions -->
        <div class="lg:col-span-6 bg-[#FFFCF8] border-2 border-[#E2D4C3] rounded-3xl p-5 shadow-2xl flex flex-col justify-between gap-3">
          <div class="flex flex-col gap-3">
            <!-- Panel Title -->
            <div class="flex items-center justify-between gap-2 pb-2.5 border-b border-[#E2D4C3]">
              <span class="text-sm font-black text-[#2C2523] tracking-tight">상세 정산</span>
              <span class="text-[11px] font-extrabold text-[#9A8B7E]">전환 기록 · 획득 보상</span>
            </div>

            <!-- 1. TREND DURATION -->
            <div class="bg-[#F0E6D8] border border-[#E2D4C3] rounded-xl px-4 py-2 flex items-center justify-center gap-2">
              <img src="assets/upgrade_icons/session_time.png" alt="Trend Duration" class="w-4 h-4 object-contain" />
              <span class="text-xs font-extrabold text-[#7C6F64] tracking-wider">TREND DURATION :</span>
              <span class="text-sm font-black text-[#2C2523] tabular-nums">${durationStr}s</span>
            </div>

            <!-- 2. Total & Basic Conversions (2-col top row) -->
            <div class="grid grid-cols-2 gap-2.5">
              ${primaryConversionHtml}
            </div>

            <!-- 3. Sub-Attack, Chain & Bonus Conversions (3x2 balanced grid) -->
            <div class="grid grid-cols-3 gap-2.5">
              ${subConversionHtml}
            </div>

            <!-- 4. Storyboard Reroll Ticket & Session-Acquired Artifacts -->
            <div class="bg-[#F0E6D8] border border-[#E2D4C3] rounded-2xl px-3 py-2.5">
              <div class="flex items-center justify-between mb-2 px-0.5">
                <span class="text-[10.5px] font-extrabold text-[#7C6F64]">획득 리롤 티켓 & 이번 세션 아티팩트</span>
              </div>
              <div class="flex items-center gap-2.5">
                ${rerollChipHtml}
                <div class="w-px h-9 bg-[#C9B9A4] shrink-0"></div>
                ${sessionArtifactHtml}
              </div>
            </div>
          </div>

          <!-- 5. Bottom Footer Row: Session Level (Left) + 3 Compact Action Buttons (Right) -->
          <div class="flex items-center gap-2.5 pt-2 border-t border-[#E2D4C3]/80">
            <span class="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl bg-[#FAF4EC] border border-[#E2D4C3] text-[11px] font-black text-[#2C2523] tabular-nums shrink-0 whitespace-nowrap">
              <i class="fa-solid fa-earth-asia text-[#E76F51]"></i>
              Session ${res.session}
            </span>
            <div class="flex-1 grid grid-cols-3 gap-2">
              <button id="ingame-reupload-btn" type="button" class="cozy-btn-normal py-2 px-2 rounded-xl text-[#2C2523] font-black text-[11px] flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer">
                <i class="fa-solid fa-arrow-up-from-bracket text-[10px]"></i>
                <span>새 업로드</span>
              </button>
              <button id="ingame-upgrade-btn" type="button" class="cozy-btn-gold py-2 px-2 rounded-xl text-[#2C2523] font-black text-[11px] flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer">
                <i class="fa-solid fa-bolt text-[10px]"></i>
                <span>업그레이드</span>
              </button>
              <button id="ingame-return-btn" type="button" class="cozy-btn-coral py-2 px-2 rounded-xl text-[#FFFCF8] font-black text-[11px] flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer">
                <i class="fa-solid fa-house text-[10px]"></i>
                <span>채널창으로</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    resultOverlayEl.classList.remove('hidden');
    resultOverlayEl.style.opacity = '0';
    window.requestAnimationFrame(() => {
      if (resultOverlayEl) {
        resultOverlayEl.style.opacity = '1';
      }
    });

    const reuploadBtn = document.getElementById('ingame-reupload-btn');
    const upgradeBtn = document.getElementById('ingame-upgrade-btn');
    const returnBtn = document.getElementById('ingame-return-btn');
    if (reuploadBtn) reuploadBtn.addEventListener('click', () => commitResultAndNavigate('reupload'));
    if (upgradeBtn) upgradeBtn.addEventListener('click', () => commitResultAndNavigate('upgrade'));
    if (returnBtn) returnBtn.addEventListener('click', () => commitResultAndNavigate('dashboard'));

    // ------------------------------------------------------------------------
    // Settlement Choreography Animations:
    //  A) Subtle Gold conversion roll-up (VIEW + LIKE + COMMENT = Gold)
    //  B) Show '이번 세션 증가 구독수' -> slide/collapse into Next Session progress bar
    //     while progress bar fills and remaining subscribers decrease smoothly!
    // ------------------------------------------------------------------------
    const goldValEl = document.getElementById('settlement-gold-val');
    if (goldValEl && res.goldEarned > 0) {
      const targetGold = Number(res.goldEarned) || 0;
      goldValEl.textContent = fmtSettlementCompact(0);
      const tGold = setTimeout(() => {
        const startTs = performance.now();
        const dur = 580;
        const stepGold = (now) => {
          const p = clamp((now - startTs) / dur, 0, 1);
          const eased = easeOutCubic(p);
          goldValEl.textContent = fmtSettlementCompact(Math.round(targetGold * eased));
          if (p < 1) {
            const rid = window.requestAnimationFrame(stepGold);
            settlementAnimRafs.push(rid);
          } else {
            goldValEl.textContent = fmtSettlementCompact(targetGold);
          }
        };
        const rid = window.requestAnimationFrame(stepGold);
        settlementAnimRafs.push(rid);
      }, 160);
      settlementAnimTimers.push(tGold);
    }

    const subGainWrap = document.getElementById('settlement-sub-gain-wrap');
    const nextSubsCard = document.getElementById('settlement-next-subs-card');
    const dropBadge = document.getElementById('settlement-sub-drop-badge');
    const subBarEl = document.getElementById('settlement-sub-bar');
    const subRemEl = document.getElementById('settlement-sub-remaining');
    const subRatioEl = document.getElementById('settlement-sub-ratio');
    const appliedChipEl = document.getElementById('settlement-sub-applied-chip');

    if (subGainWrap && nextSubsCard) {
      // Phase 1 (0 ~ 1.15s): Display gained subscribers card cleanly above progress bar
      // Phase 2 (1.15s): Collapse & slide gained card downward into the progress bar
      const tAbsorbStart = setTimeout(() => {
        subGainWrap.classList.add('is-absorbing');
        if (dropBadge && subsGained > 0) {
          dropBadge.classList.remove('hidden');
          dropBadge.classList.add('settlement-sub-drop-badge');
        }
      }, 1150);
      settlementAnimTimers.push(tAbsorbStart);

      // Phase 3 (1.32s ~ 2.10s): Pulse target bar, fill progress, count down remaining & count up total
      const tBarFill = setTimeout(() => {
        if (subsGained > 0) {
          nextSubsCard.classList.add('settlement-sub-target-pulse');
        }
        const startTs = performance.now();
        const dur = 760;
        const stepSubs = (now) => {
          const p = clamp((now - startTs) / dur, 0, 1);
          const eased = easeOutCubic(p);
          const curTotal = Math.round(lerp(beforeSubsTotal, afterSubsTotal, eased));
          const curRem = Math.max(0, nextTarget - curTotal);
          const curPct = lerp(beforeSubPct, afterSubPct, eased);

          if (subBarEl) {
            subBarEl.style.width = `${curPct.toFixed(2)}%`;
            if (curRem <= 0) {
              subBarEl.classList.remove('bg-[#E9C46A]');
              subBarEl.classList.add('bg-[#63A389]');
            }
          }
          if (subRatioEl) {
            subRatioEl.textContent = isFinalSession
              ? `${fmtNumber(curTotal)}명`
              : `${fmtNumber(curTotal)} / ${fmtNumber(nextTarget)}`;
          }
          if (subRemEl) {
            if (curRem <= 0) {
              subRemEl.className = 'px-2 py-0.5 rounded-full bg-[#E5F0EA] border border-[#B9D4C7] text-[10.5px] font-black text-[#29493E]';
              subRemEl.textContent = '해금 달성!';
            } else {
              subRemEl.textContent = `${fmtNumber(curRem)}명`;
            }
          }

          if (p < 1) {
            const rid = window.requestAnimationFrame(stepSubs);
            settlementAnimRafs.push(rid);
          } else {
            if (appliedChipEl && subsGained > 0) {
              appliedChipEl.classList.remove('opacity-0');
              appliedChipEl.classList.add('opacity-100');
            }
          }
        };
        const rid = window.requestAnimationFrame(stepSubs);
        settlementAnimRafs.push(rid);
      }, 1320);
      settlementAnimTimers.push(tBarFill);
    }
  }

  function commitResultAndNavigate(action) {
    if (hasCommittedResult) return;
    hasCommittedResult = true;

    const payload = finalResultPayload;
    const replaySession = sessionNumber;
    stopSession();

    if (payload && window.TopCreatorState && typeof window.TopCreatorState.recordSessionResult === 'function') {
      window.TopCreatorState.recordSessionResult(payload);
    }

    if (action === 'reupload') {
      startSession(replaySession);
      return;
    }

    const targetTab = action === 'upgrade' ? 'upgrade' : 'dashboard';
    if (window.TopCreatorApp && typeof window.TopCreatorApp.openChannel === 'function') {
      window.TopCreatorApp.openChannel(targetTab);
    }
  }

  // --------------------------------------------------------------------------
  // 4) Cozy ESC Pause Menu (PDF Revision Item 8 — Right Mockup)
  // --------------------------------------------------------------------------
  function toggleEscPauseMenu(forceState) {
    if (!running || ended || !escOverlayEl) return;
    const nextPaused = typeof forceState === 'boolean' ? forceState : !paused;
    paused = nextPaused;
    if (paused) {
      escOverlayEl.classList.remove('hidden');
      if (canvas) canvas.classList.remove('cursor-none');
    } else {
      escOverlayEl.classList.add('hidden');
      if (canvas) canvas.classList.add('cursor-none');
      lastFrameTime = performance.now();
    }
  }

  function handleEscape() {
    if (!running || ended) return;
    if (settingsWasOpenOnEsc || isSettingsModalCurrentlyOpen()) return;
    if (escHandledThisTick) return;

    escHandledThisTick = true;
    setTimeout(() => {
      escHandledThisTick = false;
    }, 0);
    toggleEscPauseMenu();
  }

  function handleCaptureKeyDown(e) {
    if (e.key !== 'Escape') return;
    settingsWasOpenOnEsc = isSettingsModalCurrentlyOpen();
    if (settingsWasOpenOnEsc) {
      setTimeout(() => {
        settingsWasOpenOnEsc = false;
      }, 0);
    }
  }

  function handleKeyDown(e) {
    if (e.key !== 'Escape' || !running || ended) return;
    if (settingsWasOpenOnEsc || isSettingsModalCurrentlyOpen() || escHandledThisTick) return;
    e.preventDefault();
    handleEscape();
  }

  // --------------------------------------------------------------------------
  // Canvas Sizing & DOM Mounting
  // --------------------------------------------------------------------------
  function ensureCanvasSize() {
    if (!canvas || !rootEl) return;
    const w = rootEl.clientWidth || window.innerWidth || 1280;
    const h = rootEl.clientHeight || window.innerHeight || 720;
    const nextDpr = Math.min(window.devicePixelRatio || 1, 2);

    if (w !== canvasW || h !== canvasH || nextDpr !== dpr) {
      canvasW = w;
      canvasH = h;
      dpr = nextDpr;
      canvas.width = Math.max(1, Math.floor(canvasW * dpr));
      canvas.height = Math.max(1, Math.floor(canvasH * dpr));
      canvas.style.width = `${canvasW}px`;
      canvas.style.height = `${canvasH}px`;
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    }
  }

  function handlePointerMove(e) {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    pointerX = e.clientX - rect.left;
    pointerY = e.clientY - rect.top;
    pointerInside = true;
    updateHudGhosting();
  }

  function handlePointerDown(e) {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    handlePointerMove(e);
    if (!running || paused || ended) return;
    if (clickCooldown <= 0) {
      clickCooldown = 0.15;
      performAttack(pointerX, pointerY, true);
    }
  }

  function handlePointerLeave() {
    pointerInside = false;
    updateHudGhosting();
  }

  function handleResize() {
    ensureCanvasSize();
    if (running) render();
  }

  function mount(containerEl) {
    rootEl = containerEl;
    if (!rootEl) return;

    preloadAssets();

    rootEl.innerHTML = `
      <div class="relative w-full h-full overflow-hidden bg-[#F5EFE6]">
        <canvas id="ingame-canvas" class="block w-full h-full cursor-none touch-none"></canvas>

        <!-- Minimal Non-Intrusive Bottom-Left HUD (ZERO timer UI, ZERO extra buttons) -->
        <div id="ingame-hud" class="fixed bottom-5 left-5 z-20 ingame-hud-card px-3.5 py-2.5 min-w-[128px]">
          <div id="ingame-hud-session" class="text-xs font-black text-[#2C2523] border-b border-[#E2D4C3] pb-1.5 mb-2">
            Session 1
          </div>
          <div class="flex flex-col gap-1.5 text-xs font-extrabold text-[#2C2523] tabular-nums">
            <div class="flex items-center justify-between gap-3">
              <img src="assets/upgrade_icons/bell.png" alt="구독" class="w-4 h-4 object-contain shrink-0" />
              <span id="ingame-res-subs">0</span>
            </div>
            <div class="flex items-center justify-between gap-3">
              <img src="assets/icons/icon_like.png" alt="좋아요" class="w-4 h-4 object-contain shrink-0" />
              <span id="ingame-res-likes">0</span>
            </div>
            <div class="flex items-center justify-between gap-3">
              <img src="assets/icons/icon_comment.png" alt="댓글" class="w-4 h-4 object-contain shrink-0" />
              <span id="ingame-res-comments">0</span>
            </div>
            <div class="flex items-center justify-between gap-3 pt-1 border-t border-[#E2D4C3]/75 text-[11px] font-bold text-[#7C6F64]">
              <img src="assets/icons/icon_view.png" alt="조회수" class="w-4 h-4 object-contain shrink-0" />
              <span id="ingame-res-views">0</span>
            </div>
          </div>
        </div>

        <!-- Cozy Vertical ESC Pause Menu (PDF Revision Item 8 — Right Mockup) -->
        <div id="ingame-esc-overlay" class="hidden fixed inset-0 z-30 flex items-center justify-center bg-black/45 backdrop-blur-[2px]">
          <div class="cozy-setting-panel w-[256px] p-5 flex flex-col gap-2.5" role="dialog" aria-modal="true" aria-label="일시정지">
            <div class="cozy-setting-label-pill py-2 text-center text-sm font-black mb-1">일시정지</div>
            <button id="ingame-esc-resume" type="button" class="bg-[#F0E6D8] hover:bg-[#E8DCC9] border border-[#C9B9A4] rounded-lg py-2.5 text-xs font-black text-[#2C2523] shadow-[0_2px_0_#C9B9A4] transition cursor-pointer">
              재개
            </button>
            <button id="ingame-esc-settings" type="button" class="bg-[#F0E6D8] hover:bg-[#E8DCC9] border border-[#C9B9A4] rounded-lg py-2.5 text-xs font-black text-[#2C2523] shadow-[0_2px_0_#C9B9A4] transition cursor-pointer">
              설정창
            </button>
            <button id="ingame-esc-upgrade" type="button" class="bg-[#F0E6D8] hover:bg-[#E8DCC9] border border-[#C9B9A4] rounded-lg py-2.5 text-xs font-black text-[#2C2523] shadow-[0_2px_0_#C9B9A4] transition cursor-pointer">
              업그레이드창
            </button>
            <button id="ingame-esc-leave" type="button" class="cozy-btn-coral rounded-lg py-2.5 text-xs font-black text-[#FFFCF8] cursor-pointer">
              나가기
            </button>
          </div>
        </div>

        <!-- Session End Settlement Overlay (2-Column Cozy Modal) -->
        <div id="ingame-result-overlay" class="hidden fixed inset-0 z-30 flex items-center justify-center bg-[#1C1613]/45 backdrop-blur-[3px] p-4 transition-opacity duration-500">
          <div id="ingame-result-card" class="max-w-[980px] w-full max-h-[92vh] overflow-y-auto"></div>
        </div>
      </div>
    `;

    canvas = document.getElementById('ingame-canvas');
    ctx = canvas ? canvas.getContext('2d') : null;
    hudEl = document.getElementById('ingame-hud');
    hudSessionEl = document.getElementById('ingame-hud-session');
    hudSubsEl = document.getElementById('ingame-res-subs');
    hudLikesEl = document.getElementById('ingame-res-likes');
    hudCommentsEl = document.getElementById('ingame-res-comments');
    hudViewsEl = document.getElementById('ingame-res-views');
    escOverlayEl = document.getElementById('ingame-esc-overlay');
    resultOverlayEl = document.getElementById('ingame-result-overlay');
    resultCardEl = document.getElementById('ingame-result-card');

    if (canvas) {
      canvas.addEventListener('pointermove', handlePointerMove);
      canvas.addEventListener('pointerdown', handlePointerDown);
      canvas.addEventListener('pointerleave', handlePointerLeave);
    }

    const escResumeBtn = document.getElementById('ingame-esc-resume');
    const escSettingsBtn = document.getElementById('ingame-esc-settings');
    const escUpgradeBtn = document.getElementById('ingame-esc-upgrade');
    const escLeaveBtn = document.getElementById('ingame-esc-leave');

    if (escResumeBtn) {
      escResumeBtn.addEventListener('click', () => toggleEscPauseMenu(false));
    }
    if (escSettingsBtn) {
      escSettingsBtn.addEventListener('click', () => {
        window.TopCreatorModules?.title?.openSettings?.({ showReturnToTitle: false, fromInGame: true });
      });
    }
    if (escUpgradeBtn) {
      escUpgradeBtn.addEventListener('click', () => {
        stopSession();
        if (window.TopCreatorApp && typeof window.TopCreatorApp.openChannel === 'function') {
          window.TopCreatorApp.openChannel('upgrade');
        }
      });
    }
    if (escLeaveBtn) {
      escLeaveBtn.addEventListener('click', () => {
        stopSession();
        if (window.TopCreatorApp && typeof window.TopCreatorApp.openChannel === 'function') {
          window.TopCreatorApp.openChannel('dashboard');
        }
      });
    }

    if (!listenersBound) {
      listenersBound = true;
      window.addEventListener('resize', handleResize);
      window.addEventListener('keydown', handleCaptureKeyDown, true);
      window.addEventListener('keydown', handleKeyDown);
    }

    ensureCanvasSize();
  }

  // --------------------------------------------------------------------------
  // Start / Stop Session Public API
  // --------------------------------------------------------------------------
  function startSession(sessionNumArg) {
    stopSession();

    if (!rootEl) {
      const fallbackEl = document.getElementById('screen-ingame');
      if (fallbackEl) mount(fallbackEl);
    }
    if (!canvas || !ctx) return;

    preloadAssets();
    ensureCanvasSize();

    const stateApi = window.TopCreatorState;
    const mapApi = window.TopCreatorMapData;
    const st = stateApi ? stateApi.state : null;

    const chosen = sessionNumArg !== undefined && sessionNumArg !== null
      ? Number(sessionNumArg)
      : (st && st.session ? st.session.selected : 1);
    sessionNumber = clamp(Math.round(chosen || 1), 1, 20);

    combat = stateApi ? stateApi.getCombatStats(sessionNumber) : {
      session: { level: sessionNumber, viewerHp: 2, dropMult: 1, startSpawn: 14, spawnInterval: 1.2, periodicSpawn: 2, baseDuration: 24, timeDecay: 1 },
      damage: 3, attackSpeed: 2.2, attackRadius: 68, critChance: 15, critMult: 1.8,
      sessionLength: 25, killTimeRegen: 0.06, resourceMult: 1, subBonusMult: 1, mcpMult: 1,
      startSpawn: 16, hasEnergyDrink: true, hasLuckyCat: true, hasAddictiveBgm: true,
      bomb: { unlocked: true, damageMult: 2.65, radius: 122, spawnInterval: 5.1, spawnCount: 1, autoExplode: false, autoExplodeDelay: 3.6 },
      collab: { unlocked: true, damageMult: 0.91, radius: 61, attackSpeed: 2.0, count: 1, duration: 7.2, moveSpeed: 200, cooldown: 8.55 },
      chain: { unlocked: true, damageMult: 1.55, requiredGauge: 6, bounceCount: 5 },
      blackhole: { unlocked: true, cooldown: 10.0, gravityForce: 172, radiusMultiplier: 1.41, duration: 3.65 },
      laser: { unlocked: true, damageMult: 4.45, requiredGauge: 100, autoChargePerSec: 9.2, killCharge: 13.5, width: 90, count: 2 }
    };

    ownedSet = new Set((st && st.ownedArtifacts) ? st.ownedArtifacts : []);
    triggeredArtifactIds = new Set();
    feverPowerBonus = (st && st.upgradeLevels ? (st.upgradeLevels.fever_power || 0) : 0) * 10;

    targetCam = mapApi
      ? mapApi.getCameraForSession(sessionNumber)
      : { session: sessionNumber, scale: 8.4, cx: 0.3597, cy: 0.406, t: 0, regionLabel: '대한민국 (한국)' };

    // Initialize intro settle glide (from 1.12x down to target scale over 0.65s)
    sessionElapsed = 0;
    curCamScale = targetCam.scale * 1.12;
    curCamCx = targetCam.cx;
    curCamCy = targetCam.cy;

    // Initialize daylight duration (represented exclusively via Earth solar terminator)
    maxDuration = Math.max(12, combat.sessionLength || 24);
    remainingTime = maxDuration;
    totalRegenAdded = 0;
    energyDrinkUsed = false;
    algorithmBurstActive = Boolean(ownedSet.has('mysterious_algorithm') && Math.random() < 0.10);
    if (algorithmBurstActive) triggeredArtifactIds.add('mysterious_algorithm');
    sunBurstFlash = algorithmBurstActive ? 0.55 : 0;

    // Reset combat & pointer state
    pointerX = canvasW * 0.5;
    pointerY = canvasH * 0.5;
    trailX = pointerX;
    trailY = pointerY;
    pointerInside = true;
    autoAttackTimer = 0;
    clickCooldown = 0;
    spawnTimer = 0;
    cursorPulse = 0;
    feverCharge = 0;
    feverTimeLeft = 0;
    feverMaxDuration = 3.0;
    feverDisplayRatio = 0;

    // Reset all 5 Sub-Attacks cleanly
    superchatBombs = [];
    bombSpawnTimer = 2.0;
    bombBursts = [];
    collabAgents = [];
    collabCooldownTimer = 3.0;
    chainGauge = 0;
    chainReady = false;
    chainArcs = [];
    blackholeState = {
      cooldownTimer: combat.blackhole ? Math.min(4.2, (combat.blackhole.cooldown || 9.0) * 0.45) : 5.0,
      orb: null,
      active: null
    };
    laserGauge = 0;
    laserQueueRemaining = 0;
    activeLaser = null;

    // Reset earned counters & entities
    earned = {
      views: 0,
      likes: 0,
      comments: 0,
      subs: 0,
      gold: 0,
      kills: 0,
      subKills: 0,
      attacks: 0,
      crits: 0,
      killsBySource: {
        basic: 0,
        bomb: 0,
        collab: 0,
        chain: 0,
        laser: 0,
        chainDeath: 0
      },
      bonusKills: 0,
      bonusUpgradeGold: 0,
      bonusArtifactGold: 0
    };
    displayedHud = { views: 0, likes: 0, comments: 0, subs: 0 };
    finalResultPayload = null;
    hasCommittedResult = false;
    viewers = [];
    popGhosts = [];
    particles = [];
    ripples = [];
    floatingTexts = [];
    flyingOrbs = [];

    // Update minimal bottom-left HUD
    if (hudSessionEl) hudSessionEl.textContent = `Session ${sessionNumber}`;
    refreshHudNumbers();
    if (hudEl) hudEl.classList.remove('is-ghosted');

    // Reset overlays & cursor
    if (escOverlayEl) escOverlayEl.classList.add('hidden');
    if (resultOverlayEl) {
      resultOverlayEl.classList.add('hidden');
      resultOverlayEl.style.opacity = '0';
    }
    if (canvas) canvas.classList.add('cursor-none');

    // Initial cozy viewer spawns across visible land
    const initialCount = clamp(combat.startSpawn || 16, 10, getMaxViewersOnMap());
    for (let i = 0; i < initialCount; i++) {
      spawnViewer();
    }

    // Begin silky 60 FPS loop
    running = true;
    paused = false;
    ended = false;
    lastFrameTime = performance.now();
    render();
    rafId = window.requestAnimationFrame(loop);
  }

  function stopSession() {
    clearSettlementAnimations();
    running = false;
    paused = false;
    ended = false;
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (escOverlayEl) escOverlayEl.classList.add('hidden');
    if (resultOverlayEl) resultOverlayEl.classList.add('hidden');
    if (canvas) canvas.classList.remove('cursor-none');
  }

  function isRunning() {
    return running;
  }

  window.TopCreatorModules.ingame = {
    mount,
    startSession,
    stopSession,
    isRunning,
    handleEscape
  };
})();
