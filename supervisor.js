window.Supervisor = (() => {
  const nodeIds = ["researcher", "architect", "coder", "reviewer"];
  const prices = { cache: 30, routing: 45, recovery: 40, distill: 55 };
  const clamp = n => Math.max(0, Math.min(100, n));
  const level = (profile, key) => profile.upgrades[key] || 0;
  const stages = profile => Math.max(profile.unlockStage, profile.completedRounds > 0 ? 1 : 0,
    profile.completedRounds && profile.totalTokens >= 30000 ? 2 : 0,
    profile.completedRounds >= 2 && profile.totalTokens >= 100000 ? 3 : 0);

  function create(profile, targetSec) {
    return {
      elapsedSec: 0, clock: 0, targetSec, throughputMultiplier: 1, drift: 6,
      contextLoad: 18, qualityScore: 76, activeMode: "cruise", tempo: 0,
      yieldFactor: 1, interventions: 0, notes: [], decisions: [], pending: null,
      rollbackCount: 0, nextEvent: 315, nextFault: 460, seen: new Set(),
      nodeStates: Object.fromEntries(nodeIds.map(id => [id, {
        load: 0, health: "idle", boostUntil: 0, faultUntil: 0
      }])), autoRecovery: level(profile, "recovery")
    };
  }

  function apply(run, effects) {
    run.drift = clamp(run.drift + (effects.drift || 0));
    run.contextLoad = clamp(run.contextLoad + (effects.context || 0));
    run.qualityScore = clamp(run.qualityScore + (effects.quality || 0));
    run.tempo = Math.max(-0.22, Math.min(0.28, run.tempo + (effects.tempo || 0)));
    run.yieldFactor = Math.max(0.6, Math.min(1.65, run.yieldFactor + (effects.yield || 0)));
  }

  function advance(run, delta, profile, activeNodes) {
    run.clock += delta;
    const burst = run.activeMode === "overclock";
    let boosted = false, stalled = false;
    for (const [id, node] of Object.entries(run.nodeStates)) {
      const active = activeNodes.includes(id);
      if (node.faultUntil && node.faultUntil <= run.clock) {
        node.faultUntil = 0;
        apply(run, { drift: -3 - run.autoRecovery * 2, quality: 1 + run.autoRecovery });
      }
      node.load = active ? clamp(run.contextLoad + (burst ? 25 : 12)) : 0;
      node.health = node.faultUntil ? node.fault : active ? "working" : "idle";
      boosted ||= active && node.boostUntil > run.clock;
      stalled ||= active && Boolean(node.faultUntil);
    }
    apply(run, {
      drift: delta * (burst ? 0.37 : -0.045 - run.autoRecovery * 0.013),
      context: delta * (burst ? 0.16 : boosted ? 0.10 : 0.032)
    });
    if (!burst && run.contextLoad > 72) {
      apply(run, { context: -delta * (0.20 + run.autoRecovery * 0.04) });
    }
    const rollback = run.drift >= 100;
    if (rollback) {
      run.rollbackCount++;
      run.activeMode = "cruise";
      run.elapsedSec = Math.max(0, run.elapsedSec - 38);
      run.drift = 34;
      apply(run, { context: -18, quality: -5 });
    }
    run.throughputMultiplier = (1 + level(profile, "cache") * 0.12 + run.tempo)
      * (run.activeMode === "overclock" ? 1.55 : 1) * (boosted ? 1.22 : 1)
      * (activeNodes.length > 1 ? 1.12 : 1) * (stalled ? 0.86 : 1);
    // Cruise keeps a wall-clock floor; workload pressure still affects TPS and delivery.
    const baseline = run.activeMode === "cruise" && run.rollbackCount === 0 ? run.clock : 0;
    const limit = run.interventions === 0 && run.clock < 1800 && run.activeMode === "cruise"
      ? run.targetSec - 1 : run.targetSec;
    run.elapsedSec = Math.min(limit, Math.max(baseline, run.elapsedSec + delta * run.throughputMultiplier));
    return { rollback, tokens: delta * run.throughputMultiplier * run.yieldFactor };
  }

  function cost(profile, key) {
    return Math.ceil(prices[key] * 1.8 ** level(profile, key));
  }

  function settle(run, tokens, profile) {
    const quality = Math.round(run.qualityScore);
    const credits = Math.max(1, Math.round(tokens / 1800 * (0.55 + quality / 100)
      + run.interventions * 2 + level(profile, "distill") * 12));
    const points = Math.max(1, Math.round(quality / 20 + level(profile, "distill") * 2));
    profile.computeCredits += credits;
    profile.distillPoints += points;
    profile.supervisorRank = 1 + Math.floor(profile.distillPoints / 9);
    return { quality, credits, points, interventions: run.interventions, elapsed: Math.round(run.clock) };
  }

  return { nodeIds, prices, level, stages, create, apply, advance, cost, settle };
})();
