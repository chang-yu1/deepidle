window.MODEL_CATALOG = {
  deepseek: [
    {
      id: "deepseek-r1",
      name: "DeepSeek-R1",
      short: "R1",
      tagZh: "深度推理",
      tagEn: "Reasoning",
      descZh: "完整思维链深度推演，擅长复杂架构与数学逻辑",
      descEn: "Full chain-of-thought reasoning for architecture & math",
      thinkVerbZh: "正在深度思考",
      thinkVerbEn: "Deep Thinking",
      doneVerbZh: "已完成深度思考",
      doneVerbEn: "Reasoned for",
      tps: [42, 66]
    },
    {
      id: "deepseek-v3.2",
      name: "DeepSeek-V3.2",
      short: "V3.2",
      tagZh: "通用旗舰",
      tagEn: "Flagship",
      descZh: "均衡多代理协同与工具调用，全场景主力模型",
      descEn: "Balanced multi-agent orchestration and tool execution",
      thinkVerbZh: "正在推理规划",
      thinkVerbEn: "Reasoning",
      doneVerbZh: "已完成推理",
      doneVerbEn: "Thought for",
      tps: [68, 96]
    },
    {
      id: "deepseek-v3-fast",
      name: "DeepSeek-V3-Fast",
      short: "V3-Fast",
      tagZh: "极速轻量",
      tagEn: "Fast",
      descZh: "高吞吐极速响应，适合快速迭代与高频子任务",
      descEn: "High-throughput rapid execution for iterative workflows",
      thinkVerbZh: "正在快速分析",
      thinkVerbEn: "Fast Thinking",
      doneVerbZh: "已完成快速思考",
      doneVerbEn: "Analyzed in",
      tps: [112, 148]
    }
  ],
  gpt: [
    {
      id: "gpt-5.2-pro",
      name: "GPT-5.2 Pro",
      short: "5.2 Pro",
      tagZh: "深度研究",
      tagEn: "Deep Research",
      descZh: "旗舰长程规划与多代理验证，适合复杂综合交付",
      descEn: "Flagship long-horizon planning & multi-agent verification",
      thinkVerbZh: "正在深度推理",
      thinkVerbEn: "Deep Reasoning",
      doneVerbZh: "已完成深度推理",
      doneVerbEn: "Reasoned for",
      tps: [48, 72]
    },
    {
      id: "o3-pro",
      name: "o3-pro",
      short: "o3-pro",
      tagZh: "极限推理",
      tagEn: "Max Reasoning",
      descZh: "高算力深度验证，专注系统工程、算法与科研论证",
      descEn: "High-compute verification for systems, algorithms & science",
      thinkVerbZh: "正在高强度推理",
      thinkVerbEn: "Extended Reasoning",
      doneVerbZh: "已完成高强度推理",
      doneVerbEn: "Reasoned for",
      tps: [30, 50]
    },
    {
      id: "gpt-5",
      name: "GPT-5",
      short: "GPT-5",
      tagZh: "全能主力",
      tagEn: "Flagship",
      descZh: "兼顾速度与深度的全能模型，适合日常研发与商业方案",
      descEn: "Versatile flagship balancing speed, coding, and strategy",
      thinkVerbZh: "正在分析思考",
      thinkVerbEn: "Thinking",
      doneVerbZh: "已完成思考",
      doneVerbEn: "Thought for",
      tps: [74, 106]
    },
    {
      id: "o4-mini-high",
      name: "o4-mini-high",
      short: "o4-mini",
      tagZh: "高频代码",
      tagEn: "Fast Coding",
      descZh: "极速代码与 SQL 推演，高性价比敏捷推理",
      descEn: "Rapid code & SQL reasoning with high token throughput",
      thinkVerbZh: "正在高速推理",
      thinkVerbEn: "Fast Reasoning",
      doneVerbZh: "已完成高速推理",
      doneVerbEn: "Reasoned for",
      tps: [118, 158]
    }
  ],
  claude: [
    {
      id: "claude-opus-4.5",
      name: "Claude Opus 4.5",
      short: "Opus 4.5",
      tagZh: "旗舰深度",
      tagEn: "Flagship",
      descZh: "最强扩展思考（Extended Thinking）与复杂代理编排",
      descEn: "Deepest Extended Thinking & autonomous agent synthesis",
      thinkVerbZh: "正在扩展思考",
      thinkVerbEn: "Extended Thinking",
      doneVerbZh: "已完成扩展思考",
      doneVerbEn: "Thought for",
      tps: [36, 58]
    },
    {
      id: "claude-sonnet-4.5",
      name: "Claude Sonnet 4.5",
      short: "Sonnet 4.5",
      tagZh: "编程主力",
      tagEn: "Best for Code",
      descZh: "架构设计与工程编码黄金平衡，响应流畅利落",
      descEn: "Ideal balance of intelligence and speed for engineering",
      thinkVerbZh: "正在扩展思考",
      thinkVerbEn: "Extended Thinking",
      doneVerbZh: "已完成思考",
      doneVerbEn: "Thought for",
      tps: [68, 98]
    },
    {
      id: "claude-haiku-4.5",
      name: "Claude Haiku 4.5",
      short: "Haiku 4.5",
      tagZh: "极速轻巧",
      tagEn: "Fast & Light",
      descZh: "毫秒级起手与高吞吐拆解，适合轻量快速推演",
      descEn: "Near-instant structured breakdown & high throughput",
      thinkVerbZh: "正在快速思考",
      thinkVerbEn: "Thinking",
      doneVerbZh: "已完成快速思考",
      doneVerbEn: "Thought for",
      tps: [122, 162]
    }
  ]
};

