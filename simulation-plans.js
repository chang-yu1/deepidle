window.SIMULATION_PLANS = (() => {
  // Each locale supplies the title, discovery and design steps, decision, two execution branches, and acceptance check.
  const plans = [
    ["gateway", "engineering",
      ["网关限流与压测", "按租户和接口统计突发流量，拆开平均负载与峰值", "建立延迟预算和限流容错边界", "优先保障低延迟还是跨节点配额一致性？", ["本地令牌桶", "配置本地令牌桶与批量配额同步，记录节点间偏差"], ["中心配额", "配置中心配额检查与超时降级，记录跨节点往返开销"], "对比突刺流量下的 P99、429 比例和配额偏差"],
      ["Gateway rate limits", "Profile bursts by tenant and route", "Set latency and quota failure budgets", "Prioritize low latency or cross-node quota consistency?", ["Local token buckets", "Configure local buckets and batch quota sync, then log node drift"], ["Central quota", "Configure centralized checks and timeout fallback, then log round-trip cost"], "Compare P99, 429 rate and quota drift under bursts"]],
    ["migration", "engineering",
      ["服务迁移与回滚", "标注写入方、读依赖和不可逆数据变更", "绘制双写、切流与回滚顺序", "按流量比例灰度，还是先迁移一组完整租户？", ["按流量灰度", "从一小部分流量开始，逐档检查新旧响应差异"], ["按租户试迁", "选一个低风险租户，回放完整请求并核对读写一致性"], "演练回滚窗口以及重复写入的恢复"],
      ["Service migration", "Map writers, readers and irreversible data changes", "Sequence dual writes, traffic migration and rollback", "Canary by traffic share or migrate one whole tenant first?", ["Traffic canary", "Start with a small traffic slice and compare old and new responses at each step"], ["Tenant pilot", "Replay a low-risk tenant's full request set and reconcile reads and writes"], "Rehearse the rollback window and duplicate-write recovery"]],
    ["latency", "engineering",
      ["尾延迟排查", "沿链路分离排队、锁等待和外部 I/O", "为热点请求建立可复现基线", "先隔离热点，还是先缩短下游超时？", ["隔离热点", "给热点请求分配独立并发池，观察队列是否收敛"], ["缩短超时", "压缩下游超时并设置重试预算，观察失败率与尾延迟"], "用慢请求重放验证 P95、P99 与错误预算"],
      ["Tail-latency diagnosis", "Separate queueing, lock waits and external I/O along the trace", "Create a reproducible baseline for hot requests", "Isolate hot requests first or shorten downstream timeouts?", ["Isolate hotspots", "Assign hot traffic a dedicated pool and observe queue convergence"], ["Shorten timeouts", "Tighten downstream timeouts with a retry budget and monitor errors and tail latency"], "Replay slow requests and verify P95, P99 and error budgets"]],
    ["interface", "engineering",
      ["接口兼容升级", "列出旧客户端使用的字段、状态码和默认值", "划分可兼容新增项与需要协商的契约变更", "并行提供新接口，还是在网关层适配旧客户端？", ["并行版本", "为新旧接口建立独立版本并保留明确的弃用窗口"], ["网关适配", "在边界转换旧字段与状态码，添加契约对照用例"], "用旧客户端同一组请求检查响应与错误语义"],
      ["API compatibility", "Inventory fields, status codes and defaults used by older clients", "Separate additive updates from breaking contract changes", "Publish parallel versions or adapt old clients at the gateway?", ["Parallel versions", "Keep separate API versions with a clear deprecation window"], ["Gateway adapter", "Translate legacy fields and statuses at the boundary and add contract fixtures"], "Run the same requests against old clients to verify responses and error semantics"]],
    ["acquisition", "business",
      ["获客渠道与预算", "按渠道拆分获客费用、线索质量和回收周期", "剔除重复归因，建立可比较的投入产出基线", "将预算向已验证渠道集中，还是留出新增渠道探索额度？", ["集中已验证渠道", "分批增加高效渠道预算，每批重新测量边际成本"], ["探索新渠道", "对新渠道设置试投上限和止损条件，保留对照组"], "比较增量获客成本、回收期和归因误差"],
      ["Acquisition budget", "Split spend, lead quality and payback by channel", "Deduplicate attribution to build a comparable ROI baseline", "Concentrate spend on proven channels or reserve a discovery budget?", ["Scale proven channels", "Increase spend in steps and remeasure marginal acquisition cost"], ["Explore new channels", "Cap trial spend, define stop-loss rules and retain a control group"], "Compare incremental CAC, payback and attribution error"]],
    ["pricing", "business",
      ["定价与套餐实验", "核对不同客群的付费阈值、功能使用和流失信号", "分开测量售价变化与套餐结构变化", "先试分层套餐，还是先改统一价格？", ["分层套餐", "保留基础档并试投高阶权益包，比较升级率与折扣成本"], ["统一价格", "对同类新客做小规模报价测试，监控成交与投诉"], "复核毛利、付费转化和留存变化"],
      ["Pricing test", "Review willingness to pay, feature use and churn signals by segment", "Measure price points separately from packaging", "Test tiered packages or a single revised price first?", ["Tiered packages", "Keep entry pricing and trial a premium bundle, monitoring upgrades and discount cost"], ["Single revised price", "Test a quote with matched prospects and track conversion and complaints"], "Review gross margin, conversion and retention"]],
    ["retention", "business",
      ["留存与用户激活", "按注册批次追踪关键行为，区分激活失败与使用衰退", "建立自然留存对照和可触达的分群", "改善新手引导，还是先召回已流失用户？", ["优化新手引导", "缩短首个关键动作路径并追踪 7 日激活"], ["召回高潜用户", "对高潜沉默用户分批触达，扣除自然回流"], "比较净增留存、触达成本及副作用"],
      ["Retention and activation", "Track key actions by cohort and separate failed activation from declining usage", "Set up baseline retention and reachable segments", "Improve onboarding or win back lapsed users first?", ["Improve onboarding", "Shorten the path to the first key action and track day-seven activation"], ["Win back lapsed users", "Contact high-potential inactive users in waves and subtract organic returns"], "Compare incremental retention, contact cost and side effects"]],
    ["launch", "business",
      ["新产品上市节奏", "确定核心买家、替代方案和采购决策链", "准备渠道分工、产品定位与上线依赖", "先做垂直行业切入，还是面向全量用户发布？", ["垂直试点", "挑选单一行业做定向试点，建立定价和落地样板"], ["分批广推", "按渠道逐批上线，配备统一销售资料和反馈回路"], "用线索转化、交付积压和客户反馈设定扩张门槛"],
      ["Product launch", "Identify target buyers, alternatives and purchase decision chains", "Prepare channel roles, positioning and launch dependencies", "Enter through one vertical or roll out to a broad audience?", ["Vertical pilot", "Run one industry pilot and record a pricing and delivery example"], ["Broad rollout in waves", "Launch channel by channel with shared sales material and feedback loops"], "Use lead conversion, delivery backlog and feedback to set expansion gates"]],
    ["reconciliation", "data",
      ["财务对账", "锁定币种、税率、退款状态和账期边界", "按最小记账粒度对齐源表与汇总口径", "跨期退单按原订单归属，还是按实际退款期归属？", ["原订单期", "回写原订单所属期间并单列历史重述差额"], ["退款发生期", "将退款计入实际发生期并保留原单关联字段"], "逐级核对订单、日汇总和月结差额"],
      ["Financial reconciliation", "Lock currency, tax, refund status and period boundaries", "Align sources and aggregates at the smallest accounting grain", "Attribute cross-period refunds to the order period or the refund period?", ["Order period", "Restate the original period and isolate historical adjustments"], ["Refund period", "Book refunds when they occur and retain links to the original orders"], "Reconcile orders, daily totals and monthly close discrepancies"]],
    ["anomaly", "data",
      ["异常波动归因", "分开检查缺失数据、事件变化和真实业务波动", "按日期、渠道和地区展开贡献度", "使用稳健历史阈值，还是使用同周期对照？", ["历史阈值", "用中位数和稳健离差标记异常并复核节假日"], ["同周期对照", "匹配上周或去年同周期并分离构成变化"], "验证误报率、未解释差额与数据完整性"],
      ["Anomaly attribution", "Separate missing data, event changes and real business movement", "Break down contributions by date, channel and region", "Use robust historical thresholds or comparable calendar periods?", ["Historical thresholds", "Flag anomalies using median and robust deviation, then review holidays"], ["Calendar comparison", "Match equivalent prior periods and isolate mix changes"], "Verify false positives, unexplained gaps and completeness"]],
    ["cohorts", "data",
      ["分群与漏斗分析", "统一用户标识并处理重复转化事件", "定义转化窗口与分母，锁定分析粒度", "采用注册批次，还是按首次行为分群？", ["注册批次", "按注册周拆分漏斗，固定同样的追踪时长"], ["首次行为批次", "在首次关键行为时入组，剔除资格偏差"], "检查样本量、跨组迁移和分母变化"],
      ["Cohort and funnel analysis", "Unify user IDs and handle duplicate conversion events", "Set conversion windows, denominators and analysis grain", "Cohort by registration or by first qualifying behavior?", ["Registration cohorts", "Build weekly signup funnels with equal follow-up windows"], ["First behavior cohorts", "Group by first qualifying action and control for eligibility bias"], "Check sample sizes, cross-group movement and denominator shifts"]],
    ["metrics", "data",
      ["指标治理与看板", "比对各报表的维度和字段语义", "明确指标责任人、更新频率和版本管理", "统一迁到一层语义模型，还是先给旧报表补适配？", ["统一语义层", "定义可复用指标及口径版本，逐页接入看板"], ["兼容适配层", "保留原页面，映射差异字段并展示口径说明"], "抽检同口径指标的一致性、刷新时效和追溯链路"],
      ["Metrics and dashboards", "Compare dimensions and field semantics across reports", "Define owners, update schedules and versioning", "Move to a common semantic layer or adapt existing reports first?", ["Semantic layer", "Define reusable versioned metrics and migrate dashboards page by page"], ["Compatibility adapter", "Keep existing pages, map differing fields and document definitions"], "Spot-check consistency, freshness and traceability"]],
    ["literature", "research",
      ["文献检索与证据分级", "建立关键词、检索窗口和纳入排除规则", "按研究设计、样本与结果制作证据表", "扩大检索覆盖，还是先收紧高质量纳入门槛？", ["扩大覆盖", "补搜同义词、引文和会议版本，去重后标记弱证据"], ["收紧门槛", "优先纳入可复现、有对照且数据公开的研究"], "复查证据等级、引用可追溯性与结论局限"],
      ["Literature and evidence grading", "Set search terms, time windows and inclusion criteria", "Build an evidence table by study design, sample and outcomes", "Broaden search coverage or prioritize high-quality inclusion?", ["Broaden coverage", "Search synonyms, citations and conference versions, then label weak evidence"], ["Prioritize quality", "Favor reproducible controlled studies with available data"], "Review evidence grades, citation traceability and limitations"]],
    ["replication", "research",
      ["实验复现与对照", "定位原实验的环境、评估集与未公开参数", "建立最小复现并固定随机种子和预算", "先贴近原始设定，还是先做更稳健的跨环境验证？", ["忠实复现", "沿用原文参数与评估脚本，逐项记录差异"], ["跨环境验证", "预先定义多种环境并做分层复测，报告波动区间"], "检查对照基线、公平预算和多次运行方差"],
      ["Experiment replication", "Identify the original environment, test sets and undocumented settings", "Establish a minimal reproduction with fixed seeds and budget", "Match the original setup or test robustness across environments?", ["Faithful replication", "Reuse published parameters and scripts, documenting each deviation"], ["Cross-environment validation", "Predefine environments, repeat by stratum and report variation"], "Verify control baselines, fair budgets and run-to-run variance"]],
    ["ablation", "research",
      ["消融与贡献评估", "梳理可独立关闭的模块及其耦合关系", "设计固定算力和一致数据的消融矩阵", "逐个关停模块，还是优先做组合消融？", ["逐项消融", "每次关闭一个模块并跟同一基线比较"], ["组合消融", "抽取高耦合模块组合，测量交互收益和代价"], "复核统计区间和质量、效率的权衡"],
      ["Ablation and contribution", "Map independently removable components and their dependencies", "Design an ablation matrix with fixed compute and datasets", "Remove one module at a time or test combinations first?", ["Single-module ablation", "Disable one module per run and compare against the same baseline"], ["Combination ablation", "Test coupled modules together to quantify interactions and trade-offs"], "Review uncertainty and the quality-efficiency trade-off"]],
    ["comparison", "research",
      ["方法比较与评测", "对齐候选方法的任务条件、数据来源与目标", "定义质量、资源和失败案例的统一评审维度", "用标准公开基准，还是用实际边缘场景作为首轮？", ["标准基准", "运行共同基准并报告统一统计与资源开销"], ["边缘场景", "按真实失败类型组建小样本集，做盲评并复核分布"], "对照结果适用范围、样本偏差和结论稳健性"],
      ["Method comparison", "Align task assumptions, data sources and goals across candidates", "Define shared criteria for quality, cost and failure cases", "Start with a standard benchmark or realistic edge cases?", ["Standard benchmark", "Run a common benchmark and report comparable statistics and cost"], ["Edge-case review", "Build a small failure-driven dataset, blind-review it and check coverage"], "Check applicability, sample bias and robustness"]],
    ["pilot", "general",
      ["最小试点与扩展", "列出交付目标、约束和待验证假设", "挑出可低成本验证的关键路径", "先做窄范围试点，还是先搭扩展骨架？", ["窄范围试点", "用最小样本验证关键假设，记录扩展门槛"], ["扩展骨架", "先拆清边界与依赖，通过样例验证能否复用"], "明确可交付样例、质量门槛及下一步决策"],
      ["Pilot and rollout", "List objectives, constraints and assumptions", "Find the critical path that can be tested cheaply", "Start with a narrow pilot or build a scalable outline first?", ["Narrow pilot", "Validate the riskiest assumption with the smallest useful sample"], ["Scalable outline", "Define boundaries and dependencies and test reuse with an example"], "Define deliverables, acceptance gates and the next decision"]],
    ["tradeoffs", "general",
      ["备选方案权衡", "收集目标、限制和不可接受结果", "将备选方案放在同一成本与收益矩阵中", "优先低成本稳妥方案，还是优先上限更高的方案？", ["稳妥方案", "用现成资源完成核心需求并登记后续扩展点"], ["高上限方案", "为新增投入设置预算止损并检验关键风险"], "检查风险、可逆性以及最坏结果预案"],
      ["Option trade-offs", "Collect goals, limits and unacceptable outcomes", "Compare options in a shared cost-benefit matrix", "Prefer the low-risk option or the higher-upside option?", ["Low-risk route", "Meet core requirements with existing resources and document expansion points"], ["Higher-upside route", "Set stop-loss limits on added investment and test the key risk"], "Check risk, reversibility and worst-case plans"]],
    ["prototype", "general",
      ["原型与反馈迭代", "筛出最关键的用户场景与任务路径", "绘制原型并为每个决策设置反馈点", "做可点击原型先验证流程，还是做高保真版本先验证感受？", ["流程原型", "搭建可点主流程并记录完成率与误触"], ["高保真样稿", "做代表性界面并组织定性访谈和反馈"], "形成反馈证据、优先级和下一轮迭代清单"],
      ["Prototype and feedback", "Pick the most important users and task paths", "Sketch a prototype and plan feedback at decision points", "Test the flow with a clickable prototype or assess a polished mockup first?", ["Clickable flow", "Build the main path and record completion and misclicks"], ["Polished mockup", "Build representative screens and run qualitative feedback sessions"], "Turn evidence into priorities and a next-round backlog"]],
    ["handoff", "general",
      ["分阶段交付与验收", "确认受众、负责人、里程碑和交付格式", "把复杂任务拆成可独立验收的交付件", "先交付最小可用版本，还是等待关键模块联调后发布？", ["最小可用交付", "先交付核心件，附带缺口和复测清单"], ["联调后交付", "建立依赖检查清单，联调通过后统一发布"], "逐项确认验收证据、负责人和回滚安排"],
      ["Staged delivery and sign-off", "Confirm the audience, owners, milestones and delivery format", "Split the task into independently reviewable deliverables", "Ship the minimum usable version or wait for integrated testing?", ["Minimum usable delivery", "Ship the core deliverable with a gap and retest list"], ["Integrated release", "Check dependencies and release together after integration tests"], "Verify acceptance evidence, ownership and rollback arrangements"]]
  ];

  const queues = new Map();
  const lastChoice = new Map();
  const agentIds = ["researcher", "architect", "coder", "reviewer"];

  function pick(category) {
    if (!queues.get(category)?.length) {
      queues.set(category, plans.filter(plan => plan[1] === category));
      if (!queues.get(category).length) return null;
    }
    const queue = queues.get(category);
    const available = queue.filter(plan => plan[0] !== lastChoice.get(category));
    const plan = available[Math.floor(Math.random() * available.length)];
    queue.splice(queue.indexOf(plan), 1);
    lastChoice.set(category, plan[0]);
    return plan[0];
  }

  function build(id, topic, safeTopic, lang) {
    const record = plans.find(plan => plan[0] === id);
    if (!record) return null;
    const en = lang === "en";
    const [title, discovery, design, decision, optionA, optionB, validation] = record[en ? 3 : 2];
    const [labelA, actionA] = optionA;
    const [labelB, actionB] = optionB;
    const labels = en ? ["Discovery", "Design", "Execution", "Review"] : ["调研", "规划", "执行", "复核"];
    const actions = [discovery, design, en ? "Prepare the execution checklist" : "整理执行清单", validation];
    const approval = {
      title: en ? "Choose the execution path" : "请选择本轮执行路径",
      desc: decision, optA: labelA, optB: labelB,
      branches: { A: actionA, B: actionB }
    };
    const renderReport = choice => {
      const steps = choice === "A" || choice === "B"
        ? [approval.branches[choice]]
        : [actionA, actionB];
      return `<h3>${title}</h3><p><strong>${safeTopic}</strong></p><h3>${labels[1]}</h3><ul><li>${discovery}</li><li>${design}</li></ul><h3>${labels[2]}</h3><ol>${steps.map(step => `<li>${step}</li>`).join("")}</ol><h3>${labels[3]}</h3><p>${validation}</p>`;
    };
    return {
      id, title, approval, renderReport,
      reportHtml: renderReport(),
      thinkingSteps: [
        en ? `Map “${topic}” to the ${title} simulation.` : `将「${topic}」纳入${title}模拟。`,
        discovery,
        design,
        en ? `Compare ${labelA} and ${labelB} before executing.` : `比较「${labelA}」与「${labelB}」的取舍。`,
        validation
      ],
      agents: agentIds.map((agentId, index) => ({
        id: agentId,
        tag: "@" + agentId[0].toUpperCase() + agentId.slice(1),
        title: `${title} · ${labels[index]}`,
        logs: [
          `$ simulate ${id} --phase=${agentId}`,
          `✓ ${actions[index]}`
        ]
      }))
    };
  }

  return { pick, build };
})();

