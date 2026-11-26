// ============================================================================
// Top Creator - Shared Game State, Real Game Data & Event Bus
// Mirrors Unity ScriptableObjects (ArtifactData, SessionLevelData, MissionData,
// ResourceData, PlayerData) for faithful HTML prototyping before Unity build.
// ============================================================================
(function () {
  const STORAGE_KEY = 'top_creator_studio_proto_v1';

  // Exact 12 Artifacts in the 4x3 order from PDF Page 3 + ArtifactData.asset
  const ARTIFACTS = [
    {
      id: 'sponsorship_contract',
      name: '영광의 광고 계약서',
      shortName: '광고 계약서',
      icon: 'assets/artifacts/sponsorship_contract.png',
      desc: '시청자 전환 시 0.5% 확률로 해당 시청자가 주는 재화가 1.2배 상승합니다.',
      effectKey: 'rareRewardBonus',
      effectVal: 0.2
    },
    {
      id: 'captivating_font',
      name: '시청자를 끌어들이는 매혹의 폰트',
      shortName: '매혹의 폰트',
      icon: 'assets/artifacts/captivating_font.png',
      desc: '30번마다 시청자 전환 시 습득 재화가 +10% 증가합니다.',
      effectKey: 'periodicRewardBonus',
      effectVal: 0.1
    },
    {
      id: 'generative_ai',
      name: '인간에게 혹사당한 생성형 AI',
      shortName: '생성형 AI',
      icon: 'assets/artifacts/generative_ai.png',
      desc: '치명타 확률 +0.5% (기본 치명타 보정 +5%)',
      effectKey: 'critChance',
      effectVal: 5
    },
    {
      id: 'energy_drink',
      name: '편집자의 찌그러진 에너지 드링크',
      shortName: '에너지 드링크',
      icon: 'assets/artifacts/energy_drink.png',
      desc: '현재 영상 생존 시간(체력)이 최대 생존 시간의 5% 이하로 떨어졌을 때 1회 생존 시간을 회복시켜 줍니다.',
      effectKey: 'lowTimeRegen',
      effectVal: 0.12
    },
    {
      id: 'yellow_dollar',
      name: '공포의 첫 노란딱지',
      shortName: '첫 노란딱지',
      icon: 'assets/artifacts/yellow_dollar.png',
      desc: '치명타 데미지 배율 +5% 증가합니다.',
      effectKey: 'critMult',
      effectVal: 0.05
    },
    {
      id: 'mysterious_algorithm',
      name: '아무도 모르는 의문의 알고리즘',
      shortName: '의문의 알고리즘',
      icon: 'assets/artifacts/mysterious_algorithm.png',
      desc: '세션 시작 시 10% 확률로 알고리즘의 간택을 받습니다. 해당 세션 진행 동안 사용자 자동 스폰 개체 수 +3.',
      effectKey: 'algorithmBurst',
      effectVal: 3
    },
    {
      id: 'streaming_pc',
      name: '큰맘 먹고 투자한 고스펙 방송용 서브 PC',
      shortName: '방송용 서브 PC',
      icon: 'assets/artifacts/streaming_pc.png',
      desc: '보조 공격 피해량이 +5% 상승합니다.',
      effectKey: 'subAttackDamage',
      effectVal: 0.05
    },
    {
      id: 'editing_subscription',
      name: '편집툴 평생 구독권',
      shortName: '편집툴 구독권',
      icon: 'assets/artifacts/editing_subscription.png',
      desc: '세션 시작 시 사용자 초기 스폰 개체 수 +5 증가합니다.',
      effectKey: 'startSpawn',
      effectVal: 5
    },
    {
      id: 'addictive_bgm',
      name: '시청자를 다시 오게 만드는 마성의 BGM',
      shortName: '마성의 BGM',
      icon: 'assets/artifacts/addictive_bgm.png',
      desc: '시청자 전환 시 낮은 확률(1%)로 전환된 사용자와 같은 종류의 사용자가 무작위 장소에 다시 스폰됩니다.',
      effectKey: 'reviveChance',
      effectVal: 0.01
    },
    {
      id: 'lucky_cat',
      name: '주인보다 인기 좋은 행운의 애완 고양이',
      shortName: '행운의 고양이',
      icon: 'assets/artifacts/lucky_cat.png',
      desc: '낮은 확률(1%)로 스폰된 사용자에게 고양이 발바닥 마크가 생깁니다. 해당 사용자는 공격 시 즉사(즉시 전환)되며 재화를 추가 지급합니다.',
      effectKey: 'markedUnit',
      effectVal: 0.04
    },
    {
      id: 'premium_mic',
      name: '잡음 제거 깔끔한 음질 고급 마이크',
      shortName: '고급 마이크',
      icon: 'assets/artifacts/premium_mic.png',
      desc: '피버 게이지 지속시간이 +5% 증가합니다.',
      effectKey: 'feverDuration',
      effectVal: 0.05
    },
    {
      id: 'power_bank',
      name: '무한한 보조배터리',
      shortName: '무한 보조배터리',
      icon: 'assets/artifacts/power_bank.png',
      desc: '영상 생존 시간(세션 길이)이 +5% 증가합니다.',
      effectKey: 'sessionLength',
      effectVal: 0.05
    }
  ];

  // Upgrade Tree Node Definitions (Centered around (0,0) Core Node 'start')
  const UPGRADE_NODES = [
    {
      id: 'start', code: '1', name: '방송 송출 코어',
      category: 'core', icon: 'play', x: 0, y: 0,
      parents: [], unlockParentLv: 0, maxLv: 1,
      baseCost: 0, costMult: 1, currency: 'gold',
      desc: '채널 운영의 시작점. 기본 송출 텐션과 모든 하위 업그레이드 트리를 활성화합니다.',
      statKey: 'damage', perLv: 1, effectText: (lv) => `기본 공격력 +${lv}`
    },
    // Right Branch: Attack -> Critical -> Chain / Bomb
    {
      id: 'damage', code: '2', name: '편집 임팩트 (공격력)',
      category: 'attack', icon: 'sword', x: 170, y: 0,
      parents: ['start'], unlockParentLv: 1, maxLv: 20,
      baseCost: 1500, costMult: 1.45, currency: 'gold',
      desc: '기본 클릭/커서 펄스의 시청자 설득(공격) 데미지를 강화합니다.',
      statKey: 'damage', perLv: 0.8, effectText: (lv) => `공격력 +${(lv * 0.8).toFixed(1)}`
    },
    {
      id: 'crit_chance', code: '37', name: '알고리즘 저격 (치명타)',
      category: 'attack', icon: 'bullseye', x: 340, y: 0,
      parents: ['damage'], unlockParentLv: 1, maxLv: 15,
      baseCost: 4000, costMult: 1.5, currency: 'gold',
      desc: '치명타 적중 확률을 높여 시청자를 단숨에 전환시킵니다.',
      statKey: 'critChance', perLv: 4, effectText: (lv) => `치명타 확률 +${lv * 4}%`
    },
    {
      id: 'crit_mult', code: '10', name: '썸네일 어그로 (치명 배율)',
      category: 'attack', icon: 'bolt', x: 510, y: 0,
      parents: ['crit_chance'], unlockParentLv: 1, maxLv: 10,
      baseCost: 12000, costMult: 1.6, currency: 'gold',
      desc: '치명타 적중 시 피해 배율을 대폭 끌어올립니다.',
      statKey: 'critMult', perLv: 0.25, effectText: (lv) => `치명타 배율 +${(lv * 25)}%`
    },
    {
      id: 'attack_speed', code: '6', name: '연속 컷편집 (공격 속도)',
      category: 'attack', icon: 'slash', x: 170, y: 155,
      parents: ['damage'], unlockParentLv: 1, maxLv: 15,
      baseCost: 3000, costMult: 1.45, currency: 'gold',
      desc: '자동 송출 공격 주기를 단축하여 더 빠르게 시청자를 전환합니다.',
      statKey: 'attackSpeed', perLv: 0.25, effectText: (lv) => `초당 공격 횟수 +${(lv * 0.25).toFixed(2)}`
    },
    {
      id: 'attack_radius', code: '8', name: '광역 추천 노출 (범위)',
      category: 'attack', icon: 'expand', x: 340, y: 155,
      parents: ['attack_speed'], unlockParentLv: 1, maxLv: 10,
      baseCost: 7500, costMult: 1.55, currency: 'gold',
      desc: '커서 공격 범위를 확장해 주변 시청자를 한꺼번에 설득합니다.',
      statKey: 'attackRadius', perLv: 8, effectText: (lv) => `공격 범위 +${lv * 8}px`
    },
    {
      id: 'chain_kill', code: '11', name: '바이럴 입소문 (연쇄 전환)',
      category: 'sub', icon: 'skull', x: 170, y: -155,
      parents: ['damage'], unlockParentLv: 1, maxLv: 10,
      baseCost: 8500, costMult: 1.6, currency: 'gold',
      desc: '시청자 전환 시 확률적으로 주변 시청자에게 바이럴 연쇄 피해를 전파합니다.',
      statKey: 'chainChance', perLv: 6, effectText: (lv) => `연쇄 전파 확률 +${lv * 6}%`
    },
    {
      id: 'sub_bomb', code: '42', name: '떡상 쇼츠 폭탄 (보조공격)',
      category: 'sub', icon: 'bomb', x: 340, y: -155,
      parents: ['chain_kill'], unlockParentLv: 1, maxLv: 8,
      baseCost: 15000, costMult: 1.7, currency: 'gold',
      desc: '주기적으로 화면에 바이럴 폭탄이 터져 넓은 범위의 시청자에게 큰 피해를 줍니다.',
      statKey: 'bombLevel', perLv: 1, effectText: (lv) => lv > 0 ? `폭탄 Lv.${lv} (범위 폭발 활성)` : '해금 시 자동 폭발 발동'
    },

    // Top Branch: Session Time & Survival
    {
      id: 'session_time', code: '12', name: '시청 지속 시간 연장',
      category: 'survival', icon: 'clock', x: 0, y: -155,
      parents: ['start'], unlockParentLv: 1, maxLv: 15,
      baseCost: 2200, costMult: 1.48, currency: 'gold',
      desc: '세션 최대 생존 시간(화면이 어두워지기까지의 시간)을 연장합니다.',
      statKey: 'sessionLength', perLv: 2.5, effectText: (lv) => `세션 시간 +${(lv * 2.5).toFixed(1)}초`
    },
    {
      id: 'kill_regen', code: '17', name: '시청자 리텐션 회복',
      category: 'survival', icon: 'heart', x: 0, y: -310,
      parents: ['session_time'], unlockParentLv: 1, maxLv: 10,
      baseCost: 9000, costMult: 1.6, currency: 'gold',
      desc: '시청자를 전환할 때마다 세션 생존 시간이 소폭 회복되어 밤이 늦게 찾아옵니다.',
      statKey: 'killTimeRegen', perLv: 0.08, effectText: (lv) => `전환당 시간 회복 +${(lv * 0.08).toFixed(2)}초`
    },

    // Left Branch: Viewer Spawns & Bonus Unlocks
    {
      id: 'sub_unlock', code: '18', name: '구독 알림 벨 (구독 유입)',
      category: 'growth', icon: 'stop', x: -170, y: 0,
      parents: ['start'], unlockParentLv: 1, maxLv: 12,
      baseCost: 2000, costMult: 1.45, currency: 'gold',
      desc: '구독 보너스 시청자의 등장 빈도와 구독자 전환 보상을 늘립니다.',
      statKey: 'subBonus', perLv: 15, effectText: (lv) => `구독 보너스 +${lv * 15}%`
    },
    {
      id: 'spawn_count', code: '24', name: '초기 노출 부스트 (스폰)',
      category: 'growth', icon: 'users', x: -340, y: 0,
      parents: ['sub_unlock'], unlockParentLv: 1, maxLv: 12,
      baseCost: 5000, costMult: 1.5, currency: 'gold',
      desc: '세션 시작 시 및 주기적으로 스폰되는 시청자 개체 수를 늘립니다.',
      statKey: 'extraSpawn', perLv: 3, effectText: (lv) => `초기 스폰 +${lv * 3}명`
    },
    {
      id: 'fever_power', code: '55', name: '실시간 떡상 피버',
      category: 'growth', icon: 'fire', x: -170, y: -155,
      parents: ['sub_unlock'], unlockParentLv: 1, maxLv: 10,
      baseCost: 220, costMult: 1.55, currency: 'mcp',
      desc: '연속 전환 시 피버 타임이 발동하여 공격력과 공격 범위가 크게 상승합니다.',
      statKey: 'feverPower', perLv: 10, effectText: (lv) => `피버 증폭 +${lv * 10}%`
    },

    // Bottom Branch: Economy & Growth Booster
    {
      id: 'growth_boost', code: '30', name: '고속 성장 부스터 (재화)',
      category: 'economy', icon: 'rankup', x: 0, y: 155,
      parents: ['start'], unlockParentLv: 1, maxLv: 20,
      baseCost: 2500, costMult: 1.48, currency: 'gold',
      desc: '세션에서 획득하는 조회수, 좋아요, 댓글, 구독자 및 수익 배율을 증가시킵니다.',
      statKey: 'resourceMult', perLv: 12, effectText: (lv) => `재화 획득량 +${lv * 12}%`
    },
    {
      id: 'mcp_gain', code: '35', name: '스튜디오 MCP 효율',
      category: 'economy', icon: 'mcp', x: -170, y: 155,
      parents: ['growth_boost'], unlockParentLv: 1, maxLv: 10,
      baseCost: 150, costMult: 1.5, currency: 'mcp',
      desc: '세션 완료 시 지급되는 스튜디오 MCP 포인트 획득량을 높입니다.',
      statKey: 'mcpMult', perLv: 15, effectText: (lv) => `MCP 획득 +${lv * 15}%`
    },
    {
      id: 'artifact_luck', code: '40', name: '아티팩트 발굴 감각',
      category: 'economy', icon: 'gem', x: 0, y: 310,
      parents: ['growth_boost'], unlockParentLv: 1, maxLv: 10,
      baseCost: 300, costMult: 1.6, currency: 'mcp',
      desc: '세션 플레이 중 미보유 아티팩트를 발견할 확률을 높입니다.',
      statKey: 'artifactChance', perLv: 5, effectText: (lv) => `발굴 확률 +${lv * 5}%`
    }
  ];

  // 20 Session Levels (Session 1 = Korea closeup -> Session 20 = Full World Map)
  // Balanced for enjoyable HTML prototype gameplay while mirroring SessionLevelData.asset
  const SESSION_LEVELS = Array.from({ length: 20 }, (_, i) => {
    const level = i + 1;
    const hpCurve = [2, 4, 6, 9, 13, 18, 24, 32, 42, 56, 72, 92, 118, 150, 190, 240, 300, 380, 480, 600];
    const multCurve = [1, 2, 3.5, 5.5, 8, 11, 15, 20, 28, 38, 52, 70, 95, 130, 175, 235, 320, 440, 600, 850];
    return {
      level,
      viewerHp: hpCurve[i],
      dropMult: multCurve[i],
      startSpawn: Math.min(48, 12 + i * 2),
      spawnInterval: Math.max(0.42, 1.35 - i * 0.045),
      periodicSpawn: 2 + Math.floor(i / 3),
      baseDuration: 22 + Math.min(10, Math.floor(i * 0.5)), // seconds before screen fades to full night
      timeDecay: 1 + i * 0.04
    };
  });

  function createDefaultState() {
    const unlockedGrid = Array.from({ length: 10 }, (_, r) =>
      Array.from({ length: 10 }, (_, c) => (r >= 2 && r <= 7 && c >= 2 && c <= 7))
    );

    return {
      hasStarted: false,
      profile: {
        name: '프로필 이름',
        badge: '골드 버튼',
        avatarColor: '#4B5E99'
      },
      resources: {
        subscribers: 1248500,
        gold: 25840000,
        mcp: 9420,
        rerollTickets: 3,
        levelTickets: 1
      },
      session: {
        selected: 1,
        maxUnlocked: 20,
        highestCleared: 4
      },
      upgradeLevels: {
        start: 1,
        damage: 2,
        crit_chance: 3,
        crit_mult: 1,
        attack_speed: 2,
        attack_radius: 1,
        chain_kill: 1,
        sub_bomb: 0,
        session_time: 2,
        kill_regen: 1,
        sub_unlock: 2,
        spawn_count: 1,
        fever_power: 1,
        growth_boost: 3,
        mcp_gain: 1,
        artifact_luck: 1
      },
      // Owned artifacts (8 owned initially so effects are active, all 12 visible & hoverable!)
      ownedArtifacts: [
        'sponsorship_contract',
        'captivating_font',
        'generative_ai',
        'energy_drink',
        'yellow_dollar',
        'mysterious_algorithm',
        'streaming_pc',
        'editing_subscription',
        'addictive_bgm',
        'lucky_cat',
        'premium_mic',
        'power_bank'
      ],
      missions: [
        {
          id: 'm1',
          title: '[처치] 구독 보너스 사용자 30마리 처치',
          type: 'sub_kills',
          current: 30,
          target: 30,
          rewardText: '200 MCP',
          rewardGold: 0,
          rewardMcp: 200,
          claimed: false
        },
        {
          id: 'm2',
          title: '[수집] 좋아요 100개 수집',
          type: 'likes',
          current: 64,
          target: 100,
          rewardText: '50,000 G',
          rewardGold: 50000,
          rewardMcp: 0,
          claimed: false
        },
        {
          id: 'm3',
          title: '[처치] 한 세션에 사용자 50마리 처치',
          type: 'session_kills',
          current: 28,
          target: 50,
          rewardText: '150 MCP',
          rewardGold: 0,
          rewardMcp: 150,
          claimed: false
        },
        {
          id: 'm4',
          title: '[공격] 치명타 10번 공격',
          type: 'crits',
          current: 7,
          target: 10,
          rewardText: '30,000 G',
          rewardGold: 30000,
          rewardMcp: 0,
          claimed: false
        }
      ],
      videos: [
        {
          id: 'vid-4',
          session: 4,
          title: '【Session 4】 랭커 전용 노드 트리 해금하고 3초컷 달성!',
          featuredTitle: '【Session 4】 영상 제목',
          duration: '24:18',
          cleared: true,
          badgeColor: '#E76F51',
          thumbTheme: 'studio-dark',
          views: 48200000000,
          likes: 3400,
          subs: 1840000000,
          comments: 1840000000000,
          cardViews: 18200,
          cardLikes: 18200,
          cardSubs: 18200,
          cardComments: 18200
        },
        {
          id: 'vid-3',
          session: 3,
          title: '전설 아티팩트 \'황금 마이크\' 떴습니다! 슈퍼챗 폭발',
          featuredTitle: '【Session 3】 전설 아티팩트 황금 마이크 획득',
          duration: '18:05',
          cleared: true,
          badgeColor: '#4A90E2',
          thumbTheme: 'arcade-teal',
          views: 94000,
          likes: 12400,
          subs: 4200,
          comments: 1680,
          cardViews: 18200,
          cardLikes: 18200,
          cardSubs: 18200,
          cardComments: 18200
        },
        {
          id: 'vid-2',
          session: 2,
          title: '스토리보드 블럭 이렇게 채우면 무한 콤보 터집니다',
          featuredTitle: '【Session 2】 스토리보드 블럭 무한 콤보 공략',
          duration: '32:10',
          cleared: true,
          badgeColor: '#588157',
          thumbTheme: 'retro-desk',
          views: 317000,
          likes: 28500,
          subs: 9800,
          comments: 3120,
          cardViews: 18200,
          cardLikes: 18200,
          cardSubs: 18200,
          cardComments: 18200
        },
        {
          id: 'vid-1',
          session: 1,
          title: '초보 크리에이터의 첫 방송! 시청자 1명에서 출발합니다',
          featuredTitle: '【Session 1】 초보 크리에이터의 첫 방송',
          duration: '15:40',
          cleared: true,
          badgeColor: '#64748B',
          thumbTheme: 'sunset-wave',
          views: 41000,
          likes: 5200,
          subs: 1450,
          comments: 620,
          cardViews: 18200,
          cardLikes: 18200,
          cardSubs: 18200,
          cardComments: 18200
        }
      ],
      totalVideoCount: 142,
      stats: {
        totalGoldEarned: 34280000,
        totalMcpEarned: 12850,
        totalRerollTickets: 14,
        totalLevelTickets: 6,
        totalViews: 48200452000,
        totalLikes: 389400,
        totalComments: 84210,
        totalSubscribersEarned: 1248500,
        totalViewersConverted: 42680,
        totalAttacks: 68420,
        totalCrits: 14350,
        totalPlaySeconds: 4820,
        sessionsCompleted: 142,
        highestSession: 4
      },
      storyboard: {
        shopLevel: 3,
        bagCapacity: 12,
        unlockedGrid,
        placedBlocks: [
          { id: 'pb-1', name: '플레이 L-미니', tier: 1, statLabel: '공격력 +1.10%', price: 800, category: 'atk', shape: [[0,0],[1,0],[1,1]], anchor: [2, 2] },
          { id: 'pb-2', name: '실버 T-코어', tier: 2, statLabel: '크리티컬 +2.45%', price: 2000, category: 'crit', shape: [[0,0],[0,1],[0,2],[1,1]], anchor: [2, 4] },
          { id: 'pb-3', name: '골드 앵글', tier: 3, statLabel: '골드 획득 +4.10%', price: 4000, category: 'gold', shape: [[0,0],[1,0],[2,0],[2,1]], anchor: [4, 2] },
          { id: 'pb-4', name: '다이아 웨이브', tier: 4, statLabel: '공격력 +6.80%', price: 8000, category: 'atk', shape: [[0,0],[0,1],[1,1],[1,2]], anchor: [4, 4] },
          { id: 'pb-5', name: '루비 마스터 큐브', tier: 5, statLabel: '올스탯 +11.40%', price: 15000, category: 'gold', shape: [[0,0],[0,1],[1,0],[1,1]], anchor: [6, 5] }
        ],
        inventoryBlocks: [
          { id: 'inv-1', name: '플레이 브릿지', tier: 1, category: 'atk', statShort: '+1.10', statLabel: '공격력 +1.10%', price: '0.8K G', sellPrice: 640, shape: [[0,0],[0,1],[1,1]] },
          { id: 'inv-2', name: '실버 레일', tier: 2, category: 'crit', statShort: '+2.45', statLabel: '크리티컬 +2.45%', price: '2K G', sellPrice: 1600, shape: [[0,0],[0,1],[0,2],[0,3]] },
          { id: 'inv-3', name: '골드 T-코어', tier: 3, category: 'crit', statShort: '+4.10', statLabel: '공속 +4.10%', price: '4K G', sellPrice: 3200, shape: [[0,0],[0,1],[0,2],[1,1]] },
          { id: 'inv-4', name: '다이아 앵글', tier: 4, category: 'atk', statShort: '+6.80', statLabel: '공격력 +6.80%', price: '8K G', sellPrice: 6400, shape: [[0,0],[1,0],[2,0],[2,1]] },
          { id: 'inv-5', name: '루비 Z-웨이브', tier: 5, category: 'gold', statShort: '+11.40', statLabel: '올스탯 +11.40%', price: '15K G', sellPrice: 12000, shape: [[0,0],[0,1],[1,1],[1,2]] }
        ],
        shopBlocks: [
          { id: 'shop-1', name: '플레이 L-앵글', tier: 1, category: 'atk', statShort: '+1.15', statLabel: '공격력 +1.15%', priceText: '0.8K G', priceVal: 800, shape: [[0,0],[1,0],[1,1]] },
          { id: 'shop-2', name: '실버 T-코어', tier: 2, category: 'crit', statShort: '+2.50', statLabel: '크리티컬 +2.50%', priceText: '2K G', priceVal: 2000, shape: [[0,0],[0,1],[0,2],[1,1]] },
          { id: 'shop-3', name: '골드 롱 레일', tier: 3, category: 'gold', statShort: '+4.20', statLabel: '골드 획득 +4.20%', priceText: '4K G', priceVal: 4000, shape: [[0,0],[0,1],[0,2],[0,3]] },
          { id: 'shop-4', name: '다이아 Z-코어', tier: 4, category: 'atk', statShort: '+6.90', statLabel: '공격력 +6.90%', priceText: '8K G', priceVal: 8000, shape: [[0,0],[0,1],[1,1],[1,2]] },
          { id: 'shop-5', name: '루비 크라운 큐브', tier: 5, category: 'gold', statShort: '+12.00', statLabel: '올스탯 +12.00%', priceText: '15K G', priceVal: 15000, shape: [[0,0],[0,1],[1,0],[1,1]] }
        ],
        synergy: { atk: 11.7, crit: 6.25, gold: 7.9, total: 25.85 }
      },
      settings: {
        bgmVolume: 70,
        sfxVolume: 85,
        displayMode: 'windowed',
        language: 'ko'
      }
    };
  }

  let state = createDefaultState();
  const listeners = new Set();

  function loadSavedState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.resources) return false;
      const base = createDefaultState();
      state = {
        ...base,
        ...parsed,
        profile: { ...base.profile, ...(parsed.profile || {}) },
        resources: { ...base.resources, ...(parsed.resources || {}) },
        session: { ...base.session, ...(parsed.session || {}) },
        upgradeLevels: { ...base.upgradeLevels, ...(parsed.upgradeLevels || {}) },
        stats: { ...base.stats, ...(parsed.stats || {}) },
        storyboard: { ...base.storyboard, ...(parsed.storyboard || {}) },
        settings: { ...base.settings, ...(parsed.settings || {}) }
      };
      return true;
    } catch (e) {
      return false;
    }
  }

  function hasSavedGame() {
    try {
      return Boolean(localStorage.getItem(STORAGE_KEY));
    } catch (e) {
      return false;
    }
  }

  function saveState() {
    try {
      state.hasStarted = true;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignore storage quota errors in private browsing
    }
  }

  function emit(event = 'change', payload = null) {
    listeners.forEach((fn) => {
      try { fn(event, payload, state); } catch (e) { console.error(e); }
    });
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function formatNumber(n) {
    const val = Math.floor(Number(n) || 0);
    return val.toLocaleString('ko-KR');
  }

  function formatCompact(n) {
    const num = Number(n) || 0;
    const abs = Math.abs(num);
    if (abs >= 1e12) return (num / 1e12).toFixed(1).replace(/\.0$/, '') + 'T';
    if (abs >= 1e9) return (num / 1e9).toFixed(1).replace(/\.0$/, '') + 'B';
    if (abs >= 1e6) return (num / 1e6).toFixed(1).replace(/\.0$/, '') + 'M';
    if (abs >= 1e3) return (num / 1e3).toFixed(1).replace(/\.0$/, '') + 'K';
    return Math.floor(num).toLocaleString('ko-KR');
  }

  function formatSubscribersKorean(n) {
    const num = Math.floor(Number(n) || 0);
    if (num >= 100000000) return `${(num / 100000000).toFixed(1).replace(/\.0$/, '')}억명`;
    if (num >= 10000) return `${(num / 10000).toFixed(1).replace(/\.0$/, '')}만명`;
    return `${num.toLocaleString('ko-KR')}명`;
  }

  function getNodeCost(node, levelOverride = null) {
    const lv = levelOverride !== null ? levelOverride : (state.upgradeLevels[node.id] || 0);
    if (lv >= node.maxLv) return 0;
    return Math.round(node.baseCost * Math.pow(node.costMult, lv));
  }

  function isNodeUnlocked(node) {
    if (!node.parents || node.parents.length === 0) return true;
    return node.parents.every((pid) => (state.upgradeLevels[pid] || 0) >= (node.unlockParentLv || 1));
  }

  function getUnreadMissionCount() {
    return state.missions.filter((m) => m.current >= m.target && !m.claimed).length;
  }

  function getCombatStats(sessionNum) {
    const lv = state.upgradeLevels;
    const syn = state.storyboard.synergy || { atk: 0, crit: 0, gold: 0, total: 0 };
    const owned = new Set(state.ownedArtifacts || []);
    const sInfo = SESSION_LEVELS[Math.max(0, Math.min(19, (sessionNum || state.session.selected) - 1))];

    const baseDamage = 1.5 + (lv.start || 1) * 1 + (lv.damage || 0) * 0.9;
    const damage = baseDamage * (1 + syn.atk / 100) * (1 + (sInfo.level - 1) * 0.25);

    const attackSpeed = 2.0 + (lv.attack_speed || 0) * 0.25; // attacks per second
    const attackRadius = 62 + (lv.attack_radius || 0) * 7;

    const critChance = Math.min(90, 8 + (lv.crit_chance || 0) * 4 + syn.crit + (owned.has('generative_ai') ? 5 : 0));
    const critMult = 1.6 + (lv.crit_mult || 0) * 0.25 + (owned.has('yellow_dollar') ? 0.05 : 0);

    let sessionLength = sInfo.baseDuration + (lv.session_time || 0) * 1.5;
    if (owned.has('power_bank')) sessionLength *= 1.05;

    const killTimeRegen = (lv.kill_regen || 0) * 0.06;
    const resourceMult = sInfo.dropMult * (1 + (lv.growth_boost || 0) * 0.12) * (1 + syn.gold / 100);
    const subBonusMult = 1 + (lv.sub_unlock || 0) * 0.15;
    const mcpMult = 1 + (lv.mcp_gain || 0) * 0.15;
    const chainChance = (lv.chain_kill || 0) * 6;
    const bombLevel = lv.sub_bomb || 0;
    const startSpawn = sInfo.startSpawn + (lv.spawn_count || 0) * 2 + (owned.has('editing_subscription') ? 5 : 0);

    return {
      session: sInfo,
      damage,
      attackSpeed,
      attackRadius,
      critChance,
      critMult,
      sessionLength,
      killTimeRegen,
      resourceMult,
      subBonusMult,
      mcpMult,
      chainChance,
      bombLevel,
      startSpawn,
      hasEnergyDrink: owned.has('energy_drink'),
      hasLuckyCat: owned.has('lucky_cat'),
      hasAddictiveBgm: owned.has('addictive_bgm')
    };
  }

  function showToast(message, tone = 'default') {
    let container = document.getElementById('cozy-toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'cozy-toast-container';
      container.className = 'fixed top-20 left-1/2 -translate-x-1/2 z-[300] flex flex-col items-center gap-2 pointer-events-none';
      document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    const bgClass =
      tone === 'coral' ? 'bg-[#E76F51] text-white border-[#BA4F36]' :
      tone === 'gold' ? 'bg-[#E9C46A] text-[#2C2523] border-[#C49F3D]' :
      tone === 'teal' ? 'bg-[#588157] text-white border-[#3E5C3E]' :
      'bg-[#2C2523] text-[#FFFCF8] border-[#4A3F3A]';
    toast.className = `cozy-toast px-4 py-2 rounded-xl border-2 text-xs font-extrabold shadow-xl whitespace-nowrap ${bgClass}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.transition = 'opacity 0.25s ease';
      toast.style.opacity = '0';
      setTimeout(() => toast.remove(), 260);
    }, 2200);
  }

  function recordSessionResult(result) {
    const s = result.session || state.session.selected;
    const views = Math.max(0, Math.round(result.views || 0));
    const likes = Math.max(0, Math.round(result.likes || 0));
    const comments = Math.max(0, Math.round(result.comments || 0));
    const subs = Math.max(0, Math.round(result.subs || 0));
    const goldEarned = Math.max(0, Math.round(result.goldEarned || 0));
    const mcpEarned = Math.max(0, Math.round(result.mcpEarned || 0));
    const kills = Math.max(0, Math.round(result.kills || 0));
    const subKills = Math.max(0, Math.round(result.subKills || 0));
    const attacks = Math.max(0, Math.round(result.attacks || 0));
    const crits = Math.max(0, Math.round(result.crits || 0));
    const durationSec = Math.max(1, Math.round(result.durationSec || 20));
    const rerollDropped = result.rerollDropped || 0;
    const levelTicketDropped = result.levelTicketDropped || 0;

    state.resources.gold += goldEarned;
    state.resources.mcp += mcpEarned;
    state.resources.subscribers += subs;
    state.resources.rerollTickets += rerollDropped;
    state.resources.levelTickets += levelTicketDropped;

    state.stats.totalGoldEarned += goldEarned;
    state.stats.totalMcpEarned += mcpEarned;
    state.stats.totalRerollTickets += rerollDropped;
    state.stats.totalLevelTickets += levelTicketDropped;
    state.stats.totalViews += views;
    state.stats.totalLikes += likes;
    state.stats.totalComments += comments;
    state.stats.totalSubscribersEarned += subs;
    state.stats.totalViewersConverted += kills;
    state.stats.totalAttacks += attacks;
    state.stats.totalCrits += crits;
    state.stats.totalPlaySeconds += durationSec;
    state.stats.sessionsCompleted += 1;
    state.totalVideoCount += 1;

    if (s > state.session.highestCleared) {
      state.session.highestCleared = s;
    }
    if (s > state.stats.highestSession) {
      state.stats.highestSession = s;
    }

    // Update Missions progress
    state.missions.forEach((m) => {
      if (m.claimed) return;
      if (m.type === 'sub_kills') m.current = Math.min(m.target, m.current + subKills);
      if (m.type === 'likes') m.current = Math.min(m.target, m.current + likes);
      if (m.type === 'session_kills') m.current = Math.min(m.target, Math.max(m.current, kills));
      if (m.type === 'crits') m.current = Math.min(m.target, m.current + crits);
    });

    // Add newly uploaded video to Channel Home history
    const mins = String(Math.floor(durationSec / 60)).padStart(2, '0');
    const secs = String(durationSec % 60).padStart(2, '0');
    const region = window.TopCreatorMapData
      ? window.TopCreatorMapData.getCameraForSession(s).regionLabel
      : `Session ${s}`;
    const themes = ['studio-dark', 'arcade-teal', 'retro-desk', 'sunset-wave'];
    const colors = ['#E76F51', '#4A90E2', '#588157', '#D5A049'];
    state.videos.unshift({
      id: 'vid-' + Date.now(),
      session: s,
      title: `【Session ${s}】 ${region} 라이브 업로드 대성공! (${kills}명 전환)`,
      featuredTitle: `【Session ${s}】 ${region} 하이라이트`,
      duration: `${mins}:${secs}`,
      cleared: true,
      badgeColor: colors[s % colors.length],
      thumbTheme: themes[s % themes.length],
      views,
      likes,
      subs,
      comments,
      cardViews: views,
      cardLikes: likes,
      cardSubs: subs,
      cardComments: comments
    });
    if (state.videos.length > 12) state.videos.length = 12;

    // Auto advance selected session by +1 up to 20 so players naturally experience the world map zooming out!
    if (state.session.selected < 20) {
      state.session.selected += 1;
    }

    saveState();
    emit('sessionComplete', result);
    emit('change', 'sessionComplete');
  }

  window.TopCreatorState = {
    ARTIFACTS,
    UPGRADE_NODES,
    SESSION_LEVELS,
    get state() { return state; },
    createDefaultState,
    hasSavedGame,
    loadSavedGame() {
      const ok = loadSavedState();
      emit('load', ok);
      emit('change', 'load');
      return ok;
    },
    startNewGame() {
      state = createDefaultState();
      state.hasStarted = true;
      saveState();
      emit('newGame');
      emit('change', 'newGame');
    },
    resetSave() {
      try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
      state = createDefaultState();
      emit('reset');
      emit('change', 'reset');
    },
    save: saveState,
    subscribe,
    emit,
    formatNumber,
    formatCompact,
    formatSubscribersKorean,
    getNodeCost,
    isNodeUnlocked,
    getUnreadMissionCount,
    getCombatStats,
    recordSessionResult,
    showToast
  };
})();