const supervisorLabels = {
  hudTitle: ["子代理运行控制台", "Sub-agent Control Console"],
  telemetry: ["运行态势", "Runtime Telemetry"], context: ["上下文负载", "Context Load"],
  drift: ["偏航风险", "Semantic Drift"], cruise: ["安全巡航", "Safe Cruise"],
  overclock: ["并行推理加速", "Speculative Burst"], routingTitle: ["引擎路由与配额", "Routing & Quota"],
  credits: ["可用算力预算", "Compute Budget"], rank: ["架构师职级", "Architect Rank"],
  points: ["蒸馏点", "Distill Points"], demo: ["快速体验全部路由", "Preview All Routes"],
  audio: ["操作反馈音", "Action Audio"], boost: ["倾注算力", "Allocate Compute"],
  resolve: ["恢复节点", "Resolve Exception"], review: ["调派复核", "Invoke Reviewer"],
  idle: ["待命", "Standby"], working: ["推理中", "Running"], throttle: ["限流重试", "Rate-limit Retry"],
  expansion: ["上下文膨胀", "Context Expansion"], timeout: ["工具超时", "Tool Timeout"],
  steerHint: ["注入运行约束…", "Steer the running task…"], steer: ["用户补充约束", "Steering Note"],
  latency: ["优先低延迟", "Prioritize Low Latency"], compress: ["压缩上下文", "Compress Context"],
  validate: ["加强边界校验", "Deepen Validation"], applied: ["约束已并入当前执行计划", "Constraint folded into the execution plan"],
  rollback: ["检测到语义漂移，已回滚最近检查点并恢复安全巡航。", "Semantic drift detected. Restored the last checkpoint and resumed safe cruise."],
  recovered: ["恢复正常路由", "Restored normal routing"], automatic: ["安全策略自动确认", "Confirmed by safe policy"],
  approved: ["已确认", "Approved"], audit: ["审批及人工纠偏摘要", "Approval & Steering Summary"],
  delivery: ["交付核验", "Delivery Review"], quality: ["核验评分", "Verification Score"],
  depth: ["启用扩展核验，记录分支依据与回滚检查。", "Extended verification captured decision evidence and rollback checks."],
  standard: ["已执行标准核验。", "Standard verification completed."],
  summary: ["本轮预算与蒸馏已结算", "Compute and distillation settled"],
  updated: ["引擎版本更新：已开放新的路由能力", "Engine update: new routing capabilities available"],
  cache: ["KV Cache 优化", "KV Cache Optimization"], routing: ["双代理并发编排", "Dual-agent Routing"],
  recovery: ["异常自愈策略", "Automatic Recovery"], distill: ["报告深度蒸馏", "Report Distillation"],
  max: ["已达配额上限", "At Capacity"], advanced: ["扩展推理档", "Extended Reasoning Tier"],
  tool: ["Tool Call 权限审批", "Tool Call Authorization"],
  toolDesc: ["使用当前索引降低工具权限，或申请本轮只读查询以补齐覆盖。", "Keep tool scope narrow with the current index, or authorize a read-only lookup for broader coverage."],
  toolA: ["使用现有索引", "Use Current Index"], toolB: ["允许只读查询", "Allow Read-only Lookup"],
  contextTitle: ["Context 压缩策略", "Context Compaction Policy"],
  contextDesc: ["保留摘要释放窗口，或保留完整轨迹以支持复核。", "Summarize to free the window, or keep all traces for review."],
  contextA: ["保留关键摘要", "Keep Key Summaries"], contextB: ["保留完整轨迹", "Keep Full Trace"],
  checkpoint: ["执行检查点审批", "Execution Checkpoint"],
  checkpointDesc: ["重放最近检查点控制偏航，或继续当前分支优先交付。", "Replay the last checkpoint to reduce drift, or continue the current branch for faster delivery."],
  checkpointA: ["重放检查点", "Replay Checkpoint"], checkpointB: ["继续执行", "Continue Branch"],
  handoff: ["交付核验配额", "Delivery Validation Quota"],
  handoffDesc: ["保留标准复核，或分配更多推理窗口覆盖边界。", "Keep standard review or assign more context to check edge cases."],
  handoffA: ["标准复核", "Standard Review"], handoffB: ["扩展边界检查", "Extended Checks"]
};
window.I18N = {
  zh: {
    brandDeepSeek: "DeepSeek",
    brandGpt: "ChatGPT",
    brandClaude: "Claude",
    taskLabel: "任务指令",
    startRun: "启动推演",
    scenarioLabel: "或从示例任务开始",
    runtimeLabel: "多子代理长程推演 · 默认每轮 30–45 分钟 · 双击 Esc / Ctrl+Shift+Q 退出全屏",
    historyLabel: "查看任务历史",
    historyExamples: "内置示例",
    historyPinned: "置顶任务",
    historyActions: "任务操作",
    historyRename: "重命名",
    historyPin: "置顶",
    historyUnpin: "取消置顶",
    historyDelete: "删除",
    historyCancel: "取消",
    historySave: "保存",
    historyTitle: "任务名称",
    historyDeleteTitle: "删除任务？",
    historyDeleteMessage: "这条任务及其本地记录将被删除。",
    historyDeleteRunning: "这条任务仍在运行。删除会结束本轮推演，并移除本地记录。",
    historyEmptyTitle: "新任务",
    langToggle: "EN",
    modeDeepThink: "深度思考",
    modeSearch: "智能搜索",
    modeAgents: "多子代理",
    newChat: "开启新对话",
    profileName: "架构师 · 在线",
    hudTitle: "多子代理拓扑 · 赛博监工",
    topologyTitle: "实时协作拓扑",
    pacingTitle: "本轮节奏（30–45 分钟）",
    elapsedLabel: "已运行",
    remainingLabel: "预计剩余",
    tokensLabel: "本轮 Tokens",
    tpsLabel: "吞吐速率",
    speedLabel: "演示倍率",
    achievementsTitle: "赛博监工成就",
    roundsUnit: "轮完成",
    abortBtn: "提前结束本轮",
    shortcutHint: "全屏展示：F11 / Ctrl+Shift+F · 快捷退出全屏：双击 Esc 或 Ctrl+Shift+Q",
    disclaimer: "内容由 AI 深度推演生成，请仔细甄别 · Ctrl+Shift+H 打开拓扑面板 · Ctrl+Shift+Q 退出全屏",
    landingPlaceholder: "输入任意深度任务并按 Enter，开启 30–45 分钟思考与多子代理协作…",
    wsPlaceholder: "发送下一条深度任务指令，按 Enter 开启新一轮推演…",
    wsPlaceholderLocked: "当前深度推演进行中，完成后可输入下一轮任务…",
    statusReady: "就绪 · 等待指令",
    statusRunning: "推演中 · 剩余",
    statusDone: "本轮已完成 · 可输入新任务",
    runningBannerPrefix: "多子代理深度推演中 · 预计剩余",
    thinkingActive: "正在深度思考",
    thinkingDone: "已深度思考",
    historyToday: "今天",
    historyWeek: "7 天内",
    historyMonth: "30 天内",
    toastFullscreenOn: "已进入全屏展示 · 双击 Esc 或按 Ctrl+Shift+Q 退出",
    toastFullscreenOff: "已退出全屏展示",
    toastRoundFinished: "🎉 本轮深度推演已完成！可输入新指令开启下一轮。",
    toastCopied: "已复制内容到剪贴板",
    toastSpeed: "已切换推演倍率：",
    toastModel: "已切换模型：",
    modelMenuTitle: "选择推理模型",
    copyBtn: "复制",
    brands: {
      deepseek: {
        name: "deepseek",
        modelBadge: "DeepSeek-R1",
        title: "DeepSeek · 探索未至之境",
        hero: "探索未至之境",
        announcement: "DeepSeek-R1 / V3.2 · 多子代理深度推理引擎已就绪",
        description: "输入复杂架构、业务或科研任务，实时观摩深度思维链与多子代理协作全流程。"
      },
      gpt: {
        name: "ChatGPT",
        modelBadge: "GPT-5.2 Pro",
        title: "ChatGPT · GPT-5.2 Pro",
        hero: "有什么可以帮你的？",
        announcement: "GPT-5.2 Pro / o3-pro · Deep Research 长程自主规划已开启",
        description: "面向复杂工程与商业决策的深度研究工作台，全自动完成调研、审批与交付报告。"
      },
      claude: {
        name: "Claude",
        modelBadge: "Opus 4.5",
        title: "Claude · Opus 4.5",
        hero: "今天想从哪里开始？",
        announcement: "Claude Opus 4.5 / Sonnet 4.5 · Extended Thinking 扩展思考与代理编排",
        description: "沉静而深邃的长程推演体验，从思路拆解、子代理执行到结构化报告一气呵成。"
      }
    },
    quickPrompts: [
      { icon: "⚡", label: "重构高并发微服务网关架构", prompt: "帮我设计一套支持 12 万 QPS 的高并发微服务网关重构方案，并输出核心限流代码与压测报告" },
      { icon: "📊", label: "Q4 市场增长战略与 ROI 分析", prompt: "请帮我做一份 SaaS 产品 Q4 市场增长战略规划与渠道 ROI 深度测算模型" },
      { icon: "🧪", label: "SQL 营收与未税单价核算", prompt: "分析过去四个季度的订单明细与未税单价波动，给出多维 SQL 校验脚本和异常归因" },
      { icon: "📑", label: "大模型推理加速论文综述", prompt: "撰写一份关于大语言模型推理加速（KV Cache 压缩与投机采样）的前沿论文综述与实验对比" }
    ],
    achievements: [
      { id: "first_run", icon: "🚀", name: "初入摸鱼境", desc: "启动首次 AI 深度推演" },
      { id: "all_brands", icon: "🎨", name: "三巨头切换大师", desc: "体验 DeepSeek、ChatGPT、Claude 全部主题" },
      { id: "bilingual", icon: "🌐", name: "双语国际范", desc: "完成一次中英文界面切换" },
      { id: "approver", icon: "👑", name: "审批大老板", desc: "手动批准一次子代理决策" },
      { id: "fullscreen", icon: "🖥️", name: "全屏隐身者", desc: "进入全屏沉浸展示模式" },
      { id: "tokens_100k", icon: "⚡", name: "十万 Token 监工", desc: "累计推演超过 100,000 Tokens" },
      { id: "completed_round", icon: "🏆", name: "圆满交付", desc: "完整走完一轮并生成最终报告" }
    ]
  },
  en: {
    brandDeepSeek: "DeepSeek",
    brandGpt: "ChatGPT",
    brandClaude: "Claude",
    taskLabel: "Task prompt",
    startRun: "Launch Run",
    scenarioLabel: "Or start with a flagship scenario",
    runtimeLabel: "Autonomous multi-agent run · 30–45 min per cycle · Double Esc / Ctrl+Shift+Q to exit fullscreen",
    historyLabel: "Task history",
    historyExamples: "Built-in examples",
    historyPinned: "Pinned tasks",
    historyActions: "Task actions",
    historyRename: "Rename",
    historyPin: "Pin",
    historyUnpin: "Unpin",
    historyDelete: "Delete",
    historyCancel: "Cancel",
    historySave: "Save",
    historyTitle: "Task name",
    historyDeleteTitle: "Delete task?",
    historyDeleteMessage: "This task and its local history will be deleted.",
    historyDeleteRunning: "This task is still running. Deleting it will stop the run and remove its local history.",
    historyEmptyTitle: "New task",
    langToggle: "中文",
    modeDeepThink: "DeepThink",
    modeSearch: "Web Search",
    modeAgents: "Sub-Agents",
    newChat: "New Chat",
    profileName: "Staff Engineer · Online",
    hudTitle: "Sub-Agent Topology · HUD",
    topologyTitle: "Live Agent Graph",
    pacingTitle: "Cycle Pacing (30–45 min)",
    elapsedLabel: "Elapsed",
    remainingLabel: "Remaining",
    tokensLabel: "Run Tokens",
    tpsLabel: "Throughput",
    speedLabel: "Sim Speed",
    achievementsTitle: "Cyber-Supervisor Badges",
    roundsUnit: "runs done",
    abortBtn: "Finish Now",
    shortcutHint: "Fullscreen: F11 / Ctrl+Shift+F · Quick Exit: Double Esc or Ctrl+Shift+Q",
    disclaimer: "AI deep reasoning simulation · Ctrl+Shift+H for topology HUD · Ctrl+Shift+Q to exit fullscreen",
    landingPlaceholder: "Enter any complex task and press Enter to start a 30–45 min deep reasoning run…",
    wsPlaceholder: "Send your next deep task prompt and press Enter…",
    wsPlaceholderLocked: "Deep multi-agent run in progress. Input unlocks upon completion…",
    statusReady: "Ready · Awaiting prompt",
    statusRunning: "Running · ETA",
    statusDone: "Completed · Ready for next prompt",
    runningBannerPrefix: "Multi-agent execution in progress · ETA",
    thinkingActive: "Deep Thinking",
    thinkingDone: "Thought for",
    historyToday: "Today",
    historyWeek: "Previous 7 Days",
    historyMonth: "Previous 30 Days",
    toastFullscreenOn: "Entered Fullscreen · Double Esc or Ctrl+Shift+Q to exit",
    toastFullscreenOff: "Exited Fullscreen",
    toastRoundFinished: "🎉 Deep reasoning run completed! Enter a new prompt to run again.",
    toastCopied: "Copied to clipboard",
    toastSpeed: "Simulation speed set to ",
    toastModel: "Switched model to ",
    modelMenuTitle: "Select Model",
    copyBtn: "Copy",
    brands: {
      deepseek: {
        name: "deepseek",
        modelBadge: "DeepSeek-R1",
        title: "DeepSeek · Into the Unknown",
        hero: "Into the Unknown",
        announcement: "DeepSeek-R1 / V3.2 · Multi-Agent Deep Reasoning Engine Ready",
        description: "Submit complex engineering, strategy, or research goals and watch multi-agent reasoning unfold."
      },
      gpt: {
        name: "ChatGPT",
        modelBadge: "GPT-5.2 Pro",
        title: "ChatGPT · GPT-5.2 Pro",
        hero: "What can I help with?",
        announcement: "GPT-5.2 Pro / o3-pro · Deep Research Multi-Agent Orchestration Active",
        description: "Long-horizon research workspace moving seamlessly from discovery and approvals to verified reports."
      },
      claude: {
        name: "Claude",
        modelBadge: "Opus 4.5",
        title: "Claude · Opus 4.5",
        hero: "Where should we begin?",
        announcement: "Claude Opus 4.5 / Sonnet 4.5 · Extended Thinking & Collaborative Sub-Agents",
        description: "Calm, high-clarity extended thinking from structured analysis and sub-agent execution to final synthesis."
      }
    },
    quickPrompts: [
      { icon: "⚡", label: "High-QPS API Gateway Refactor", prompt: "Design a 120k QPS microservice API gateway architecture with rate-limiting code and load test plan" },
      { icon: "📊", label: "Q4 SaaS Growth & ROI Model", prompt: "Build a comprehensive Q4 SaaS growth strategy and channel ROI forecast model" },
      { icon: "🧪", label: "SQL Revenue & Margin Audit", prompt: "Audit quarterly order margins with multi-dimensional SQL reconciliation scripts and anomaly root cause" },
      { icon: "📑", label: "LLM Inference Acceleration Survey", prompt: "Write a technical literature survey on LLM inference acceleration (KV-Cache compression & speculative decoding)" }
    ],
    achievements: [
      { id: "first_run", icon: "🚀", name: "First Deep Idle", desc: "Launch your first AI deep simulation" },
      { id: "all_brands", icon: "🎨", name: "Big-Three Maestro", desc: "Try DeepSeek, ChatGPT & Claude themes" },
      { id: "bilingual", icon: "🌐", name: "Global Operator", desc: "Switch between Chinese and English UI" },
      { id: "approver", icon: "👑", name: "Executive Approver", desc: "Manually approve a sub-agent prompt" },
      { id: "fullscreen", icon: "🖥️", name: "Stealth Fullscreen", desc: "Enter immersive fullscreen display" },
      { id: "tokens_100k", icon: "⚡", name: "100k Token Overseer", desc: "Simulate over 100,000 total tokens" },
      { id: "completed_round", icon: "🏆", name: "Mission Delivered", desc: "Complete a full cycle and report" }
    ]
  }
};

