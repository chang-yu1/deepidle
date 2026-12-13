window.SCENARIOS = {
  detectScenarioKey(prompt) {
    const p = (prompt || "").toLowerCase();
    if (/代码|架构|网关|微服务|并发|python|java|rust|\bgo\b|api|k8s|docker|算法|bug|重构|code|gateway|refactor|backend|frontend/.test(p)) {
      return "engineering";
    }
    if (/市场|增长|roi|商业|战略|营销|运营|竞品|融资|saas|growth|market|strategy|business|product/.test(p)) {
      return "business";
    }
    if (/sql|数据|营收|单价|财务|报表|指标|excel|看板|分析|审计|revenue|margin|audit|data|analytics|metric/.test(p)) {
      return "data";
    }
    if (/论文|综述|大模型|llm|推理|实验|模型|研究|文献|学术|paper|survey|inference|research|benchmark/.test(p)) {
      return "research";
    }
    return "general";
  },

  getPresetHistory(lang) {
    if (lang === "en") {
      return [
        {
          id: "hist-1",
          group: "today",
          title: "Python Async I/O Concurrency Fix",
          prompt: "Optimize our FastAPI worker pool under 40k concurrent WebSocket connections.",
          thinking: "Evaluated uvloop event loop saturation and PostgreSQL asyncpg pool exhaustion. Isolated blocking JSON serialization in middleware.",
          reportHtml: `<h3>Concurrency Bottleneck Audit</h3><p>Migrating JSON serialization to <code>orjson</code> and isolating DB pool sizing reduced P99 latency from <strong>412ms to 29ms</strong>.</p><pre>uvicorn app.main:app --workers 8 --loop uvloop --http httptools</pre>`
        },
        {
          id: "hist-2",
          group: "week",
          title: "Q3 Net Unit Price & Margin Model",
          prompt: "Reconcile Q3 net unit prices excluding VAT across 6 regional warehouses.",
          thinking: "Cross-checked ERP invoice headers against tax-exclusive SKU ledger. Identified 0.84% rounding drift in East China bulk discounts.",
          reportHtml: `<h3>Q3 Margin Reconciliation Summary</h3><table><tr><th>Region</th><th>Net Margin</th><th>Variance</th></tr><tr><td>APAC-East</td><td>34.2%</td><td>+1.1%</td></tr><tr><td>EMEA-North</td><td>29.8%</td><td>-0.4%</td></tr></table>`
        },
        {
          id: "hist-3",
          group: "week",
          title: "Kubernetes HPA Scaling Thresholds",
          prompt: "Tune K8s HPA custom metrics for burst traffic without pod thrashing.",
          thinking: "Simulated 5x traffic spike over 120 seconds. Recommended stabilizationWindowSeconds=180 on scaleDown.",
          reportHtml: `<h3>HPA Stabilization Config</h3><p>Configured dual-metric scaling (CPU 65% + RPS 1,200/pod) with asymmetric cooldown windows.</p>`
        },
        {
          id: "hist-4",
          group: "month",
          title: "HarmonyOS Signing Profile Debug",
          prompt: "Resolve storeFile certificate mismatch during HarmonyOS release build.",
          thinking: "Inspected build-profile.json5 signingConfigs and verified SHA-256 fingerprint against AGC profile.",
          reportHtml: `<h3>Resolution</h3><p>Regenerated the <code>.p7b</code> profile binding the release keystore alias and cleared <code>.hvigor</code> cache.</p>`
        }
      ];
    }
    return [
      {
        id: "hist-1",
        group: "today",
        title: "Python异步接口并发优化",
        prompt: "排查 FastAPI 在 4 万并发 WebSocket 连接下的协程阻塞与连接池抖动问题。",
        thinking: "已分析 uvloop 事件循环占用率与 asyncpg 连接池等待队列，定位到日志中间件存在同步 JSON 序列化瓶颈，建议切换 orjson 并拆分独立连接池。",
        reportHtml: `<h3>并发瓶颈排查与优化结论</h3><p>将响应序列化切换为 <code>orjson</code> 并启用连接池预热后，P99 延迟由 <strong>412ms 降至 29ms</strong>，单机承载提升 2.7 倍。</p><pre>uvicorn app.main:app --workers 8 --loop uvloop --http httptools</pre>`
      },
      {
        id: "hist-2",
        group: "week",
        title: "Q3未税单价核算模型",
        prompt: "核对华东与华南六个大仓 Q3 订单的未税单价与毛利偏差。",
        thinking: "比对 ERP 发票抬头与 SKU 台账，发现大宗阶梯折扣在税率反算时存在 0.84% 尾差，已生成自动对账 SQL 与异常清单。",
        reportHtml: `<h3>Q3 未税单价对账摘要</h3><table><tr><th>大区</th><th>综合净毛利率</th><th>环比变动</th></tr><tr><td>华东大区</td><td>34.2%</td><td>+1.1%</td></tr><tr><td>华南大区</td><td>29.8%</td><td>-0.4%</td></tr></table>`
      },
      {
        id: "hist-3",
        group: "week",
        title: "K8s集群自动扩缩容方案",
        prompt: "设计大促瞬时 5 倍流量下的 Kubernetes HPA 弹性伸缩阈值，避免 Pod 抖动。",
        thinking: "结合历史 Prometheus 指标仿真 120 秒脉冲流量，建议配置 CPU 65% + 单实例 QPS 双指标触发，并将缩容稳定窗口设为 180 秒。",
        reportHtml: `<h3>HPA 弹性策略建议</h3><p>采用非对称冷却窗口（扩容 15s 快速响应，缩容 180s 平滑回收），可将冷启动丢包率控制在 0.01% 以内。</p>`
      },
      {
        id: "hist-4",
        group: "month",
        title: "HarmonyOS签名storeFile排查",
        prompt: "解决 HarmonyOS 打包 Release 版本时 storeFile 证书指纹不匹配报错。",
        thinking: "核查 build-profile.json5 中 signingConfigs 字段与 AGC 平台下发的 .p7b 证书指纹，定位到 alias 别名大小写不一致。",
        reportHtml: `<h3>排查结果</h3><p>重新绑定 Release 证书别名并清理 <code>.hvigor</code> 构建缓存后签名校验通过。</p>`
      }
    ];
  },

  pickPlan(prompt) {
    // Prefer the user's concrete subject. Keep rotation for broad prompts.
    const routes = [
      [/消融|ablation/i, "ablation"],
      [/实验复现|复现实验|replicat(?:e|ion)|reproducibility/i, "replication"],
      [/文献|论文|综述|literature|survey/i, "literature"],
      [/模型评测|评测方法|benchmark/i, "comparison"],
      [/接口兼容|旧客户端|api compatibility|breaking changes/i, "interface"],
      [/限流|网关|\bqps\b|gateway|rate.limit/i, "gateway"],
      [/服务迁移|流量迁移|service migration|canary rollout/i, "migration"],
      [/尾延迟|慢请求|p9[59]|latency/i, "latency"],
      [/未税|对账|营收|reconcil|revenue|order margin/i, "reconciliation"],
      [/异常归因|异常波动|anomal(y|ies)/i, "anomaly"],
      [/漏斗|分群|cohort|funnel/i, "cohorts"],
      [/看板|指标治理|dashboard/i, "metrics"],
      [/定价|套餐|pricing/i, "pricing"],
      [/用户激活|留存|retention|onboarding/i, "retention"],
      [/获客|渠道|\broi\b|acquisition|channel budget/i, "acquisition"],
      [/产品上市|产品发布|product launch/i, "launch"],
      [/原型|prototype/i, "prototype"],
      [/验收|交接|handoff|sign.off/i, "handoff"]
    ];
    const match = routes.find(([pattern]) => pattern.test(prompt));
    if (match) return match[1];
    return window.SIMULATION_PLANS.pick(this.detectScenarioKey(prompt));
  },

  buildScenario(prompt, lang, planId) {
    const key = this.detectScenarioKey(prompt);
    const input = Array.from((prompt || "").trim());
    const topic = (input.length > 152 ? input.slice(0, 151).join("") + "…" : input.join("")) || (lang === "en" ? "Complex System Task" : "深度综合任务");
    const reportTopic = topic.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const isEn = lang === "en";
    const plan = planId && window.SIMULATION_PLANS.build(planId, topic, reportTopic, lang);
    if (plan) return plan;
    if (key === "general") {
      const copy = isEn ? {
        steps: [`Define the objective for “${topic}”.`, "List the assumptions and open questions.", "Compare a focused pilot with a broader rollout.", "Define the evidence needed to review the pilot."],
        agents: [["Scope review", "Recorded the objective and open questions."], ["Planning", "Outlined pilot and rollout options."], ["Drafting", "Prepared a first-pass task plan."], ["Review", "Flagged open decisions and acceptance criteria."]],
        approval: { title: "Choose an approach", desc: "How should this simulated run proceed?", optA: "Start with a focused pilot", optB: "Plan a broader rollout" },
        report: `<h3>Task plan</h3><p><strong>${reportTopic}</strong></p><ol><li>Define one concrete deliverable and its acceptance criteria.</li><li>Gather the minimum inputs and test the highest-risk assumption first.</li><li>Review the pilot results and decide whether to expand.</li></ol>`
      } : {
        steps: [`界定「${topic}」的任务目标。`, "梳理前提与待确认问题。", "比较小范围试点和全面实施两种路径。", "明确验证结果所需的证据。"],
        agents: [["范围调研", "已记录任务目标与待确认问题。"], ["路径规划", "已整理试点和全面实施两种路径。"], ["方案起草", "已完成第一版任务计划。"], ["交付复核", "已标记待决事项与验收标准。"]],
        approval: { title: "选择执行路径", desc: "本轮模拟采用哪种方案？", optA: "先做小范围试点", optB: "规划全面实施" },
        report: `<h3>任务计划</h3><p><strong>${reportTopic}</strong></p><ol><li>明确一项可交付成果及验收条件。</li><li>收集启动所需资料，优先验证风险最高的假设。</li><li>复盘试点结果，再决定是否扩大范围。</li></ol>`
      };
      return {
        thinkingSteps: copy.steps,
        agents: ["researcher", "architect", "coder", "reviewer"].map((id, index) => ({
          id, tag: "@" + id[0].toUpperCase() + id.slice(1), title: copy.agents[index][0], logs: ["✓ " + copy.agents[index][1]]
        })),
        approval: copy.approval,
        reportHtml: copy.report
      };
    }

    const bank = {
      engineering: {
        zh: {
          thinkingSteps: [
            `正在解析核心任务目标：「${topic}」……`,
            "拆解非功能性约束：吞吐量目标 ≥ 120k QPS，P99 延迟 ≤ 18ms，跨可用区容灾 RPO=0。",
            "评估现有链路瓶颈：传统阻塞式网关在长尾上游超时时易触发线程池雪崩与 Full GC 尖刺。",
            "规划多子代理协作路径：@Researcher 调研高并发内核参数 → @Architect 推演多级限流与无锁拓扑 → @Coder 产出核心代码与压测脚本 → @Reviewer 执行静态审计与边界校验。",
            "对比令牌桶（Token Bucket）与滑动窗口计数在分布式节点间的时钟漂移误差，优先采用本地无锁配额 + Redis Lua 异步对齐。",
            "校核零拷贝（Zero-Copy）与 eBPF 旁路转发可行性，确认内存池复用可将 GC 停顿降低 82%。",
            "整合各子代理输出，构建可落地的灰度迁移方案与回滚检查清单。"
          ],
          agents: [
            {
              id: "researcher",
              tag: "@Researcher",
              title: "性能基线与架构调研代理",
              logs: [
                "$ search_benchmarks --topic=\"high-qps-gateway\" --target=120k",
                "✓ 检索到 14 份生产级 Envoy / Pingora / OpenResty 基准测试报告",
                "$ inspect_kernel_tuning --sysctl=\"net.core.somaxconn,tcp_tw_reuse\"",
                "✓ 识别关键瓶颈：默认连接队列 128 导致突刺丢包，建议提升至 65535",
                "$ analyze_memory_footprint --workers=32 --conn=500000",
                "✓ 预估每 10 万长连接内存开销约 1.84 GB，启用 jemalloc 后碎片率 < 4.2%"
              ]
            },
            {
              id: "architect",
              tag: "@Architect",
              title: "高可用拓扑与限流架构代理",
              logs: [
                "$ design_topology --layers=\"Edge-L4,Gateway-L7,ServiceMesh\"",
                "✓ 构建三层无状态转发架构：LVS/BGP → 自研异步网关 → 下游微服务池",
                "$ simulate_circuit_breaker --error-rate=1.5% --window=10s",
                "✓ 熔断半开探测收敛时间：2.4s，无级联雪崩风险",
                "$ verify_rate_limiter --mode=\"hybrid-l1-l2\" --drift-tolerance=0.5%",
                "✓ 本地环形缓冲 + Redis Cluster 异步同步达成 99.6% 精度"
              ]
            },
            {
              id: "coder",
              tag: "@Coder",
              title: "核心代码与压测脚本生成代理",
              logs: [
                "$ generate_module --lang=rust --file=\"src/limiter/token_bucket.rs\"",
                "  pub struct AtomicBucket { tokens: AtomicU64, last_ns: AtomicU64, cap: u64 }",
                "  // CAS 无锁扣减，单核吞吐实测 18.4M ops/sec",
                "$ generate_lua_script --file=\"scripts/redis_quota_sync.lua\"",
                "✓ 已生成原子批量配额续约脚本，Redis RTT 下降 91%",
                "$ run_load_simulation --vus=4000 --duration=300s --target-qps=125000",
                "✓ 仿真结果：Avg 4.2ms | P95 11.6ms | P99 16.8ms | Error 0.00%"
              ]
            },
            {
              id: "reviewer",
              tag: "@Reviewer",
              title: "安全审计与上线核验代理",
              logs: [
                "$ static_audit --rules=\"memory-safety,ddos-guard,tls13\"",
                "✓ 未检出竞态条件与缓冲区溢出风险",
                "$ verify_rollback_plan --canary-steps=\"1%,10%,50%,100%\"",
                "✓ 灰度切流与秒级回滚剧本校验通过，准备输出最终架构报告"
              ]
            }
          ],
          approval: {
            title: "子代理 @Architect 请求架构决策确认",
            desc: "在分布式限流一致性与极限低延迟之间存在权衡，请选择后续压测与代码生成的优先路线（45 秒无操作将自动按推荐方案继续）：",
            optA: "方案 A（推荐）：本地无锁 L1 + Redis Cluster 异步对齐（P99 最优）",
            optB: "方案 B：全量强一致 Redis Lua 实时扣减（零误差优先）"
          },
          reportHtml: `
            <h3>一、架构重构总览</h3>
            <p>针对「<strong>${reportTopic}</strong>」，已完成多子代理联合推演与全链路压测仿真。新架构采用 <strong>无锁本地配额 + 异步分布式对齐</strong> 的双层限流模型，并结合连接复用与自适应熔断，稳定支撑 120k+ QPS。</p>
            <h3>二、核心性能对比基准</h3>
            <table>
              <thead><tr><th>核心指标</th><th>重构前基线</th><th>新架构仿真结果</th><th>提升幅度</th></tr></thead>
              <tbody>
                <tr><td>峰值吞吐量 (QPS)</td><td>42,000</td><td><strong>128,500</strong></td><td>+205.9%</td></tr>
                <tr><td>P99 响应延迟</td><td>84.6 ms</td><td><strong>16.8 ms</strong></td><td>-80.1%</td></tr>
                <tr><td>内存占用 (100k Conn)</td><td>5.4 GB</td><td><strong>1.84 GB</strong></td><td>-65.9%</td></tr>
              </tbody>
            </table>
            <h3>三、核心无锁令牌桶实现片段</h3>
            <pre>pub fn try_acquire(&amp;self, permits: u64, now_ns: u64) -&gt; bool {
    let cur = self.tokens.load(Ordering::Acquire);
    if cur &lt; permits { return false; }
    self.tokens.compare_exchange(
        cur, cur - permits, Ordering::AcqRel, Ordering::Relaxed
    ).is_ok()
}</pre>
            <h3>四、灰度上线路线</h3>
            <ul>
              <li><strong>Phase 1（1% 流量）</strong>：旁路镜像比对响应一致性，观察 GC 与 FD 占用 24 小时。</li>
              <li><strong>Phase 2（10% → 50%）</strong>：开启自适应熔断与慢上游隔离，验证极端抖动自愈能力。</li>
              <li><strong>Phase 3（100% 全量）</strong>：下线旧网关节点，保留一键 DNS/LVS 回切预案。</li>
            </ul>
          `
        },
        en: {
          thinkingSteps: [
            `Parsing mission objective: "${topic}"...`,
            "Decomposing SLA constraints: ≥ 120k QPS sustained throughput, P99 ≤ 18ms, multi-AZ active-active failover.",
            "Pinpointing legacy bottlenecks: blocking worker threads trigger cascading pool exhaustion under upstream tail latency.",
            "Scheduling multi-agent pipeline: @Researcher (kernel benchmarks) → @Architect (hybrid limiter topology) → @Coder (lock-free implementation) → @Reviewer (audit & rollout).",
            "Comparing token bucket vs sliding window clock skew across nodes; hybrid L1 atomic bucket + async Redis sync minimizes RTT overhead.",
            "Validating zero-copy buffer pooling and jemalloc arena tuning for predictable tail latency.",
            "Synthesizing verified outputs into an executive engineering blueprint."
          ],
          agents: [
            {
              id: "researcher",
              tag: "@Researcher",
              title: "Benchmark & Kernel Research Agent",
              logs: [
                "$ search_benchmarks --topic=\"high-qps-gateway\" --target=120k",
                "✓ Indexed 14 production Envoy / Pingora / OpenResty benchmarks",
                "$ inspect_kernel_tuning --sysctl=\"net.core.somaxconn,tcp_tw_reuse\"",
                "✓ Raised backlog queue recommendation from 128 to 65535",
                "$ estimate_memory --conns=500000 --allocator=jemalloc",
                "✓ Projected 1.84 GB per 100k concurrent TLS connections"
              ]
            },
            {
              id: "architect",
              tag: "@Architect",
              title: "Resilience & Topology Agent",
              logs: [
                "$ design_topology --tiers=\"Edge-L4,Async-L7,Mesh\"",
                "✓ Constructed stateless 3-tier routing mesh with active health probes",
                "$ simulate_circuit_breaker --error-rate=1.5% --window=10s",
                "✓ Half-open recovery converges in 2.4s without cascade",
                "$ verify_rate_limiter --mode=\"hybrid-l1-l2\"",
                "✓ 99.6% global quota accuracy with sub-millisecond local checks"
              ]
            },
            {
              id: "coder",
              tag: "@Coder",
              title: "Implementation & Load-Test Agent",
              logs: [
                "$ generate_module --lang=rust --file=\"src/limiter/token_bucket.rs\"",
                "  pub struct AtomicBucket { tokens: AtomicU64, last_ns: AtomicU64, cap: u64 }",
                "  // Lock-free CAS loop benchmarked at 18.4M ops/sec per core",
                "$ generate_lua_script --file=\"scripts/redis_quota_sync.lua\"",
                "✓ Batched quota lease renewal cuts Redis round-trips by 91%",
                "$ run_load_simulation --vus=4000 --target-qps=125000",
                "✓ Simulation: Avg 4.2ms | P95 11.6ms | P99 16.8ms | Errors 0.00%"
              ]
            },
            {
              id: "reviewer",
              tag: "@Reviewer",
              title: "Security & Rollout Verification Agent",
              logs: [
                "$ static_audit --rules=\"memory-safety,ddos-guard,tls13\"",
                "✓ Zero data races or unsafe pointer casts detected",
                "$ verify_canary_plan --steps=\"1%,10%,50%,100%\"",
                "✓ Instant rollback playbook validated; compiling final report"
              ]
            }
          ],
          approval: {
            title: "Sub-Agent @Architect Requests Decision",
            desc: "Select the rate-limiting strategy for final code generation & load simulation (auto-proceeds with recommended option in 45s):",
            optA: "Option A (Recommended): Lock-free L1 + Async Redis Cluster Sync",
            optB: "Option B: Strict Real-time Redis Lua Enforcement"
          },
          reportHtml: `
            <h3>1. Executive Architecture Summary</h3>
            <p>For <strong>${reportTopic}</strong>, our sub-agents validated a lock-free L1/L2 hybrid rate-limiting gateway sustaining <strong>128,500 QPS</strong> with sub-17ms P99 latency.</p>
            <h3>2. Benchmark Comparison</h3>
            <table>
              <thead><tr><th>Metric</th><th>Legacy Baseline</th><th>Proposed Architecture</th><th>Delta</th></tr></thead>
              <tbody>
                <tr><td>Peak Throughput</td><td>42,000 QPS</td><td><strong>128,500 QPS</strong></td><td>+205.9%</td></tr>
                <tr><td>P99 Latency</td><td>84.6 ms</td><td><strong>16.8 ms</strong></td><td>-80.1%</td></tr>
                <tr><td>Memory (100k Conns)</td><td>5.4 GB</td><td><strong>1.84 GB</strong></td><td>-65.9%</td></tr>
              </tbody>
            </table>
            <h3>3. Lock-Free Token Bucket Core</h3>
            <pre>pub fn try_acquire(&amp;self, permits: u64) -&gt; bool {
    let cur = self.tokens.load(Ordering::Acquire);
    if cur &lt; permits { return false; }
    self.tokens.compare_exchange(
        cur, cur - permits, Ordering::AcqRel, Ordering::Relaxed
    ).is_ok()
}</pre>
          `
        }
      },

      business: {
        zh: {
          thinkingSteps: [
            `正在拆解商业课题：「${topic}」……`,
            "界定核心北极星指标：ARR 净增、CAC 回收周期（Payback Period < 9 个月）及净收入留存率（NDR ≥ 118%）。",
            "调度 @Researcher 扫描竞品定价分层与 Q3/Q4 渠道获客成本走势。",
            "由 @Architect 构建多渠道归因与 LTV/CAC 敏感性矩阵，识别高 ROI 增长杠杆。",
            "校验预算分配：将低效泛流量投放收缩 35%，向 PLG 自助转化与高客单 ABM 倾斜。",
            "整合阶段性 OKR、财务测算表与风险对冲方案。"
          ],
          agents: [
            {
              id: "researcher",
              tag: "@Researcher",
              title: "市场情报与竞品洞察代理",
              logs: [
                "$ scan_market_reports --sector=\"B2B-SaaS\" --quarter=Q4",
                "✓ 汇总 22 家头部 SaaS 公开财报与渠道 CAC 中位数",
                "$ benchmark_pricing_tiers --model=\"usage+seat\"",
                "✓ 混合计费模式使客单价（ACV）平均提升 24.6%"
              ]
            },
            {
              id: "architect",
              tag: "@Architect",
              title: "增长漏斗与 ROI 建模代理",
              logs: [
                "$ build_roi_matrix --channels=\"PLG,SEM,ABM,Partner\"",
                "✓ 计算各渠道边际递减曲线，锁定最优预算配比 40% / 20% / 25% / 15%",
                "$ run_monte_carlo --iterations=10000 --target-arr=1.45x",
                "✓ 达成 Q4 增长目标置信区间达 89.3%"
              ]
            },
            {
              id: "coder",
              tag: "@Coder",
              title: "财务测算与看板脚本代理",
              logs: [
                "$ generate_forecast_model --output=\"q4_roi_projection.py\"",
                "  ltv_cac_ratio = (arpa * gross_margin / churn_rate) / blended_cac",
                "✓ 测算综合 LTV/CAC 由 3.1x 提升至 4.6x，回收期缩短至 7.4 个月"
              ]
            },
            {
              id: "reviewer",
              tag: "@Reviewer",
              title: "商业可行性与风控复核代理",
              logs: [
                "$ audit_assumptions --stress-test=\"churn+2%,cpc+15%\"",
                "✓ 悲观压力测试下现金流依然为正，准备输出战略规划报告"
              ]
            }
          ],
          approval: {
            title: "子代理 @Architect 请求预算策略确认",
            desc: "Q4 增量预算分配存在两种倾向，请拍板（45 秒无操作自动按推荐策略推演）：",
            optA: "策略 A（推荐）：重仓 PLG 免费转付费 + 头部客户 ABM（ROI 最高）",
            optB: "策略 B：加大品牌曝光与渠道代理激励（追求短期线索规模）"
          },
          reportHtml: `
            <h3>一、Q4 增长战略核心结论</h3>
            <p>围绕「<strong>${reportTopic}</strong>」，建议执行 <strong>PLG 驱动 + 高价值 ABM 精准突破</strong> 的双引擎策略，预计综合 ROI 提升 <strong>48.2%</strong>，CAC 回收期压缩至 7.4 个月。</p>
            <h3>二、渠道预算与 ROI 测算矩阵</h3>
            <table>
              <thead><tr><th>获客渠道</th><th>建议预算占比</th><th>预估 CAC</th><th>预期 ROI</th></tr></thead>
              <tbody>
                <tr><td>PLG 内容与产品内转化</td><td>40%</td><td>¥1,420</td><td><strong>5.4x</strong></td></tr>
                <tr><td>企业级 ABM 精准营销</td><td>25%</td><td>¥6,800</td><td><strong>4.8x</strong></td></tr>
                <tr><td>搜索竞价 SEM</td><td>20%</td><td>¥3,150</td><td>3.1x</td></tr>
                <tr><td>生态伙伴分销</td><td>15%</td><td>¥2,600</td><td>4.2x</td></tr>
              </tbody>
            </table>
          `
        },
        en: {
          thinkingSteps: [
            `Structuring growth objective: "${topic}"...`,
            "Aligning North Star KPIs: Net New ARR, CAC Payback < 9 months, NDR ≥ 118%.",
            "Dispatching @Researcher for SaaS channel benchmarks and hybrid pricing telemetry.",
            "Running Monte Carlo ROI simulation across PLG, ABM, SEM, and Partner channels.",
            "Compiling executive Q4 allocation blueprint and risk mitigations."
          ],
          agents: [
            { id: "researcher", tag: "@Researcher", title: "Market Intelligence Agent", logs: ["$ scan_market_reports --sector=SaaS --quarter=Q4", "✓ Analyzed 22 public SaaS benchmarks & hybrid pricing uplifts (+24.6% ACV)"] },
            { id: "architect", tag: "@Architect", title: "Growth & ROI Modeling Agent", logs: ["$ run_monte_carlo --iterations=10000", "✓ 89.3% confidence of hitting 1.45x Q4 ARR target with 40/25/20/15 mix"] },
            { id: "coder", tag: "@Coder", title: "Forecast Model Agent", logs: ["$ compute_ltv_cac --horizon=12m", "✓ Blended LTV/CAC improves from 3.1x to 4.6x (Payback: 7.4 months)"] },
            { id: "reviewer", tag: "@Reviewer", title: "Financial Stress-Test Agent", logs: ["$ stress_test --churn=+2% --cpc=+15%", "✓ Cash-flow positive under conservative scenario; ready to publish"] }
          ],
          approval: {
            title: "Sub-Agent @Architect Requests Budget Allocation Choice",
            desc: "Choose the Q4 incremental budget strategy (auto-continues with Option A in 45s):",
            optA: "Option A (Recommended): Prioritize PLG + Enterprise ABM (Highest ROI)",
            optB: "Option B: Scale Brand + Paid Acquisition for Top-of-Funnel Volume"
          },
          reportHtml: `
            <h3>1. Q4 Growth Strategy Summary</h3>
            <p>For <strong>${reportTopic}</strong>, shifting 65% of budget into PLG + Enterprise ABM lifts blended ROI by <strong>+48.2%</strong> and lowers CAC payback to 7.4 months.</p>
            <table>
              <thead><tr><th>Channel</th><th>Budget Share</th><th>Est. ROI</th></tr></thead>
              <tbody>
                <tr><td>PLG Self-Serve</td><td>40%</td><td><strong>5.4x</strong></td></tr>
                <tr><td>Enterprise ABM</td><td>25%</td><td><strong>4.8x</strong></td></tr>
                <tr><td>Paid Search</td><td>20%</td><td>3.1x</td></tr>
                <tr><td>Partners</td><td>15%</td><td>4.2x</td></tr>
              </tbody>
            </table>
          `
        }
      },

      data: {
        zh: {
          thinkingSteps: [
            `正在接入数据分析任务：「${topic}」……`,
            "校验事实表粒度：订单明细表（fact_orders）与税率维表（dim_tax_rate）存在跨月生效版本差异。",
            "规划异常归因算法：采用 3-Sigma + IQR 双重检出，排查未税单价阶梯折扣导致的毛利漂移。",
            "调度多子代理编写多维 SQL 校验脚本并完成百万行级性能执行计划优化。"
          ],
          agents: [
            { id: "researcher", tag: "@Researcher", title: "数仓元数据探索代理", logs: ["$ inspect_schema --tables=\"fact_orders,dim_sku,dim_tax\"", "✓ 定位 3 处历史税率切分字段，确认主键无重复"] },
            { id: "architect", tag: "@Architect", title: "指标口径建模代理", logs: ["$ define_metrics --formula=\"net_price = gross_amt / (1 + tax_rate)\"", "✓ 统一四舍五入至分位（ROUND HALF EVEN），消除尾差累计"] },
            { id: "coder", tag: "@Coder", title: "SQL 校验与归因脚本代理", logs: ["$ generate_sql --dialect=clickhouse --file=\"reconcile_margin.sql\"", "✓ 执行计划全走分区索引，480 万行聚合耗时 0.42s"] },
            { id: "reviewer", tag: "@Reviewer", title: "数据一致性复核代理", logs: ["$ diff_totals --erp-ledger --dw-summary", "✓ 核对差异率降至 0.0012%，满足财务审计红线"] }
          ],
          approval: {
            title: "子代理 @Coder 请求异常数据处理口径确认",
            desc: "检测到 142 笔跨季红冲退单，请选择统计归属方式（45 秒无操作自动采用推荐口径）：",
            optA: "口径 A（推荐）：按原订单发生月回溯冲减（财务权责发生制）",
            optB: "口径 B：按退单审核通过当月直接扣减（运营流水视角）"
          },
          reportHtml: `
            <h3>一、数据核对与异常归因结论</h3>
            <p>已完成「<strong>${reportTopic}</strong>」全量维度校验，识别并修复跨季折扣尾差，ERP 与数仓对账误差收窄至 <strong>0.0012%</strong>。</p>
            <h3>二、核心多维校验 SQL</h3>
            <pre>SELECT region_id,
       ROUND(SUM(gross_amt / (1 + tax_rate)) / SUM(qty), 4) AS net_unit_price,
       ROUND(SUM(net_margin) / SUM(net_revenue) * 100, 2)   AS margin_pct
FROM dwd_fact_orders
WHERE order_date BETWEEN '2026-01-01' AND '2026-12-31'
GROUP BY region_id;</pre>
          `
        },
        en: {
          thinkingSteps: [
            `Ingesting analytics objective: "${topic}"...`,
            "Checking schema grain across fact_orders and dim_tax_rate slowly changing dimensions.",
            "Applying IQR + Z-score anomaly detection to isolate net unit price drift.",
            "Generating optimized analytical SQL and validating reconciliation variance."
          ],
          agents: [
            { id: "researcher", tag: "@Researcher", title: "Warehouse Metadata Agent", logs: ["$ inspect_schema --tables=\"fact_orders,dim_sku,dim_tax\"", "✓ Verified partition keys and SCD Type-2 tax intervals"] },
            { id: "architect", tag: "@Architect", title: "Metric Governance Agent", logs: ["$ standardize_rounding --mode=HALF_EVEN", "✓ Eliminated cumulative rounding drift across bulk orders"] },
            { id: "coder", tag: "@Coder", title: "SQL Reconciliation Agent", logs: ["$ benchmark_sql --rows=4800000", "✓ Partition-pruned aggregation completes in 0.42s"] },
            { id: "reviewer", tag: "@Reviewer", title: "Audit Verification Agent", logs: ["$ diff_ledger --tolerance=0.01%", "✓ Variance reduced to 0.0012%; audit passed"] }
          ],
          approval: {
            title: "Sub-Agent @Coder Requests Credit-Memo Attribution Rule",
            desc: "Detected 142 cross-quarter credit memos. Choose attribution rule (auto-continues in 45s):",
            optA: "Rule A (Recommended): Accrual basis (attribute to original invoice month)",
            optB: "Rule B: Cash-flow basis (deduct in refund approval month)"
          },
          reportHtml: `
            <h3>1. Reconciliation Summary</h3>
            <p>Completed full audit for <strong>${reportTopic}</strong>. Variance between ERP and DW converged to <strong>0.0012%</strong>.</p>
            <pre>SELECT region_id,
       ROUND(SUM(gross_amt / (1 + tax_rate)) / SUM(qty), 4) AS net_unit_price
FROM dwd_fact_orders
GROUP BY region_id;</pre>
          `
        }
      },

      research: {
        zh: {
          thinkingSteps: [
            `正在构建学术研究框架：「${topic}」……`,
            "梳理近 24 个月 NeurIPS / ICML / ICLR / MLSys 顶会核心文献脉络。",
            "对比 KV Cache 量化（INT4/FP8）、PagedAttention 与投机采样（Speculative Decoding）在长上下文下的吞吐与精度折中。",
            "由子代理协同整理对比实验表、公式推导与未来研究空白。"
          ],
          agents: [
            { id: "researcher", tag: "@Researcher", title: "顶会文献检索与去重代理", logs: ["$ query_arxiv --keywords=\"KV-Cache,Speculative-Decoding,FP8\"", "✓ 筛选出 38 篇高被引论文（2024–2026），构建引文图谱"] },
            { id: "architect", tag: "@Architect", title: "技术分类学与方法论代理", logs: ["$ build_taxonomy --axes=\"Memory,Compute,Algorithm\"", "✓ 划分三大技术路线：稀疏注意力、低比特量化、草稿模型投机解码"] },
            { id: "coder", tag: "@Coder", title: "实验指标复现与制表代理", logs: ["$ aggregate_benchmarks --hardware=\"H200-8x\" --ctx=128k", "✓ 汇总吞吐提升 2.4x–3.8x，MMLU 精度损失控制在 0.3% 以内"] },
            { id: "reviewer", tag: "@Reviewer", title: "学术严谨性与引用核查代理", logs: ["$ verify_citations --format=IEEE", "✓ 所有指标与基线条件已对齐，生成最终综述报告"] }
          ],
          approval: {
            title: "子代理 @Architect 请求综述侧重点确认",
            desc: "请选择综述报告的深度侧重方向（45 秒无操作将自动按推荐方向整理）：",
            optA: "方向 A（推荐）：工程落地与显存/吞吐定量对比（含 H200/B200 基准）",
            optB: "方向 B：理论收敛界与信息论下界数学推导"
          },
          reportHtml: `
            <h3>一、前沿推理加速技术综述</h3>
            <p>围绕「<strong>${reportTopic}</strong>」，系统梳理了系统层与算法层联合优化范式。当前最优实践为 <strong>FP8 KV-Cache + 树状投机解码</strong> 组合。</p>
            <table>
              <thead><tr><th>技术路线</th><th>长文本加速比</th><th>显存节省</th><th>精度损耗</th></tr></thead>
              <tbody>
                <tr><td>PagedAttention + FlashDecoding</td><td>1.8x</td><td>45%</td><td>0.0%</td></tr>
                <tr><td>FP8 KV-Cache 量化</td><td>2.3x</td><td>50%</td><td>&lt;0.2%</td></tr>
                <tr><td>Medusa / Eagle 投机采样</td><td><strong>3.4x</strong></td><td>—</td><td><strong>0.0% (无损)</strong></td></tr>
              </tbody>
            </table>
          `
        },
        en: {
          thinkingSteps: [
            `Framing literature survey: "${topic}"...`,
            "Indexing recent NeurIPS / ICML / ICLR / MLSys publications.",
            "Comparing KV-Cache quantization, FlashDecoding, and Speculative Decoding trade-offs.",
            "Synthesizing quantitative benchmarks and open research directions."
          ],
          agents: [
            { id: "researcher", tag: "@Researcher", title: "Literature Indexing Agent", logs: ["$ query_arxiv --topics=\"KV-Cache,Speculative-Decoding\"", "✓ Curated 38 high-impact papers (2024–2026)"] },
            { id: "architect", tag: "@Architect", title: "Taxonomy Synthesis Agent", logs: ["$ build_taxonomy --axes=\"Memory,Compute,Algorithm\"", "✓ Categorized into Sparse Attention, Low-Bit Quantization, Draft Decoding"] },
            { id: "coder", tag: "@Coder", title: "Benchmark Aggregation Agent", logs: ["$ aggregate_benchmarks --ctx=128k", "✓ Normalized throughput gains (2.3x–3.4x) at <0.2% accuracy delta"] },
            { id: "reviewer", tag: "@Reviewer", title: "Citation Audit Agent", logs: ["$ verify_citations --style=IEEE", "✓ Baseline parity verified; publishing final survey"] }
          ],
          approval: {
            title: "Sub-Agent @Architect Requests Survey Focus",
            desc: "Select emphasis for the final synthesis (auto-continues in 45s):",
            optA: "Focus A (Recommended): Systems & Quantitative Throughput Benchmarks",
            optB: "Focus B: Theoretical Convergence & Information-Theoretic Bounds"
          },
          reportHtml: `
            <h3>1. LLM Inference Acceleration Survey</h3>
            <p>For <strong>${reportTopic}</strong>, combining <strong>FP8 KV-Cache</strong> with lossless <strong>Speculative Decoding</strong> yields the strongest Pareto frontier.</p>
            <table>
              <thead><tr><th>Method</th><th>Speedup</th><th>VRAM Saved</th><th>Quality Delta</th></tr></thead>
              <tbody>
                <tr><td>FlashDecoding</td><td>1.8x</td><td>45%</td><td>0.0%</td></tr>
                <tr><td>FP8 KV-Cache</td><td>2.3x</td><td>50%</td><td>&lt;0.2%</td></tr>
                <tr><td>Speculative Decoding</td><td><strong>3.4x</strong></td><td>—</td><td><strong>0.0%</strong></td></tr>
              </tbody>
            </table>
          `
        }
      }
    };

    return bank[key][isEn ? "en" : "zh"];
  }
};