window.STORYLETS = [
  { id: "context", prerequisites: run => run.contextLoad >= 36, fallback: 0,
    title: "contextTitle", desc: "contextDesc", options: [
      { label: "contextA", effects: { context: -26, tempo: .06, quality: -2 } },
      { label: "contextB", effects: { context: 12, quality: 7, tempo: -.05 } }
    ] },
  { id: "checkpoint", prerequisites: run => run.activeMode === "overclock" || run.drift > 25 || run.elapsedSec / run.targetSec > .53, fallback: 0,
    title: "checkpoint", desc: "checkpointDesc", options: [
      { label: "checkpointA", effects: { drift: -20, tempo: -.04, quality: 3 } },
      { label: "checkpointB", effects: { drift: 13, tempo: .10, yield: .07 } }
    ] },
  { id: "architecture", prerequisites: run => run.elapsedSec / run.targetSec > .23, fallback: 0,
    options: [
      { label: "A", effects: { drift: -8, quality: 3, tempo: -.035 } },
      { label: "B", effects: { drift: 12, quality: 6, tempo: .07, yield: .08 } }
    ] },
  { id: "tool", prerequisites: run => run.clock >= 315, fallback: 0,
    title: "tool", desc: "toolDesc", options: [
      { label: "toolA", effects: { drift: -7, context: -5, tempo: .05 } },
      { label: "toolB", effects: { context: 10, quality: 7, yield: .12 } }
    ] },
  { id: "handoff", prerequisites: () => true, fallback: 0,
    title: "handoff", desc: "handoffDesc", options: [
      { label: "handoffA", effects: { context: -8, drift: -6, tempo: .05 } },
      { label: "handoffB", effects: { quality: 10, context: 12, tempo: -.08 } }
    ] }
];