Object.entries(supervisorLabels).forEach(([key, [zh, en]]) => {
  (window.I18N.zh.supervisor ||= {})[key] = zh;
  (window.I18N.en.supervisor ||= {})[key] = en;
});
window.I18N.zh.hudTitle = supervisorLabels.hudTitle[0];
window.I18N.en.hudTitle = supervisorLabels.hudTitle[1];

Object.assign(window.I18N.zh, {
  aboutLabel: "关于",
  aboutTitle: "关于 DeepIdle",
  aboutClose: "关闭",
  creditsTitle: "素材来源与致谢",
  creditsText: "DeepIdle 的部分角色剪影取自 Nyankomint 的作品，在本项目中以 WebP 格式用于角色展示。感谢 Nyankomint 创作并分享这些素材。",
  creditsLicense: "上游角色剪影采用",
  creditsDetails: "上游授权与署名说明"
});
Object.assign(window.I18N.en, {
  aboutLabel: "About",
  aboutTitle: "About DeepIdle",
  aboutClose: "Close",
  creditsTitle: "Asset Credits",
  creditsText: "Some character silhouettes in DeepIdle come from Nyankomint’s project and are used as WebP assets. Thank you, Nyankomint, for creating and sharing them.",
  creditsLicense: "The upstream character silhouettes are licensed under",
  creditsDetails: "Upstream credits and licensing"
});


Object.assign(window.I18N.zh, {
  trace: {
    phases: ["解析任务", "梳理依据", "比较路径", "推演方案", "检查交付"],
    done: "已整合推演记录", question: "先确认关键取舍。", constraints: "提取到需要核对的量化条件 · ", required: "请先输入任务，或选择下方示例。",
    compare: (a, b) => `分别评估「${a}」与「${b}」的代价，保留可回退的路径。`,
    route: (tag, title) => `接下来交给 ${tag} 处理「${title}」。`,
    wrap: "将采用的方案与补充约束逐项核对，整理交付摘要。"
  },
  echoName: "小弦", echoPlay: "找小弦玩",
  echo: {
    close: "收起小弦", pet: "摸摸小弦", greeting: "摸摸我的头，或一起接住星星！",
    running: "这轮推演我陪你等。来玩一局？", round: "一起跑完一轮啦！星光 +3",
    talk: ["喵！这一颗送给你。", "再靠近一点，听见呼噜声了吗？", "我记得上次的星光，你呢？", "碰爪！下一局一起破纪录。"],
    catch: "接住流星", memory: "星图回声", catchHint: "星星进入亮区时点击，越靠近中心得分越高。", memoryHint: "记住亮起的顺序，再依次点亮星星。",
    play: "开始", again: "再玩一局", back: "返回", best: "最高", points: "分", stars: "星光", record: "新纪录！", end: "本局结束",
    hit: "接住", space: "空格", perfect: "正中！", good: "接到了！", miss: "差一点，再试一次。", combo: "连击",
    watch: "看我点亮星图…", repeat: "轮到你了，按顺序点击或按 1–4。", replay: "重看一次", retry: "别急，再看一遍。", wrong: "这次的顺序是", clear: "全部点亮！", next: "记得真准，再加一颗！", stage: "关卡",
    sky: "星空", skies: ["初晴", "极光", "暮樱", "星河"], unlock: n => `再收集 ${n} 点星光解锁`, unlocked: "已解锁", choose: "切换星空",
    continue: "继续", paused: "已暂停，等你回来。", reward: "轻触头像每天可领 1 点星光"
  }
});

Object.assign(window.I18N.en, {
  trace: {
    phases: ["Parsing task", "Gathering context", "Weighing options", "Testing the plan", "Reviewing output"],
    done: "Trace complete", question: "First decision to resolve — ", constraints: "Quantitative constraints to check · ", required: "Enter a task or choose a scenario below.",
    compare: (a, b) => `Weigh “${a}” against “${b}” and identify a way to reverse the choice.`,
    route: (tag, title) => `Hand off “${title}” to ${tag}.`,
    wrap: "Check the selected approach against the added constraints and prepare the handoff."
  },
  echoName: "Echo", echoPlay: "Play with Echo",
  echo: {
    close: "Hide Echo", pet: "Pet Echo", greeting: "Pat my head or catch some stars with me!",
    running: "I’ll keep you company. One quick game?", round: "We finished a run! +3 starlight",
    talk: ["Meow! This one’s yours.", "Come closer. Can you hear me purr?", "I remember that constellation. Do you?", "High five! Let’s beat our best."],
    catch: "Star Catch", memory: "Star Echo", catchHint: "Tap when the star enters the glow. Aim for the center.", memoryHint: "Watch the lights, then repeat the sequence.",
    play: "Play", again: "Play again", back: "Back", best: "Best", points: "pts", stars: "Starlight", record: "New best!", end: "Round over",
    hit: "Catch", space: "Space", perfect: "Perfect!", good: "Caught it!", miss: "So close. Try again!", combo: "in a row",
    watch: "Watch the lights…", repeat: "Your turn. Tap in order or press 1–4.", replay: "Replay once", retry: "Let’s watch it again.", wrong: "The pattern was", clear: "All lit up!", next: "Spot on! One more star.", stage: "Stage",
    sky: "Sky", skies: ["Clear", "Aurora", "Sakura", "Galaxy"], unlock: n => `${n} more starlight to unlock`, unlocked: "Unlocked", choose: "Change sky",
    continue: "Resume", paused: "Paused until you’re back.", reward: "Pat Echo for 1 starlight each day"
  }
});

window.I18N.zh.walker = {
  name:"小弦 · 点击互动，拖动搬家", hello:"戳我一下！", drag:"飞起来啦～", follow:"跟着我", roam:"自由散步", stay:"原地休息", hide:"收起", games:"小游戏", toss:"扔星星", aim:"点空白处放星星", got:"接住啦！", show:"叫小弦出来", sleep:"Zzz…", pat:"喵～", chase:"等我一下！"
};
window.I18N.en.walker = {
  name:"Echo · Tap to interact, drag to move", hello:"Tap me!", drag:"Wheee!", follow:"Follow me", roam:"Wander", stay:"Stay here", hide:"Hide", games:"Games", toss:"Toss a star", aim:"Tap an empty spot", got:"Got it!", show:"Call Echo", sleep:"Zzz…", pat:"Meow!", chase:"Wait for me!"
};
