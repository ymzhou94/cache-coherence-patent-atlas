"use strict";
(() => {
  // sim/ts/shared/schema.ts
  var DEFAULT_SIM_CONFIG = {
    featureBits: [],
    baseFeatureBits: [],
    seed: 42,
    workloadId: 0,
    sampleInterval: 50,
    maxCycles: 1e4,
    pIssueWidth: 4,
    eIssueWidth: 2,
    robSize: 64,
    mshrCount: 16,
    l2Sets: 64,
    l2Ways: 8,
    l2NearLat: 4,
    l2FarLat: 8,
    l2SkidSize: 4,
    l2ReturnPorts: 1,
    l2NearRatioPct: 65,
    prefetchDegree: 2,
    prefetchDenyThresh: 2,
    secPrefetchCovPct: 60,
    priPrefetchMinDeg: 1,
    clusterToMergeHops: 2,
    mergeToCpHops: 5,
    ticksPerHop: 1,
    mergeConvertLat: 2,
    mergeQueueDepth: 8,
    downlinkInterval: 1,
    snoopOrdinaryLimit: 2,
    snoopServiceLat: 4,
    rtSnoopLat: 3,
    snoopPendingSlots: 8,
    dirWays: 8,
    pageFilterEntries: 64,
    slcSets: 64,
    slcWays: 8,
    slcTagLat: 4,
    slcDataLat: 6,
    slcMissPrepLat: 3,
    slcFirstPoolSlots: 16,
    slcMissPoolSlots: 8,
    slcSnoopPoolSlots: 8,
    slcRetrySlots: 4,
    slcQuotaP: 6,
    slcQuotaE: 4,
    slcQuotaRT: 4,
    slcQuotaGPU: 4,
    slcCleanWatermarkPct: 70,
    slcSharedTagGroup: 4,
    slcWbBufCap: 32,
    dramBanks: 8,
    dramBankGroups: 0,
    dramTRcd: 14,
    dramTRp: 14,
    dramTCas: 12,
    dramBurstCycles: 4,
    dramSameBankColumnCycles: 12,
    dramRowLines: 0,
    dramTRas: 51,
    dramTRtp: 6,
    dramTWr: 41,
    dramTWtr: 6,
    dramTRtw: 6,
    dramTCs: 3,
    mcReadQDepth: 16,
    mcWriteQDepth: 16,
    mcWriteDrainBatch: 8,
    mcMinReadsPerSwitch: 1,
    mcWriteHighThresholdPct: 75,
    mcWriteLowThresholdPct: 0,
    mcReadResponseCycles: 0,
    mcReadBufferEntries: 0,
    slcSharedDownstreamPort: 0,
    slcPrivateStoreNoAllocate: 0,
    slcUnpartitioned: 0,
    slcTouchOnCleanEvict: 0,
    mcWriteQueueForwardCycles: 0,
    mcCritReadFreeMin: 4,
    mcTotalCredits: 16,
    mcRtReservedCredits: 6,
    mcWriteHoldUntil: 0,
    dramRefreshInterval: 0,
    dramRefreshDur: 24,
    mcRtReadPriority: 0,
    pInjectPct: 45,
    eInjectPct: 25,
    rtInjectPct: 15,
    gpuInjectPct: 30,
    writeRatioPct: 25,
    partialWritePct: 35,
    sharedDataPct: 30,
    critReadPct: 25,
    rtDeadlineCycles: 60,
    burstLength: 8,
    workingSetLines: 256,
    pFreqMHz: 3500,
    eFreqMHz: 2e3,
    fabricFreqMHz: 1200,
    memDvfmLevel: 2,
    memPauseCycles: 0,
    simMode: 0,
    voltRampNs: 500,
    pllLockNs: 200,
    crossDomainRailGuard: 0,
    timeQuantumPs: 250,
    syntheticPeriodPs: 0,
    workStreamEnable: 0,
    schedQuantumNs: 400,
    migrationCostNs: 50,
    workArrivalRate: 30,
    workArriveWindowPct: 100,
    pmcVotePattern: 0,
    bit20InitWorkPrior: 2400,
    clpcPeriodNs: 400,
    thermalPowerCapMw: 4500,
    thermalTempCapCx10: 850,
    thermalTauNs: 25e3,
    clpcCeDecayPct: 35,
    tgPowerLimitMw: 1400,
    biuSatThreshPct: 70,
    biuPreferSameType: 0,
    biuHystSamples: 2,
    slcLatBoostThreshNs: 45,
    slcLatFilterShift: 0,
    mcIoTargetGbpsX10: 60,
    eL2Pj: 120,
    eFabricHopPj: 45,
    eSnoopPj: 90,
    eSlcPj: 260,
    eDramActPj: 1800,
    eDramRdWrPj: 1200,
    eDirFullWayPj: 80
  };

  // sim/ts/shared/trace-pairing.ts
  var MAX_EXTERNAL_REQ_ID = 1073741823;
  var JOB_DEMAND_TXID_BASE = 1073741824;
  var INTERNAL_TXID_BASE = 2147483648;
  function isInternalTxId(txId) {
    return txId >>> 0 >= INTERNAL_TXID_BASE;
  }
  function isJobDemandTxId(txId) {
    const u = txId >>> 0;
    return u >= JOB_DEMAND_TXID_BASE && u < INTERNAL_TXID_BASE;
  }
  function decodeJobDemandTxId(txId) {
    if (!isJobDemandTxId(txId)) return null;
    const u = txId >>> 0;
    return {
      jobId: u >>> 16 & 16383,
      memSeq: u & 65535
    };
  }
  function hasFullJobProvenance(t) {
    if (t.hasJobOrigin === true) return true;
    if (t.hasJobOrigin === false) return false;
    return typeof t.jobId === "number" && t.jobId > 0;
  }
  function getTraceJobTag(t) {
    if (hasFullJobProvenance(t)) {
      return { jobId: t.jobId ?? 0, memSeq: t.memSeq ?? 0 };
    }
    if (t.hasJobOrigin === false) {
      return null;
    }
    return decodeJobDemandTxId(t.txId);
  }
  function findBaselinePairedTrace(treatTx, baseTraces) {
    const id = treatTx.txId >>> 0;
    if (isInternalTxId(id)) {
      return {
        match: null,
        label: "",
        unpairedReason: `\u5185\u90E8\u751F\u6210\u4E8B\u52A1\uFF08\u9884\u53D6/\u5199\u56DE\uFF0C\u5185\u90E8\u7F16\u53F7 #${id}\uFF09\u65E0\u51BB\u7ED3\u8DE8\u914D\u7F6E ID\uFF0C\u4E0D\u6309\u81EA\u589E txId \u5F3A\u884C\u914D\u5BF9\u3002`
      };
    }
    const hasFullJobProv = hasFullJobProvenance(treatTx);
    const jobInfo = hasFullJobProv ? { jobId: treatTx.jobId ?? 0, memSeq: treatTx.memSeq ?? 0 } : treatTx.hasJobOrigin === false ? null : decodeJobDemandTxId(id);
    const candidate = hasFullJobProv ? baseTraces.find(
      (b) => hasFullJobProvenance(b) && (b.jobId ?? 0) === (treatTx.jobId ?? 0) && (b.memSeq ?? 0) === (treatTx.memSeq ?? 0)
    ) : baseTraces.find((b) => b.hasJobOrigin !== true && b.txId >>> 0 === id);
    if (!candidate) {
      return {
        match: null,
        label: "",
        unpairedReason: jobInfo ? `Baseline \u73AF\u5F62\u7F13\u51B2\uFF08\u6700\u8FD1 4,096 \u7B14\uFF09\u4E2D\u672A\u4FDD\u7559\u540C\u4F5C\u4E1A\u8BBF\u5B58 job #${jobInfo.jobId} \xB7 mem #${jobInfo.memSeq}\u3002` : `Baseline \u73AF\u5F62\u7F13\u51B2\uFF08\u6700\u8FD1 4,096 \u7B14\uFF09\u4E2D\u672A\u4FDD\u7559\u540C reqId=#${id} \u4E8B\u52A1\u3002`
      };
    }
    if (candidate.op !== treatTx.op || candidate.addr !== treatTx.addr) {
      return {
        match: null,
        label: "",
        unpairedReason: `Baseline \u540C\u7F16\u53F7 #${id} \u7684\u64CD\u4F5C\u6216\u5730\u5740\u4E0D\u4E00\u81F4\uFF0C\u5DF2\u62D2\u7EDD\u9519\u914D\u3002`
      };
    }
    if (jobInfo) {
      const migratedTag = candidate.clientId !== treatTx.clientId ? " \xB7 \u8DE8\u6838\u8FC1\u79FB\u5BF9\u7167" : "";
      return {
        match: candidate,
        label: `Baseline \u540C\u4F5C\u4E1A\u8BBF\u5B58\u5BF9\u7167 (job #${jobInfo.jobId} \xB7 mem #${jobInfo.memSeq}${migratedTag})`,
        unpairedReason: ""
      };
    }
    if (candidate.clientId !== treatTx.clientId) {
      return {
        match: null,
        label: "",
        unpairedReason: `Baseline \u540C reqId=#${id} \u5BA2\u6237\u7AEF\u4E0D\u4E00\u81F4\uFF0C\u5DF2\u62D2\u7EDD\u9519\u914D\u3002`
      };
    }
    return {
      match: candidate,
      label: "Baseline \u540C reqId \u5BF9\u7167",
      unpairedReason: ""
    };
  }

  // validation/gem5/traces/calibration/biu-shared-mc-isolation.json
  var biu_shared_mc_isolation_default = {
    config: {
      simMode: 1,
      timeQuantumPs: 250,
      pFreqMHz: 2200,
      pIssueWidth: 4,
      eFreqMHz: 2200,
      eIssueWidth: 4,
      fabricFreqMHz: 1200,
      memDvfmLevel: 0,
      mcTotalCredits: 6,
      mcReadQDepth: 16,
      l2RequestEntries: 1,
      l2MissEntries: 8,
      l2Sets: 8,
      l2Ways: 2,
      slcSets: 8,
      slcWays: 2,
      prefetchDegree: 0,
      clpcPeriodNs: 100,
      biuSatThreshPct: 65,
      biuHystSamples: 2,
      migrationCostNs: 30,
      biuPreferSameType: 1,
      pInjectPct: 0,
      eInjectPct: 0,
      rtInjectPct: 0,
      gpuInjectPct: 0,
      dramTRcd: 22,
      dramTRp: 22,
      dramTCas: 18
    },
    job: {
      jobId: 101,
      groupId: 0,
      arriveNs: 1e3,
      workInstr: 1800,
      memInterval: 15,
      wsBaseLine: 0,
      wsSpanLines: 512,
      priority: 10,
      prefCluster: 0,
      flags: 1
    },
    gpuReads: { clientId: 3, periodPs: 12e3, baseLine: 8192, count: 2333 },
    windowEndTick: 14e4,
    drainTicks: 1e5,
    variants: {
      "stay-p-peer-control": { featureBits: [25] },
      "move-p-peer": { featureBits: [24, 25] },
      "stay-p-e-control": { featureBits: [], eFreqMHz: 900, eIssueWidth: 2 },
      "move-e": { featureBits: [24], eFreqMHz: 900, eIssueWidth: 2 }
    }
  };

  // sim/ts/shared/shared-mc-workload.ts
  var SHARED_MC_WORKLOAD_ID = 6;
  var BLOCK_COUNT = 6;
  var BLOCK_STRIDE_LINES = 16384;
  function sharedMcInputs(timeQuantumPs) {
    const requests = [];
    const workItems = [];
    const blockPs = biu_shared_mc_isolation_default.windowEndTick * biu_shared_mc_isolation_default.config.timeQuantumPs;
    const background = biu_shared_mc_isolation_default.gpuReads;
    for (let i = 0; i < BLOCK_COUNT; i++) {
      const startPs = i * blockPs;
      const baseLine = i * BLOCK_STRIDE_LINES;
      workItems.push({
        ...biu_shared_mc_isolation_default.job,
        jobId: biu_shared_mc_isolation_default.job.jobId + i,
        arriveNs: biu_shared_mc_isolation_default.job.arriveNs + startPs / 1e3,
        wsBaseLine: biu_shared_mc_isolation_default.job.wsBaseLine + baseLine
      });
      for (let j = 0; j < background.count; j++) {
        requests.push({
          reqId: requests.length + 1,
          arriveCycle: Math.ceil((startPs + biu_shared_mc_isolation_default.config.timeQuantumPs + j * background.periodPs) / timeQuantumPs),
          clientId: background.clientId,
          op: 0,
          addr: (baseLine + background.baseLine + j) * 64
        });
      }
    }
    return { requests, workItems };
  }

  // validation/gem5/cases/rt-credit.json
  var rt_credit_default = {
    totalCredits: 4,
    reservedCredits: 1,
    deadlinePs: 125e3,
    cases: {
      "gpu-pressure": [
        { reqId: 1, arrivePs: 250, clientId: 3, op: 0, addr: 524288 },
        { reqId: 2, arrivePs: 6250, clientId: 3, op: 0, addr: 526400 },
        { reqId: 3, arrivePs: 12250, clientId: 3, op: 0, addr: 528512 },
        { reqId: 4, arrivePs: 18250, clientId: 3, op: 0, addr: 530624 },
        { reqId: 100, arrivePs: 26e3, clientId: 2, op: 0, addr: 686080, flags: 2 }
      ],
      "rt-burst": [
        { reqId: 1, arrivePs: 250, clientId: 2, op: 0, addr: 524288, flags: 2 },
        { reqId: 2, arrivePs: 7250, clientId: 2, op: 0, addr: 526400, flags: 2 },
        { reqId: 3, arrivePs: 25e3, clientId: 3, op: 0, addr: 686080 }
      ]
    }
  };

  // validation/gem5/cases/slc-scrub.json
  var slc_scrub_default = {
    initial: [
      { reqId: 101, arrivePs: 250, addr: 524288, op: 0 },
      { reqId: 1, arrivePs: 15e4, addr: 524288, op: 1, wordMask: 15, writeVer: 11 },
      { reqId: 102, arrivePs: 18e4, addr: 526336, op: 0 },
      { reqId: 2, arrivePs: 32e4, addr: 526336, op: 1, wordMask: 15, writeVer: 22 },
      { reqId: 3, arrivePs: 5e5, addr: 528384, op: 0 }
    ],
    cases: {
      gap: [
        { reqId: 4, arrivePs: 68e4, addr: 526336, op: 0 },
        { reqId: 5, arrivePs: 72e4, addr: 530432, op: 0 },
        { reqId: 6, arrivePs: 738e3, addr: 532480, op: 0 },
        { reqId: 7, arrivePs: 88e4, addr: 526336, op: 0 }
      ],
      overwrite: [
        { reqId: 4, arrivePs: 68e4, addr: 526336, op: 0 },
        { reqId: 5, arrivePs: 705e3, addr: 526336, op: 1, wordMask: 15, writeVer: 33 },
        { reqId: 6, arrivePs: 73e4, addr: 526336, op: 0 },
        { reqId: 7, arrivePs: 755e3, addr: 530432, op: 0 },
        { reqId: 8, arrivePs: 773e3, addr: 532480, op: 0 },
        { reqId: 9, arrivePs: 91e4, addr: 526336, op: 0 }
      ],
      pressure: [
        { reqId: 4, arrivePs: 53e4, addr: 530432, op: 0 },
        { reqId: 5, arrivePs: 56e4, addr: 532480, op: 0 },
        { reqId: 6, arrivePs: 8e5, addr: 526336, op: 0 }
      ],
      serial: [
        { reqId: 4, arrivePs: 8e4, addr: 534592, op: 1, wordMask: 15, writeVer: 55 },
        { reqId: 5, arrivePs: 26e4, addr: 536640, op: 1, wordMask: 15, writeVer: 66 },
        { reqId: 6, arrivePs: 95e4, addr: 526336, op: 0 }
      ]
    }
  };

  // validation/gem5/cases/snoop-owner-presets.json
  var snoop_owner_presets_default = {
    firstLine: 16384,
    firstStorePs: 1e4,
    storeSpacingPs: 4e4,
    firstReadPs: 7e5,
    readSpacingPs: 1250,
    cases: {
      "ordinary-backlog": {
        reads: 9,
        sensitiveIndices: [6, 8]
      },
      "sensitive-heavy": {
        reads: 14,
        sensitiveIndices: [6, 7, 8, 9, 10, 11, 12, 13]
      }
    }
  };

  // validation/gem5/cases/copyback-burst.json
  var copyback_burst_default = {
    calibration: {
      pairs: 6,
      firstLine: 2048,
      lineStride: 1,
      firstWriter: 0,
      firstVersion: 101,
      firstStorePs: 1e3,
      storeSpacingPs: 3500,
      firstPeerReadPs: 45e4,
      peerReadSpacingPs: 5e3
    },
    heldout: {
      pairs: 8,
      firstLine: 3741,
      lineStride: 13,
      firstWriter: 1,
      firstVersion: 270544960,
      firstStorePs: 2750,
      storeSpacingPs: 4750,
      firstPeerReadPs: 525e3,
      peerReadSpacingPs: 5750
    }
  };

  // sim/ts/shared/copyback-workload.ts
  var COPYBACK_BURST_WORKLOAD_ID = 8;
  function copybackBurstInputs(timeQuantumPs, set = "calibration") {
    const burst = copyback_burst_default[set];
    const requests = [];
    for (let line = 0; line < burst.pairs; line++) {
      const addr = (burst.firstLine + line * burst.lineStride) * 64;
      const writer = (line + burst.firstWriter) % 2 === 0 ? 0 : 1;
      requests.push({
        reqId: line + 1,
        arriveCycle: Math.ceil((burst.firstStorePs + line * burst.storeSpacingPs) / timeQuantumPs),
        clientId: writer,
        op: 1,
        addr,
        wordMask: 15,
        writeVer: burst.firstVersion + line
      });
      requests.push({
        reqId: burst.pairs + line + 1,
        arriveCycle: Math.ceil((burst.firstPeerReadPs + line * burst.peerReadSpacingPs) / timeQuantumPs),
        clientId: writer === 0 ? 1 : 0,
        op: 0,
        addr
      });
    }
    return requests.sort((a, b) => a.arriveCycle - b.arriveCycle || a.reqId - b.reqId);
  }

  // validation/gem5/cases/critical-read-turn.json
  var critical_read_turn_default = {
    freeWriteSlots: 4,
    writeCount: 12,
    baseWriteLine: 8192,
    writeStrideLines: 33,
    writeSpacingPs: 250,
    initialReadLine: 10240,
    independentBankLineOffset: 480,
    readbackPs: 32e4,
    calibration: { lineOffset: 0, criticalReadPs: 18e3, firstWriteVersion: 11 },
    heldout: { lineOffset: 1536, criticalReadPs: 23e3, firstWriteVersion: 270544960 },
    workbench: {
      storeCount: 24,
      storeSpacingPs: 2e3,
      criticalReadPs: 75e3,
      blockedBankLineOffset: 64
    }
  };

  // sim/ts/shared/critical-read-workload.ts
  var CRITICAL_READ_WORKLOAD_ID = 11;
  var CRITICAL_READ_CONFLICT_WORKLOAD_ID = 12;
  function criticalReadInputs(timeQuantumPs, sameBankConflict = false) {
    const { storeCount, storeSpacingPs, criticalReadPs, blockedBankLineOffset } = critical_read_turn_default.workbench;
    const requests = Array.from({ length: storeCount }, (_, i) => ({
      reqId: i + 1,
      clientId: 3,
      op: 1,
      addr: (critical_read_turn_default.baseWriteLine + i * critical_read_turn_default.writeStrideLines) * 64,
      arriveCycle: Math.ceil((critical_read_turn_default.writeSpacingPs + i * storeSpacingPs) / timeQuantumPs),
      wordMask: 15,
      writeVer: critical_read_turn_default.calibration.firstWriteVersion + i
    }));
    const readOffset = sameBankConflict ? blockedBankLineOffset : critical_read_turn_default.independentBankLineOffset;
    requests.push({
      reqId: 100,
      clientId: 0,
      op: 0,
      addr: (critical_read_turn_default.initialReadLine + readOffset) * 64,
      arriveCycle: Math.ceil(criticalReadPs / timeQuantumPs),
      flags: 1
    });
    return requests;
  }

  // validation/gem5/cases/prefetch-coverage-boundary.json
  var prefetch_coverage_boundary_default = {
    pairs: 12,
    baseLine: 1024,
    strideLines: 37,
    primaryDegree: 3,
    secondaryOffsetLines: 1,
    probes: { covered: 1, boundary: 3 },
    preset: { firstAnchorPs: 250, periodPs: 48e3, probeDelayPs: 16e4 },
    native: {
      firstAnchorNs: 500,
      periodNs: 1e3,
      probeDelayNs: 400,
      epochNs: 1e4,
      virtualBase: 4294967296,
      physicalBase: 67108864,
      profile: "a19-pro-p",
      clockMHz: 2200
    }
  };

  // sim/ts/shared/prefetch-coverage-workload.ts
  var PREFETCH_BOUNDARY_WORKLOAD_ID = 7;
  function prefetchCoverageInputs(timeQuantumPs, probe, timing = prefetch_coverage_boundary_default.preset) {
    const requests = [];
    for (let pair = 0; pair < prefetch_coverage_boundary_default.pairs; pair++) {
      const anchor = (prefetch_coverage_boundary_default.baseLine + pair * prefetch_coverage_boundary_default.strideLines) * 64;
      const arrival = timing.firstAnchorPs + pair * timing.periodPs;
      requests.push({
        reqId: 2 * pair + 1,
        clientId: 0,
        op: 0,
        addr: anchor,
        arriveCycle: Math.ceil(arrival / timeQuantumPs)
      });
      requests.push({
        reqId: 2 * pair + 2,
        clientId: 0,
        op: 0,
        addr: anchor + prefetch_coverage_boundary_default.probes[probe] * 64,
        arriveCycle: Math.ceil((arrival + timing.probeDelayPs) / timeQuantumPs)
      });
    }
    return requests.sort((a, b) => a.arriveCycle - b.arriveCycle || a.reqId - b.reqId);
  }

  // validation/gem5/cases/slc-quota.json
  var slc_quota_default = {
    calibration: {
      startPs: 250,
      spacingPs: 62500,
      baseLine: 4096,
      strideLines: 4,
      asymmetric: [0, 1, 2, 3, 4, 16, 0, 1, 2, 3, 4, 16],
      competition: [0, 1, 16, 17, 18, 19, 20, 21, 22, 1, 0]
    },
    heldout: {
      startPs: 2250,
      spacingPs: 67e3,
      baseLine: 6659,
      strideLines: 12,
      asymmetric: [0, 1, 2, 3, 4, 5, 16, 4, 3, 0, 5, 2, 1, 16],
      competition: [0, 1, 16, 17, 18, 19, 20, 21, 22, 1, 0, 22]
    },
    firstGpuLine: 16,
    probeStarts: {
      calibration: { asymmetric: 7, competition: 10 },
      heldout: { asymmetric: 8, competition: 10 }
    }
  };

  // sim/ts/shared/slc-quota-workload.ts
  var SLC_QUOTA_WORKLOAD_ID = 9;
  var SLC_QUOTA_COMPETITION_WORKLOAD_ID = 10;
  function slcQuotaInputs(timeQuantumPs, pattern = "asymmetric", set = "calibration") {
    const shape = slc_quota_default[set];
    return shape[pattern].map((line, index) => ({
      reqId: index + 1,
      arriveCycle: Math.ceil((shape.startPs + index * shape.spacingPs) / timeQuantumPs),
      clientId: line < slc_quota_default.firstGpuLine ? 2 : 3,
      op: 0,
      addr: (shape.baseLine + line * shape.strideLines) * 64
    }));
  }

  // sim/ts/shared/directed-workloads.ts
  function rtCreditInputs(q, kind) {
    return rt_credit_default.cases[kind].map(({ arrivePs, ...request }) => ({
      ...request,
      clientId: request.clientId,
      op: 0,
      arriveCycle: Math.ceil(arrivePs / q)
    }));
  }
  function slcScrubInputs(q, kind) {
    return [...slc_scrub_default.initial, ...slc_scrub_default.cases[kind]].map(({ arrivePs, ...request }) => ({
      ...request,
      clientId: 3,
      op: request.op,
      arriveCycle: Math.ceil(arrivePs / q)
    }));
  }
  function snoopOwnerInputs(q, kind) {
    const { firstLine, firstStorePs, storeSpacingPs, firstReadPs, readSpacingPs, cases } = snoop_owner_presets_default;
    const { reads, sensitiveIndices } = cases[kind];
    const stores = [];
    const loads = [];
    for (let i = 0; i < reads; i++) {
      const addr = (firstLine + i) * 64;
      stores.push({
        reqId: i + 1,
        clientId: 0,
        op: 1,
        addr,
        flags: 0,
        wordMask: 15,
        writeVer: 100 + i,
        arriveCycle: Math.ceil((firstStorePs + i * storeSpacingPs) / q)
      });
      loads.push({
        reqId: reads + i + 1,
        clientId: 1,
        op: 0,
        addr,
        flags: Number(sensitiveIndices.includes(i)),
        arriveCycle: Math.ceil((firstReadPs + i * readSpacingPs) / q)
      });
    }
    return stores.concat(loads);
  }
  var DIRECTED_REQUEST_INPUTS = {
    [PREFETCH_BOUNDARY_WORKLOAD_ID]: (q) => prefetchCoverageInputs(q, "boundary"),
    [COPYBACK_BURST_WORKLOAD_ID]: copybackBurstInputs,
    [SLC_QUOTA_WORKLOAD_ID]: slcQuotaInputs,
    [SLC_QUOTA_COMPETITION_WORKLOAD_ID]: (q) => slcQuotaInputs(q, "competition"),
    [CRITICAL_READ_WORKLOAD_ID]: criticalReadInputs,
    [CRITICAL_READ_CONFLICT_WORKLOAD_ID]: (q) => criticalReadInputs(q, true),
    13: (q) => rtCreditInputs(q, "gpu-pressure"),
    14: (q) => rtCreditInputs(q, "rt-burst"),
    15: (q) => slcScrubInputs(q, "gap"),
    16: (q) => slcScrubInputs(q, "overwrite"),
    17: (q) => snoopOwnerInputs(q, "ordinary-backlog"),
    18: (q) => snoopOwnerInputs(q, "sensitive-heavy")
  };

  // sim/ts/shared/run-scheduler.ts
  var AbRunScheduler = class {
    busy = false;
    pending = null;
    drainResolvers = [];
    hooks;
    constructor(hooks) {
      this.hooks = hooks;
    }
    isBusy() {
      return this.busy;
    }
    schedule(cfg) {
      const snap = this.hooks.cloneConfig(cfg);
      if (this.busy) {
        this.pending = snap;
        this.hooks.onQueued?.(snap);
        return;
      }
      void this.runLoop(snap);
    }
    cancelPending() {
      this.pending = null;
    }
    whenIdle() {
      if (!this.busy && this.pending === null) return Promise.resolve();
      return new Promise((resolve) => {
        this.drainResolvers.push(resolve);
      });
    }
    async runLoop(initialCfg) {
      this.busy = true;
      let nextCfg = initialCfg;
      try {
        while (nextCfg !== null) {
          const currentCfg = nextCfg;
          nextCfg = null;
          this.hooks.onStart?.(currentCfg);
          try {
            const result = await this.hooks.execute(currentCfg);
            this.hooks.onResult(result, currentCfg);
          } catch (err) {
            this.hooks.onError(err, currentCfg);
          }
          if (this.pending !== null) {
            nextCfg = this.pending;
            this.pending = null;
          }
        }
      } finally {
        this.busy = false;
        const waiters = this.drainResolvers.splice(0, this.drainResolvers.length);
        for (const resolve of waiters) resolve();
      }
    }
  };

  // data/sim-registry.json
  var sim_registry_default = {
    version: 1,
    workloads: [
      {
        id: 0,
        key: "mixed-frame-rt",
        name: "\u91CD\u8F7D\u5E27\u6E32\u67D3 + \u5B9E\u65F6\u663E\u793A\u6D41",
        summary: "P-core cluster \u70ED\u5DE5\u4F5C\u96C6\u53E0\u52A0 GPU \u7A81\u53D1\u6D41\u5F0F\u8BBF\u5B58\u4E0E Display/ISP \u786C\u671F\u9650\u5B9E\u65F6\u8BFB\uFF0C\u7528\u4E8E\u8BC4\u4F30 SLC \u914D\u989D\u3001\u5B9E\u65F6\u4FE1\u7528\u6C60\u3001\u5206\u9636\u6BB5\u51C6\u5165\u4E0E\u5173\u952E\u8BFB\u5207\u6362\u3002",
        defaults: {
          workloadId: 0,
          maxCycles: 1e4,
          rtDeadlineCycles: 60
        }
      },
      {
        id: 1,
        key: "cross-cluster-coherence",
        name: "\u8DE8 cluster \u5171\u4EAB\u6570\u636E\u4E0E\u6307\u9488\u8FFD\u9010",
        summary: "P/E cluster \u9AD8\u9891\u5171\u4EAB\u9875\u5199\u8BFB\u89E6\u53D1\u8FDC\u7AEF Modified copy-back \u4E0E snoop \u7ADE\u6001\uFF0C\u7528\u4E8E\u8BC4\u4F30\u6C47\u805A\u8282\u70B9\u65C1\u8DEF\u3001snoop \u9650\u989D\u3001\u9884\u671F\u72B6\u6001\u6302\u8D77\u4E0E\u76EE\u5F55 way \u6307\u793A\u3002",
        defaults: {
          workloadId: 1,
          maxCycles: 1e4,
          sharedDataPct: 75,
          mergeToCpHops: 7
        }
      },
      {
        id: 2,
        key: "prefetch-pollution",
        name: "\u524D\u53F0\u70ED\u96C6 + \u540E\u53F0\u8BEF\u9884\u53D6\u4E0E\u90E8\u5206\u5199",
        summary: "\u6B65\u957F\u8BBF\u95EE\u6DF7\u6742\u968F\u673A\u8DF3\u8DC3\u6D41\u4E0E\u90E8\u5206\u5B57\u5199\u5165\uFF0C\u7528\u4E8E\u8BC4\u4F30\u9884\u53D6\u9650\u5236\u8868\u3001\u4E3B\u6B21\u9884\u53D6\u5668\u534F\u540C\u9650\u6D41\u3001\u90E8\u5206\u6709\u6548\u884C\u5408\u5E76\u4E0E\u5171\u4EAB tag \u7F3A\u5931\u5408\u5E76\u3002",
        defaults: {
          workloadId: 2,
          maxCycles: 1e4,
          prefetchDegree: 3,
          partialWritePct: 60
        }
      },
      {
        id: 3,
        key: "write-heavy-pressure",
        name: "\u9AD8\u5199\u56DE\u538B\u529B\u4E0E\u8D44\u6E90\u6C60\u62E5\u585E",
        summary: "\u9AD8\u9891\u5199\u5165\u4E0E\u810F\u884C\u9010\u51FA\u5236\u9020\u8BFB\u8BF1\u53D1\u5199\u56DE\u53CA MC \u5199\u8F6E\u6B21\u963B\u585E\uFF0C\u7528\u4E8E\u8BC4\u4F30\u5206\u9636\u6BB5\u9884\u7559/\u91CD\u8BD5\u69FD\u3001\u4E3B\u52A8\u810F\u884C\u6E05\u6D17\u4E0E\u5173\u952E\u8BFB\u63D0\u524D\u5207\u8F6E\u6B21\u3002",
        defaults: {
          workloadId: 3,
          maxCycles: 1e4,
          writeRatioPct: 60,
          partialWritePct: 50
        }
      },
      {
        id: 4,
        key: "p2b-serial-coproc-offload",
        name: "Phase 2B \xB7 \u4E32\u884C\u534F\u5904\u7406\u5378\u8F7D\u6D41",
        summary: "\u591A\u65F6\u949F\u57DF\u7269\u7406\u65F6\u95F4\u6A21\u5F0F\u4E0B\u8FD0\u884C\u4E32\u884C\u8BA1\u7B97\u578B\u534F\u5904\u7406\u5668\u5378\u8F7D\u4F5C\u4E1A\uFF08\u542B\u4E2D\u70B9\u5378\u8F7D\u4E0E\u5524\u9192\u6062\u590D\uFF09\uFF0C\u7528\u4E8E\u8BC4\u4F30 US11494193B2 \u63A7\u5236\u91CF\u521D\u503C\u6062\u590D\u4E0E CLPC \u8C03\u9891\u54CD\u5E94\u3002",
        defaults: {
          workloadId: 4,
          maxCycles: 24e3,
          simMode: 1,
          workStreamEnable: 1,
          timeQuantumPs: 250,
          workArrivalRate: 15,
          clpcPeriodNs: 180,
          clpcCeDecayPct: 55,
          pInjectPct: 0,
          eInjectPct: 0,
          rtInjectPct: 0,
          gpuInjectPct: 0
        }
      },
      {
        id: 5,
        key: "p2b-cold-dram-offload",
        name: "Phase 2B \xB7 \u51B7\u96C6 DRAM \u5378\u8F7D\u6D41",
        summary: "\u591A\u65F6\u949F\u57DF\u7269\u7406\u65F6\u95F4\u6A21\u5F0F\u4E0B\u8FD0\u884C\u51B7\u5DE5\u4F5C\u96C6 DRAM \u8BBF\u5B58\u53D7\u9650\u7684\u534F\u5904\u7406\u5668\u5378\u8F7D\u4F5C\u4E1A\uFF0C\u7528\u4E8E\u8BC4\u4F30 US11494193B2 \u5728\u8BBF\u5B58\u505C\u987F\u5C3E\u90E8\u6062\u590D\u9AD8\u9891\u7684\u8FB9\u754C\u53CD\u4F8B\u3002",
        defaults: {
          workloadId: 5,
          maxCycles: 24e3,
          simMode: 1,
          workStreamEnable: 1,
          timeQuantumPs: 250,
          workArrivalRate: 15,
          clpcPeriodNs: 180,
          clpcCeDecayPct: 55,
          l2Sets: 8,
          l2Ways: 2,
          slcSets: 8,
          slcWays: 2,
          prefetchDegree: 0,
          pInjectPct: 0,
          eInjectPct: 0,
          rtInjectPct: 0,
          gpuInjectPct: 0
        }
      },
      {
        id: 6,
        key: "shared-mc-cold-reads",
        name: "\u5171\u4EAB MC \xB7 \u51B7\u8BFB\u4E0E\u80CC\u666F DMA",
        summary: "\u516D\u6BB5\u56FA\u5B9A\u8F68\u8FF9\u3002\u6BCF\u6BB5\u6267\u884C 120 \u7B14\u4F9D\u8D56\u8BFB\uFF0C\u80CC\u666F DMA \u8BFB\u53D6\u53E6\u4E00\u6BB5\u7269\u7406\u5730\u5740\u3002P-core \u548C E-core \u5171\u7528\u540C\u4E00\u4E2A MC\u3002",
        defaults: {
          workloadId: 6,
          maxCycles: 84e4,
          simMode: 1,
          workStreamEnable: 1,
          timeQuantumPs: 250,
          pInjectPct: 0,
          eInjectPct: 0,
          rtInjectPct: 0,
          gpuInjectPct: 0
        }
      },
      {
        id: 7,
        key: "prefetch-coverage-boundary",
        name: "\u9884\u53D6\u8986\u76D6\u8FB9\u754C",
        summary: "12 \u7EC4\u51B7\u8BFB\u3002\u6BCF\u7EC4\u5148\u8BBF\u95EE\u8D77\u59CB\u7F13\u5B58\u884C\uFF0C\u968F\u540E\u8BFB\u5176\u540E\u7684\u7B2C\u4E09\u884C\uFF0C\u7528\u6765\u89C2\u6D4B\u4E3B\u9884\u53D6\u8282\u6D41\u540E\u5931\u53BB\u7684\u8986\u76D6\u3002",
        defaults: {
          workloadId: 7,
          maxCycles: 1e4,
          simMode: 1,
          workStreamEnable: 0,
          timeQuantumPs: 250
        }
      },
      {
        id: 8,
        key: "copyback-burst",
        name: "\u8DE8 cluster copy-back \u7A81\u53D1",
        summary: "\u4E24\u4E2A cluster \u4EA4\u66FF\u5199\u5165\u516D\u6761\u72EC\u7ACB\u7F13\u5B58\u884C\u3002\u5199\u5165\u5B8C\u6210\u540E\uFF0C\u7531\u5BF9\u7AEF cluster \u4EE5\u56FA\u5B9A\u95F4\u9694\u8BFB\u56DE\u8FD9\u4E9B\u884C\uFF0C\u7528\u4E8E\u6BD4\u8F83 CP \u8FD4\u56DE\u4E0E\u6C47\u805A\u8282\u70B9\u672C\u5730\u56DE\u586B\u3002",
        defaults: {
          workloadId: 8,
          maxCycles: 1e4,
          simMode: 1,
          workStreamEnable: 0,
          timeQuantumPs: 250
        }
      },
      {
        id: 9,
        key: "slc-quota-reuse",
        name: "SLC \u914D\u989D\u4E0E\u540C\u7EC4\u7F13\u5B58\u884C\u590D\u7528",
        summary: "\u5B9E\u65F6\u5BA2\u6237\u7AEF\u548C GPU \u5148\u586B\u5165\u540C\u4E00\u7F13\u5B58\u7EC4\uFF0C\u518D\u8BFB\u53D6\u540C\u6837\u7684\u7F13\u5B58\u884C\uFF0C\u89C2\u5BDF\u4F7F\u7528\u7A7A\u95F2\u8DEF\u6570\u80FD\u5426\u4FDD\u7559\u70ED\u70B9\u6570\u636E\u3002",
        defaults: {
          workloadId: 9,
          maxCycles: 1e4,
          simMode: 1,
          workStreamEnable: 0,
          timeQuantumPs: 250
        }
      },
      {
        id: 10,
        key: "slc-quota-competition",
        name: "SLC \u914D\u989D\u4E0E\u8DE8\u8BF7\u6C42\u7EC4\u9010\u51FA",
        summary: "\u5B9E\u65F6\u5BA2\u6237\u7AEF\u9884\u70ED\u4E24\u6761\u7F13\u5B58\u884C\u3002GPU \u968F\u540E\u8BBF\u95EE\u6620\u5C04\u5230\u540C\u4E00\u7F13\u5B58\u7EC4\u7684\u4E03\u6761\u65B0\u884C\uFF0C\u518D\u6838\u5BF9\u524D\u4E24\u6761\u7F13\u5B58\u884C\u662F\u5426\u4FDD\u7559\u3002",
        defaults: {
          workloadId: 10,
          maxCycles: 1e4,
          simMode: 1,
          workStreamEnable: 0,
          timeQuantumPs: 250
        }
      },
      {
        id: 11,
        key: "critical-read-independent-bank",
        name: "\u5199\u8F6E\u6B21\u4E2D\u7684\u72EC\u7ACB bank \u5173\u952E\u8BFB",
        summary: "GPU \u5168\u884C\u5199\u9010\u51FA SLC \u810F\u884C\u3002MC \u5F00\u59CB\u5199\u8F6E\u6B21\u540E\uFF0C\u4E00\u7B14\u5173\u952E\u8BFB\u8BBF\u95EE\u4E0D\u4E0E\u65E2\u6709\u5199\u56DE\u51B2\u7A81\u7684 DRAM bank\u3002",
        defaults: {
          workloadId: 11,
          maxCycles: 1e4,
          simMode: 1,
          workStreamEnable: 0,
          timeQuantumPs: 250
        }
      },
      {
        id: 12,
        key: "critical-read-bank-conflict",
        name: "\u5199\u8F6E\u6B21\u4E2D\u7684\u540C bank \u5F02 row \u5173\u952E\u8BFB",
        summary: "\u4FDD\u7559\u540C\u4E00\u6279 SLC \u5199\u56DE\uFF0C\u5173\u952E\u8BFB\u6539\u5230\u5148\u524D\u5199\u56DE\u4F7F\u7528\u7684 DRAM bank \u7684\u53E6\u4E00 row\u3002\u8BFB\u547D\u4EE4\u9700\u7B49\u5F85\u5199\u6062\u590D\u3001\u9884\u5145\u7535\u548C\u6FC0\u6D3B\u3002",
        defaults: {
          workloadId: 12,
          maxCycles: 1e4,
          simMode: 1,
          workStreamEnable: 0,
          timeQuantumPs: 250
        }
      },
      {
        id: 13,
        key: "rt-credit-gpu-pressure",
        name: "GPU \u5360\u6EE1\u5171\u4EAB credit \u65F6\u7684 RT \u8BFB",
        summary: "\u5148\u53D1\u51FA\u56DB\u7B14 GPU \u51B7\u8BFB\uFF0C\u518D\u5411\u53E6\u4E00\u4E2A DRAM bank \u53D1\u51FA RT \u8BFB\u3002\u89C2\u5BDF RT \u8BFB\u4F55\u65F6\u8FDB\u5165 MC\uFF0C\u4EE5\u53CA\u7B2C\u56DB\u7B14 GPU \u8BFB\u4F55\u65F6\u5B8C\u6210\u3002",
        defaults: {
          workloadId: 13,
          maxCycles: 1e4,
          simMode: 1,
          workStreamEnable: 0,
          timeQuantumPs: 250
        }
      },
      {
        id: 14,
        key: "rt-credit-rt-burst",
        name: "RT \u6C60\u6EE1\u65F6\u7684\u8FDE\u7EED\u8BFB",
        summary: "\u8FDE\u7EED\u53D1\u51FA\u4E24\u7B14 RT \u51B7\u8BFB\uFF0C\u518D\u53D1\u51FA\u4E00\u7B14 GPU \u51B7\u8BFB\u3002\u89C2\u5BDF\u7B2C\u4E8C\u7B14 RT \u8BFB\u662F\u5426\u9700\u8981\u7B49\u5F85\u672C\u6C60\u56DE\u6536 credit\u3002",
        defaults: {
          workloadId: 14,
          maxCycles: 1e4,
          simMode: 1,
          workStreamEnable: 0,
          timeQuantumPs: 250
        }
      },
      {
        id: 15,
        key: "slc-scrub-gap",
        name: "\u8BFB\u7A81\u53D1\u4E4B\u95F4\u7684 SLC \u4E3B\u52A8\u6E05\u6D17",
        summary: "\u4E24\u6761 SLC \u7F13\u5B58\u884C\u5199\u810F\u540E\uFF0C\u51B7\u8BFB\u9010\u51FA\u7B2C\u4E00\u6761\u3002\u4E0B\u6B21\u8BFB\u7A81\u53D1\u524D\uFF0Ccache walk \u53EF\u63D0\u524D\u5199\u56DE\u7B2C\u4E8C\u6761\u5E76\u4FDD\u7559\u5B83\u7684\u6709\u6548\u72B6\u6001\u3002",
        defaults: {
          workloadId: 15,
          maxCycles: 1e4,
          simMode: 1,
          workStreamEnable: 0,
          timeQuantumPs: 250
        }
      },
      {
        id: 16,
        key: "slc-scrub-overwrite",
        name: "SLC \u4E3B\u52A8\u6E05\u6D17\u540E\u8986\u5199\u540C\u4E00\u884C",
        summary: "\u5728\u7B2C\u4E8C\u6761\u7F13\u5B58\u884C\u88AB\u6E05\u6D17\u540E\u5199\u5165\u65B0\u7248\u672C\u3002\u8BE5\u884C\u4E0B\u4E00\u6B21\u9010\u51FA\u65F6\u4ECD\u9700\u5199\u56DE\uFF0C\u6838\u5BF9\u989D\u5916 DRAM \u5199\u5165\u548C\u6700\u65B0\u6570\u636E\u3002",
        defaults: {
          workloadId: 16,
          maxCycles: 1e4,
          simMode: 1,
          workStreamEnable: 0,
          timeQuantumPs: 250
        }
      },
      {
        id: 17,
        key: "snoop-owner-ordinary-backlog",
        name: "\u666E\u901A snoop \u5148\u5165\u961F",
        summary: "P-core cluster \u5148\u5199 9 \u6761\u7F13\u5B58\u884C\u3002E-core cluster \u968F\u540E\u53D1\u51FA 9 \u7B14\u8BFB\uFF0C\u5176\u4E2D\u7B2C 7\u30019 \u7B14\u6807\u8BB0\u4E3A\u5EF6\u8FDF\u654F\u611F\u3002\u89C2\u5BDF\u5B83\u4EEC\u5728\u6240\u6709\u8005 snoop \u961F\u5217\u4E2D\u7684\u7B49\u5F85\u65F6\u95F4\u3002",
        defaults: {
          workloadId: 17,
          maxCycles: 1e4,
          simMode: 1,
          workStreamEnable: 0,
          timeQuantumPs: 250
        }
      },
      {
        id: 18,
        key: "snoop-owner-sensitive-heavy",
        name: "\u5EF6\u8FDF\u654F\u611F snoop \u5BC6\u96C6\u5230\u8FBE",
        summary: "P-core cluster \u5148\u5199 14 \u6761\u7F13\u5B58\u884C\u3002E-core cluster \u968F\u540E\u53D1\u51FA 14 \u7B14\u8BFB\uFF0C\u672B 8 \u7B14\u6807\u8BB0\u4E3A\u5EF6\u8FDF\u654F\u611F\u3002\u89C2\u5BDF\u666E\u901A snoop \u88AB\u8D8A\u8FC7\u540E\u6700\u6162\u4E00\u7B14\u8BFB\u7684\u5B8C\u6210\u65F6\u95F4\u3002",
        defaults: {
          workloadId: 18,
          maxCycles: 1e4,
          simMode: 1,
          workStreamEnable: 0,
          timeQuantumPs: 250
        }
      }
    ],
    patents: [
      {
        id: "US11893241B1",
        bit: 0,
        ip: "cpu-l2",
        name: "\u4E0D\u540C\u8DDD\u79BB\u9635\u5217\u7EC4\u7684\u53EF\u53D8\u4E14\u6709\u754C\u547D\u4E2D\u5EF6\u8FDF",
        claimRef: "\u6743 1\uFF0C\u56FE 2\u20133",
        figure: 2,
        benefitPreset: {
          maxCycles: 5e4,
          seed: 42,
          workloadId: 0,
          l2NearLat: 3,
          l2FarLat: 10,
          l2NearRatioPct: 75,
          l2SkidSize: 6,
          simMode: 1,
          timeQuantumPs: 125,
          syntheticPeriodPs: 625,
          pFreqMHz: 1600,
          eFreqMHz: 1600,
          fabricFreqMHz: 1600,
          memDvfmLevel: 2,
          sampleInterval: 250,
          rtDeadlineCycles: 300
        },
        benefitContract: {
          metric: "stageLatency.l2",
          timing: "L2 \u547D\u4E2D\u8BBF\u95EE\u81F3\u8FD4\u56DE\u6838\u5FC3\uFF08\u5747\u503C\uFF0C\u5355\u4F4D\u4E3A 125 ps \u65F6\u95F4\u6B65\uFF09",
          direction: "decrease",
          tradeoff: "\u5141\u8BB8\u540C\u62CD\u8FD4\u56DE\u53E3\u7ADE\u4E89\u5F15\u5165\u5C11\u91CF skid buffer \u7F13\u51B2\u5F00\u9500",
          summary: "\u8FD1\u9635\u5217\u5360\u6BD4 75% \u4E14 skid buffer \u5145\u8DB3\u65F6\uFF0CL2 \u5E73\u5747\u8BBF\u95EE\u5EF6\u8FDF\u3001\u7AEF\u5230\u7AEF\u5747\u503C\u4E0E P99 \u5747\u4E0B\u964D",
          verifiedCycles: 5e4,
          verifiedSeed: 42,
          maxDropDeltaPct: 2.5,
          minCompleted: 500
        },
        counterexamplePreset: {
          maxCycles: 5e4,
          seed: 42,
          workloadId: 0,
          pInjectPct: 95,
          eInjectPct: 10,
          rtInjectPct: 5,
          gpuInjectPct: 5,
          workingSetLines: 32,
          l2NearLat: 3,
          l2FarLat: 10,
          l2NearRatioPct: 25,
          l2SkidSize: 1,
          simMode: 1,
          timeQuantumPs: 125,
          syntheticPeriodPs: 625,
          pFreqMHz: 1600,
          eFreqMHz: 1600,
          fabricFreqMHz: 1600,
          memDvfmLevel: 2,
          sampleInterval: 250,
          rtDeadlineCycles: 300
        },
        counterexampleContract: {
          metric: "demandDropped",
          timing: "\u6574\u7A97\u53E3\u5F00\u653E\u73AF\u51C6\u5165\u4E22\u5F03\u7B14\u6570\uFF08\u4E0E\u5B8C\u6210\u91CF\u3001P99 \u8054\u68C0\uFF09",
          direction: "increase",
          tradeoff: "\u5355\u7B14\u8FD1\u7EC4\u547D\u4E2D\u4ECD\u66F4\u5FEB\uFF0C\u4F46 1 \u9879 skid buffer \u53CD\u538B\u62C9\u9AD8\u4E22\u5F03\u91CF\u4E0E\u5C3E\u90E8 P99 \u5E76\u538B\u4F4E\u5B8C\u6210\u91CF",
          summary: "\u9AD8 L2 \u547D\u4E2D\u7387\u4E0B 1 \u9879 skid buffer \u6EE1\u963B\u585E\u51C6\u5165\uFF0C\u4E22\u5F03\u7B14\u6570\u663E\u8457\u5347\u9AD8",
          verifiedCycles: 5e4,
          verifiedSeed: 42,
          maxDropDeltaPct: 12,
          minCompleted: 500
        },
        combos: [
          "US10795818B1",
          "US12306762B1"
        ]
      },
      {
        id: "US12306762B1",
        bit: 1,
        ip: "cpu-l2",
        name: "\u6291\u5236\u66FE\u7ECF\u65E0\u7528\u7684\u9884\u53D6\u5730\u5740\uFF08\u9884\u53D6\u9650\u5236\u8868\uFF09",
        claimRef: "\u6743 1\u20132\uFF0C\u56FE 6\u20138",
        figure: 3,
        benefitPreset: {
          maxCycles: 5e4,
          seed: 42,
          workloadId: 2,
          pInjectPct: 30,
          eInjectPct: 10,
          rtInjectPct: 5,
          gpuInjectPct: 5,
          l2Sets: 8,
          l2Ways: 2,
          workingSetLines: 128,
          prefetchDegree: 3,
          prefetchDenyThresh: 1,
          simMode: 1,
          timeQuantumPs: 125,
          syntheticPeriodPs: 625,
          pFreqMHz: 1600,
          eFreqMHz: 1600,
          fabricFreqMHz: 1600,
          memDvfmLevel: 2,
          sampleInterval: 250,
          rtDeadlineCycles: 300
        },
        benefitContract: {
          metric: "ip.prefetchUnusedEvict",
          timing: "\u6574\u7A97\u53E3 L2 \u672A\u547D\u4E2D\u5373\u88AB\u9010\u51FA\u7684\u65E0\u7528\u9884\u53D6\u884C\u8BA1\u6570",
          direction: "decrease",
          tradeoff: "\u5141\u8BB8\u5C11\u91CF\u540E\u7EED\u590D\u7528\u884C\u7531\u9700\u6C42\u8BFB\u8865\u53D6",
          summary: "\u4E0D\u89C4\u5219\u6D41\u4E0B\u9650\u5236\u8868\u6291\u5236\u91CD\u590D\u65E0\u7528\u9884\u53D6\uFF0C\u964D\u4F4E\u65E0\u7528\u9010\u51FA\u5E76\u7F29\u77ED\u5E73\u5747\u8BBF\u5B58\u5EF6\u8FDF",
          verifiedCycles: 5e4,
          verifiedSeed: 42,
          maxDropDeltaPct: 2.5,
          minCompleted: 500
        },
        counterexamplePreset: {
          maxCycles: 5e4,
          seed: 42,
          workloadId: 0,
          pInjectPct: 45,
          eInjectPct: 15,
          rtInjectPct: 5,
          gpuInjectPct: 5,
          l2Sets: 8,
          l2Ways: 2,
          workingSetLines: 48,
          prefetchDegree: 3,
          prefetchDenyThresh: 1,
          simMode: 1,
          timeQuantumPs: 125,
          syntheticPeriodPs: 625,
          pFreqMHz: 1600,
          eFreqMHz: 1600,
          fabricFreqMHz: 1600,
          memDvfmLevel: 2,
          sampleInterval: 250,
          rtDeadlineCycles: 300
        },
        counterexampleContract: {
          metric: "ip.prefetchUseful",
          timing: "\u6574\u7A97\u53E3\u88AB\u540E\u7EED\u9700\u6C42\u8BBF\u95EE\u547D\u4E2D\u7684\u6709\u6548\u9884\u53D6\u8BA1\u6570",
          direction: "decrease",
          tradeoff: "\u5C0F\u5BB9\u91CF L2 \u53D1\u751F\u4E34\u65F6\u5BB9\u91CF\u9010\u51FA\u540E\uFF0C\u9608\u503C=1 \u8FC7\u4E25\u8BEF\u6740\u53EF\u590D\u7528\u9884\u53D6\uFF0C\u964D\u4F4E\u6709\u6548\u9884\u53D6\u547D\u4E2D\u6570",
          summary: "\u5BB9\u91CF\u6296\u52A8\u53E0\u52A0\u4F4E\u95E8\u69DB\u9650\u5236\u8868\u5BFC\u81F4\u6709\u6548\u9884\u53D6\u88AB\u8BEF\u6291\u5236",
          verifiedCycles: 5e4,
          verifiedSeed: 42,
          maxDropDeltaPct: 12,
          minCompleted: 500
        },
        combos: [
          "US11176045B2",
          "US9043570B2"
        ]
      },
      {
        id: "US11176045B2",
        bit: 2,
        ip: "cpu-l2",
        name: "\u6B21\u9884\u53D6\u5668\u56DE\u62A5\u8986\u76D6\uFF0C\u4E3B\u9884\u53D6\u5668\u9650\u91CF",
        claimRef: "\u6743 1\uFF0C\u56FE 3\u20135",
        figure: 2,
        benefitPreset: {
          maxCycles: 5e4,
          seed: 42,
          workloadId: 2,
          prefetchDegree: 3,
          priPrefetchMinDeg: 1,
          secPrefetchCovPct: 80,
          simMode: 1,
          timeQuantumPs: 125,
          syntheticPeriodPs: 625,
          pFreqMHz: 1600,
          eFreqMHz: 1600,
          fabricFreqMHz: 1600,
          memDvfmLevel: 2,
          sampleInterval: 250,
          rtDeadlineCycles: 300
        },
        benefitContract: {
          metric: "ip.prefetchIssued",
          timing: "\u6574\u7A97\u53E3 L2 \u5B9E\u9645\u53D1\u51FA\u7684\u53BB\u91CD\u9884\u53D6\u8BF7\u6C42\u6570",
          direction: "decrease",
          tradeoff: "\u4F9D\u8D56\u6B21\u9884\u53D6\u5668\u7EF4\u6301\u8986\u76D6\u5EA6\uFF0C\u4E3B\u9884\u53D6\u5EA6\u6570\u4FDD\u5E95 1",
          summary: "\u6B21\u9884\u53D6\u5B9E\u6D4B\u8986\u76D6\u53CD\u9988\u6536\u7D27\u4E3B\u9884\u53D6\u53D1\u5C04\u91CF\uFF0C\u540C\u65F6\u964D\u4F4E\u5E73\u5747\u5EF6\u8FDF\u4E0E DRAM \u5E26\u5BBD\u5360\u7528",
          verifiedCycles: 5e4,
          verifiedSeed: 42,
          maxDropDeltaPct: 2.5,
          minCompleted: 500
        },
        counterexamplePreset: {
          maxCycles: 1e4,
          seed: 42,
          workloadId: 7,
          simMode: 1,
          workStreamEnable: 0,
          timeQuantumPs: 250,
          pFreqMHz: 2200,
          memDvfmLevel: 1,
          prefetchDegree: 3,
          priPrefetchMinDeg: 1,
          secPrefetchCovPct: 100
        },
        counterexampleContract: {
          metric: "latMean",
          timing: "LSU \u53D1\u51FA\u81F3\u6570\u636E\u8FD4\u56DE\u6838\u5FC3\uFF08\u5168\u9700\u6C42\u5747\u503C cycles\uFF09",
          direction: "increase",
          tradeoff: "\u6B21\u9884\u53D6\u5668\u8986\u76D6\u4E0B\u4E00\u884C\uFF1B\u4E3B\u9884\u53D6\u5EA6\u4ECE 3 \u964D\u81F3 2 \u540E\uFF0C\u968F\u540E\u8BBF\u95EE\u7684\u7B2C\u4E09\u884C\u5931\u53BB\u9884\u53D6",
          summary: "24 \u7B14\u6210\u5BF9\u9700\u6C42\u8BFB\u5747\u5B8C\u6210\uFF0C\u7B2C\u4E09\u884C\u7684 L2 \u7F3A\u5931\u4F7F\u8282\u6D41\u7EC4\u7684\u5E73\u5747\u5EF6\u8FDF\u4E0A\u5347",
          verifiedCycles: 1e4,
          verifiedSeed: 42,
          maxDropDeltaPct: 0,
          minCompleted: 24
        },
        combos: [
          "US12306762B1"
        ]
      },
      {
        id: "US11016913B1",
        bit: 3,
        ip: "fabric-cp",
        name: "\u6C47\u805A\u8282\u70B9\u628A copy-back \u54CD\u5E94\u8F6C\u6210\u8DE8 cluster \u56DE\u586B",
        claimRef: "\u6743 1\u20133\u300110\uFF0C\u56FE 2\u20134",
        figure: 5,
        benefitPreset: {
          maxCycles: 1e4,
          seed: 42,
          workloadId: 8,
          simMode: 1,
          workStreamEnable: 0,
          timeQuantumPs: 250,
          pFreqMHz: 1200,
          eFreqMHz: 1200,
          fabricFreqMHz: 1200,
          memDvfmLevel: 1,
          clpcPeriodNs: 1e5,
          prefetchDegree: 0,
          mergeToCpHops: 8,
          mergeConvertLat: 2,
          mergeQueueDepth: 2,
          copybackSharedEgress: true,
          copybackDataVcDepth: 4,
          snoopOwnerTransport: true,
          snoopServiceLat: 1
        },
        benefitContract: {
          metric: "latMean",
          timing: "\u8BF7\u6C42\u88AB CPU cluster \u63A5\u53D7\u5230\u54CD\u5E94\u8FD4\u56DE\uFF08\u8BF7\u6C42\u5747\u503C\uFF0C250 ps/tick\uFF09",
          direction: "decrease",
          tradeoff: "\u539F\u59CB copy-back \u4E0E\u672C\u5730\u56DE\u586B\u5171\u7528\u6C47\u805A\u8282\u70B9\u7684\u8F93\u51FA\uFF0C\u539F\u54CD\u5E94\u4ECD\u9001\u8FBE CP\u3002",
          summary: "\u6C47\u805A\u8282\u70B9\u4E0E CP \u4E4B\u95F4\u7684\u5355\u5411\u94FE\u8DEF\u5EF6\u8FDF\u4E3A 8 \u4E2A\u4E92\u8FDE\u5468\u671F\u3002\u542F\u7528\u672C\u5730\u56DE\u586B\u540E\uFF0C\u516D\u7B14\u5BF9\u7AEF\u8BFB\u7684\u5E73\u5747\u54CD\u5E94\u65F6\u95F4\u7F29\u77ED\u3002",
          verifiedCycles: 1e4,
          verifiedSeed: 42,
          maxDropDeltaPct: 0,
          minCompleted: 12
        },
        counterexamplePreset: {
          maxCycles: 1e4,
          seed: 42,
          workloadId: 8,
          simMode: 1,
          workStreamEnable: 0,
          timeQuantumPs: 250,
          pFreqMHz: 1200,
          eFreqMHz: 1200,
          fabricFreqMHz: 1200,
          memDvfmLevel: 1,
          clpcPeriodNs: 1e5,
          prefetchDegree: 0,
          mergeToCpHops: 1,
          mergeConvertLat: 14,
          mergeQueueDepth: 2,
          copybackSharedEgress: true,
          copybackDataVcDepth: 4,
          snoopOwnerTransport: true,
          snoopServiceLat: 1
        },
        counterexampleContract: {
          metric: "latMean",
          timing: "\u8BF7\u6C42\u88AB cluster \u63A5\u53D7\u5230\u54CD\u5E94\u8FD4\u56DE\uFF08\u8BF7\u6C42\u5747\u503C\uFF0C250 ps/tick\uFF09",
          direction: "increase",
          tradeoff: "\u6C47\u805A\u8282\u70B9\u4E0E CP \u4E4B\u95F4\u7684\u5355\u5411\u94FE\u8DEF\u5EF6\u8FDF\u4E3A 1 \u4E2A\u4E92\u8FDE\u5468\u671F\uFF0C\u8F6C\u6362\u670D\u52A1\u9700 14 \u4E2A\u5468\u671F\u3002\u6DF1\u5EA6\u4E3A 2 \u7684\u8F6C\u6362\u961F\u5217\u6EE1\u65F6\uFF0C\u65B0\u589E\u8BFB\u7ECF CP \u56DE\u586B\u3002",
          summary: "\u516D\u7B14\u9884\u7F6E\u5199\u5165\u5728\u4E24\u4FA7\u8017\u65F6\u76F8\u540C\u3002\u542F\u7528\u672C\u5730\u56DE\u586B\u540E\uFF0C\u516D\u7B14\u5BF9\u7AEF\u8BFB\u7684\u5E73\u5747\u54CD\u5E94\u65F6\u95F4\u4E0A\u5347\u3002",
          verifiedCycles: 1e4,
          verifiedSeed: 42,
          maxDropDeltaPct: 0,
          minCompleted: 12
        },
        combos: [
          "US11537538B2",
          "US10795818B1"
        ]
      },
      {
        id: "US11537538B2",
        bit: 4,
        ip: "fabric-cp",
        name: "\u4E00\u81F4\u6027\u70B9\u5728 copy-back \u8BF7\u6C42\u91CC\u6807\u51FA\u8DE8 cluster \u65C1\u8DEF",
        claimRef: "\u6743 1\uFF0C\u56FE 3\u20134",
        figure: 2,
        benefitPreset: {
          maxCycles: 1e4,
          seed: 42,
          workloadId: 8,
          simMode: 1,
          workStreamEnable: 0,
          timeQuantumPs: 250,
          pFreqMHz: 1200,
          eFreqMHz: 1200,
          fabricFreqMHz: 1200,
          memDvfmLevel: 1,
          clpcPeriodNs: 1e5,
          prefetchDegree: 0,
          mergeToCpHops: 8,
          mergeConvertLat: 2,
          mergeQueueDepth: 2,
          copybackSharedEgress: true,
          copybackDataVcDepth: 4,
          snoopOwnerTransport: true,
          snoopServiceLat: 1
        },
        benefitContract: {
          metric: "latMean",
          timing: "\u8BF7\u6C42\u88AB CPU cluster \u63A5\u53D7\u5230\u54CD\u5E94\u8FD4\u56DE\uFF08\u8BF7\u6C42\u5747\u503C\uFF0C250 ps/tick\uFF09",
          direction: "decrease",
          tradeoff: "\u76EE\u6807\u6307\u793A\u968F\u539F\u54CD\u5E94\u8FD4\u56DE\uFF0C\u590D\u5236\u7684\u6570\u636E\u4ECD\u4E0E\u539F\u54CD\u5E94\u5171\u7528\u6C47\u805A\u8282\u70B9\u8F93\u51FA\u3002",
          summary: "\u6C47\u805A\u8282\u70B9\u4E0E CP \u4E4B\u95F4\u7684\u5355\u5411\u94FE\u8DEF\u5EF6\u8FDF\u4E3A 8 \u4E2A\u4E92\u8FDE\u5468\u671F\u3002\u76EE\u6807\u6307\u793A\u5141\u8BB8\u6C47\u805A\u8282\u70B9\u76F4\u63A5\u56DE\u586B\uFF0C\u516D\u7B14\u5BF9\u7AEF\u8BFB\u7684\u5E73\u5747\u54CD\u5E94\u65F6\u95F4\u7F29\u77ED\u3002",
          verifiedCycles: 1e4,
          verifiedSeed: 42,
          maxDropDeltaPct: 0,
          minCompleted: 12
        },
        counterexamplePreset: {
          maxCycles: 1e4,
          seed: 42,
          workloadId: 8,
          simMode: 1,
          workStreamEnable: 0,
          timeQuantumPs: 250,
          pFreqMHz: 1200,
          eFreqMHz: 1200,
          fabricFreqMHz: 1200,
          memDvfmLevel: 1,
          clpcPeriodNs: 1e5,
          prefetchDegree: 0,
          mergeToCpHops: 1,
          mergeConvertLat: 2,
          mergeQueueDepth: 8,
          downlinkInterval: 13,
          copybackSharedEgress: true,
          copybackDataVcDepth: 4,
          snoopOwnerTransport: true,
          snoopServiceLat: 1
        },
        counterexampleContract: {
          metric: "ip.fabDownlinkStalls",
          timing: "\u9884\u7EA6\u5171\u4EAB\u4E0B\u884C\u7AEF\u53E3\u65F6\u9700\u8981\u6392\u961F\u7684\u54CD\u5E94\u6570\uFF0C\u5199\u54CD\u5E94\u4E0E\u8BFB\u56DE\u586B\u5747\u8BA1\u5165",
          direction: "residual_nonzero",
          tradeoff: "\u672C\u5730\u56DE\u586B\u6BCF\u9694 12 \u4E2A\u4E92\u8FDE\u5468\u671F\u5C31\u7EEA\uFF0C\u5171\u4EAB\u4E0B\u884C\u7AEF\u53E3\u6BCF 13 \u4E2A\u5468\u671F\u53D1\u9001\u4E00\u7B14\uFF0C\u540E\u7EED\u56DE\u586B\u7684\u7B49\u5F85\u9010\u7B14\u589E\u52A0 1 \u4E2A\u5468\u671F\u3002",
          summary: "6 \u7B14\u5BF9\u7AEF\u8BFB\u7ECF\u6C47\u805A\u8282\u70B9\u672C\u5730\u56DE\u586B\uFF0C\u5176\u4E2D 5 \u7B14\u4ECD\u5728\u5171\u4EAB\u4E0B\u884C\u7AEF\u53E3\u6392\u961F\u3002",
          verifiedCycles: 1e4,
          verifiedSeed: 42,
          maxDropDeltaPct: 0,
          minCompleted: 12
        },
        combos: [
          "US11016913B1"
        ]
      },
      {
        id: "US10795818B1",
        bit: 5,
        ip: "fabric-cp",
        name: "\u9650\u5236\u5EF6\u8FDF\u654F\u611F snoop \u524D\u7684\u666E\u901A\u8BF7\u6C42",
        claimRef: "\u6743 1\uFF0C\u56FE 4\u20137",
        figure: 5,
        benefitPreset: {
          maxCycles: 1e4,
          seed: 42,
          workloadId: 17,
          simMode: 1,
          timeQuantumPs: 250,
          workStreamEnable: 0,
          prefetchDegree: 0,
          pFreqMHz: 1200,
          eFreqMHz: 1200,
          fabricFreqMHz: 1200,
          memDvfmLevel: 1,
          mshrCount: 24,
          snoopOwnerTransport: true,
          snoopServiceLat: 12,
          rtSnoopLat: 12,
          snoopOrdinaryLimit: 1
        },
        benefitContract: {
          metric: "criticalReadMaxIssue",
          timing: "\u4E24\u7B14\u5EF6\u8FDF\u654F\u611F\u8BFB\u4ECE\u53D1\u51FA\u81F3\u5B8C\u6210\u7684\u6700\u5927\u5EF6\u8FDF\uFF08ns\uFF09",
          direction: "decrease",
          tradeoff: "\u88AB\u8D8A\u8FC7\u7684\u666E\u901A snoop \u4F1A\u591A\u7B49\u4E00\u4E2A\u6216\u591A\u4E2A\u670D\u52A1\u95F4\u9694\u3002",
          summary: "\u5EF6\u8FDF\u654F\u611F snoop \u524D\u6700\u591A\u4FDD\u7559 1 \u7B14\u666E\u901A snoop\uFF0C\u7F29\u77ED\u4E24\u7B14\u5EF6\u8FDF\u654F\u611F\u8BFB\u7684\u6700\u957F\u5B8C\u6210\u5EF6\u8FDF\u3002",
          verifiedCycles: 1e4,
          verifiedSeed: 42,
          maxDropDeltaPct: 0,
          minCompleted: 18
        },
        counterexamplePreset: {
          maxCycles: 1e4,
          seed: 42,
          workloadId: 18,
          simMode: 1,
          timeQuantumPs: 250,
          workStreamEnable: 0,
          prefetchDegree: 0,
          pFreqMHz: 1200,
          eFreqMHz: 1200,
          fabricFreqMHz: 1200,
          memDvfmLevel: 1,
          mshrCount: 24,
          snoopOwnerTransport: true,
          snoopServiceLat: 12,
          rtSnoopLat: 12,
          snoopOrdinaryLimit: 0
        },
        counterexampleContract: {
          metric: "readMaxIssue",
          timing: "14 \u7B14\u8DE8 cluster \u8BFB\u4ECE\u53D1\u51FA\u81F3\u5B8C\u6210\u7684\u6700\u5927\u5EF6\u8FDF\uFF08ns\uFF09",
          direction: "increase",
          tradeoff: "\u540E\u5230\u7684 8 \u7B14\u5EF6\u8FDF\u654F\u611F\u8BFB\u53EF\u4EE5\u8D8A\u8FC7\u5DF2\u6392\u961F\u7684\u666E\u901A\u8BFB\uFF0C\u666E\u901A\u8BFB\u627F\u62C5\u989D\u5916\u7B49\u5F85\u3002",
          summary: "\u666E\u901A\u9650\u989D\u8BBE\u4E3A 0\u3002\u5BC6\u96C6\u5230\u8FBE\u7684\u5EF6\u8FDF\u654F\u611F snoop \u5C06\u6700\u6162\u4E00\u7B14\u8DE8 cluster \u8BFB\u63A8\u8FDF\u5B8C\u6210\u3002",
          verifiedCycles: 1e4,
          verifiedSeed: 42,
          maxDropDeltaPct: 0,
          minCompleted: 28
        },
        combos: [
          "US11900146B2",
          "US11016913B1",
          "US12619558B2"
        ]
      },
      {
        id: "US11544193B2",
        bit: 6,
        ip: "fabric-cp",
        name: "\u7528\u9884\u671F\u7F13\u5B58\u72B6\u6001\u5904\u7406\u63A2\u6D4B\u4E0E\u56DE\u586B\u7ADE\u6001",
        claimRef: "\u6743 1\uFF0C\u56FE 4\u20136",
        figure: 2,
        benefitPreset: {
          maxCycles: 5e4,
          seed: 42,
          workloadId: 1,
          sharedDataPct: 90,
          workingSetLines: 64,
          pInjectPct: 80,
          eInjectPct: 80,
          snoopPendingSlots: 12,
          simMode: 1,
          timeQuantumPs: 125,
          syntheticPeriodPs: 625,
          pFreqMHz: 1600,
          eFreqMHz: 1600,
          fabricFreqMHz: 1600,
          memDvfmLevel: 2,
          sampleInterval: 250,
          rtDeadlineCycles: 300
        },
        benefitContract: {
          metric: "ip.cpSnoopStateRetry",
          timing: "\u6574\u7A97\u53E3\u56E0\u56DE\u586B/snoop \u7ADE\u6001\u89E6\u53D1\u7684 snoop \u72B6\u6001\u91CD\u8BD5\u6B21\u6570",
          direction: "decrease",
          tradeoff: "\u5360\u7528 CP \u4FA7 pending \u6302\u8D77\u69FD\u4F4D\u4EE5\u5438\u6536\u77AC\u65F6\u7ADE\u6001",
          summary: "\u5145\u8DB3 pending \u69FD\uFF0812 \u9879\uFF09\u5C06\u7ADE\u6001\u91CD\u8BD5\u6E05\u96F6\uFF0C\u7F29\u77ED snoop \u4E0E\u7AEF\u5230\u7AEF\u5E73\u5747\u5EF6\u8FDF",
          verifiedCycles: 5e4,
          verifiedSeed: 42,
          maxDropDeltaPct: 2.5,
          minCompleted: 500
        },
        counterexamplePreset: {
          maxCycles: 5e4,
          seed: 42,
          workloadId: 1,
          sharedDataPct: 95,
          workingSetLines: 32,
          pInjectPct: 90,
          eInjectPct: 90,
          snoopPendingSlots: 1,
          simMode: 1,
          timeQuantumPs: 125,
          syntheticPeriodPs: 625,
          pFreqMHz: 1600,
          eFreqMHz: 1600,
          fabricFreqMHz: 1600,
          memDvfmLevel: 2,
          sampleInterval: 250,
          rtDeadlineCycles: 300
        },
        counterexampleContract: {
          metric: "ip.cpSnoopStateRetry",
          timing: "\u6574\u7A97\u53E3\u5269\u4F59 snoop \u72B6\u6001\u91CD\u8BD5\u6B21\u6570\uFF08\u6838\u5BF9\u672A\u80FD\u6E05\u96F6\u7684\u6EA2\u51FA\u8FB9\u754C\uFF09",
          direction: "residual_nonzero",
          tradeoff: "\u5355\u69FD\u4F4D\u4ECD\u80FD\u5438\u6536\u9996\u7B14\u7ADE\u6001\uFF0C\u4F46\u9AD8\u5E76\u53D1\u5171\u4EAB\u8BBF\u95EE\u4E0B\u69FD\u6EE1\u6EA2\u51FA\uFF0C\u65E0\u6CD5\u50CF\u6536\u76CA\u7EC4\u90A3\u6837\u6D88\u9664\u91CD\u8BD5",
          summary: "pending \u69FD\u6536\u7F29\u81F3 1 \u9879\u65F6\u5E76\u53D1\u7ADE\u6001\u6EA2\u51FA\uFF0C\u4ECD\u6709\u6B8B\u4F59 snoop \u72B6\u6001\u91CD\u8BD5",
          verifiedCycles: 5e4,
          verifiedSeed: 42,
          maxDropDeltaPct: 12,
          minCompleted: 500
        },
        combos: [
          "US11016913B1",
          "US12423235B2"
        ]
      },
      {
        id: "US12423235B2",
        bit: 7,
        ip: "fabric-cp",
        name: "\u5728\u7F13\u5B58\u4EE3\u7406\u4FDD\u5B58\u4E00\u81F4\u6027\u76EE\u5F55 way \u6807\u8BC6",
        claimRef: "\u6743 1\uFF0C\u56FE 4\u20136",
        figure: 2,
        benefitPreset: {
          maxCycles: 5e4,
          seed: 42,
          workloadId: 1,
          dirWays: 8,
          eDirFullWayPj: 400,
          simMode: 1,
          timeQuantumPs: 125,
          syntheticPeriodPs: 625,
          pFreqMHz: 1600,
          eFreqMHz: 1600,
          fabricFreqMHz: 1600,
          memDvfmLevel: 2,
          sampleInterval: 250,
          rtDeadlineCycles: 300
        },
        benefitContract: {
          metric: "ip.cpDirTagCompares",
          timing: "\u6574\u7A97\u53E3\u4E00\u81F4\u6027\u70B9\u76EE\u5F55 tag \u6BD4\u8F83\u603B\u6B21\u6570\uFF08\u540C\u6B65\u6838\u5BF9\u4E8B\u4EF6\u80FD\u8017\u6743\u91CD\uFF09",
          direction: "decrease",
          tradeoff: "\u7F13\u5B58\u4EE3\u7406\u9700\u7EF4\u62A4\u76EE\u5F55 way \u6807\u8BC6\u5E76\u5728\u66FF\u6362\u65F6\u540C\u6B65\u66F4\u65B0",
          summary: "8 \u8DEF\u76EE\u5F55\u4E0B way \u63D0\u793A\u547D\u4E2D\u76F4\u63A5\u5355\u8DEF\u67E5\u627E\uFF0C\u76EE\u5F55 tag \u6BD4\u8F83\u6570\u4E0E\u4E8B\u4EF6\u80FD\u8017\u663E\u8457\u4E0B\u964D",
          verifiedCycles: 5e4,
          verifiedSeed: 42,
          maxDropDeltaPct: 2.5,
          minCompleted: 500
        },
        counterexamplePreset: {
          maxCycles: 5e4,
          seed: 42,
          workloadId: 1,
          dirWays: 2,
          workingSetLines: 512,
          eDirFullWayPj: 80,
          simMode: 1,
          timeQuantumPs: 125,
          syntheticPeriodPs: 625,
          pFreqMHz: 1600,
          eFreqMHz: 1600,
          fabricFreqMHz: 1600,
          memDvfmLevel: 2,
          sampleInterval: 250,
          rtDeadlineCycles: 300
        },
        counterexampleContract: {
          metric: "ip.cpDirWayMismatches",
          timing: "\u6574\u7A97\u53E3\u76EE\u5F55 way \u63D0\u793A\u5931\u914D\u5E76\u9000\u56DE\u5168\u8DEF\u6BD4\u8F83\u6B21\u6570",
          direction: "increase",
          tradeoff: "2 \u8DEF\u9AD8\u66FF\u6362\u5DE5\u4F5C\u96C6\u4E0B\u76EE\u5F55\u9879\u9891\u7E41\u88AB\u9876\u66FF\uFF0Cway \u5931\u914D\u4E0E\u66F4\u65B0\u5F00\u9500\u4FB5\u8680\u5355\u8DEF\u6BD4\u8F83\u6536\u76CA",
          summary: "\u4F4E\u8DEF\u6570\u4E0E\u5927\u5DE5\u4F5C\u96C6\u9AD8\u66FF\u6362\u7387\u5F15\u53D1\u5927\u91CF way \u5931\u914D\uFF0Ctag \u6BD4\u8F83\u964D\u5E45\u5927\u5E45\u6536\u7A84",
          verifiedCycles: 5e4,
          verifiedSeed: 42,
          maxDropDeltaPct: 12,
          minCompleted: 500
        },
        combos: [
          "US8868847B2",
          "US11544193B2"
        ]
      },
      {
        id: "US8868847B2",
        bit: 8,
        ip: "fabric-cp",
        name: "\u6309\u9875\u8BB0\u5F55\u5171\u4EAB\u8303\u56F4\u7684\u591A\u6838\u63A2\u6D4B\u8FC7\u6EE4",
        claimRef: "\u6743 1\u30015\u20136\uFF0C\u56FE 3\u20135",
        figure: 2,
        benefitPreset: {
          maxCycles: 5e4,
          seed: 42,
          workloadId: 0,
          sharedDataPct: 10,
          pageFilterEntries: 64,
          simMode: 1,
          timeQuantumPs: 125,
          syntheticPeriodPs: 625,
          pFreqMHz: 1600,
          eFreqMHz: 1600,
          fabricFreqMHz: 1600,
          memDvfmLevel: 2,
          sampleInterval: 250,
          rtDeadlineCycles: 300
        },
        benefitContract: {
          metric: "stageLatency.snoop",
          timing: "CP snoop \u53D1\u8D77\u81F3\u54CD\u5E94\u5B8C\u6210\u6BB5\uFF08\u5747\u503C\uFF0C\u5355\u4F4D\u4E3A 125 ps \u65F6\u95F4\u6B65\uFF0C\u540C\u6B65\u6838\u5BF9\u76EE\u5F55 tag \u6BD4\u8F83\u4E0E\u80FD\u8017\uFF09",
          direction: "decrease",
          tradeoff: "\u79C1\u6709\u9875\u9996\u6B21\u8DE8 cluster \u8BBF\u95EE\u9700\u5347\u7EA7\u4E3A\u5171\u4EAB\u9875\u5E76\u4FDD\u5B88\u63A2\u6D4B",
          summary: "\u4F4E\u5171\u4EAB\u6BD4\u4F8B\uFF0810%\uFF09\u4E0B\u9875\u7EA7\u8FC7\u6EE4\u5668\u62E6\u622A\u5927\u90E8\u5206\u79C1\u6709\u9875\u63A2\u6D4B\uFF0Csnoop \u6BB5\u4E0E\u76EE\u5F55\u6BD4\u8F83\u5927\u5E45\u4E0B\u964D",
          verifiedCycles: 5e4,
          verifiedSeed: 42,
          maxDropDeltaPct: 2.5,
          minCompleted: 500
        },
        counterexamplePreset: {
          maxCycles: 5e4,
          seed: 42,
          workloadId: 1,
          sharedDataPct: 70,
          pageFilterEntries: 8,
          workingSetLines: 512,
          simMode: 1,
          timeQuantumPs: 125,
          syntheticPeriodPs: 625,
          pFreqMHz: 1600,
          eFreqMHz: 1600,
          fabricFreqMHz: 1600,
          memDvfmLevel: 2,
          sampleInterval: 250,
          rtDeadlineCycles: 300
        },
        counterexampleContract: {
          metric: "ip.cpSnoopFiltered",
          timing: "\u6574\u7A97\u53E3\u88AB\u9875\u7EA7\u8FC7\u6EE4\u5668\u6210\u529F\u62E6\u622A\u7684 snoop \u6B21\u6570\uFF08\u76F8\u5BF9\u6536\u76CA\u7EC4\u8870\u51CF\uFF09",
          direction: "erode_vs_benefit",
          tradeoff: "\u9AD8\u5171\u4EAB\u6BD4\u4F8B\uFF0870%\uFF09+ 8 \u9879\u5C0F\u8868\u9891\u7E41\u9010\u51FA\u5BFC\u81F4\u8FC7\u6EE4\u8986\u76D6\u7387\u5D29\u584C\uFF0C\u5C3E\u90E8 P99 \u4E0E\u80FD\u8017\u8F7B\u5FAE\u4E0A\u5347",
          summary: "\u9AD8\u5171\u4EAB\u9875\u6BD4\u4F8B\u53E0\u52A0\u5C0F\u8FC7\u6EE4\u8868\u6296\u52A8\u4F7F\u9875\u7EA7\u8FC7\u6EE4\u8986\u76D6\u5927\u5E45\u8870\u51CF",
          verifiedCycles: 5e4,
          verifiedSeed: 42,
          maxDropDeltaPct: 12,
          minCompleted: 500
        },
        combos: [
          "US12423235B2",
          "US10795818B1"
        ]
      },
      {
        id: "US9043570B2",
        bit: 9,
        ip: "slc",
        name: "\u6309\u7EC4\u914D\u989D\u9650\u5360\u5E76\u5141\u8BB8\u603B\u914D\u989D\u8D85\u914D",
        claimRef: "\u6743 1\u30015\uFF0C\u56FE 6\u30018\u20139",
        figure: 4,
        benefitPreset: {
          maxCycles: 1e4,
          seed: 42,
          workloadId: 9,
          simMode: 1,
          workStreamEnable: 0,
          timeQuantumPs: 250,
          pFreqMHz: 1200,
          eFreqMHz: 1200,
          fabricFreqMHz: 1200,
          memDvfmLevel: 1,
          clpcPeriodNs: 1e5,
          prefetchDegree: 0,
          slcSets: 4,
          slcWays: 8,
          slcQuotaP: 2,
          slcQuotaE: 2,
          slcQuotaRT: 6,
          slcQuotaGPU: 7
        },
        benefitContract: {
          metric: "latMean",
          timing: "\u8BF7\u6C42\u88AB\u63A5\u6536\u5230\u54CD\u5E94\u8FD4\u56DE\uFF0812 \u7B14\u9700\u6C42\u8BFB\u5747\u503C\uFF0C250 ps/tick\uFF09",
          direction: "decrease",
          tradeoff: "\u5DE5\u4F5C\u96C6\u53EA\u5360\u540C\u7EC4 8 \u8DEF\u4E2D\u7684 6 \u8DEF\uFF0C\u5B9E\u65F6\u5BA2\u6237\u7AEF\u4FDD\u7559\u989D\u5916\u7F13\u5B58\u884C\u3002\u4E24\u4E2A\u5BA2\u6237\u7AEF\u540C\u65F6\u5360\u6EE1\u8BE5\u7EC4\u65F6\u53EF\u80FD\u53D1\u751F\u8DE8\u7EC4\u9010\u51FA\u3002",
          summary: "\u5B9E\u65F6\u5BA2\u6237\u7AEF\u91CD\u8BFB 5 \u6761\u7F13\u5B58\u884C\uFF0C\u547D\u4E2D\u6570\u7531 0 \u589E\u81F3 5\u3002GPU \u7684\u91CD\u8BFB\u5728\u4E24\u4FA7\u90FD\u547D\u4E2D\u3002",
          verifiedCycles: 1e4,
          verifiedSeed: 42,
          maxDropDeltaPct: 0,
          minCompleted: 12
        },
        counterexamplePreset: {
          maxCycles: 1e4,
          seed: 42,
          workloadId: 10,
          simMode: 1,
          workStreamEnable: 0,
          timeQuantumPs: 250,
          pFreqMHz: 1200,
          eFreqMHz: 1200,
          fabricFreqMHz: 1200,
          memDvfmLevel: 1,
          clpcPeriodNs: 1e5,
          prefetchDegree: 0,
          slcSets: 4,
          slcWays: 8,
          slcQuotaP: 2,
          slcQuotaE: 2,
          slcQuotaRT: 6,
          slcQuotaGPU: 7
        },
        counterexampleContract: {
          metric: "latMean",
          timing: "\u8BF7\u6C42\u88AB\u63A5\u6536\u5230\u54CD\u5E94\u8FD4\u56DE\uFF0811 \u7B14\u9700\u6C42\u8BFB\u5747\u503C\uFF0C250 ps/tick\uFF09",
          direction: "increase",
          tradeoff: "\u5B9E\u65F6\u5BA2\u6237\u7AEF\u5DF2\u5728\u76EE\u6807\u7F13\u5B58\u7EC4\u5360 2 \u8DEF\u3002GPU \u7684\u5168\u5C40\u914D\u989D\u5141\u8BB8\u5728\u540C\u4E00\u7EC4\u5185\u586B\u5165 7 \u6761\u7EBF\uFF0C\u8D85\u8FC7\u8BE5\u7EC4\u7684 8 \u8DEF\u5BB9\u91CF\u3002",
          summary: "GPU \u586B\u5165\u7B2C 7 \u6761\u7F13\u5B58\u884C\u65F6\u9010\u51FA\u8F83\u65E9\u7684\u5B9E\u65F6\u7F13\u5B58\u884C\u3002\u5B9E\u65F6\u5BA2\u6237\u7AEF\u91CD\u65B0\u8BFB\u53D6\u8FD9\u6761\u7EBF\u65F6\u8BBF\u95EE\u540E\u5907\u5185\u5B58\u3002",
          verifiedCycles: 1e4,
          verifiedSeed: 42,
          maxDropDeltaPct: 0,
          minCompleted: 11
        },
        combos: [
          "US12619558B2",
          "US12306762B1"
        ]
      },
      {
        id: "US11586552B2",
        bit: 10,
        prerequisiteBits: [
          11
        ],
        ip: "slc",
        name: "\u90E8\u5206\u6709\u6548\u7F13\u5B58\u884C\u7684\u8BFB\u8865\u9F50",
        claimRef: "\u6743 1\u30019\uFF0C\u56FE 3",
        figure: 4,
        benefitPreset: {
          maxCycles: 5e4,
          seed: 42,
          workloadId: 3,
          workingSetLines: 96,
          partialWritePct: 75,
          writeRatioPct: 50,
          simMode: 1,
          timeQuantumPs: 125,
          syntheticPeriodPs: 625,
          pFreqMHz: 1600,
          eFreqMHz: 1600,
          fabricFreqMHz: 1600,
          memDvfmLevel: 2,
          sampleInterval: 250,
          rtDeadlineCycles: 300
        },
        benefitContract: {
          metric: "latMean",
          timing: "LSU \u53D1\u51FA\u81F3\u6570\u636E\u8FD4\u56DE\u6838\u5FC3\uFF08\u5168\u9700\u6C42\u5747\u503C\uFF0C\u5355\u4F4D\u4E3A 125 ps \u65F6\u95F4\u6B65\uFF0C\u5BF9\u7167\u7EC4\u4E0E\u5B9E\u9A8C\u7EC4\u8BFB\u56DE\u6570\u636E\u4E00\u81F4\uFF09",
          direction: "decrease",
          tradeoff: "\u9700\u5728 SLC \u4FA7\u9010 16 B \u5B50\u5757\u63A9\u7801\u5408\u5E76 DRAM \u8FD4\u56DE\u884C",
          summary: "\u5728\u5171\u540C\u5F00\u542F Bit 11 \u57FA\u7840\u4E0A\uFF0C\u6574\u884C\u8BFB\u76F4\u63A5\u5408\u5E76\u90E8\u5206\u6709\u6548\u810F\u884C\u800C\u65E0\u9700\u5148\u7B49\u5F85\u5199\u56DE\u63D0\u4EA4 DRAM\uFF0C\u5EF6\u8FDF\u4E0E\u5199\u56DE\u6B21\u6570\u5747\u663E\u8457\u4E0B\u964D",
          verifiedCycles: 5e4,
          verifiedSeed: 42,
          maxDropDeltaPct: 2.5,
          minCompleted: 500
        },
        counterexamplePreset: {
          maxCycles: 5e4,
          seed: 42,
          workloadId: 3,
          workingSetLines: 192,
          partialWritePct: 70,
          writeRatioPct: 45,
          gpuInjectPct: 60,
          simMode: 1,
          timeQuantumPs: 125,
          syntheticPeriodPs: 625,
          pFreqMHz: 1600,
          eFreqMHz: 1600,
          fabricFreqMHz: 1600,
          memDvfmLevel: 2,
          sampleInterval: 250,
          rtDeadlineCycles: 300
        },
        counterexampleContract: {
          metric: "ip.mcDramReads",
          timing: "\u6574\u7A97\u53E3\u53D1\u5F80 LPDDR \u7684 64 B \u8BFB\u547D\u4EE4\u8BA1\u6570\uFF08\u540C\u6B65\u6838\u5BF9\u6BCF\u62CD\u5B57\u8282\u4E0E\u80FD\u8017\uFF09",
          direction: "increase",
          tradeoff: "\u9AD8\u5DE5\u4F5C\u96C6\u4E0E GPU \u51B2\u5237\u4E0B\u867D\u7136\u4ECD\u7701\u53BB\u90E8\u5206\u5199\u56DE\u7B49\u5F85\uFF0C\u4F46\u7F3A\u5931\u5B50\u5757\u4ECD\u9700\u53D1\u8D77\u6574\u884C DRAM \u8865\u8BFB\uFF0C\u63A8\u9AD8 DRAM \u8BFB\u6D41\u91CF\u4E0E\u6BCF\u62CD\u80FD\u8017",
          summary: "\u7F3A\u5931\u5B50\u5757\u9AD8\u9891\u8865\u9F50\u653E\u5927 DRAM \u8BFB\u8BF7\u6C42\u4E0E\u6BCF\u62CD\u80FD\u8017\u4EE3\u4EF7",
          verifiedCycles: 5e4,
          verifiedSeed: 42,
          maxDropDeltaPct: 12,
          minCompleted: 500
        },
        combos: [
          "US12007901B2",
          "US12619558B2"
        ]
      },
      {
        id: "US12007901B2",
        bit: 11,
        ip: "slc",
        name: "\u90E8\u5206\u5199\u5165\u3001\u6709\u6548\u63A9\u7801\u4E0E\u56DE\u9001\u5185\u5B58",
        claimRef: "\u6743 1\uFF0C\u56FE 3\u20135",
        figure: 2,
        benefitPreset: {
          maxCycles: 5e4,
          seed: 42,
          workloadId: 3,
          writeRatioPct: 60,
          partialWritePct: 80,
          simMode: 1,
          timeQuantumPs: 125,
          syntheticPeriodPs: 625,
          pFreqMHz: 1600,
          eFreqMHz: 1600,
          fabricFreqMHz: 1600,
          memDvfmLevel: 2,
          sampleInterval: 250,
          rtDeadlineCycles: 300
        },
        benefitContract: {
          metric: "ip.mcDramReads",
          timing: "\u6574\u7A97\u53E3\u53D1\u5F80 LPDDR \u7684 64 B \u8BFB\u547D\u4EE4\u8BA1\u6570\uFF08\u514D\u53BB\u90E8\u5206\u5199 RMW \u9884\u8BFB\uFF09",
          direction: "decrease",
          tradeoff: "\u5141\u8BB8\u90E8\u5206\u6709\u6548\u884C\u9010\u51FA\u65F6\u6309\u6709\u6548\u63A9\u7801\u5199\u56DE DRAM\uFF08\u5199\u6B21\u6570\u53EF\u7565\u5347\uFF09",
          summary: "\u6309\u5B57\u63A9\u7801\u76F4\u63A5\u5206\u914D\u90E8\u5206\u5199\u907F\u514D\u5199\u524D\u6574\u884C RMW \u8BFB\uFF0C\u5927\u5E45\u538B\u4F4E DRAM \u8BFB\u91CF\u3001\u5E26\u5BBD\u4E0E\u5E73\u5747\u5EF6\u8FDF",
          verifiedCycles: 5e4,
          verifiedSeed: 42,
          maxDropDeltaPct: 2.5,
          minCompleted: 500
        },
        counterexamplePreset: {
          maxCycles: 5e4,
          seed: 42,
          workloadId: 3,
          writeRatioPct: 60,
          partialWritePct: 80,
          workingSetLines: 1024,
          simMode: 1,
          timeQuantumPs: 125,
          syntheticPeriodPs: 625,
          pFreqMHz: 1600,
          eFreqMHz: 1600,
          fabricFreqMHz: 1600,
          memDvfmLevel: 2,
          sampleInterval: 250,
          rtDeadlineCycles: 300
        },
        counterexampleContract: {
          metric: "ip.mcDramWrites",
          timing: "\u6574\u7A97\u53E3\u63D0\u4EA4\u81F3 LPDDR \u7684\u5199\u56DE\u4E8B\u52A1\u8BA1\u6570\uFF08\u540C\u6B65\u6838\u5BF9\u6BCF\u62CD\u80FD\u8017\uFF09",
          direction: "increase",
          tradeoff: "\u5927\u5DE5\u4F5C\u96C6\uFF081024 \u884C\uFF09\u4F7F\u90E8\u5206\u810F\u884C\u5728\u805A\u9F50\u6574\u884C\u524D\u5373\u88AB\u9010\u51FA\uFF0CDRAM \u5199\u56DE\u6B21\u6570\u7FFB\u500D\u4EE5\u4E0A\u4E14\u6BCF\u62CD\u80FD\u8017\u4E0A\u5347",
          summary: "\u9AD8\u5BB9\u91CF\u538B\u529B\u4E0B\u90E8\u5206\u5199\u96BE\u4EE5\u805A\u5408\u6210\u6574\u884C\uFF0C\u5BFC\u81F4\u989D\u5916\u90E8\u5206\u5199\u56DE\u4E0E\u80FD\u8017\u4EE3\u4EF7",
          verifiedCycles: 5e4,
          verifiedSeed: 42,
          maxDropDeltaPct: 12,
          minCompleted: 500
        },
        combos: [
          "US11586552B2"
        ]
      },
      {
        id: "US9201796B2",
        bit: 12,
        ip: "slc",
        name: "\u67E5\u6807\u7B7E\u671F\u95F4\u63D0\u524D\u51C6\u5907 SLC \u7F3A\u5931\u961F\u5217",
        claimRef: "\u6743 1\u30017\uFF0C\u56FE 6\u20138",
        figure: 2,
        benefitPreset: {
          maxCycles: 5e4,
          seed: 42,
          workloadId: 2,
          slcTagLat: 6,
          slcMissPrepLat: 5,
          slcFirstPoolSlots: 24,
          slcMissPoolSlots: 20,
          slcSnoopPoolSlots: 24,
          mcTotalCredits: 24,
          pInjectPct: 20,
          eInjectPct: 8,
          rtInjectPct: 5,
          gpuInjectPct: 5,
          workingSetLines: 512,
          simMode: 1,
          timeQuantumPs: 125,
          syntheticPeriodPs: 625,
          pFreqMHz: 1600,
          eFreqMHz: 1600,
          fabricFreqMHz: 1600,
          memDvfmLevel: 2,
          sampleInterval: 250,
          rtDeadlineCycles: 300
        },
        benefitContract: {
          metric: "latMean",
          timing: "LSU \u53D1\u51FA\u81F3\u6570\u636E\u8FD4\u56DE\u6838\u5FC3\uFF08\u5168\u9700\u6C42\u5747\u503C\uFF0C\u5355\u4F4D\u4E3A 125 ps \u65F6\u95F4\u6B65\uFF0C\u540C\u6B65\u6838\u5BF9 SLC \u6BB5\u4E0E P99\uFF09",
          direction: "decrease",
          tradeoff: "\u547D\u4E2D\u65F6\u64A4\u9500\u63A8\u6D4B\u5360\u7528\u7684\u7F3A\u5931\u961F\u5217\u69FD\u4F4D\uFF08\u5C11\u91CF\u53D6\u6D88\u5F00\u9500\uFF09",
          summary: "\u5927\u5DE5\u4F5C\u96C6\u9AD8\u7F3A\u5931\u7387\u4E14\u7F3A\u5931\u6C60\u5BBD\u88D5\u65F6\uFF0C\u6807\u7B7E\u67E5\u627E\u4E0E\u7F3A\u5931\u51C6\u5907\u5E76\u884C\u91CD\u53E0\uFF0C\u964D\u4F4E SLC \u6BB5\u3001\u5747\u503C\u4E0E P99 \u5EF6\u8FDF",
          verifiedCycles: 5e4,
          verifiedSeed: 42,
          maxDropDeltaPct: 2.5,
          minCompleted: 500
        },
        counterexamplePreset: {
          maxCycles: 5e4,
          seed: 42,
          workloadId: 0,
          pInjectPct: 60,
          eInjectPct: 30,
          rtInjectPct: 10,
          gpuInjectPct: 25,
          slcSets: 16,
          slcWays: 8,
          workingSetLines: 48,
          slcTagLat: 8,
          slcMissPrepLat: 4,
          slcMissPoolSlots: 2,
          simMode: 1,
          timeQuantumPs: 125,
          syntheticPeriodPs: 625,
          pFreqMHz: 1600,
          eFreqMHz: 1600,
          fabricFreqMHz: 1600,
          memDvfmLevel: 2,
          sampleInterval: 250,
          rtDeadlineCycles: 300
        },
        counterexampleContract: {
          metric: "slcSpecCancelRate",
          timing: "\u6574\u7A97\u53E3\u63A8\u6D4B\u7F3A\u5931\u961F\u5217\u5165\u961F\u540E\u7684\u547D\u4E2D\u64A4\u9500\u6BD4\u4F8B\uFF08slcSpecCancel / slcSpecEnq\uFF09",
          direction: "high_cancel_rate",
          tradeoff: "\u9AD8\u547D\u4E2D\u5DE5\u4F5C\u96C6 + \u4EC5 2 \u9879\u7F3A\u5931\u6C60\u4E0B\u8D85\u8FC7\u4E09\u6210\u63A8\u6D4B\u5165\u961F\u5728\u547D\u4E2D\u540E\u88AB\u8FEB\u64A4\u9500\uFF0C\u767D\u5360\u7A00\u7F3A\u7F3A\u5931\u69FD",
          summary: "\u9AD8\u547D\u4E2D\u7387\u53E0\u52A0\u6D45\u7F3A\u5931\u6C60\u5BFC\u81F4\u5927\u91CF\u63A8\u6D4B\u5165\u961F\u64A4\u9500\uFF0C\u8D44\u6E90\u5229\u7528\u7387\u6076\u5316",
          verifiedCycles: 5e4,
          verifiedSeed: 42,
          maxDropDeltaPct: 12,
          minCompleted: 500
        },
        combos: [
          "US12619558B2",
          "US12248399B2"
        ]
      },
      {
        id: "US12619558B2",
        bit: 13,
        ip: "slc",
        name: "\u4EC5\u9884\u7559\u547D\u4E2D\u6240\u9700\u7684\u5185\u5B58\u63A7\u5236\u5668\u8D44\u6E90",
        claimRef: "\u6743 1\u30019\u201314\uFF0C\u56FE 7\u300111\u201312",
        figure: 3,
        benefitPreset: {
          maxCycles: 5e4,
          seed: 42,
          workloadId: 0,
          slcFirstPoolSlots: 16,
          slcMissPoolSlots: 4,
          slcRetrySlots: 8,
          mcTotalCredits: 6,
          simMode: 1,
          timeQuantumPs: 125,
          syntheticPeriodPs: 625,
          pFreqMHz: 1600,
          eFreqMHz: 1600,
          fabricFreqMHz: 1600,
          memDvfmLevel: 2,
          sampleInterval: 250,
          rtDeadlineCycles: 300
        },
        benefitContract: {
          metric: "latMean",
          timing: "LSU \u53D1\u51FA\u81F3\u6570\u636E\u8FD4\u56DE\u6838\u5FC3\uFF08\u5168\u9700\u6C42\u5747\u503C\uFF0C\u5355\u4F4D\u4E3A 125 ps \u65F6\u95F4\u6B65\uFF0C\u540C\u6B65\u6838\u5BF9 SLC \u6BB5\u4E0E P50\uFF09",
          direction: "decrease",
          tradeoff: "\u7F3A\u5931\u8BF7\u6C42\u5728\u53D1\u73B0\u7F3A\u5931\u6C60\u6EE1\u65F6\u9700\u8F6C\u5165\u91CD\u8BD5\u961F\u5217\u7B49\u5F85\u91CA\u653E",
          summary: "\u5165\u53E3\u4EC5\u5360\u7B2C\u4E00\u7EC4\u547D\u4E2D\u6C60\u4F7F SLC \u547D\u4E2D\u7ED5\u8FC7\u6EE1\u7F3A\u5931\u6C60\uFF0C\u663E\u8457\u538B\u4F4E SLC \u6BB5\u3001\u5747\u503C\u4E0E P50 \u5EF6\u8FDF",
          verifiedCycles: 5e4,
          verifiedSeed: 42,
          maxDropDeltaPct: 2.5,
          minCompleted: 500
        },
        counterexamplePreset: {
          maxCycles: 5e4,
          seed: 42,
          workloadId: 3,
          slcFirstPoolSlots: 6,
          slcMissPoolSlots: 2,
          slcRetrySlots: 1,
          mcTotalCredits: 3,
          simMode: 1,
          timeQuantumPs: 125,
          syntheticPeriodPs: 625,
          pFreqMHz: 1600,
          eFreqMHz: 1600,
          fabricFreqMHz: 1600,
          memDvfmLevel: 2,
          sampleInterval: 250,
          rtDeadlineCycles: 300
        },
        counterexampleContract: {
          metric: "ip.slcRetryStalls",
          timing: "\u6574\u7A97\u53E3\u56E0\u7F3A\u5931\u6C60\u6EE1\u6EDE\u7559\u91CD\u8BD5\u961F\u5217\u7D2F\u8BA1\u505C\u987F\u62CD\u6570",
          direction: "increase",
          tradeoff: "\u6781\u6D45\u91CD\u8BD5\u69FD\uFF081 \u9879\uFF09\u4E0E MC credit\uFF083 \u9879\uFF09\u4E0B\u7F3A\u5931\u91CA\u653E\u505C\u6EDE\uFF0C\u91CD\u8BD5\u505C\u987F\u6FC0\u589E\u4E14\u5360\u7528\u5165\u53E3\u8D44\u6E90",
          summary: "\u4E0B\u6E38\u6781\u5EA6\u53D7\u9650\u65F6\u5206\u9636\u6BB5\u51C6\u5165\u5BFC\u81F4\u5927\u91CF\u7F3A\u5931\u5806\u79EF\u5728\u91CD\u8BD5\u9636\u6BB5",
          verifiedCycles: 5e4,
          verifiedSeed: 42,
          maxDropDeltaPct: 12,
          minCompleted: 500
        },
        combos: [
          "US20250103520A1",
          "US9201796B2",
          "US10795818B1"
        ]
      },
      {
        id: "US20250103520A1",
        bit: 14,
        prerequisiteBits: [
          13
        ],
        ip: "slc",
        name: "\u6807\u7B7E\u6D41\u6C34\u7EBF\u53D1\u51FA\u524D\u9884\u7559\u91CD\u8BD5\u69FD",
        claimRef: "\u6743 1\uFF0C\u56FE 7\u300111\u201312",
        figure: 3,
        benefitPreset: {
          maxCycles: 5e4,
          seed: 42,
          workloadId: 0,
          pInjectPct: 45,
          eInjectPct: 25,
          rtInjectPct: 10,
          gpuInjectPct: 25,
          slcFirstPoolSlots: 16,
          slcMissPoolSlots: 4,
          slcRetrySlots: 8,
          workingSetLines: 128,
          simMode: 1,
          timeQuantumPs: 125,
          syntheticPeriodPs: 625,
          pFreqMHz: 1600,
          eFreqMHz: 1600,
          fabricFreqMHz: 1600,
          memDvfmLevel: 2,
          sampleInterval: 250,
          rtDeadlineCycles: 300
        },
        benefitContract: {
          metric: "ip.slcRetryStalls",
          timing: "\u6574\u7A97\u53E3\u91CD\u8BD5\u961F\u5217\u7D2F\u8BA1\u505C\u987F\u62CD\u6570\uFF08\u540C\u6B65\u6838\u5BF9\u5C3E\u5EF6\u8FDF P99\uFF09",
          direction: "decrease",
          tradeoff: "\u524D\u7F6E\u5360\u69FD\u5C06\u6807\u7B7E\u6D41\u6C34\u5E76\u53D1\u5EA6\u4E0A\u9650\u6536\u53E3\u5230 retry \u69FD\u6570\uFF0C\u5141\u8BB8\u5E73\u5747\u5EF6\u8FDF\u5C0F\u5E45\u4E0A\u5347\u4EE5\u6362\u53D6\u91CD\u8BD5\u505C\u987F\u9AA4\u964D\u4E0E P99 \u6539\u5584",
          summary: "\u5728\u5171\u540C\u5F00\u542F Bit 13 \u57FA\u7840\u4E0A\uFF0C\u9884\u7559\u91CD\u8BD5\u69FD\u5C06\u91CD\u8BD5\u505C\u987F\u538B\u964D\u7EA6\u4E09\u5206\u4E4B\u4E8C\u5E76\u6536\u7D27 P99 \u5C3E\u5EF6\u8FDF",
          verifiedCycles: 5e4,
          verifiedSeed: 42,
          maxDropDeltaPct: 2.5,
          minCompleted: 500
        },
        counterexamplePreset: {
          maxCycles: 5e4,
          seed: 42,
          workloadId: 3,
          slcFirstPoolSlots: 12,
          slcMissPoolSlots: 2,
          slcRetrySlots: 1,
          simMode: 1,
          timeQuantumPs: 125,
          syntheticPeriodPs: 625,
          pFreqMHz: 1600,
          eFreqMHz: 1600,
          fabricFreqMHz: 1600,
          memDvfmLevel: 2,
          sampleInterval: 250,
          rtDeadlineCycles: 300
        },
        counterexampleContract: {
          metric: "latMean",
          timing: "LSU \u53D1\u51FA\u81F3\u6570\u636E\u8FD4\u56DE\u6838\u5FC3\uFF08\u5168\u9700\u6C42\u5747\u503C\uFF0C\u5355\u4F4D\u4E3A 125 ps \u65F6\u95F4\u6B65\uFF09",
          direction: "increase",
          tradeoff: "\u4EC5 1 \u4E2A\u91CD\u8BD5\u69FD\u4E14\u9AD8\u5199\u963B\u585E\u65F6\uFF0C\u9884\u7559\u68C0\u67E5\u76F4\u63A5\u627C\u6740\u6807\u7B7E\u6D41\u6C34\u7EBF\u5E76\u53D1\u51C6\u5165\uFF0C\u62C9\u9AD8\u5E73\u5747\u5EF6\u8FDF",
          summary: "\u91CD\u8BD5\u69FD\u8FC7\u6D45\uFF081 \u9879\uFF09\u4E14\u51B2\u7A81\u957F\u9A7B\u65F6\uFF0C\u524D\u7F6E\u9884\u7559\u62D6\u7D2F\u5165\u53E3\u5E76\u53D1\u5EA6\u4E0E\u5747\u503C\u5EF6\u8FDF",
          verifiedCycles: 5e4,
          verifiedSeed: 42,
          maxDropDeltaPct: 12,
          minCompleted: 500
        },
        combos: [
          "US12619558B2"
        ]
      },
      {
        id: "US12248399B2",
        bit: 15,
        ip: "slc",
        name: "\u5171\u4EAB\u6807\u7B7E\u4E0B\u7684\u591A\u4E2A\u7F13\u5B58\u7F3A\u5931\u5408\u5E76\u53D6\u6570",
        claimRef: "\u6743 1\uFF0C\u56FE 4\u20136",
        figure: 2,
        benefitPreset: {
          maxCycles: 5e4,
          seed: 42,
          workloadId: 2,
          slcSharedTagGroup: 4,
          gpuInjectPct: 70,
          workingSetLines: 512,
          simMode: 1,
          timeQuantumPs: 125,
          syntheticPeriodPs: 625,
          pFreqMHz: 1600,
          eFreqMHz: 1600,
          fabricFreqMHz: 1600,
          memDvfmLevel: 2,
          sampleInterval: 250,
          rtDeadlineCycles: 300
        },
        benefitContract: {
          metric: "dramCommandsIssued",
          timing: "\u6574\u7A97\u53E3\u53D1\u5F80 MC/LPDDR \u7684\u8BFB\u5408\u5E76\u4E3B\u547D\u4EE4\u8BA1\u6570\uFF08\u4FDD\u6301\u9010 64 B \u6570\u636E\u5B88\u6052\uFF09",
          direction: "decrease",
          tradeoff: "\u4E0D\u540C\u7F13\u5B58\u884C\u4ECD\u5404\u81EA\u5360 bank/beat \u5E76\u8BA1 64 B \u4F20\u8F93\uFF0C\u6536\u76CA\u4F53\u73B0\u5728\u51CF\u5C11\u547D\u4EE4\u961F\u5217\u5360\u69FD\u4E0E\u5C3E\u90E8 P99",
          summary: "\u5171\u4EAB tag \u7EC4\u5927\u5C0F=4 \u4E0B\u5408\u5E76 grant \u524D\u540C\u7EC4\u7F3A\u5931\uFF0C\u51CF\u5C11 DRAM \u547D\u4EE4\u6570\u5E76\u964D\u4F4E P99 \u4E0E\u6BCF\u62CD\u80FD\u8017",
          verifiedCycles: 5e4,
          verifiedSeed: 42,
          maxDropDeltaPct: 2.5,
          minCompleted: 500
        },
        counterexamplePreset: {
          maxCycles: 5e4,
          seed: 42,
          workloadId: 2,
          slcSharedTagGroup: 1,
          workingSetLines: 32,
          pInjectPct: 50,
          eInjectPct: 50,
          gpuInjectPct: 50,
          sharedDataPct: 60,
          simMode: 1,
          timeQuantumPs: 125,
          syntheticPeriodPs: 625,
          pFreqMHz: 1600,
          eFreqMHz: 1600,
          fabricFreqMHz: 1600,
          memDvfmLevel: 2,
          sampleInterval: 250,
          rtDeadlineCycles: 300
        },
        counterexampleContract: {
          metric: "ip.slcTagCoalesced",
          timing: "\u6574\u7A97\u53E3\u88AB\u5408\u5E76\u7684\u540C\u7EC4\u7F3A\u5931\u7B14\u6570\uFF08\u76F8\u5BF9\u6536\u76CA\u7EC4\u8870\u51CF\uFF09",
          direction: "erode_vs_benefit",
          tradeoff: "\u5171\u4EAB tag \u7EC4\u9000\u5316\u4E3A 1 \u884C\u65F6\u65E0\u6CD5\u8DE8\u90BB\u884C\u5408\u5E76\uFF0C\u4EC5\u5269\u6781\u5C11\u91CF\u540C\u5740\u91CD\u649E\uFF0C\u5408\u5E76\u4E8B\u4EF6\u6570\u5927\u5E45\u8870\u51CF",
          summary: "\u5171\u4EAB tag \u7C92\u5EA6\u6536\u7F29\u81F3\u5355\u884C\u65F6\u8DE8\u884C\u5408\u5E76\u7A7A\u95F4\u6D88\u5931",
          verifiedCycles: 5e4,
          verifiedSeed: 42,
          maxDropDeltaPct: 12,
          minCompleted: 500
        },
        combos: [
          "US12619558B2",
          "US9201796B2"
        ]
      },
      {
        id: "US12730763B2",
        bit: 16,
        ip: "mc-dram",
        name: "\u5173\u952E\u8BFB\u89E6\u53D1\u63D0\u524D\u7ED3\u675F\u5199\u670D\u52A1\u8F6E\u6B21",
        claimRef: "\u6743 1\u30014\uFF0C\u56FE 5\u20137",
        figure: 2,
        benefitPreset: {
          maxCycles: 1e4,
          seed: 42,
          workloadId: 11,
          simMode: 1,
          timeQuantumPs: 250,
          prefetchDegree: 0,
          pFreqMHz: 1200,
          eFreqMHz: 1200,
          fabricFreqMHz: 1200,
          memDvfmLevel: 1,
          clpcPeriodNs: 1e5,
          dramBanks: 16,
          dramRowLines: 32,
          dramBankGroups: 4,
          dramTRcd: 22,
          dramTRp: 22,
          dramTCas: 26,
          dramBurstCycles: 9,
          dramBurstMinCycles: 3,
          dramBurstMaxCycles: 12,
          dramSameBankColumnCycles: 12,
          dramTRas: 51,
          dramTRtp: 6,
          dramTWr: 41,
          dramTRtw: 2,
          dramTWtr: 8,
          dramTWtrLong: 15,
          mcWriteDrainBatch: 12,
          slcUnpartitioned: 1,
          dramTRrd: 6,
          dramTRrdLong: 6,
          dramTXaw: 24,
          dramActivationLimit: 4,
          mcWriteQDepth: 16,
          workStreamEnable: 0,
          slcSets: 4,
          slcWays: 2,
          mcLatchBusTurn: 1,
          mcCritReadFreeMin: 4,
          mcRtReadPriority: 1,
          mcWriteLowThresholdPct: 50,
          mcReadResponseCycles: 24
        },
        benefitContract: {
          metric: "critReadMeanIssue",
          timing: "\u5173\u952E\u8BFB\u4ECE P-core cluster \u63A5\u53D7\u5230\u6570\u636E\u8FD4\u56DE\u7684\u65F6\u95F4\uFF08250 ps/tick\uFF09",
          direction: "decrease",
          tradeoff: "\u5173\u952E\u8BFB\u6240\u5728 DRAM bank \u5DF2\u53EF\u51C6\u5907\u65B0\u884C\u3002\u63D0\u524D\u5207\u51FA\u5199\u8F6E\u6B21\u7F29\u77ED\u8BFB\u7684\u7B49\u5F85\uFF0C\u4F46\u5269\u4F59\u7684 SLC \u5199\u56DE\u66F4\u665A\u63D0\u4EA4\u5230 DRAM\u3002",
          summary: "\u540C\u4E00\u7EC4 24 \u7B14 GPU \u5168\u884C\u5199\u4F7F SLC \u4EA7\u751F 16 \u7B14\u5199\u56DE\u3002\u72EC\u7ACB bank \u7684\u5173\u952E\u8BFB\u63D0\u524D\u83B7\u5F97\u670D\u52A1\uFF0C16 \u7B14\u5199\u56DE\u6700\u7EC8\u5168\u90E8\u63D0\u4EA4\u3002",
          verifiedCycles: 1e4,
          verifiedSeed: 42,
          maxDropDeltaPct: 0,
          minCompleted: 25
        },
        counterexamplePreset: {
          maxCycles: 1e4,
          seed: 42,
          workloadId: 12,
          simMode: 1,
          timeQuantumPs: 250,
          prefetchDegree: 0,
          pFreqMHz: 1200,
          eFreqMHz: 1200,
          fabricFreqMHz: 1200,
          memDvfmLevel: 1,
          clpcPeriodNs: 1e5,
          dramBanks: 16,
          dramRowLines: 32,
          dramBankGroups: 4,
          dramTRcd: 22,
          dramTRp: 22,
          dramTCas: 26,
          dramBurstCycles: 9,
          dramBurstMinCycles: 3,
          dramBurstMaxCycles: 12,
          dramSameBankColumnCycles: 12,
          dramTRas: 51,
          dramTRtp: 6,
          dramTWr: 41,
          dramTRtw: 2,
          dramTWtr: 8,
          dramTWtrLong: 15,
          mcWriteDrainBatch: 12,
          slcUnpartitioned: 1,
          dramTRrd: 6,
          dramTRrdLong: 6,
          dramTXaw: 24,
          dramActivationLimit: 4,
          mcWriteQDepth: 16,
          workStreamEnable: 0,
          slcSets: 4,
          slcWays: 2,
          mcLatchBusTurn: 1,
          mcCritReadFreeMin: 4,
          mcRtReadPriority: 1,
          mcWriteLowThresholdPct: 50,
          mcReadResponseCycles: 24
        },
        counterexampleContract: {
          metric: "lastWritebackBurstEnd",
          timing: "\u4ECE\u7A97\u53E3\u5F00\u59CB\u5230\u6700\u540E\u4E00\u7B14 SLC \u5199\u56DE\u7684 DRAM burst \u7ED3\u675F\uFF08250 ps/tick\uFF09",
          direction: "increase",
          tradeoff: "\u8BFB\u5730\u5740\u4E0E\u65E9\u5148\u7684\u5199\u56DE\u843D\u5728\u540C\u4E00 DRAM bank \u7684\u4E0D\u540C row\u3002\u5199\u6062\u590D\u3001\u9884\u5145\u7535\u53CA\u6FC0\u6D3B\u7684\u7EA6\u675F\u4ECD\u9650\u5236\u8BFB\u547D\u4EE4\u3002",
          summary: "\u903B\u8F91\u4E0A\u63D0\u524D\u5207\u5230\u8BFB\u8F6E\u6B21\u540E\uFF0C\u5173\u952E\u8BFB\u5B8C\u6210\u65F6\u70B9\u76F8\u540C\uFF0C\u6700\u540E\u4E00\u7B14 SLC \u5199\u56DE\u66F4\u665A\u7ED3\u675F\u3002",
          verifiedCycles: 1e4,
          verifiedSeed: 42,
          maxDropDeltaPct: 0,
          minCompleted: 25
        },
        combos: [
          "US11900146B2",
          "US12524344B1"
        ]
      },
      {
        id: "US11900146B2",
        bit: 17,
        ip: "mc-dram",
        name: "\u5B9E\u65F6\u5185\u5B58\u4E8B\u52A1\u4E13\u8868\u4E0E\u72EC\u7ACB credit",
        claimRef: "\u6743 1\uFF0C\u56FE 3\u20135",
        figure: 2,
        benefitPreset: {
          maxCycles: 1e4,
          seed: 42,
          workloadId: 13,
          simMode: 1,
          timeQuantumPs: 250,
          prefetchDegree: 0,
          pFreqMHz: 1200,
          eFreqMHz: 1200,
          fabricFreqMHz: 1200,
          memDvfmLevel: 1,
          dramBanks: 16,
          dramRowLines: 32,
          dramBankGroups: 4,
          dramTRcd: 22,
          dramTCas: 26,
          dramBurstCycles: 9,
          dramBurstMinCycles: 3,
          mcReadResponseCycles: 24,
          mcReadBufferEntries: 16,
          slcSharedDownstreamPort: 1,
          slcUnpartitioned: 1,
          mcTotalCredits: 4,
          mcRtReservedCredits: 1,
          mcRtReadPriority: 0,
          rtDeadlineCycles: 500,
          mcFrfcfsBankPrep: 1,
          workStreamEnable: 0
        },
        benefitContract: {
          metric: "rtLastReadArriveToComplete",
          timing: "\u6700\u540E\u5230\u8FBE\u7684 RT \u8BFB\u4ECE\u5230\u8FBE\u5230\u6570\u636E\u8FD4\u56DE\uFF08250 ps/tick\uFF09",
          direction: "decrease",
          tradeoff: "\u603B\u91CF\u4FDD\u6301\u4E3A 4\u3002\u4E3A RT \u9884\u7559 1 \u4E2A credit \u540E\uFF0C\u7B2C\u56DB\u7B14 GPU \u8BFB\u8981\u7B49\u5171\u4EAB\u6C60\u91CA\u653E credit\u3002",
          summary: "\u5173\u95ED RT \u8BFB\u4EF2\u88C1\u4F18\u5148\u7EA7\u3002\u5171\u4EAB\u6C60\u6EE1\u65F6\uFF0CRT \u8BFB\u4ECD\u53EF\u4F7F\u7528\u4E13\u7528 credit \u8FDB\u5165 MC\uFF0C\u5E76\u5728 125 ns \u5185\u6536\u5230\u6570\u636E\u3002",
          verifiedCycles: 1e4,
          verifiedSeed: 42,
          maxDropDeltaPct: 0,
          minCompleted: 5
        },
        counterexamplePreset: {
          maxCycles: 1e4,
          seed: 42,
          workloadId: 14,
          simMode: 1,
          timeQuantumPs: 250,
          prefetchDegree: 0,
          pFreqMHz: 1200,
          eFreqMHz: 1200,
          fabricFreqMHz: 1200,
          memDvfmLevel: 1,
          dramBanks: 16,
          dramRowLines: 32,
          dramBankGroups: 4,
          dramTRcd: 22,
          dramTCas: 26,
          dramBurstCycles: 9,
          dramBurstMinCycles: 3,
          mcReadResponseCycles: 24,
          mcReadBufferEntries: 16,
          slcSharedDownstreamPort: 1,
          slcUnpartitioned: 1,
          mcTotalCredits: 4,
          mcRtReservedCredits: 1,
          mcRtReadPriority: 0,
          rtDeadlineCycles: 500,
          mcFrfcfsBankPrep: 1,
          workStreamEnable: 0
        },
        counterexampleContract: {
          metric: "rtLastReadArriveToComplete",
          timing: "\u6700\u540E\u5230\u8FBE\u7684 RT \u8BFB\u4ECE\u5230\u8FBE\u5230\u6570\u636E\u8FD4\u56DE\uFF08250 ps/tick\uFF09",
          direction: "increase",
          tradeoff: "RT \u6C60\u4EC5\u6709 1 \u4E2A credit\u3002\u7B2C\u4E8C\u7B14 RT \u8BFB\u7B49\u5F85\u671F\u95F4\uFF0CGPU \u4ECD\u53EF\u4F7F\u7528\u5171\u4EAB\u6C60\u3002",
          summary: "\u7B2C\u4E8C\u7B14 RT \u8BFB\u5230\u8FBE\u65F6\uFF0C\u7B2C\u4E00\u7B14 RT \u8BFB\u8FD8\u5360\u7528\u4E13\u7528 credit\u3002\u5373\u4F7F\u5171\u4EAB\u6C60\u6709\u7A7A\u4F4D\uFF0C\u7B2C\u4E8C\u7B14\u4E5F\u8981\u7B49\u7B2C\u4E00\u7B14\u91CA\u653E credit\u3002",
          verifiedCycles: 1e4,
          verifiedSeed: 42,
          maxDropDeltaPct: 0,
          minCompleted: 3
        },
        combos: [
          "US12730763B2",
          "US10795818B1"
        ]
      },
      {
        id: "US12524344B1",
        bit: 18,
        ip: "mc-dram",
        name: "\u68C0\u6D4B\u8BFB\u8BF1\u53D1\u5199\u56DE\u540E\u4E3B\u52A8\u6E05\u6D17\u810F\u7F13\u5B58",
        claimRef: "\u6743 1\uFF0C\u56FE 4\u20136",
        figure: 2,
        benefitPreset: {
          maxCycles: 1e4,
          seed: 42,
          workloadId: 15,
          simMode: 1,
          timeQuantumPs: 250,
          prefetchDegree: 0,
          fabricFreqMHz: 1200,
          memDvfmLevel: 1,
          dramBanks: 16,
          dramRowLines: 32,
          dramBankGroups: 4,
          dramTRcd: 22,
          dramTCas: 26,
          dramBurstCycles: 9,
          dramBurstMinCycles: 3,
          mcReadResponseCycles: 24,
          slcSharedDownstreamPort: 1,
          slcUnpartitioned: 1,
          slcSets: 4,
          slcWays: 2,
          slcCleanWatermarkPct: 10,
          slcWbBufCap: 1,
          mcWriteQDepth: 4,
          mcWriteLowThresholdPct: 0,
          mcLatchBusTurn: 1,
          workStreamEnable: 0
        },
        benefitContract: {
          metric: "lastWritebackBurstEnd",
          timing: "\u4ECE\u7A97\u53E3\u5F00\u59CB\u5230\u6700\u540E\u4E00\u7B14 SLC \u5199\u56DE\u7684 DRAM burst \u7ED3\u675F\uFF08250 ps/tick\uFF09",
          direction: "decrease",
          tradeoff: "\u4E3B\u52A8\u5199\u56DE\u5360\u7528\u524D\u4E00\u8F6E\u8BFB\u7ED3\u675F\u540E\u7684 DRAM \u5199\u65F6\u9699\u3002\u4E24\u7EC4\u5199\u56DE\u91CF\u76F8\u540C\u3002",
          summary: "\u7B2C\u4E00\u6B21\u51B7\u8BFB\u9010\u51FA\u810F\u884C\u540E\uFF0Ccache walk \u5728\u4E0B\u4E00\u6B21\u7A81\u53D1\u524D\u5199\u56DE\u7B2C\u4E8C\u6761\u810F\u884C\u5E76\u4FDD\u7559\u547D\u4E2D\u3002\u7B2C\u4E8C\u6761\u7F13\u5B58\u884C\u540E\u7EED\u9010\u51FA\u65F6\u65E0\u9700\u518D\u6B21\u5199\u56DE\u3002",
          verifiedCycles: 1e4,
          verifiedSeed: 42,
          maxDropDeltaPct: 0,
          minCompleted: 9
        },
        counterexamplePreset: {
          maxCycles: 1e4,
          seed: 42,
          workloadId: 16,
          simMode: 1,
          timeQuantumPs: 250,
          prefetchDegree: 0,
          fabricFreqMHz: 1200,
          memDvfmLevel: 1,
          dramBanks: 16,
          dramRowLines: 32,
          dramBankGroups: 4,
          dramTRcd: 22,
          dramTCas: 26,
          dramBurstCycles: 9,
          dramBurstMinCycles: 3,
          mcReadResponseCycles: 24,
          slcSharedDownstreamPort: 1,
          slcUnpartitioned: 1,
          slcSets: 4,
          slcWays: 2,
          slcCleanWatermarkPct: 10,
          slcWbBufCap: 1,
          mcWriteQDepth: 4,
          mcWriteLowThresholdPct: 0,
          mcLatchBusTurn: 1,
          workStreamEnable: 0
        },
        counterexampleContract: {
          metric: "ip.mcDramWrites",
          timing: "\u7A97\u53E3\u5185\u5B8C\u6210\u7684 DRAM \u5199 burst \u6570",
          direction: "increase",
          tradeoff: "\u5DF2\u6E05\u6D17\u7684\u7F13\u5B58\u884C\u88AB\u518D\u6B21\u5199\u810F\uFF0C\u540C\u4E00\u5730\u5740\u4EA7\u751F\u4E24\u7B14 DRAM \u5199\u56DE\u3002",
          summary: "\u6E05\u6D17\u5148\u5199\u56DE\u65E7\u7248\u672C\u3002\u540E\u7EED\u5199\u5165\u7684\u65B0\u7248\u672C\u4ECD\u968F\u9010\u51FA\u5199\u56DE\uFF0C\u51B7\u8BFB\u8FD4\u56DE\u8BE5\u65B0\u7248\u672C\u3002",
          verifiedCycles: 1e4,
          verifiedSeed: 42,
          maxDropDeltaPct: 0,
          minCompleted: 11
        },
        combos: [
          "US12730763B2"
        ]
      },
      {
        id: "US11579934B2",
        bit: 19,
        ip: "clpc-sched",
        name: "\u975E\u5BF9\u79F0\u591A\u5904\u7406\u5668\u95ED\u73AF\u6027\u80FD\u63A7\u5236\u4E0E\u70ED\u529F\u7387\u7EA6\u675F",
        claimRef: "\u6743 1\u30018\uFF0C\u56FE 1\u20135",
        figure: 1,
        benefitPreset: {
          maxCycles: 24e3,
          seed: 42,
          simMode: 1,
          workStreamEnable: 1,
          timeQuantumPs: 250,
          workloadId: 2,
          workArrivalRate: 60,
          pFreqMHz: 3500,
          eFreqMHz: 1800,
          clpcPeriodNs: 200,
          voltRampNs: 60,
          pllLockNs: 40,
          thermalPowerCapMw: 2400,
          thermalTempCapCx10: 660,
          thermalTauNs: 3e3,
          pInjectPct: 0,
          eInjectPct: 0,
          rtInjectPct: 0,
          gpuInjectPct: 0
        },
        benefitContract: {
          metric: "clpc.peakTempC",
          timing: "6,000 ns \u7269\u7406\u7A97\u53E3\u5185 RC \u70ED\u6A21\u578B\u5CF0\u503C\u7ED3\u6E29\uFF08\xB0C\uFF0C\u540C\u6B65\u6838\u5BF9\u5E73\u5747\u529F\u8017\u4E0E\u70ED\u8D8A\u754C\uFF09",
          direction: "decrease",
          tradeoff: "\u70ED\u529F\u7387\u9650\u5E45\u964D\u4F4E P-core cluster \u5E73\u5747\u9891\u7387\u5E76\u62C9\u957F\u5355\u4F5C\u4E1A\u6267\u884C\u8DE8\u5EA6",
          summary: "CLPC \u63A7\u5236\u91CF\u53CD\u9988\u7ED3\u5408\u70ED\u529F\u7387\u4E0A\u9650\u4E3B\u52A8\u4E0B\u8C03\u53D7\u7EA6\u675F OPP\uFF0C\u663E\u8457\u538B\u4F4E\u5CF0\u503C\u7ED3\u6E29\u4E0E\u70ED\u8D8A\u754C\u6B21\u6570",
          verifiedCycles: 24e3,
          verifiedSeed: 42
        },
        counterexamplePreset: {
          maxCycles: 24e3,
          seed: 42,
          simMode: 1,
          workStreamEnable: 1,
          timeQuantumPs: 250,
          workloadId: 2,
          workArrivalRate: 60,
          pFreqMHz: 3500,
          eFreqMHz: 1800,
          clpcPeriodNs: 200,
          voltRampNs: 60,
          pllLockNs: 40,
          thermalPowerCapMw: 1800,
          thermalTempCapCx10: 600,
          thermalTauNs: 2500,
          pInjectPct: 0,
          eInjectPct: 0,
          rtInjectPct: 0,
          gpuInjectPct: 0
        },
        counterexampleContract: {
          metric: "scheduler.jobSpanMeanNs",
          timing: "\u4F5C\u4E1A\u9996\u6B21\u6D3E\u53D1\u81F3\u5B8C\u6210\u8DE8\u5EA6\u5747\u503C\uFF08ns\uFF0C\u540C\u6B65\u6838\u5BF9\u70ED\u9650\u9891\u9A7B\u7559\uFF09",
          direction: "increase",
          tradeoff: "\u8FC7\u7D27\u70ED\u5E3D\u4F7F\u76F8\u540C\u63A7\u5236\u91CF\u9700\u6C42\u5BF9\u5E94\u663E\u8457\u66F4\u4F4E\u7684\u5B9E\u9645\u9891\u7387\u9A7B\u7559\uFF0C\u541E\u5410\u4E0B\u964D\u4E14\u6267\u884C\u8DE8\u5EA6\u62C9\u957F",
          summary: "\u8FC7\u7D27\u70ED\u4E0A\u9650\u538B\u4F4E\u7269\u7406\u9891\u7387\u9A7B\u7559\uFF0C\u76F8\u540C\u63A7\u5236\u91CF\u4E0B\u4F5C\u4E1A\u6267\u884C\u8DE8\u5EA6\u663E\u8457\u62C9\u957F",
          verifiedCycles: 24e3,
          verifiedSeed: 42
        },
        combos: [
          "US11494193B2",
          "US20260086624A1",
          "US12681546B2"
        ]
      },
      {
        id: "US20250086009A1",
        bit: 20,
        ip: "clpc-sched",
        name: "\u6309\u5DE5\u4F5C\u5B8C\u6210\u7A97\u53E3\u9009\u62E9 CPU \u6027\u80FD\u72B6\u6001",
        claimRef: "\u6743 1\u300111\uFF0C\u56FE 3\u20136",
        figure: 2,
        benefitPreset: {
          maxCycles: 24e3,
          seed: 42,
          simMode: 1,
          workStreamEnable: 1,
          timeQuantumPs: 250,
          workloadId: 0,
          workArrivalRate: 24,
          pFreqMHz: 3500,
          eFreqMHz: 1500,
          clpcPeriodNs: 180,
          voltRampNs: 40,
          pllLockNs: 30,
          pInjectPct: 0,
          eInjectPct: 0,
          rtInjectPct: 0,
          gpuInjectPct: 0
        },
        benefitContract: {
          metric: "scheduler.energyPerJobNj",
          timing: "\u5355\u4F4D\u5B8C\u6210\u4F5C\u4E1A\u80FD\u8017\uFF08nJ/job\uFF0C\u540C\u6B65\u6838\u5BF9 P-core \u9AD8 OPP \u9A7B\u7559\u4E0E\u5E27\u622A\u6B62\u8FDD\u7EA6\uFF09",
          direction: "decrease",
          tradeoff: "\u6309\u5B8C\u6210\u7A97\u53E3\u52A8\u6001\u964D\u6863\u4F1A\u5728\u975E\u671F\u9650\u9636\u6BB5\u9002\u5EA6\u62C9\u957F\u540E\u53F0\u4F5C\u4E1A\u8DE8\u5EA6",
          summary: "\u8BC6\u522B\u53D7\u622A\u6B62\u65F6\u95F4\u7EA6\u675F\u5E27\u5E76\u6309\u5DE5\u4F5C\u5B8C\u6210\u7A97\u53E3\u9009\u6863\uFF0C\u538B\u4F4E\u975E\u671F\u9650\u9636\u6BB5\u9AD8\u9891\u9A7B\u7559\u4E0E\u5355\u4F4D\u4F5C\u4E1A\u80FD\u8017",
          verifiedCycles: 24e3,
          verifiedSeed: 42
        },
        counterexamplePreset: {
          maxCycles: 24e3,
          seed: 42,
          simMode: 1,
          workStreamEnable: 1,
          timeQuantumPs: 250,
          workloadId: 1,
          workArrivalRate: 10,
          pFreqMHz: 3500,
          eFreqMHz: 1500,
          clpcPeriodNs: 140,
          voltRampNs: 40,
          pllLockNs: 30,
          pInjectPct: 0,
          eInjectPct: 0,
          rtInjectPct: 0,
          gpuInjectPct: 0
        },
        counterexampleContract: {
          metric: "scheduler.jobsDeadlineMissed",
          timing: "\u6574\u7A97\u53E3\u5E27\u622A\u6B62\u8FDD\u7EA6\u8BA1\u6570\uFF08\u4EA4\u66FF\u957F\u77ED\u5E27\u7A97\u53E3\u4F4E\u4F30\u5BFC\u81F4\u8D1F\u4F59\u91CF\uFF09",
          direction: "increase",
          tradeoff: "\u4EA4\u66FF\u77ED\u5E27\u4E0E\u7A81\u53D1\u957F\u5E27\u4F7F\u6ED1\u52A8\u7A97\u53E3\u5DE5\u4F5C\u91CF\u4F30\u8BA1\u504F\u4F4E\uFF0C\u8D77\u5E27\u9891\u6863\u4E0D\u8DB3\u5BFC\u81F4\u6389\u5E27\u4E0A\u5347",
          summary: "\u957F\u77ED\u5E27\u5267\u70C8\u4EA4\u66FF\u5BFC\u81F4\u5DE5\u4F5C\u7A97\u53E3\u4F30\u8BA1\u5931\u51C6\uFF0C\u63D0\u4EA4\u524D\u4F59\u91CF\u8F6C\u8D1F\u5E76\u589E\u52A0\u6389\u5E27",
          verifiedCycles: 24e3,
          verifiedSeed: 42
        },
        combos: [
          "US12361630B2",
          "US11579934B2"
        ]
      },
      {
        id: "US12361630B2",
        bit: 21,
        prerequisiteBits: [
          20
        ],
        ip: "clpc-sched",
        name: "\u5229\u7528\u5E27\u63D0\u4EA4\u524D\u7A7A\u9699\u9884\u505A\u5DE5\u4F5C\u6216\u964D\u4F4E\u5904\u7406\u5668\u529F\u7387",
        claimRef: "\u6743 1\u30017\uFF0C\u56FE 4\u20137",
        figure: 2,
        benefitPreset: {
          maxCycles: 24e3,
          seed: 42,
          simMode: 1,
          workStreamEnable: 1,
          timeQuantumPs: 250,
          workloadId: 0,
          workArrivalRate: 12,
          pFreqMHz: 2600,
          eFreqMHz: 1500,
          clpcPeriodNs: 120,
          voltRampNs: 40,
          pllLockNs: 30,
          pInjectPct: 0,
          eInjectPct: 0,
          rtInjectPct: 0,
          gpuInjectPct: 0
        },
        benefitContract: {
          metric: "clockDomains.avgPFreqMHz",
          timing: "\u53CC\u4FA7\u5171\u5F00 Bit 20 \u4E0B\u5229\u7528\u63D0\u4EA4\u524D\u7A7A\u9699\u964D\u6863\u540E\u7684 P-core \u5E73\u5747\u9891\u7387\uFF08MHz\uFF0C\u540C\u6B65\u6838\u5BF9\u96F6\u5E9F\u5F03\u5E27\uFF09",
          direction: "decrease",
          tradeoff: "\u6D88\u8017\u90E8\u5206\u63D0\u4EA4\u524D\u4F59\u91CF\u6362\u53D6\u4F4E\u4E00\u6863\u8FD0\u884C\u70B9\u7535\u538B\u4E0E\u52A8\u6001\u529F\u8017\u4E0B\u964D",
          summary: "\u7A33\u5B9A\u53EF\u53D8\u63D0\u4EA4\u5468\u671F\u4E0B\u5229\u7528\u63D0\u4EA4\u524D\u7A7A\u9699\u964D\u6863\u6267\u884C\uFF0C\u964D\u4F4E P-core \u9AD8\u9891\u9A7B\u7559\u4E0E\u52A8\u6001\u529F\u8017",
          verifiedCycles: 24e3,
          verifiedSeed: 42
        },
        counterexamplePreset: {
          maxCycles: 24e3,
          seed: 42,
          simMode: 1,
          workStreamEnable: 1,
          timeQuantumPs: 250,
          workloadId: 1,
          workArrivalRate: 24,
          pFreqMHz: 2600,
          eFreqMHz: 1500,
          clpcPeriodNs: 120,
          voltRampNs: 40,
          pllLockNs: 30,
          pInjectPct: 0,
          eInjectPct: 0,
          rtInjectPct: 0,
          gpuInjectPct: 0
        },
        counterexampleContract: {
          metric: "clpc.discardedFrames",
          timing: "\u53CC\u4FA7\u5171\u5F00 Bit 20 \u4E0B\u56E0\u65B9\u5411\u7A81\u53D8\u5E9F\u5F03\u7684\u6295\u673A\u9884\u6E32\u67D3\u5E27\u6570\uFF08\u540C\u6B65\u6838\u5BF9\u5355\u5E27\u80FD\u8017\u4E0A\u5347\uFF09",
          direction: "increase",
          tradeoff: "\u65B9\u5411\u7A81\u53D8\u4F7F\u6295\u673A\u9884\u6E32\u67D3\u6210\u679C\u4F5C\u5E9F\u91CD\u7ED8\uFF0C\u63A8\u9AD8\u6BCF\u5E27\u80FD\u8017\u4E0E\u6267\u884C\u8DE8\u5EA6",
          summary: "\u9891\u7E41\u65B9\u5411\u7A81\u53D8\u5F15\u53D1\u6295\u673A\u5E27\u5E9F\u5F03\u91CD\u7ED8\uFF0C\u53CD\u5411\u62AC\u5347\u5355\u4F4D\u5E27\u80FD\u8017",
          verifiedCycles: 24e3,
          verifiedSeed: 42
        },
        combos: [
          "US20250086009A1"
        ]
      },
      {
        id: "US11494193B2",
        bit: 22,
        prerequisiteBits: [
          19
        ],
        ip: "clpc-sched",
        name: "\u534F\u5904\u7406\u5668\u5B8C\u6210\u5DE5\u4F5C\u65F6\u6062\u590D CPU \u63A7\u5236\u91CF\u521D\u503C",
        claimRef: "\u6743 1\u30019\uFF0C\u56FE 5\u20138",
        figure: 2,
        benefitPreset: {
          maxCycles: 32e3,
          seed: 42,
          simMode: 1,
          workStreamEnable: 1,
          timeQuantumPs: 250,
          workloadId: 4,
          workArrivalRate: 15,
          pFreqMHz: 2600,
          eFreqMHz: 1500,
          clpcPeriodNs: 180,
          clpcCeDecayPct: 55,
          voltRampNs: 40,
          pllLockNs: 30,
          thermalPowerCapMw: 8e3,
          thermalTempCapCx10: 1050,
          pInjectPct: 0,
          eInjectPct: 0,
          rtInjectPct: 0,
          gpuInjectPct: 0
        },
        benefitContract: {
          metric: "scheduler.jobSpanMeanNs",
          timing: "\u53CC\u4FA7\u5171\u5F00 Bit 19 \u4E0B\u4E32\u884C\u5378\u8F7D\u4F5C\u4E1A\u6267\u884C\u8DE8\u5EA6\u5747\u503C\uFF08ns\uFF0C\u540C\u6B65\u6838\u5BF9\u6062\u590D\u8BA1\u6570\uFF09",
          direction: "decrease",
          tradeoff: "\u5378\u8F7D\u5524\u9192\u540E\u76F4\u63A5\u62C9\u56DE\u9AD8\u63A7\u5236\u91CF\u4F1A\u7565\u589E\u9AD8 OPP \u9A7B\u7559\u80FD\u8017",
          summary: "\u4E32\u884C\u8BA1\u7B97\u5378\u8F7D\u8FD4\u56DE\u540E\u7ACB\u5373\u6062\u590D\u5378\u8F7D\u524D\u4FDD\u5B58\u7684 control effort\uFF0C\u6D88\u9664\u6162\u901F\u722C\u5761\u5E76\u7F29\u77ED\u5B8C\u6210\u8DE8\u5EA6",
          verifiedCycles: 32e3,
          verifiedSeed: 42
        },
        counterexamplePreset: {
          maxCycles: 36e3,
          seed: 42,
          simMode: 1,
          workStreamEnable: 1,
          timeQuantumPs: 250,
          workloadId: 5,
          workArrivalRate: 15,
          pFreqMHz: 2600,
          eFreqMHz: 1500,
          clpcPeriodNs: 180,
          clpcCeDecayPct: 55,
          voltRampNs: 40,
          pllLockNs: 30,
          thermalPowerCapMw: 8e3,
          thermalTempCapCx10: 1050,
          l2Sets: 8,
          l2Ways: 2,
          slcSets: 8,
          slcWays: 2,
          prefetchDegree: 0,
          pInjectPct: 0,
          eInjectPct: 0,
          rtInjectPct: 0,
          gpuInjectPct: 0
        },
        counterexampleContract: {
          metric: "scheduler.energyPerJobNj",
          timing: "\u53CC\u4FA7\u5171\u5F00 Bit 19 \u4E0B\u51B7\u96C6 DRAM \u505C\u987F\u5378\u8F7D\u5C3E\u90E8\u7684\u5355\u4F5C\u4E1A\u80FD\u8017\uFF08nJ/job\uFF09",
          direction: "increase",
          tradeoff: "\u5378\u8F7D\u540E CPU \u5C3E\u90E8\u53D7 DRAM \u8BBF\u5B58\u505C\u987F\u652F\u914D\u65F6\uFF0C\u6062\u590D\u9AD8 OPP \u4EC5\u63A8\u9AD8\u7535\u538B\u80FD\u8017\u800C\u65E0\u660E\u663E\u5EF6\u8FDF\u6536\u76CA",
          summary: "\u8BBF\u5B58\u53D7\u9650\u5378\u8F7D\u5C3E\u90E8\u6062\u590D\u9AD8\u63A7\u5236\u91CF\u521D\u503C\u5F92\u589E\u9AD8\u9891\u505C\u987F\u80FD\u8017",
          verifiedCycles: 36e3,
          verifiedSeed: 42
        },
        combos: [
          "US11579934B2"
        ]
      },
      {
        id: "US20260086624A1",
        bit: 23,
        prerequisiteBits: [
          19
        ],
        ip: "clpc-sched",
        name: "\u7EBF\u7A0B\u7EC4\u8D85\u51FA\u529F\u7387\u9608\u503C\u540E\u7684\u5C40\u90E8\u94B3\u4F4D\u4E0E P/E \u5206\u914D",
        claimRef: "\u6743 1\u30016\uFF0C\u56FE 3\u20136",
        figure: 2,
        benefitPreset: {
          maxCycles: 24e3,
          seed: 42,
          simMode: 1,
          workStreamEnable: 1,
          timeQuantumPs: 250,
          workloadId: 2,
          workArrivalRate: 32,
          pFreqMHz: 3500,
          eFreqMHz: 1800,
          clpcPeriodNs: 180,
          voltRampNs: 40,
          pllLockNs: 30,
          thermalPowerCapMw: 8e3,
          thermalTempCapCx10: 1050,
          tgPowerLimitMw: 2200,
          pInjectPct: 0,
          eInjectPct: 0,
          rtInjectPct: 0,
          gpuInjectPct: 0
        },
        benefitContract: {
          metric: "clpc.avgPowerMw",
          timing: "\u53CC\u4FA7\u5171\u5F00 Bit 19 \u4E0B\u7684\u6574\u673A\u4EE3\u7406\u5E73\u5747\u529F\u8017\uFF08mW\uFF0C\u540C\u6B65\u6838\u5BF9\u8D85\u9650\u7EC4\u5C40\u90E8\u8FC1\u5F80 E-core \u4E0E\u672A\u8D85\u9650\u7EC4\u4FDD\u7559 P-core\uFF09",
          direction: "decrease",
          tradeoff: "\u4EC5\u5C06\u8D85\u9650\u9AD8\u529F\u8017\u7EBF\u7A0B\u7EC4\u5C40\u90E8\u5BFC\u5411 E-core\uFF0C\u7565\u589E\u8BE5\u7EC4\u5B8C\u6210\u65F6\u95F4\u800C\u4FDD\u4F4F\u5176\u4ED6\u7EC4\u54CD\u5E94",
          summary: "\u9010\u7EBF\u7A0B\u7EC4\u6BD4\u5BF9\u529F\u7387\u5E76\u5C06\u8D85\u9650\u7EC4\u5C40\u90E8\u94B3\u4F4D\u81F3 E-core\uFF0C\u663E\u8457\u964D\u4F4E\u6574\u673A\u5E73\u5747\u4E0E\u5CF0\u503C\u529F\u8017",
          verifiedCycles: 24e3,
          verifiedSeed: 42
        },
        counterexamplePreset: {
          maxCycles: 24e3,
          seed: 42,
          simMode: 1,
          workStreamEnable: 1,
          timeQuantumPs: 250,
          workloadId: 2,
          workArrivalRate: 45,
          pFreqMHz: 3500,
          eFreqMHz: 1800,
          clpcPeriodNs: 180,
          voltRampNs: 40,
          pllLockNs: 30,
          thermalPowerCapMw: 8e3,
          thermalTempCapCx10: 1050,
          tgPowerLimitMw: 2200,
          pInjectPct: 0,
          eInjectPct: 0,
          rtInjectPct: 0,
          gpuInjectPct: 0
        },
        counterexampleContract: {
          metric: "scheduler.jobSpanMeanNs",
          timing: "\u4F5C\u4E1A\u6267\u884C\u8DE8\u5EA6\u5747\u503C\uFF08ns\uFF1B\u540C cluster \u5176\u4F59\u672A\u8D85\u9650\u7EC4\u4ECD\u9489\u4F4F\u9AD8\u9891\u800C\u8D85\u9650\u7EC4\u5728 E-core \u62C9\u957F\u8DE8\u5EA6\uFF09",
          direction: "increase",
          tradeoff: "\u540C cluster \u5B58\u5728\u672A\u8D85\u9650\u9AD8\u9700\u6C42\u7EC4\u65F6\uFF0C\u5171\u4EAB\u8F68\u538B/\u9891\u7387\u65E0\u6CD5\u5355\u72EC\u62C9\u4F4E\uFF0C\u88AB\u94B3\u4F4D\u7EC4\u8FC1\u5411 E-core \u53CD\u800C\u62C9\u957F\u5E73\u5747\u8DE8\u5EA6",
          summary: "\u5171\u4EAB\u9891\u7387\u57DF\u88AB\u672A\u8D85\u9650\u540C\u9A7B\u7EC4\u9489\u4F4F\uFF0C\u5C40\u90E8\u94B3\u4F4D\u8FC1\u5411 E-core \u5BFC\u81F4\u5E73\u5747\u6267\u884C\u8DE8\u5EA6\u4E0A\u5347",
          verifiedCycles: 24e3,
          verifiedSeed: 42
        },
        combos: [
          "US11579934B2",
          "US12147839B2"
        ]
      },
      {
        id: "US12147839B2",
        bit: 24,
        ip: "clpc-sched",
        name: "\u6309 CPU cluster \u5171\u4EAB\u8D44\u6E90\u9971\u548C\u5EA6\u8FC1\u79FB\u5355\u4E2A\u7EBF\u7A0B",
        claimRef: "\u6743 1\u300110\uFF0C\u56FE 2\u20135",
        figure: 2,
        benefitPreset: {
          maxCycles: 32e3,
          seed: 42,
          simMode: 1,
          workStreamEnable: 1,
          timeQuantumPs: 250,
          workloadId: 1,
          workArrivalRate: 4,
          workArriveWindowPct: 50,
          pFreqMHz: 2200,
          eFreqMHz: 2200,
          fabricFreqMHz: 1500,
          memDvfmLevel: 3,
          mshrCount: 3,
          l2Sets: 8,
          l2Ways: 2,
          workingSetLines: 512,
          clpcPeriodNs: 100,
          biuSatThreshPct: 65,
          biuHystSamples: 2,
          migrationCostNs: 30,
          pInjectPct: 95,
          eInjectPct: 0,
          rtInjectPct: 0,
          gpuInjectPct: 0
        },
        benefitContract: {
          metric: "scheduler.jobSpanMeanNs",
          timing: "\u56FA\u5B9A\u5230\u8FBE\u7A97+\u6392\u7A7A\u4E0B\u7684\u5168\u914D\u5BF9\u4F5C\u4E1A\u6267\u884C\u8DE8\u5EA6\u5747\u503C\uFF08ns\uFF0C\u540C\u6B65\u6838\u5BF9 BIU \u9971\u548C\u8FC1\u79FB\u8BA1\u6570\u4E0E 100% \u5B8C\u6210\u8986\u76D6\uFF09",
          direction: "decrease",
          tradeoff: "\u8DE8 cluster \u8FC1\u79FB\u5F15\u5165\u5C11\u91CF\u4E0A\u4E0B\u6587\u5207\u6362\u4E0E\u76EE\u6807 L2 \u51B7\u542F\u52A8\u4EE3\u4EF7",
          summary: "\u8BC6\u522B P-core cluster BIU/MSHR \u6301\u7EED\u9971\u548C\u5E76\u5C06\u91CD\u8BBF\u5B58\u7EBF\u7A0B\u8FC1\u81F3\u7A7A\u95F2 E-core\uFF0C\u7F29\u77ED\u6267\u884C\u8DE8\u5EA6",
          verifiedCycles: 32e3,
          verifiedSeed: 42
        },
        counterexamplePreset: {
          maxCycles: 84e4,
          seed: 42,
          simMode: 1,
          workStreamEnable: 1,
          timeQuantumPs: 250,
          workloadId: 6,
          pFreqMHz: 2200,
          pIssueWidth: 4,
          eFreqMHz: 900,
          eIssueWidth: 2,
          fabricFreqMHz: 1200,
          memDvfmLevel: 0,
          dramTRcd: 22,
          dramTRp: 22,
          dramTCas: 18,
          mcTotalCredits: 6,
          mcReadQDepth: 16,
          l2RequestEntries: 1,
          l2MissEntries: 8,
          l2Sets: 8,
          l2Ways: 2,
          slcSets: 8,
          slcWays: 2,
          prefetchDegree: 0,
          clpcPeriodNs: 100,
          biuSatThreshPct: 65,
          biuHystSamples: 2,
          migrationCostNs: 30,
          biuPreferSameType: 1,
          pInjectPct: 0,
          eInjectPct: 0,
          rtInjectPct: 0,
          gpuInjectPct: 0
        },
        counterexampleContract: {
          metric: "scheduler.jobSpanMeanNs",
          timing: "\u76F8\u540C\u4F5C\u4E1A ID \u7684\u9996\u6B21\u6D3E\u53D1\u81F3\u9000\u4F11\u5B8C\u6210\u5747\u503C\uFF08ns\uFF09\u3002\u4E24\u4FA7\u4F5C\u4E1A\u5404\u5B8C\u6210 720 \u7B14\u7ECF\u5171\u4EAB MC \u670D\u52A1\u7684\u4F9D\u8D56\u8BFB\u3002",
          direction: "increase",
          tradeoff: "\u76F8\u540C\u7684\u80CC\u666F DMA \u6D41\u5360\u7528\u5171\u4EAB MC credit\u3002\u8FC1\u6838\u4ECD\u9700\u7B49\u5F85\u76EE\u6807\u6267\u884C\u69FD\uFF0C\u5E76\u8BA1\u5165\u6A21\u578B\u8BBE\u5B9A\u7684\u5207\u6362\u5F00\u9500\u3002",
          summary: "\u8FC1\u5F80\u4F4E\u9891 E-core \u540E\u4ECD\u6709 708 \u7B14\u4F5C\u4E1A\u8BFB\u7B49\u5F85\u5171\u4EAB MC credit\uFF0C\u914D\u5BF9\u5E73\u5747\u6267\u884C\u8DE8\u5EA6\u5C0F\u5E45\u589E\u52A0\u3002",
          verifiedCycles: 84e4,
          verifiedSeed: 42
        },
        combos: [
          "US11016913B1",
          "US20260086624A1"
        ]
      },
      {
        id: "US12306789B2",
        bit: 25,
        ip: "clpc-sched",
        name: "\u6309\u6027\u80FD\u9700\u6C42\u4E3A\u540C\u7C7B\u578B CPU cluster \u5212\u5206\u6027\u80FD\u5C9B\u4E0E\u52A8\u6001\u518D\u5E73\u8861",
        claimRef: "\u6743 1\u300112\uFF0C\u56FE 3\u20137",
        figure: 2,
        benefitPreset: {
          maxCycles: 24e3,
          seed: 42,
          simMode: 1,
          workStreamEnable: 1,
          timeQuantumPs: 250,
          workloadId: 2,
          workArrivalRate: 12,
          pFreqMHz: 3500,
          eFreqMHz: 1800,
          fabricFreqMHz: 1200,
          pInjectPct: 0,
          eInjectPct: 0,
          rtInjectPct: 0,
          gpuInjectPct: 0
        },
        benefitContract: {
          metric: "scheduler.realEnergyNj",
          timing: "\u4E0D\u91CD\u53E0\u53CC\u5DE5\u4F5C\u96C6\u4E0B\u7684\u6838\u5FC3\u603B\u52A8\u6001\u80FD\u8017\uFF08nJ\uFF0C\u540C\u6B65\u6838\u5BF9\u6027\u80FD\u5C9B\u518D\u5E73\u8861\u4E8B\u4EF6\uFF09",
          direction: "decrease",
          tradeoff: "\u6B21\u7EA7\u6027\u80FD\u5C9B\u964D\u538B\u8FD0\u884C\u4F1A\u9002\u5EA6\u5EF6\u957F\u4F4E\u4F18\u5148\u7EA7\u540E\u53F0\u4EFB\u52A1\u8DE8\u5EA6",
          summary: "\u5C06\u4F4E\u9700\u6C42\u7EC4\u9694\u79BB\u5728\u4F4E OPP \u6027\u80FD\u5C9B\u5E76\u5728\u4E3B\u5C9B\u7A7A\u95F2\u65F6\u52A8\u6001\u8BA9\u6E21\uFF0C\u663E\u8457\u964D\u4F4E\u6838\u5FC3\u603B\u52A8\u6001\u80FD\u8017",
          verifiedCycles: 24e3,
          verifiedSeed: 42
        },
        counterexamplePreset: {
          maxCycles: 24e3,
          seed: 42,
          simMode: 1,
          workStreamEnable: 1,
          timeQuantumPs: 250,
          workloadId: 1,
          workArrivalRate: 30,
          pFreqMHz: 3500,
          eFreqMHz: 1800,
          fabricFreqMHz: 1200,
          pInjectPct: 0,
          eInjectPct: 0,
          rtInjectPct: 0,
          gpuInjectPct: 0
        },
        counterexampleContract: {
          metric: "ip.cpSnoopTotal",
          timing: "\u5171\u4EAB\u8BFB\u5199\u5DE5\u4F5C\u96C6\u4E0B\u8DE8\u6027\u80FD\u5C9B\u4E00\u81F4\u6027\u70B9 snoop \u603B\u91CF\uFF08\u540C\u6B65\u6838\u5BF9\u6267\u884C\u8DE8\u5EA6\u4E0E\u4E00\u81F4\u6027\u80FD\u8017\u4E0A\u5347\uFF09",
          direction: "increase",
          tradeoff: "\u9AD8\u5171\u4EAB\u8BFB\u5199\u5DE5\u4F5C\u96C6\u62C6\u5C9B\u8FD0\u884C\u5BFC\u81F4\u8DE8 cluster L2 \u5931\u6548\u4E0E snoop/copy-back \u6FC0\u589E",
          summary: "\u9AD8\u5171\u4EAB\u5DE5\u4F5C\u96C6\u62C6\u5206\u6027\u80FD\u5C9B\u663E\u8457\u653E\u5927\u8DE8 cluster snoop \u6D41\u91CF\u4E0E\u8BBF\u5B58\u5EF6\u8FDF",
          verifiedCycles: 24e3,
          verifiedSeed: 42
        },
        combos: [
          "US11016913B1",
          "US8868847B2"
        ]
      },
      {
        id: "US12026108B1",
        bit: 26,
        ip: "clpc-sched",
        name: "\u4F4E\u5E26\u5BBD\u9AD8\u5EF6\u8FDF\u573A\u666F\u4E0B\u8BBF\u5B58\u5EF6\u8FDF\u72EC\u7ACB\u89E6\u53D1 SLC \u5347\u6863",
        claimRef: "\u6743 1\u30018\uFF0C\u56FE 2\u20135",
        figure: 2,
        benefitPreset: {
          maxCycles: 24e3,
          seed: 42,
          simMode: 1,
          workStreamEnable: 1,
          timeQuantumPs: 250,
          workloadId: 3,
          workArrivalRate: 18,
          pFreqMHz: 3100,
          eFreqMHz: 1500,
          fabricFreqMHz: 600,
          memDvfmLevel: 2,
          clpcPeriodNs: 150,
          voltRampNs: 50,
          pllLockNs: 30,
          slcLatBoostThreshNs: 35,
          slcLatFilterShift: 3,
          l2Sets: 8,
          l2Ways: 2,
          slcSets: 64,
          slcWays: 8,
          prefetchDegree: 0,
          pInjectPct: 0,
          eInjectPct: 0,
          rtInjectPct: 0,
          gpuInjectPct: 0
        },
        benefitContract: {
          metric: "scheduler.jobSpanMeanNs",
          timing: "\u4F4E\u5E76\u53D1\u963B\u585E\u6307\u9488\u8FFD\u9010\u4F5C\u4E1A\u8DE8\u5EA6\u5747\u503C\uFF08ns\uFF0C\u540C\u6B65\u6838\u5BF9 Fabric/SLC \u5E73\u5747\u9891\u7387\u5347\u6863\uFF09",
          direction: "decrease",
          tradeoff: "\u5EF6\u8FDF\u8DEF\u5F84\u72EC\u7ACB\u5347\u6863\u63D0\u9AD8 Fabric/SLC \u57DF\u5DE5\u4F5C\u9891\u7387\u4E0E\u529F\u8017",
          summary: "\u4F4E\u5E26\u5BBD\u9AD8\u5EF6\u8FDF\u4E0B\u7531\u5EF6\u8FDF\u8DEF\u5F84\u72EC\u7ACB\u5347\u6863 Fabric/SLC OPP\uFF0C\u538B\u4F4E\u963B\u585E\u8BBF\u5B58\u4E0E\u4F5C\u4E1A\u6267\u884C\u8DE8\u5EA6",
          verifiedCycles: 24e3,
          verifiedSeed: 42
        },
        counterexamplePreset: {
          maxCycles: 24e3,
          seed: 42,
          simMode: 1,
          workStreamEnable: 1,
          timeQuantumPs: 250,
          workloadId: 0,
          workArrivalRate: 14,
          pFreqMHz: 2600,
          eFreqMHz: 1500,
          fabricFreqMHz: 600,
          memDvfmLevel: 2,
          clpcPeriodNs: 100,
          voltRampNs: 40,
          pllLockNs: 20,
          slcLatBoostThreshNs: 25,
          slcLatFilterShift: 1,
          pInjectPct: 0,
          eInjectPct: 0,
          rtInjectPct: 0,
          gpuInjectPct: 0
        },
        counterexampleContract: {
          metric: "pmc.oppTransitions",
          timing: "\u65E0\u6EE4\u6CE2\u77ED\u7A97\uFF08shift=0\uFF09\u5728\u5EF6\u8FDF\u6CE2\u52A8\u4E0B\u89E6\u53D1\u7684 Fabric/SLC OPP \u5207\u6362\u6296\u52A8\u6B21\u6570",
          direction: "increase",
          tradeoff: "\u8FC7\u77ED\u6EE4\u6CE2\u7A97\u5BF9\u77AC\u65F6\u5EF6\u8FDF\u6BDB\u523A\u8FC7\u5EA6\u654F\u611F\uFF0C\u5F15\u53D1 Fabric/SLC \u9891\u7E41\u5347\u6863/\u964D\u6863\u6296\u52A8\u4E0E\u66F4\u9AD8\u9AD8\u9891\u9A7B\u7559",
          summary: "\u8FC7\u77ED\u5EF6\u8FDF\u6EE4\u6CE2\u7A97\u653E\u5927 Fabric/SLC OPP \u5207\u6362\u6296\u52A8",
          verifiedCycles: 24e3,
          verifiedSeed: 42
        },
        combos: [
          "US12619558B2",
          "US12681546B2"
        ]
      },
      {
        id: "US11062673B2",
        bit: 27,
        ip: "clpc-sched",
        name: "\u57FA\u4E8E\u5185\u5B58\u63A7\u5236\u5668 I/O \u541E\u5410\u91CF\u7684 CPU \u95ED\u73AF\u6027\u80FD\u63A7\u5236",
        claimRef: "\u6743 1\u30017\uFF0C\u56FE 3\u20136",
        figure: 2,
        benefitPreset: {
          maxCycles: 24e3,
          seed: 42,
          simMode: 1,
          workStreamEnable: 1,
          timeQuantumPs: 250,
          workloadId: 3,
          workArrivalRate: 32,
          pFreqMHz: 1200,
          eFreqMHz: 1200,
          fabricFreqMHz: 1500,
          memDvfmLevel: 3,
          clpcPeriodNs: 150,
          voltRampNs: 50,
          pllLockNs: 30,
          mcIoTargetGbpsX10: 5,
          l2Sets: 8,
          l2Ways: 2,
          slcSets: 8,
          slcWays: 2,
          prefetchDegree: 0,
          pInjectPct: 0,
          eInjectPct: 0,
          rtInjectPct: 0,
          gpuInjectPct: 0
        },
        benefitContract: {
          metric: "clockDomains.dramPhysicalBwGBps",
          timing: "\u6309 MC \u5DF2\u6388\u4E88\u7684 DRAM burst \u8BA1\u5165\u603B\u541E\u5410\uFF08GB/s\uFF09\uFF0C\u540C\u65F6\u89C2\u5BDF P-core \u9891\u7387",
          direction: "increase",
          tradeoff: "\u4E3A\u62C9\u5347\u4F9B\u6570\u901F\u7387\u63D0\u9AD8 P-core OPP \u4F1A\u589E\u52A0 CPU \u57DF\u52A8\u6001\u529F\u8017",
          summary: "CPU IN \u6D41\u91CF\u8D85\u8FC7\u9608\u503C\u540E\uFF0C\u72EC\u7ACB\u53CD\u9988\u8BF7\u6C42\u63D0\u9AD8 P-core OPP\uFF0C\u589E\u52A0\u672C\u7EC4\u8D1F\u8F7D\u7684 LPDDR \u541E\u5410",
          verifiedCycles: 24e3,
          verifiedSeed: 42
        },
        counterexamplePreset: {
          maxCycles: 24e3,
          seed: 42,
          simMode: 1,
          workStreamEnable: 1,
          timeQuantumPs: 250,
          workloadId: 3,
          workArrivalRate: 24,
          pFreqMHz: 1200,
          eFreqMHz: 1200,
          fabricFreqMHz: 1200,
          memDvfmLevel: 0,
          dramTRcd: 36,
          dramTRp: 36,
          dramTCas: 28,
          mcTotalCredits: 4,
          mcRtReservedCredits: 0,
          clpcPeriodNs: 150,
          voltRampNs: 50,
          pllLockNs: 30,
          mcIoTargetGbpsX10: 5,
          l2Sets: 8,
          l2Ways: 2,
          slcSets: 8,
          slcWays: 2,
          prefetchDegree: 0,
          pInjectPct: 0,
          eInjectPct: 0,
          rtInjectPct: 0,
          gpuInjectPct: 10
        },
        counterexampleContract: {
          metric: "clpc.avgPowerMw",
          timing: "DRAM \u670D\u52A1\u53D7\u9650\u65F6\u6A21\u578B\u4F30\u8BA1\u7684\u5E73\u5747\u529F\u7387\uFF08mW\uFF09",
          direction: "increase",
          tradeoff: "LPDDR \u7A33\u6001\u5E26\u5BBD\u5DF2\u5C01\u9876\u65F6 MC \u961F\u5217\u6301\u7EED\u9971\u548C\uFF0C\u63D0\u9AD8 CPU OPP \u65E0\u6CD5\u63D0\u5347\u541E\u5410\u800C\u4EC5\u589E\u52A0\u529F\u8017",
          summary: "CPU \u81EA\u8EAB\u6D41\u91CF\u8D85\u8FC7\u9608\u503C\uFF0C\u77ED\u65F6\u63D0\u9AD8 P-core OPP\u3002\u672C\u7EC4 DRAM \u541E\u5410\u6301\u5E73\uFF0C\u6A21\u578B\u4F30\u8BA1\u7684\u5E73\u5747\u529F\u7387\u4E0A\u5347",
          verifiedCycles: 24e3,
          verifiedSeed: 42
        },
        combos: [
          "US12026108B1",
          "US12681546B2"
        ]
      },
      {
        id: "US12681546B2",
        bit: 28,
        ip: "clpc-sched",
        name: "\u591A\u8BF7\u6C42\u8005\u7535\u6E90\u57DF\u6295\u7968\u4E0E\u751F\u6548\u786E\u8BA4",
        claimRef: "\u6743 1\u30015\u30017\uFF0C\u56FE 4B",
        figure: 4,
        benefitPreset: {
          maxCycles: 24e3,
          seed: 42,
          simMode: 1,
          workStreamEnable: 1,
          timeQuantumPs: 250,
          workloadId: 0,
          workArrivalRate: 20,
          pFreqMHz: 1200,
          eFreqMHz: 1200,
          fabricFreqMHz: 1200,
          clpcPeriodNs: 800,
          voltRampNs: 900,
          pllLockNs: 250,
          crossDomainRailGuard: 1,
          pmcVotePattern: 2,
          pInjectPct: 0,
          eInjectPct: 0,
          rtInjectPct: 0,
          gpuInjectPct: 0
        },
        benefitContract: {
          metric: "pmc.voteAcks",
          timing: "\u76EE\u6807 OPP \u5B9E\u9645\u751F\u6548\u540E\u8FD4\u56DE\u7684\u786E\u8BA4\u6570",
          direction: "increase",
          tradeoff: "\u540E\u5230\u8BF7\u6C42\u8981\u7B49\u5F53\u524D\u53D8\u6863\u5B8C\u6210\uFF0C\u5E76\u627F\u62C5\u81EA\u5DF1\u7684\u7535\u538B\u548C\u65F6\u949F\u5207\u6362\u65F6\u5EF6\u3002",
          summary: "\u4E24\u4F4D\u8BF7\u6C42\u8005\u4F9D\u6B21\u8BF7\u6C42 OPP 2 \u548C OPP 3\u3002\u6682\u5B58\u7B2C\u4E8C\u7B14\u6295\u7968\uFF0C\u4F9D\u6B21\u5B8C\u6210\u4E24\u4E2A\u6863\u4F4D\u5E76\u5206\u522B\u786E\u8BA4\u3002",
          verifiedCycles: 24e3,
          verifiedSeed: 42
        },
        counterexamplePreset: {
          maxCycles: 24e3,
          seed: 42,
          simMode: 1,
          workStreamEnable: 1,
          timeQuantumPs: 250,
          workloadId: 0,
          workArrivalRate: 20,
          pFreqMHz: 1200,
          eFreqMHz: 1200,
          fabricFreqMHz: 1200,
          clpcPeriodNs: 800,
          voltRampNs: 1400,
          pllLockNs: 350,
          crossDomainRailGuard: 1,
          pmcVotePattern: 2,
          pInjectPct: 0,
          eInjectPct: 0,
          rtInjectPct: 0,
          gpuInjectPct: 0
        },
        counterexampleContract: {
          metric: "pmc.deferredVotes",
          timing: "\u5DF2\u6709\u53D8\u6863\u5728\u9014\u65F6\u6682\u5B58\u7684\u5F02\u6863\u6295\u7968\u6570",
          direction: "residual_nonzero",
          tradeoff: "\u6536\u5230\u6295\u7968\u540E\uFF0C\u63A7\u5236\u5668\u8981\u5148\u7B49\u5F53\u524D OPP \u751F\u6548\uFF0C\u8F83\u957F\u7684\u8C03\u538B\u548C\u9501\u76F8\u4F1A\u62C9\u957F\u7B49\u5F85\u3002",
          summary: "\u5EF6\u957F\u8C03\u538B\u548C\u9501\u76F8\u3002\u7B2C\u4E8C\u7B14\u6295\u7968\u4ECD\u53EF\u6682\u5B58\uFF0C\u4F46\u5EF6\u8FDF\u5F00\u59CB\u53D8\u6863\u3002",
          verifiedCycles: 24e3,
          verifiedSeed: 42
        },
        combos: [
          "US11579934B2",
          "US12026108B1"
        ]
      }
    ]
  };

  // sim/ts/shared/registry.ts
  var SIM_REGISTRY = sim_registry_default;
  var PATENTS_BY_ID = new Map(
    SIM_REGISTRY.patents.map((p) => [p.id, p])
  );
  var PATENTS_BY_BIT = new Map(
    SIM_REGISTRY.patents.map((p) => [p.bit, p])
  );
  var WORKLOADS_BY_ID = new Map(
    SIM_REGISTRY.workloads.map((w) => [w.id, w])
  );
  var IP_GROUP_META = {
    "cpu-l2": {
      title: "CPU Cluster / L2 / \u9884\u53D6\u5668",
      subtitle: "\u8FDC\u8FD1\u9635\u5217 bank \u4EF2\u88C1\u3001skid buffer\u3001\u9884\u53D6\u9650\u5236\u8868\u4E0E\u4E3B\u6B21\u9884\u53D6\u534F\u540C"
    },
    "fabric-cp": {
      title: "\u7247\u4E0A\u4E92\u8FDE / \u6C47\u805A\u8282\u70B9 / \u4E00\u81F4\u6027\u70B9\uFF08CP\uFF09",
      subtitle: "\u8DE8 cluster copy-back \u65C1\u8DEF\u8F6C\u6362\u3001snoop \u9650\u989D\u3001\u9884\u671F\u72B6\u6001\u6302\u8D77\u3001\u76EE\u5F55 way \u4E0E\u9875\u7EA7\u8FC7\u6EE4"
    },
    slc: {
      title: "\u7CFB\u7EDF\u7EA7\u7F13\u5B58\uFF08SLC\uFF09\u4E0E\u8D44\u6E90\u51C6\u5165",
      subtitle: "\u6309\u7EC4\u8D85\u914D\u914D\u989D\u3001\u90E8\u5206\u6709\u6548\u884C\u63A9\u7801\u3001\u63D0\u524D\u7F3A\u5931\u51C6\u5907\u3001\u5206\u9636\u6BB5\u9884\u7559\u4E0E\u5171\u4EAB tag \u5408\u5E76"
    },
    "mc-dram": {
      title: "\u5185\u5B58\u63A7\u5236\u5668\uFF08MC\uFF09\u4E0E LPDDR",
      subtitle: "\u5173\u952E\u8BFB\u5207\u51FA\u5199\u8F6E\u6B21\u3001\u5B9E\u65F6\u72EC\u7ACB credit \u6C60\u3001\u8BFB\u8BF1\u53D1\u5199\u56DE\u4E3B\u52A8\u6E05\u6D17\u4E0E\u591A bank \u884C\u7F13\u51B2"
    },
    "clpc-sched": {
      title: "CLPC / \u5F02\u6784\u8C03\u5EA6 / \u591A\u65F6\u949F\u57DF\uFF0810 \u9879\uFF09",
      subtitle: "\u70ED\u529F\u7387\u7EA6\u675F\u3001\u5DE5\u4F5C\u7A97\u53E3/\u5E27\u7A7A\u9699\u3001\u534F\u5904\u7406\u6062\u590D\u3001\u5C40\u90E8\u529F\u7387\u94B3\u4F4D\u3001BIU \u9971\u548C\u8FC1\u79FB\u3001\u6027\u80FD\u5C9B\u3001SLC \u5EF6\u8FDF\u5347\u6863\u3001I/O \u541E\u5410 CLPC \u4E0E PMC \u4E24\u9636\u6BB5\u6295\u7968"
    }
  };

  // sim/ts/shared/workbench-state.ts
  function haveSameCompletedJobs({ baseline, treatment }) {
    const base = baseline.metrics.scheduler;
    const treat = treatment.metrics.scheduler;
    const baseTraces = baseline.jobTraces;
    const treatTraces = treatment.jobTraces;
    if (!base?.jobsCompleted || !treat || base.jobsCompleted !== treat.jobsCompleted || base.workStreamHash !== treat.workStreamHash || baseTraces?.length !== base.jobsCompleted || treatTraces?.length !== treat.jobsCompleted) {
      return false;
    }
    const baseIds = new Set(baseTraces.map(({ jobId }) => jobId));
    const treatIds = new Set(treatTraces.map(({ jobId }) => jobId));
    return baseIds.size === base.jobsCompleted && treatIds.size === treat.jobsCompleted && [...baseIds].every((id) => treatIds.has(id));
  }
  var WORKLOAD_ONLY_KEYS = [
    "workloadId",
    "pInjectPct",
    "eInjectPct",
    "rtInjectPct",
    "gpuInjectPct",
    "writeRatioPct",
    "partialWritePct",
    "sharedDataPct",
    "critReadPct",
    "rtDeadlineCycles",
    "burstLength",
    "workingSetLines",
    "workArrivalRate",
    "workArriveWindowPct"
  ];
  function numberArraysEqual(a, b) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
      if (a[i] !== b[i]) return false;
    }
    return true;
  }
  function simConfigsEqual(a, b) {
    const keys = Object.keys(DEFAULT_SIM_CONFIG);
    const ra = a;
    const rb = b;
    const rd = DEFAULT_SIM_CONFIG;
    for (const key of keys) {
      if (key === "featureBits" || key === "baseFeatureBits") {
        const arrA = [...ra[key] ?? []].sort((x, y) => x - y);
        const arrB = [...rb[key] ?? []].sort((x, y) => x - y);
        if (!numberArraysEqual(arrA, arrB)) return false;
        continue;
      }
      const va = ra[key] === void 0 ? rd[key] : ra[key];
      const vb = rb[key] === void 0 ? rd[key] : rb[key];
      if (va !== vb) return false;
    }
    return true;
  }
  function buildSweepConfig(config) {
    return {
      ...config,
      featureBits: [...config.featureBits],
      baseFeatureBits: [...config.baseFeatureBits ?? []]
    };
  }
  function clampInt(v, lo, hi) {
    const r = Number.isFinite(v) ? Math.round(v) : lo;
    return r < lo ? lo : r > hi ? hi : r;
  }
  function getEffectiveMcCreditSplit(config, useRtPool) {
    const merged = { ...DEFAULT_SIM_CONFIG, ...config };
    const totalCredits = clampInt(merged.mcTotalCredits, 2, 64);
    const requestedRt = clampInt(merged.mcRtReservedCredits, 0, totalCredits);
    const rtCap = useRtPool ? requestedRt < totalCredits ? requestedRt : totalCredits - 1 : 0;
    return {
      totalCredits,
      requestedRt,
      rtCap,
      sharedCap: totalCredits - rtCap,
      useRtPool
    };
  }
  function getSweepParamBounds(paramKey, config = DEFAULT_SIM_CONFIG) {
    const merged = { ...DEFAULT_SIM_CONFIG, ...config };
    const slcWaysEff = clampInt(merged.slcWays, 2, 16);
    const l2NearEff = clampInt(merged.l2NearLat, 1, 32);
    const mcWrQEff = clampInt(merged.mcWriteQDepth, 2, 64);
    const mcTotCredEff = clampInt(merged.mcTotalCredits, 2, 64);
    switch (paramKey) {
      case "pIssueWidth":
        return { min: 1, max: 12 };
      case "eIssueWidth":
        return { min: 1, max: 8 };
      case "robSize":
        return { min: 8, max: 512 };
      case "mshrCount":
        return { min: 2, max: 64 };
      case "l2Sets":
        return { min: 4, max: 256 };
      case "l2Ways":
        return { min: 1, max: 16 };
      case "l2NearLat":
        return { min: 1, max: 32 };
      case "l2FarLat":
        return { min: l2NearEff, max: 64 };
      case "l2SkidSize":
        return { min: 1, max: 32 };
      case "l2NearRatioPct":
        return { min: 0, max: 100 };
      case "prefetchDegree":
        return { min: 0, max: 8 };
      case "prefetchDenyThresh":
        return { min: 1, max: 16 };
      case "secPrefetchCovPct":
        return { min: 0, max: 100 };
      case "priPrefetchMinDeg":
        return { min: 0, max: 8 };
      case "clusterToMergeHops":
        return { min: 1, max: 16 };
      case "mergeToCpHops":
        return { min: 0, max: 32 };
      case "ticksPerHop":
        return { min: 1, max: 8 };
      case "mergeConvertLat":
        return { min: 1, max: 32 };
      case "mergeQueueDepth":
        return { min: 1, max: 64 };
      case "downlinkInterval":
        return { min: 1, max: 16 };
      case "snoopOrdinaryLimit":
        return { min: 0, max: 32 };
      case "snoopServiceLat":
        return { min: 1, max: 32 };
      case "rtSnoopLat":
        return { min: 1, max: 32 };
      case "snoopPendingSlots":
        return { min: 1, max: 64 };
      case "dirWays":
        return { min: 1, max: 16 };
      case "pageFilterEntries":
        return { min: 4, max: 256 };
      case "slcSets":
        return { min: 4, max: 256 };
      case "slcWays":
        return { min: 2, max: 16 };
      case "slcTagLat":
        return { min: 1, max: 32 };
      case "slcDataLat":
        return { min: 1, max: 64 };
      case "slcMissPrepLat":
        return { min: 1, max: 32 };
      case "slcFirstPoolSlots":
        return { min: 2, max: 64 };
      case "slcMissPoolSlots":
        return { min: 1, max: 64 };
      case "slcSnoopPoolSlots":
        return { min: 1, max: 64 };
      case "slcRetrySlots":
        return { min: 1, max: 32 };
      case "slcQuotaP":
      case "slcQuotaE":
      case "slcQuotaRT":
      case "slcQuotaGPU":
        return { min: 1, max: slcWaysEff };
      case "slcCleanWatermarkPct":
        return { min: 10, max: 100 };
      case "slcSharedTagGroup":
        return { min: 1, max: 8 };
      case "slcWbBufCap":
        return { min: 1, max: 128 };
      case "dramBanks":
        return { min: 2, max: 16 };
      case "dramTRcd":
      case "dramTRp":
      case "dramTCas":
        return { min: 1, max: 64 };
      case "dramTWtr":
      case "dramTRtw":
        return { min: 1, max: 32 };
      case "mcReadQDepth":
      case "mcWriteQDepth":
        return { min: 2, max: 64 };
      case "mcWriteDrainBatch":
        return { min: 1, max: 32 };
      case "mcCritReadFreeMin":
        return { min: 0, max: mcWrQEff };
      case "mcTotalCredits":
        return { min: 2, max: 64 };
      case "mcRtReservedCredits": {
        const masks = resolveAbBitMasks(merged);
        const useRtPool = masks.treatBits.includes(17) || masks.baseBits.includes(17);
        return { min: 0, max: useRtPool ? Math.max(0, mcTotCredEff - 1) : mcTotCredEff };
      }
      case "pInjectPct":
      case "eInjectPct":
      case "rtInjectPct":
      case "gpuInjectPct":
      case "writeRatioPct":
      case "partialWritePct":
      case "sharedDataPct":
      case "critReadPct":
        return { min: 0, max: 100 };
      case "rtDeadlineCycles":
        return { min: 8, max: 500 };
      case "burstLength":
        return { min: 1, max: 64 };
      case "workingSetLines":
        return { min: 16, max: 16384 };
      case "pFreqMHz":
        return { min: 500, max: 6e3 };
      case "eFreqMHz":
        return { min: 400, max: 4e3 };
      case "fabricFreqMHz":
        return { min: 400, max: 3e3 };
      case "memDvfmLevel":
        return { min: 0, max: 4 };
      case "memPauseCycles":
        return { min: 0, max: 1e3 };
      case "voltRampNs":
        return { min: 20, max: 5e4 };
      case "pllLockNs":
        return { min: 10, max: 2e4 };
      case "timeQuantumPs":
        return { min: 50, max: 250 };
      case "schedQuantumNs":
        return { min: 100, max: 1e6 };
      case "migrationCostNs":
        return { min: 10, max: 5e4 };
      case "workArrivalRate":
        return { min: 1, max: 100 };
      case "workArriveWindowPct":
        return { min: 10, max: 100 };
      case "clpcPeriodNs":
        return { min: 50, max: 5e6 };
      case "thermalPowerCapMw":
        return { min: 500, max: 15e3 };
      case "thermalTempCapCx10":
        return { min: 400, max: 1150 };
      case "thermalTauNs":
        return { min: 500, max: 1e7 };
      case "clpcCeDecayPct":
        return { min: 5, max: 95 };
      case "tgPowerLimitMw":
        return { min: 200, max: 1e4 };
      case "biuSatThreshPct":
        return { min: 20, max: 100 };
      case "biuHystSamples":
        return { min: 1, max: 16 };
      case "slcLatBoostThreshNs":
        return { min: 5, max: 500 };
      case "mcIoTargetGbpsX10":
        return { min: 5, max: 400 };
      default:
        return null;
    }
  }
  function normalizeSweepValues(paramKey, rawValues, config = DEFAULT_SIM_CONFIG) {
    const bounds = getSweepParamBounds(paramKey, config);
    const seen = /* @__PURE__ */ new Set();
    const values = [];
    let clampedCount = 0;
    let droppedDupCount = 0;
    for (const raw of rawValues) {
      if (!Number.isFinite(raw)) continue;
      const rounded = Math.round(raw);
      const eff = bounds ? clampInt(rounded, bounds.min, bounds.max) : rounded;
      if (eff !== rounded) clampedCount++;
      if (seen.has(eff)) {
        droppedDupCount++;
        continue;
      }
      seen.add(eff);
      values.push(eff);
    }
    return { values, clampedCount, droppedDupCount, bounds };
  }
  function sweepConfigFingerprint(config) {
    const keys = Object.keys(DEFAULT_SIM_CONFIG);
    const r = config;
    const d = DEFAULT_SIM_CONFIG;
    const parts = [];
    for (const key of keys) {
      if (key === "featureBits" || key === "baseFeatureBits") {
        const arr = [...r[key] ?? []].sort((a, b) => a - b);
        parts.push(`${String(key)}=[${arr.join(",")}]`);
      } else {
        const val = r[key] === void 0 ? d[key] : r[key];
        parts.push(`${String(key)}=${String(val)}`);
      }
    }
    return parts.join("|");
  }
  function formatNsTrimmed(ns, signed = false) {
    const rounded = Math.round(ns * 100) / 100;
    const clean = Object.is(rounded, -0) || Math.abs(rounded) < 1e-9 ? 0 : rounded;
    const body = clean.toFixed(2).replace(/\.?0+$/, "");
    if (signed && clean > 0) return `+${body}`;
    return body;
  }
  function formatSweepWindowSpec(config, steppingCycle = null) {
    const cyclesStr = config.maxCycles.toLocaleString();
    const unit = (config.simMode ?? 0) === 1 ? "ticks" : "cycles";
    const physTail = (config.simMode ?? 0) === 1 ? `\uFF08${(config.maxCycles * (config.timeQuantumPs ?? 250) / 1e6).toFixed(2)} \xB5s\uFF09` : "";
    if (steppingCycle !== null) {
      const stepStr = steppingCycle.toLocaleString();
      if (steppingCycle < config.maxCycles) {
        return `\u4E3B\u5B9E\u9A8C\u5F53\u524D\u5904\u4E8E\u5355\u6B65\u63A8\u8FDB\uFF08\u5DF2\u6267\u884C\u81F3\u7B2C ${stepStr} / ${cyclesStr} ${unit}\uFF09\uFF1B\u53C2\u6570\u626B\u63CF\u5C06\u6309\u5B8C\u6574\u7A97\u53E3 ${cyclesStr} ${unit}${physTail} \xB7 seed ${config.seed} \u72EC\u7ACB\u8FD0\u884C`;
      }
      if (steppingCycle === config.maxCycles) {
        return `\u4E3B\u5B9E\u9A8C\u5F53\u524D\u5904\u4E8E\u5355\u6B65\u63A8\u8FDB\uFF08\u5DF2\u6267\u884C\u81F3\u76EE\u6807\u7A97\u53E3\u7EC8\u70B9 ${stepStr} / ${cyclesStr} ${unit}\uFF09\uFF1B\u53C2\u6570\u626B\u63CF\u5C06\u6309\u5B8C\u6574\u7A97\u53E3 ${cyclesStr} ${unit}${physTail} \xB7 seed ${config.seed} \u72EC\u7ACB\u8FD0\u884C`;
      }
      return `\u4E3B\u5B9E\u9A8C\u5F53\u524D\u5904\u4E8E\u5355\u6B65\u63A8\u8FDB\uFF08\u5DF2\u8D85\u51FA\u76EE\u6807\u7A97\u53E3\uFF1A${stepStr} > ${cyclesStr} ${unit}\uFF09\uFF1B\u53C2\u6570\u626B\u63CF\u5C06\u6309\u76EE\u6807\u7A97\u53E3 ${cyclesStr} ${unit}${physTail} \xB7 seed ${config.seed} \u72EC\u7ACB\u8FD0\u884C`;
    }
    return `\u4E0E\u4E3B\u5B9E\u9A8C\u540C\u7A97\uFF1A${cyclesStr} ${unit}${physTail} \xB7 seed ${config.seed}`;
  }
  function formatDroppedFramesCell(framesDropped, framesDroppedLate, framesDroppedDlUnresolved) {
    if (framesDroppedDlUnresolved > 0) {
      return `${framesDropped}\uFF08\u5DF2\u786E\u8BA4\u8FC7\u671F ${framesDroppedLate} \xB7 \u672A\u5206\u7C7B ${framesDroppedDlUnresolved}\uFF09`;
    }
    return `${framesDropped}\uFF08\u5DF2\u786E\u8BA4\u8FC7\u671F ${framesDroppedLate}\uFF09`;
  }
  function bitsToFlagsLoHi(bits) {
    let lo = 0;
    let hi = 0;
    for (const bit of bits) {
      if (bit >= 0 && bit < 32) {
        lo = (lo | 1 << bit) >>> 0;
      } else if (bit >= 32 && bit < 64) {
        hi = (hi | 1 << bit - 32) >>> 0;
      }
    }
    return { lo, hi };
  }
  function resolveAbBitMasks(cfg) {
    const baseBits = [...new Set(cfg.baseFeatureBits ?? [])].sort((a, b2) => a - b2);
    const treatBits = [.../* @__PURE__ */ new Set([...baseBits, ...cfg.featureBits])].sort((a, b2) => a - b2);
    const b = bitsToFlagsLoHi(baseBits);
    const t = bitsToFlagsLoHi(treatBits);
    return {
      baseBits,
      treatBits,
      baseFlagsLo: b.lo,
      baseFlagsHi: b.hi,
      treatFlagsLo: t.lo,
      treatFlagsHi: t.hi
    };
  }
  function collectTransitivePrereqs(bits) {
    const prereqs = /* @__PURE__ */ new Set();
    const queue = [...bits];
    while (queue.length > 0) {
      const bit = queue.pop();
      const entry = PATENTS_BY_BIT.get(bit);
      if (!entry) continue;
      for (const req of entry.prerequisiteBits ?? []) {
        if (!prereqs.has(req)) {
          prereqs.add(req);
          queue.push(req);
        }
      }
    }
    return [...prereqs].sort((a, b) => a - b);
  }
  function findDependentBits(activeBits, removedBit) {
    const removed = /* @__PURE__ */ new Set([removedBit]);
    let changed = true;
    while (changed) {
      changed = false;
      for (const bit of activeBits) {
        if (removed.has(bit)) continue;
        const entry = PATENTS_BY_BIT.get(bit);
        if (!entry) continue;
        if ((entry.prerequisiteBits ?? []).some((req) => removed.has(req))) {
          removed.add(bit);
          changed = true;
        }
      }
    }
    removed.delete(removedBit);
    return [...removed].sort((a, b) => a - b);
  }
  function formatBitLabel(bit) {
    const p = PATENTS_BY_BIT.get(bit);
    return p ? `${p.id}\uFF08Bit ${bit}\uFF09` : `Bit ${bit}`;
  }
  function applyPatentPreset(patentId, mode) {
    const entry = PATENTS_BY_ID.get(patentId);
    if (!entry) return null;
    const patch = mode === "counterexample" ? entry.counterexamplePreset : entry.benefitPreset;
    const prereqs = collectTransitivePrereqs([entry.bit]);
    const treatBits = [.../* @__PURE__ */ new Set([...prereqs, entry.bit])].sort((a, b) => a - b);
    const config = {
      ...DEFAULT_SIM_CONFIG,
      ...patch,
      baseFeatureBits: prereqs,
      featureBits: treatBits
    };
    const contract = mode === "counterexample" ? entry.counterexampleContract : entry.benefitContract;
    const activePreset = {
      patentId: entry.id,
      mode,
      verified: true,
      verifiedCycles: contract?.verifiedCycles ?? config.maxCycles,
      verifiedSeed: contract?.verifiedSeed ?? config.seed
    };
    const notice = prereqs.length > 0 ? `\u5DF2\u88C5\u8F7D ${entry.id} ${mode === "counterexample" ? "\u53CD\u4F8B" : "\u6536\u76CA"}\u9884\u8BBE\uFF0C\u5E76\u81EA\u52A8\u5C06\u516C\u5171\u524D\u7F6E ${prereqs.map(formatBitLabel).join("\u3001")} \u52A0\u5165 Baseline \u4E0E Treatment\u3002` : "";
    return { config, selectedIp: entry.ip, activePreset, notice };
  }
  function initConfigFromUrlSearch(search) {
    let config = { ...DEFAULT_SIM_CONFIG, baseFeatureBits: [], featureBits: [] };
    let selectedIp = "slc";
    let activePreset = null;
    let notice = "";
    const params = new URLSearchParams(search);
    const urlPatents = params.get("patents")?.split(",").map((s) => s.trim()).filter(Boolean) ?? [];
    const urlBasePatents = params.get("basePatents")?.split(",").map((s) => s.trim()).filter(Boolean) ?? [];
    const urlPreset = params.get("preset");
    const urlWorkload = params.get("workload");
    let appliedCanonical = null;
    let allParamsValid = urlPreset === null || urlPreset === "benefit" || urlPreset === "counterexample";
    const targetBits = [];
    if (urlPatents.length > 0) {
      const primary = PATENTS_BY_ID.get(urlPatents[0]);
      const mode = urlPreset === "counterexample" ? "counterexample" : "benefit";
      if (primary && urlPatents.length === 1) {
        const applied = applyPatentPreset(primary.id, mode);
        if (applied) {
          config = applied.config;
          appliedCanonical = {
            ...applied.config,
            baseFeatureBits: [...applied.config.baseFeatureBits ?? []],
            featureBits: [...applied.config.featureBits]
          };
          selectedIp = applied.selectedIp;
          activePreset = applied.activePreset;
          notice = applied.notice;
        }
      }
      const prereqSet = new Set(config.baseFeatureBits ?? []);
      for (const pid of urlBasePatents) {
        const entry = PATENTS_BY_ID.get(pid);
        if (entry) prereqSet.add(entry.bit);
        else allParamsValid = false;
      }
      for (const pid of urlPatents) {
        const entry = PATENTS_BY_ID.get(pid);
        if (entry) {
          targetBits.push(entry.bit);
          for (const reqBit of collectTransitivePrereqs([entry.bit])) {
            prereqSet.add(reqBit);
          }
        } else {
          allParamsValid = false;
        }
      }
      const baseBits = [...prereqSet].sort((a, b) => a - b);
      const allBits = [.../* @__PURE__ */ new Set([...baseBits, ...targetBits])].sort((a, b) => a - b);
      config = { ...config, baseFeatureBits: baseBits, featureBits: allBits };
      if (urlPatents.length > 1) {
        if (primary) {
          selectedIp = primary.ip;
          const patch = mode === "counterexample" ? primary.counterexamplePreset : primary.benefitPreset;
          config = { ...DEFAULT_SIM_CONFIG, ...patch, baseFeatureBits: baseBits, featureBits: allBits };
        }
        activePreset = null;
      }
    }
    if (urlWorkload !== null) {
      const wid = Number(urlWorkload);
      if (WORKLOADS_BY_ID.has(wid)) {
        const sameAsCanonicalWorkload = appliedCanonical !== null && wid === appliedCanonical.workloadId;
        if (!sameAsCanonicalWorkload) {
          config = applyWorkloadChange(config, wid);
        }
      } else {
        allParamsValid = false;
      }
    }
    if (activePreset && appliedCanonical) {
      const baseBits = config.baseFeatureBits ?? [];
      const targetInBase = targetBits.some((b) => baseBits.includes(b));
      const matchesCanonical = allParamsValid && !targetInBase && simConfigsEqual(config, appliedCanonical);
      if (!matchesCanonical) {
        activePreset = { ...activePreset, verified: false };
        if (targetInBase) {
          notice = "\u81EA\u5B9A\u4E49\u94FE\u63A5\u5DF2\u5C06\u76EE\u6807\u4E13\u5229\u52A0\u5165 Baseline\uFF0C\u5F53\u524D\u4E24\u4FA7\u7279\u6027\u63A9\u7801\u76F8\u540C\uFF0C\u4E0D\u518D\u5C5E\u4E8E\u5DF2\u9A8C\u6536\u9884\u8BBE\u3002";
        }
      }
    }
    return { config, selectedIp, activePreset, notice };
  }
  function togglePatentBit(prev, bit, checked, prevPreset = null) {
    const treatSet = new Set(prev.featureBits);
    const baseSet = new Set(prev.baseFeatureBits ?? []);
    let notice = "";
    if (checked) {
      treatSet.add(bit);
      const reqs = collectTransitivePrereqs([bit]);
      const addedPrereqs = [];
      for (const req of reqs) {
        if (!baseSet.has(req) || !treatSet.has(req)) {
          addedPrereqs.push(req);
        }
        baseSet.add(req);
        treatSet.add(req);
      }
      if (addedPrereqs.length > 0) {
        notice = `\u542F\u7528 ${formatBitLabel(bit)} \u9700\u8981\u524D\u7F6E\u673A\u5236\uFF0C\u5DF2\u81EA\u52A8\u5C06 ${addedPrereqs.map(formatBitLabel).join("\u3001")} \u52A0\u5165 Baseline \u4E0E Treatment\u3002`;
      }
    } else {
      const dependents = findDependentBits(treatSet, bit);
      treatSet.delete(bit);
      baseSet.delete(bit);
      for (const dep of dependents) {
        treatSet.delete(dep);
        baseSet.delete(dep);
      }
      for (const b of [...baseSet]) {
        if (!treatSet.has(b)) baseSet.delete(b);
      }
      if (dependents.length > 0) {
        notice = `\u53D6\u6D88\u524D\u7F6E\u9879 ${formatBitLabel(bit)} \u65F6\uFF0C\u5DF2\u540C\u6B65\u64A4\u9500\u4F9D\u8D56\u5B83\u7684 ${dependents.map(formatBitLabel).join("\u3001")}\uFF0C\u907F\u514D\u7A7A\u57FA\u7EBF 0 \u89E6\u53D1\u65E0\u6548\u5BF9\u7167\u3002`;
      }
    }
    const next = {
      ...prev,
      baseFeatureBits: [...baseSet].sort((a, b) => a - b),
      featureBits: [...treatSet].sort((a, b) => a - b)
    };
    return {
      config: next,
      activePreset: prevPreset ? { ...prevPreset, verified: false } : null,
      notice
    };
  }
  function addComboPatent(prev, patentId, prevPreset = null) {
    const entry = PATENTS_BY_ID.get(patentId);
    if (!entry) {
      return {
        config: { ...prev, baseFeatureBits: [...prev.baseFeatureBits ?? []], featureBits: [...prev.featureBits] },
        activePreset: prevPreset,
        notice: ""
      };
    }
    return togglePatentBit(prev, entry.bit, true, prevPreset);
  }
  function applyWorkloadChange(prev, wid) {
    const wl = SIM_REGISTRY.workloads.find((w) => w.id === wid);
    const hasP2bBit = prev.featureBits.some((b) => b >= 19) || (prev.baseFeatureBits ?? []).some((b) => b >= 19);
    const next = {
      ...prev,
      baseFeatureBits: [...prev.baseFeatureBits ?? []],
      featureBits: [...prev.featureBits]
    };
    for (const key of WORKLOAD_ONLY_KEYS) {
      next[key] = DEFAULT_SIM_CONFIG[key];
    }
    const fixedOffers = !!prev.syntheticPeriodPs && wid <= 3;
    if (prev.syntheticPeriodPs && !fixedOffers) {
      next.syntheticPeriodPs = 0;
      next.sampleInterval = DEFAULT_SIM_CONFIG.sampleInterval;
    }
    const prevIsP2b = (prev.simMode ?? 0) !== 0;
    const fixedWindowChange = prev.workloadId === SHARED_MC_WORKLOAD_ID !== (wid === SHARED_MC_WORKLOAD_ID);
    if (wid <= 3 && !hasP2bBit && !fixedOffers) {
      next.simMode = 0;
      next.workStreamEnable = 0;
    }
    if (wl?.defaults) {
      for (const [k, v] of Object.entries(wl.defaults)) {
        if (k === "seed" || k === "featureBits" || k === "baseFeatureBits") continue;
        if (k === "maxCycles") {
          if (typeof v === "number" && (fixedWindowChange || !prevIsP2b && wid >= 4 && next.maxCycles < v)) {
            next.maxCycles = v;
          }
          continue;
        }
        next[k] = v;
      }
    }
    if (fixedOffers) next.rtDeadlineCycles = prev.rtDeadlineCycles;
    next.workloadId = wid;
    return next;
  }
  function applyParamChange(prev, key, value) {
    const next = {
      ...prev,
      baseFeatureBits: [...prev.baseFeatureBits ?? []],
      featureBits: [...prev.featureBits]
    };
    next[key] = Math.floor(value);
    return next;
  }

  // sim/ts/shared/abi.ts
  var ABI_VERSION = 39;
  var CONFIG_U32_COUNT = 181;
  var METRICS_F64_COUNT = 282;
  var MAX_TS_SAMPLES = 512;
  var TS_CHANNELS = 16;
  var TRACE_RING_CAP = 4096;
  var TRACE_ENTRY_U32S = 22;
  var SNAPSHOT_U32_COUNT = 1024;
  var INPUT_REQ_CAP = 32768;
  var INPUT_REQ_U32S = 8;
  var WORK_ITEM_CAP = 4096;
  var WORK_ITEM_U32S = 12;
  var JOB_TRACE_CAP = 1024;
  var JOB_TRACE_U32S = 20;
  var NUM_THREAD_GROUPS = 8;
  var MAX_THREAD_GROUP_ID = NUM_THREAD_GROUPS - 1;
  var HIST_OVERFLOW_EDGE = 5280;
  var JOB_FLAGS = {
    FRAME_BOUND: 1 << 0,
    DISCARDABLE: 1 << 1,
    HIGH_POWER: 1 << 2,
    SERIAL_OFFLOAD: 1 << 3,
    BLOCKING_MEM: 1 << 4,
    SHARED_RW: 1 << 5,
    LOAD_WINDOW: 1 << 6,
    VALIDATION_BIND_SLOT: 1 << 7,
    VALIDATION_STORE_WINDOW: 1 << 8
  };
  function histBinEdge(bin) {
    if (bin < 16) return (bin + 1) * 2;
    if (bin < 32) return 32 + (bin - 15) * 8;
    if (bin < 48) return 160 + (bin - 31) * 32;
    if (bin < 56) return 672 + (bin - 47) * 128;
    if (bin < 63) return 1696 + (bin - 55) * 512;
    return HIST_OVERFLOW_EDGE;
  }
  var ERR_OK = 0;
  var ERR_MEM_STORE_OVERFLOW = 3;
  var SimRuntimeError = class extends Error {
    code;
    cycle;
    addr;
    constructor(code, cycle, addr, message) {
      const hexAddr = `0x${(addr >>> 0).toString(16).padStart(8, "0")}`;
      super(
        message ?? (code === ERR_MEM_STORE_OVERFLOW ? `DRAM BackingMemoryStore overflow at cycle ${cycle}, addr=${hexAddr} (capacity=16384 unique lines); simulation halted and results discarded` : `Simulation runtime error code=${code} at cycle ${cycle}, addr=${hexAddr}`)
      );
      this.name = "SimRuntimeError";
      this.code = code;
      this.cycle = cycle;
      this.addr = addr >>> 0;
    }
  };
  var TOTAL_FEATURE_SLOTS = 32;
  var CFG = {
    FEATURE_FLAGS_LO: 0,
    FEATURE_FLAGS_HI: 1,
    SEED: 2,
    WORKLOAD_ID: 3,
    SAMPLE_INTERVAL: 4,
    MAX_CYCLES: 5,
    P_ISSUE_WIDTH: 8,
    E_ISSUE_WIDTH: 9,
    ROB_SIZE: 10,
    MSHR_COUNT: 11,
    L2_SETS: 12,
    L2_WAYS: 13,
    L2_NEAR_LAT: 14,
    L2_FAR_LAT: 15,
    L2_SKID_SIZE: 16,
    L2_NEAR_RATIO_PCT: 17,
    PREFETCH_DEGREE: 18,
    PREFETCH_DENY_THRESH: 19,
    SEC_PREFETCH_COV_PCT: 20,
    PRI_PREFETCH_MIN_DEG: 21,
    CLUSTER_TO_MERGE_HOPS: 24,
    MERGE_TO_CP_HOPS: 25,
    TICKS_PER_HOP: 26,
    MERGE_CONVERT_LAT: 27,
    MERGE_QUEUE_DEPTH: 28,
    DOWNLINK_INTERVAL: 29,
    SNOOP_ORDINARY_LIMIT: 30,
    SNOOP_SERVICE_LAT: 31,
    RT_SNOOP_LAT: 32,
    SNOOP_PENDING_SLOTS: 33,
    DIR_WAYS: 34,
    PAGE_FILTER_ENTRIES: 35,
    SLC_SETS: 40,
    SLC_WAYS: 41,
    SLC_TAG_LAT: 42,
    SLC_DATA_LAT: 43,
    SLC_MISS_PREP_LAT: 44,
    SLC_FIRST_POOL_SLOTS: 45,
    SLC_MISS_POOL_SLOTS: 46,
    SLC_SNOOP_POOL_SLOTS: 47,
    SLC_RETRY_SLOTS: 48,
    SLC_QUOTA_P: 49,
    SLC_QUOTA_E: 50,
    SLC_QUOTA_RT: 51,
    SLC_QUOTA_GPU: 52,
    SLC_CLEAN_WATERMARK_PCT: 53,
    SLC_SHARED_TAG_GROUP: 54,
    SLC_WB_BUF_CAP: 55,
    DRAM_BANKS: 60,
    DRAM_TRCD: 61,
    DRAM_TRP: 62,
    DRAM_TCAS: 63,
    DRAM_TWTR: 64,
    DRAM_TRTW: 65,
    MC_READ_Q_DEPTH: 66,
    MC_WRITE_Q_DEPTH: 67,
    MC_WRITE_DRAIN_BATCH: 68,
    MC_CRIT_READ_FREE_MIN: 69,
    MC_TOTAL_CREDITS: 70,
    MC_RT_RESERVED_CREDITS: 71,
    MC_WRITE_HOLD_UNTIL: 72,
    DRAM_REFRESH_INTERVAL: 73,
    DRAM_REFRESH_DUR: 74,
    MC_RT_READ_PRIORITY: 75,
    P_INJECT_PCT: 80,
    E_INJECT_PCT: 81,
    RT_INJECT_PCT: 82,
    GPU_INJECT_PCT: 83,
    WRITE_RATIO_PCT: 84,
    PARTIAL_WRITE_PCT: 85,
    SHARED_DATA_PCT: 86,
    CRIT_READ_PCT: 87,
    RT_DEADLINE_CYCLES: 88,
    BURST_LENGTH: 89,
    WORKING_SET_LINES: 90,
    WORK_ARRIVE_WINDOW_PCT: 91,
    PMC_VOTE_PATTERN: 92,
    BIT20_INIT_WORK_PRIOR: 93,
    P_FREQ_MHZ: 96,
    E_FREQ_MHZ: 97,
    MEM_DVFM_LEVEL: 98,
    MEM_PAUSE_CYCLES: 99,
    SIM_MODE: 100,
    FABRIC_FREQ_MHZ: 101,
    VOLT_RAMP_NS: 102,
    PLL_LOCK_NS: 103,
    E_L2_PJ: 104,
    E_FABRIC_HOP_PJ: 105,
    E_SNOOP_PJ: 106,
    E_SLC_PJ: 107,
    E_DRAM_ACT_PJ: 108,
    E_DRAM_RDWR_PJ: 109,
    E_DIR_FULL_WAY_PJ: 110,
    CROSS_DOMAIN_RAIL_GUARD: 111,
    TIME_QUANTUM_PS: 112,
    WORK_STREAM_ENABLE: 113,
    SCHED_QUANTUM_NS: 114,
    MIGRATION_COST_NS: 115,
    WORK_ARRIVAL_RATE: 116,
    CLPC_PERIOD_NS: 117,
    THERMAL_POWER_CAP_MW: 118,
    THERMAL_TEMP_CAP_C_X10: 119,
    THERMAL_TAU_NS: 120,
    CLPC_CE_DECAY_PCT: 121,
    TG_POWER_LIMIT_MW: 122,
    BIU_SAT_THRESH_PCT: 123,
    BIU_HYST_SAMPLES: 124,
    SLC_LAT_BOOST_THRESH_NS: 125,
    SLC_LAT_FILTER_SHIFT: 126,
    MC_IO_TARGET_GBPS_X10: 127,
    BIU_PREFER_SAME_TYPE: 128,
    DRAM_BURST_CYCLES: 129,
    DRAM_SAME_BANK_COLUMN_CYCLES: 130,
    DRAM_REFRESH_PERIOD_NS: 131,
    DRAM_TRAS: 132,
    DRAM_TRTP: 133,
    DRAM_TWR: 134,
    MC_MIN_READS_PER_SWITCH: 135,
    MC_WRITE_HIGH_THRESHOLD_PCT: 136,
    MC_WRITE_LOW_THRESHOLD_PCT: 137,
    MC_READ_RESPONSE_CYCLES: 138,
    MC_READ_BUFFER_ENTRIES: 139,
    SLC_SHARED_DOWNSTREAM_PORT: 140,
    DRAM_ROW_LINES: 141,
    DRAM_BANK_GROUPS: 142,
    DRAM_BURST_MIN_CYCLES: 143,
    DRAM_BURST_MAX_CYCLES: 144,
    DRAM_TWTR_LONG: 145,
    SLC_PRIVATE_STORE_NO_ALLOCATE: 146,
    SLC_UNPARTITIONED: 147,
    SLC_TOUCH_ON_CLEAN_EVICT: 148,
    MC_WRITE_QUEUE_FORWARD_CYCLES: 149,
    DRAM_TRRD: 150,
    DRAM_TRRD_LONG: 151,
    DRAM_TXAW: 152,
    DRAM_ACTIVATION_LIMIT: 153,
    MC_LATCH_BUS_TURN: 154,
    MC_RESERVE_ROW_HIT: 155,
    MC_FRFCFS_BANK_PREP: 156,
    DRAM_TCS: 157,
    WORK_LOAD_PORTS: 158,
    WORK_COMMIT_WIDTH: 159,
    WORK_ROB_ENTRIES: 160,
    WORK_LOAD_QUEUE_ENTRIES: 161,
    L2_RETURN_PORTS: 162,
    L2_REQUEST_ENTRIES: 163,
    L2_MISS_ENTRIES: 164,
    P_L1D_SETS: 165,
    P_L1D_WAYS: 166,
    E_L1D_SETS: 167,
    E_L1D_WAYS: 168,
    L1D_HIT_CYCLES: 169,
    L1D_MISS_ENTRIES: 170,
    DRAM_CLOSE_ADAPTIVE: 171,
    DRAM_MAX_ACCESSES_PER_ROW: 172,
    CPU_READ_RETURN_FABRIC_CYCLES: 173,
    CPU_READ_RETURN_L2_CYCLES: 174,
    CPU_READ_RETURN_L1D_CYCLES: 175,
    SNOOP_OWNER_TRANSPORT: 176,
    WORK_LOAD_FRONTEND_CYCLES: 177,
    COPYBACK_SHARED_EGRESS: 178,
    COPYBACK_DATA_VC_DEPTH: 179,
    SYNTHETIC_PERIOD_PS: 180
  };
  var MET = {
    TOTAL_CYCLES: 0,
    COMPLETED_TX: 1,
    EFFECTIVE_IPC: 2,
    P_COMPLETED: 3,
    E_COMPLETED: 4,
    RT_COMPLETED: 5,
    GPU_COMPLETED: 6,
    RT_DEADLINE_MISSES: 7,
    LAT_P50: 8,
    LAT_P90: 9,
    LAT_P95: 10,
    LAT_P99: 11,
    LAT_MEAN: 12,
    LAT_MAX: 13,
    RT_LAT_P99: 14,
    DRAM_BYTES: 15,
    DRAM_BW_GBPS: 16,
    TOTAL_ENERGY_NJ: 17,
    ENERGY_PER_REQ_NJ: 18,
    AVG_POWER_PROXY_W: 19,
    HOOK_TRIGGERED_TOTAL: 20,
    ACTIVE_TX_AT_END: 21,
    ISSUED_TX: 22,
    FEATURE_FLAGS_LO: 23,
    FEATURE_FLAGS_HI: 24,
    DEMAND_ARRIVED: 25,
    DEMAND_WAITING: 26,
    DEMAND_INFLIGHT: 27,
    DEMAND_DROPPED: 28,
    DUAL_DIRTY_VIOLATIONS: 29,
    INPUT_STREAM_HASH: 30,
    DRAM_COMMANDS: 31,
    STAGE_L2: 32,
    STAGE_FABRIC: 33,
    STAGE_SNOOP: 34,
    STAGE_SLC: 35,
    STAGE_MC_QUEUE: 36,
    STAGE_DRAM: 37,
    RT_ARRIVED: 38,
    RT_ONTIME_COMPLETED: 39,
    RT_LATE_COMPLETED: 40,
    RT_LATE_UNCOMPLETED: 41,
    RT_INFLIGHT_WITHIN_DEADLINE: 42,
    DRAM_BYTES_PER_CYCLE: 43,
    ENERGY_PJ_PER_CYCLE: 44,
    HIST_OVERFLOW_PCT: 45,
    LAT_P99_OVERFLOW: 46,
    L2_HITS: 48,
    L2_MISSES: 49,
    L2_NEAR_HITS: 50,
    L2_FAR_HITS: 51,
    L2_SKID_STALLS: 52,
    PREFETCH_ISSUED: 53,
    PREFETCH_USEFUL: 54,
    PREFETCH_UNUSED_EVICT: 55,
    PREFETCH_DENIED: 56,
    PREFETCH_PRI_THROTTLED: 57,
    FAB_COPYBACK_TOTAL: 60,
    FAB_BYPASS_CONVERTED: 61,
    FAB_CONVERTER_STALLS: 62,
    FAB_DOWNLINK_STALLS: 63,
    CP_SNOOP_TOTAL: 64,
    CP_SNOOP_FILTERED: 65,
    CP_SNOOP_REORDERED: 66,
    CP_SNOOP_STATE_RETRY: 67,
    CP_DIR_WAY_SAVED: 68,
    SLC_HITS: 72,
    SLC_MISSES: 73,
    SLC_PARTIAL_HITS: 74,
    SLC_PARTIAL_MERGES: 75,
    SLC_CROSS_EVICTS: 76,
    SLC_SPEC_ENQ: 77,
    SLC_SPEC_CANCEL: 78,
    SLC_STAGED_FAST_HIT: 79,
    SLC_RETRY_STALLS: 80,
    SLC_TAG_COALESCED: 81,
    SLC_ACTIVE_CLEANS: 82,
    MC_DRAM_READS: 88,
    MC_DRAM_WRITES: 89,
    MC_ROW_HITS: 90,
    MC_ROW_CONFLICTS: 91,
    MC_TURN_W2R: 92,
    MC_TURN_R2W: 93,
    MC_CRIT_SWITCHES: 94,
    MC_RT_CREDIT_GRANTS: 95,
    MC_NON_RT_CREDIT_STALLS: 96,
    MC_WRITE_Q_PEAK: 97,
    MC_READ_Q_PEAK: 98,
    SEC_PREFETCH_ISSUED: 99,
    PREFETCH_OVERLAP_HITS: 100,
    CP_DIR_TAG_COMPARES: 101,
    CP_DIR_PORT_CYCLES: 102,
    CP_DIR_WAY_MISMATCHES: 103,
    CP_DIR_WAY_UPDATES: 104,
    MEM_STORE_OVERFLOWS: 105,
    SIM_TIME_NS: 106,
    CLK_P_CYCLES: 107,
    CLK_E_CYCLES: 108,
    CLK_FAB_CYCLES: 109,
    CLK_MC_CYCLES: 110,
    AVG_P_FREQ_MHZ: 111,
    AVG_E_FREQ_MHZ: 112,
    AVG_FAB_FREQ_MHZ: 113,
    AVG_MC_FREQ_MHZ: 114,
    PMC_VOTE_REQUESTS: 115,
    PMC_VOTE_ACKS: 116,
    PMC_OPP_TRANSITIONS: 117,
    PMC_CROSS_DOMAIN_CLAMPS: 118,
    PMC_DEFERRED_VOTES: 119,
    PMC_CONFLICT_REPLANS: 120,
    DRAM_PHYSICAL_BW_GBPS: 121,
    TG_CLAMP_EVENTS: 122,
    BIU_RESOURCE_MARKS: 123,
    BIU_FULL_PCT_P: 124,
    ISLAND_REBALANCES: 125,
    SLC_LAT_BOOST_VOTES: 126,
    MC_IO_CLPC_VOTES: 127,
    HIST_OFFSET: 128,
    HIST_BINS: 64,
    HOOK_HITS_OFFSET: 192,
    WORK_STREAM_HASH: 224,
    JOBS_ARRIVED: 225,
    JOBS_RUNNABLE: 226,
    JOBS_RUNNING: 227,
    JOBS_OFFLOADED: 228,
    JOBS_COMPLETED: 229,
    JOBS_DROPPED: 230,
    JOBS_DEADLINE_MET: 231,
    JOBS_DEADLINE_MISSED: 232,
    REAL_RETIRED_INSTR: 233,
    REAL_IPC_P: 234,
    REAL_IPC_E: 235,
    CORE_MEM_STALL_CYCLES: 236,
    SCHED_QUEUE_MEAN_NS: 237,
    JOB_SPAN_MEAN_NS: 238,
    JOB_E2E_MEAN_NS: 239,
    FRAME_SLACK_MIN_NS: 240,
    FRAME_SLACK_MEAN_NS: 241,
    JOB_MIGRATIONS: 242,
    REAL_ENERGY_NJ: 243,
    ENERGY_PER_JOB_NJ: 244,
    CLPC_TICKS: 245,
    CLPC_AVG_POWER_MW: 246,
    CLPC_PEAK_POWER_MW: 247,
    CLPC_PEAK_TEMP_C: 248,
    CLPC_END_TEMP_C: 249,
    CLPC_THERMAL_THROTTLE_TICKS: 250,
    CLPC_THERMAL_VIOLATIONS: 251,
    CLPC_HIGH_OPP_PCT_P: 252,
    CLPC_DISCARDED_FRAMES: 253,
    CLPC_COPROC_RESTORES: 254,
    CLPC_AVG_CONTROL_EFFORT: 255,
    FRAMES_ARRIVED: 256,
    FRAMES_ONTIME_COMPLETED: 257,
    FRAMES_LATE_COMPLETED: 258,
    FRAMES_LATE_UNCOMPLETED: 259,
    FRAMES_INFLIGHT_WITHIN_DEADLINE: 260,
    FRAMES_DROPPED: 261,
    FRAMES_DROPPED_LATE: 262,
    BG_DEADLINE_ARRIVED: 263,
    BG_DEADLINE_MISSED: 264,
    BG_DEADLINE_MET: 265,
    FRAMES_DROPPED_DL_UNRESOLVED: 266,
    COMPLETED_JOB_MEAN_ENERGY_NJ: 267,
    CLPC_POWER_DECISION_NS: 268,
    CLPC_CANDIDATE_POWER_MW: 269,
    CLPC_CANDIDATE_P_OPP: 270,
    CLPC_CAPPED_P_OPP: 271,
    CLPC_PEAK_TEMP_TIME_NS: 272,
    CLPC_TAIL_WINDOW_STATUS: 273,
    CLPC_REQUESTED_P_OPP: 274,
    CLPC_P_OPP_CEILING: 275,
    PMC_PLANNED_P_OPP: 276,
    PMC_EFFECTIVE_P_OPP: 277,
    PMC_HARDWARE_CLAMPS: 278,
    PMC_CLPC_CLAMPS: 279,
    BIU_SAT_MIGRATIONS: 280,
    BIU_PEER_PLACEMENTS: 281
  };
  function packFeatureBits(bits) {
    let lo = 0;
    let hi = 0;
    for (const bit of bits) {
      if (bit >= 0 && bit < 32) {
        lo = (lo | 1 << bit) >>> 0;
      } else if (bit >= 32 && bit < 64) {
        hi = (hi | 1 << bit - 32) >>> 0;
      }
    }
    return [lo, hi];
  }
  function encodeConfig(config, out) {
    out.fill(0);
    const [lo, hi] = packFeatureBits(config.featureBits);
    out[CFG.FEATURE_FLAGS_LO] = lo;
    out[CFG.FEATURE_FLAGS_HI] = hi;
    out[CFG.SEED] = config.seed >>> 0;
    out[CFG.WORKLOAD_ID] = config.workloadId >>> 0;
    out[CFG.SAMPLE_INTERVAL] = config.sampleInterval >>> 0;
    out[CFG.MAX_CYCLES] = config.maxCycles >>> 0;
    out[CFG.P_ISSUE_WIDTH] = config.pIssueWidth >>> 0;
    out[CFG.E_ISSUE_WIDTH] = config.eIssueWidth >>> 0;
    out[CFG.ROB_SIZE] = config.robSize >>> 0;
    out[CFG.MSHR_COUNT] = config.mshrCount >>> 0;
    out[CFG.L2_SETS] = config.l2Sets >>> 0;
    out[CFG.L2_WAYS] = config.l2Ways >>> 0;
    out[CFG.L2_NEAR_LAT] = config.l2NearLat >>> 0;
    out[CFG.L2_FAR_LAT] = config.l2FarLat >>> 0;
    out[CFG.L2_SKID_SIZE] = config.l2SkidSize >>> 0;
    out[CFG.L2_NEAR_RATIO_PCT] = config.l2NearRatioPct >>> 0;
    out[CFG.PREFETCH_DEGREE] = config.prefetchDegree >>> 0;
    out[CFG.PREFETCH_DENY_THRESH] = config.prefetchDenyThresh >>> 0;
    out[CFG.SEC_PREFETCH_COV_PCT] = config.secPrefetchCovPct >>> 0;
    out[CFG.PRI_PREFETCH_MIN_DEG] = config.priPrefetchMinDeg >>> 0;
    out[CFG.CLUSTER_TO_MERGE_HOPS] = config.clusterToMergeHops >>> 0;
    out[CFG.MERGE_TO_CP_HOPS] = config.mergeToCpHops >>> 0;
    out[CFG.TICKS_PER_HOP] = config.ticksPerHop >>> 0;
    out[CFG.MERGE_CONVERT_LAT] = config.mergeConvertLat >>> 0;
    out[CFG.MERGE_QUEUE_DEPTH] = config.mergeQueueDepth >>> 0;
    out[CFG.DOWNLINK_INTERVAL] = config.downlinkInterval >>> 0;
    out[CFG.SNOOP_ORDINARY_LIMIT] = config.snoopOrdinaryLimit >>> 0;
    out[CFG.SNOOP_SERVICE_LAT] = config.snoopServiceLat >>> 0;
    out[CFG.RT_SNOOP_LAT] = config.rtSnoopLat >>> 0;
    out[CFG.SNOOP_PENDING_SLOTS] = config.snoopPendingSlots >>> 0;
    out[CFG.DIR_WAYS] = config.dirWays >>> 0;
    out[CFG.PAGE_FILTER_ENTRIES] = config.pageFilterEntries >>> 0;
    out[CFG.SLC_SETS] = config.slcSets >>> 0;
    out[CFG.SLC_WAYS] = config.slcWays >>> 0;
    out[CFG.SLC_TAG_LAT] = config.slcTagLat >>> 0;
    out[CFG.SLC_DATA_LAT] = config.slcDataLat >>> 0;
    out[CFG.SLC_MISS_PREP_LAT] = config.slcMissPrepLat >>> 0;
    out[CFG.SLC_FIRST_POOL_SLOTS] = config.slcFirstPoolSlots >>> 0;
    out[CFG.SLC_MISS_POOL_SLOTS] = config.slcMissPoolSlots >>> 0;
    out[CFG.SLC_SNOOP_POOL_SLOTS] = config.slcSnoopPoolSlots >>> 0;
    out[CFG.SLC_RETRY_SLOTS] = config.slcRetrySlots >>> 0;
    out[CFG.SLC_QUOTA_P] = config.slcQuotaP >>> 0;
    out[CFG.SLC_QUOTA_E] = config.slcQuotaE >>> 0;
    out[CFG.SLC_QUOTA_RT] = config.slcQuotaRT >>> 0;
    out[CFG.SLC_QUOTA_GPU] = config.slcQuotaGPU >>> 0;
    out[CFG.SLC_CLEAN_WATERMARK_PCT] = config.slcCleanWatermarkPct >>> 0;
    out[CFG.SLC_SHARED_TAG_GROUP] = config.slcSharedTagGroup >>> 0;
    out[CFG.SLC_WB_BUF_CAP] = config.slcWbBufCap >>> 0;
    out[CFG.DRAM_BANKS] = config.dramBanks >>> 0;
    out[CFG.DRAM_TRCD] = config.dramTRcd >>> 0;
    out[CFG.DRAM_TRP] = config.dramTRp >>> 0;
    out[CFG.DRAM_TCAS] = config.dramTCas >>> 0;
    out[CFG.DRAM_BURST_CYCLES] = (config.dramBurstCycles ?? 4) >>> 0;
    out[CFG.DRAM_SAME_BANK_COLUMN_CYCLES] = (config.dramSameBankColumnCycles ?? 12) >>> 0;
    out[CFG.DRAM_REFRESH_PERIOD_NS] = (config.dramRefreshPeriodNs ?? 0) >>> 0;
    out[CFG.DRAM_TRAS] = (config.dramTRas ?? 51) >>> 0;
    out[CFG.DRAM_TRTP] = (config.dramTRtp ?? 6) >>> 0;
    out[CFG.DRAM_TWR] = (config.dramTWr ?? 41) >>> 0;
    out[CFG.DRAM_TWTR] = config.dramTWtr >>> 0;
    out[CFG.DRAM_TRTW] = config.dramTRtw >>> 0;
    out[CFG.MC_READ_Q_DEPTH] = config.mcReadQDepth >>> 0;
    out[CFG.MC_WRITE_Q_DEPTH] = config.mcWriteQDepth >>> 0;
    out[CFG.MC_WRITE_DRAIN_BATCH] = config.mcWriteDrainBatch >>> 0;
    out[CFG.MC_MIN_READS_PER_SWITCH] = (config.mcMinReadsPerSwitch ?? 1) >>> 0;
    out[CFG.MC_WRITE_HIGH_THRESHOLD_PCT] = (config.mcWriteHighThresholdPct ?? 75) >>> 0;
    out[CFG.MC_WRITE_LOW_THRESHOLD_PCT] = (config.mcWriteLowThresholdPct ?? 0) >>> 0;
    out[CFG.MC_READ_RESPONSE_CYCLES] = (config.mcReadResponseCycles ?? 0) >>> 0;
    out[CFG.MC_READ_BUFFER_ENTRIES] = (config.mcReadBufferEntries ?? 0) >>> 0;
    out[CFG.DRAM_CLOSE_ADAPTIVE] = config.dramCloseAdaptive ? 1 : 0;
    out[CFG.DRAM_MAX_ACCESSES_PER_ROW] = (config.dramMaxAccessesPerRow ?? 0) >>> 0;
    out[CFG.SLC_SHARED_DOWNSTREAM_PORT] = (config.slcSharedDownstreamPort ?? 0) >>> 0;
    out[CFG.DRAM_ROW_LINES] = (config.dramRowLines ?? 0) >>> 0;
    out[CFG.DRAM_BANK_GROUPS] = (config.dramBankGroups ?? 0) >>> 0;
    out[CFG.DRAM_BURST_MIN_CYCLES] = (config.dramBurstMinCycles ?? config.dramBurstCycles ?? 4) >>> 0;
    out[CFG.DRAM_BURST_MAX_CYCLES] = (config.dramBurstMaxCycles ?? config.dramBurstCycles ?? 4) >>> 0;
    out[CFG.DRAM_TWTR_LONG] = (config.dramTWtrLong ?? config.dramTWtr) >>> 0;
    out[CFG.SLC_PRIVATE_STORE_NO_ALLOCATE] = (config.slcPrivateStoreNoAllocate ?? 0) >>> 0;
    out[CFG.SLC_UNPARTITIONED] = (config.slcUnpartitioned ?? 0) >>> 0;
    out[CFG.SLC_TOUCH_ON_CLEAN_EVICT] = (config.slcTouchOnCleanEvict ?? 0) >>> 0;
    out[CFG.MC_WRITE_QUEUE_FORWARD_CYCLES] = (config.mcWriteQueueForwardCycles ?? 0) >>> 0;
    out[CFG.DRAM_TRRD] = (config.dramTRrd ?? 0) >>> 0;
    out[CFG.DRAM_TRRD_LONG] = (config.dramTRrdLong ?? config.dramTRrd ?? 0) >>> 0;
    out[CFG.DRAM_TXAW] = (config.dramTXaw ?? 0) >>> 0;
    out[CFG.DRAM_ACTIVATION_LIMIT] = (config.dramActivationLimit ?? 0) >>> 0;
    out[CFG.MC_LATCH_BUS_TURN] = (config.mcLatchBusTurn ?? 0) >>> 0;
    out[CFG.MC_RESERVE_ROW_HIT] = (config.mcReserveRowHit ?? 0) >>> 0;
    out[CFG.MC_FRFCFS_BANK_PREP] = (config.mcFrfcfsBankPrep ?? 0) >>> 0;
    out[CFG.DRAM_TCS] = (config.dramTCs ?? 3) >>> 0;
    out[CFG.WORK_LOAD_PORTS] = (config.workLoadPorts ?? 4) >>> 0;
    out[CFG.WORK_COMMIT_WIDTH] = (config.workCommitWidth ?? 8) >>> 0;
    out[CFG.WORK_ROB_ENTRIES] = (config.workRobEntries ?? 512) >>> 0;
    out[CFG.WORK_LOAD_QUEUE_ENTRIES] = (config.workLoadQueueEntries ?? 213) >>> 0;
    out[CFG.WORK_LOAD_FRONTEND_CYCLES] = (config.workLoadFrontendCycles ?? 0) >>> 0;
    out[CFG.L2_RETURN_PORTS] = (config.l2ReturnPorts ?? 1) >>> 0;
    out[CFG.L2_REQUEST_ENTRIES] = (config.l2RequestEntries ?? 0) >>> 0;
    out[CFG.L2_MISS_ENTRIES] = (config.l2MissEntries ?? 0) >>> 0;
    out[CFG.P_L1D_SETS] = (config.pL1dSets ?? 0) >>> 0;
    out[CFG.P_L1D_WAYS] = (config.pL1dWays ?? 8) >>> 0;
    out[CFG.E_L1D_SETS] = (config.eL1dSets ?? 0) >>> 0;
    out[CFG.E_L1D_WAYS] = (config.eL1dWays ?? 8) >>> 0;
    out[CFG.L1D_HIT_CYCLES] = (config.l1dHitCycles ?? 3) >>> 0;
    out[CFG.L1D_MISS_ENTRIES] = (config.l1dMissEntries ?? 16) >>> 0;
    out[CFG.CPU_READ_RETURN_FABRIC_CYCLES] = (config.cpuReadReturnFabricCycles ?? 0) >>> 0;
    out[CFG.CPU_READ_RETURN_L2_CYCLES] = (config.cpuReadReturnL2Cycles ?? 0) >>> 0;
    out[CFG.CPU_READ_RETURN_L1D_CYCLES] = (config.cpuReadReturnL1dCycles ?? 0) >>> 0;
    out[CFG.SNOOP_OWNER_TRANSPORT] = config.snoopOwnerTransport ? 1 : 0;
    out[CFG.COPYBACK_SHARED_EGRESS] = config.copybackSharedEgress ? 1 : 0;
    out[CFG.COPYBACK_DATA_VC_DEPTH] = (config.copybackDataVcDepth ?? 0) >>> 0;
    out[CFG.MC_CRIT_READ_FREE_MIN] = config.mcCritReadFreeMin >>> 0;
    out[CFG.MC_TOTAL_CREDITS] = config.mcTotalCredits >>> 0;
    out[CFG.MC_RT_RESERVED_CREDITS] = config.mcRtReservedCredits >>> 0;
    out[CFG.MC_WRITE_HOLD_UNTIL] = config.mcWriteHoldUntil >>> 0;
    out[CFG.DRAM_REFRESH_INTERVAL] = config.dramRefreshInterval >>> 0;
    out[CFG.DRAM_REFRESH_DUR] = config.dramRefreshDur >>> 0;
    out[CFG.MC_RT_READ_PRIORITY] = config.mcRtReadPriority >>> 0;
    out[CFG.P_INJECT_PCT] = config.pInjectPct >>> 0;
    out[CFG.E_INJECT_PCT] = config.eInjectPct >>> 0;
    out[CFG.RT_INJECT_PCT] = config.rtInjectPct >>> 0;
    out[CFG.GPU_INJECT_PCT] = config.gpuInjectPct >>> 0;
    out[CFG.WRITE_RATIO_PCT] = config.writeRatioPct >>> 0;
    out[CFG.PARTIAL_WRITE_PCT] = config.partialWritePct >>> 0;
    out[CFG.SHARED_DATA_PCT] = config.sharedDataPct >>> 0;
    out[CFG.CRIT_READ_PCT] = config.critReadPct >>> 0;
    out[CFG.RT_DEADLINE_CYCLES] = config.rtDeadlineCycles >>> 0;
    out[CFG.BURST_LENGTH] = config.burstLength >>> 0;
    out[CFG.WORKING_SET_LINES] = config.workingSetLines >>> 0;
    out[CFG.WORK_ARRIVE_WINDOW_PCT] = (config.workArriveWindowPct ?? 100) >>> 0;
    out[CFG.PMC_VOTE_PATTERN] = (config.pmcVotePattern ?? 0) >>> 0;
    out[CFG.BIT20_INIT_WORK_PRIOR] = (config.bit20InitWorkPrior ?? 2400) >>> 0;
    out[CFG.P_FREQ_MHZ] = config.pFreqMHz >>> 0;
    out[CFG.E_FREQ_MHZ] = config.eFreqMHz >>> 0;
    out[CFG.FABRIC_FREQ_MHZ] = (config.fabricFreqMHz ?? 1200) >>> 0;
    out[CFG.MEM_DVFM_LEVEL] = config.memDvfmLevel >>> 0;
    out[CFG.MEM_PAUSE_CYCLES] = config.memPauseCycles >>> 0;
    out[CFG.SIM_MODE] = (config.simMode ?? 0) >>> 0;
    out[CFG.VOLT_RAMP_NS] = (config.voltRampNs ?? 500) >>> 0;
    out[CFG.PLL_LOCK_NS] = (config.pllLockNs ?? 200) >>> 0;
    out[CFG.CROSS_DOMAIN_RAIL_GUARD] = (config.crossDomainRailGuard ?? 0) >>> 0;
    out[CFG.SYNTHETIC_PERIOD_PS] = (config.syntheticPeriodPs ?? 0) >>> 0;
    out[CFG.TIME_QUANTUM_PS] = (config.timeQuantumPs ?? 250) >>> 0;
    out[CFG.WORK_STREAM_ENABLE] = (config.workStreamEnable ?? 0) >>> 0;
    out[CFG.SCHED_QUANTUM_NS] = (config.schedQuantumNs ?? 400) >>> 0;
    out[CFG.MIGRATION_COST_NS] = (config.migrationCostNs ?? 50) >>> 0;
    out[CFG.WORK_ARRIVAL_RATE] = (config.workArrivalRate ?? 30) >>> 0;
    out[CFG.CLPC_PERIOD_NS] = (config.clpcPeriodNs ?? 400) >>> 0;
    out[CFG.THERMAL_POWER_CAP_MW] = (config.thermalPowerCapMw ?? 4500) >>> 0;
    out[CFG.THERMAL_TEMP_CAP_C_X10] = (config.thermalTempCapCx10 ?? 850) >>> 0;
    out[CFG.THERMAL_TAU_NS] = (config.thermalTauNs ?? 25e3) >>> 0;
    out[CFG.CLPC_CE_DECAY_PCT] = (config.clpcCeDecayPct ?? 35) >>> 0;
    out[CFG.TG_POWER_LIMIT_MW] = (config.tgPowerLimitMw ?? 1400) >>> 0;
    out[CFG.BIU_SAT_THRESH_PCT] = (config.biuSatThreshPct ?? 70) >>> 0;
    out[CFG.BIU_PREFER_SAME_TYPE] = (config.biuPreferSameType ?? 0) >>> 0;
    out[CFG.BIU_HYST_SAMPLES] = (config.biuHystSamples ?? 2) >>> 0;
    out[CFG.SLC_LAT_BOOST_THRESH_NS] = (config.slcLatBoostThreshNs ?? 45) >>> 0;
    out[CFG.SLC_LAT_FILTER_SHIFT] = (config.slcLatFilterShift ?? 0) >>> 0;
    out[CFG.MC_IO_TARGET_GBPS_X10] = (config.mcIoTargetGbpsX10 ?? 60) >>> 0;
    out[CFG.E_L2_PJ] = config.eL2Pj >>> 0;
    out[CFG.E_FABRIC_HOP_PJ] = config.eFabricHopPj >>> 0;
    out[CFG.E_SNOOP_PJ] = config.eSnoopPj >>> 0;
    out[CFG.E_SLC_PJ] = config.eSlcPj >>> 0;
    out[CFG.E_DRAM_ACT_PJ] = config.eDramActPj >>> 0;
    out[CFG.E_DRAM_RDWR_PJ] = config.eDramRdWrPj >>> 0;
    out[CFG.E_DIR_FULL_WAY_PJ] = config.eDirFullWayPj >>> 0;
  }
  function decodeMetrics(buf) {
    const m = (idx) => buf[idx] ?? 0;
    const latencyHistogram = [];
    for (let i = 0; i < MET.HIST_BINS; i++) {
      latencyHistogram.push(m(MET.HIST_OFFSET + i));
    }
    const hookHits = [];
    for (let i = 0; i < TOTAL_FEATURE_SLOTS; i++) {
      hookHits.push(m(MET.HOOK_HITS_OFFSET + i));
    }
    return {
      totalCycles: m(MET.TOTAL_CYCLES),
      completedTx: m(MET.COMPLETED_TX),
      issuedTx: m(MET.ISSUED_TX),
      activeTxAtEnd: m(MET.ACTIVE_TX_AT_END),
      effectiveIpc: m(MET.EFFECTIVE_IPC),
      pCompleted: m(MET.P_COMPLETED),
      eCompleted: m(MET.E_COMPLETED),
      rtCompleted: m(MET.RT_COMPLETED),
      gpuCompleted: m(MET.GPU_COMPLETED),
      rtDeadlineMisses: m(MET.RT_DEADLINE_MISSES),
      latP50: m(MET.LAT_P50),
      latP90: m(MET.LAT_P90),
      latP95: m(MET.LAT_P95),
      latP99: m(MET.LAT_P99),
      latMean: m(MET.LAT_MEAN),
      latMax: m(MET.LAT_MAX),
      rtLatP99: m(MET.RT_LAT_P99),
      dramBytes: m(MET.DRAM_BYTES),
      dramBwGBps: m(MET.DRAM_BW_GBPS),
      totalEnergyNj: m(MET.TOTAL_ENERGY_NJ),
      energyPerReqNj: m(MET.ENERGY_PER_REQ_NJ),
      avgPowerProxyW: m(MET.AVG_POWER_PROXY_W),
      hookTriggeredTotal: m(MET.HOOK_TRIGGERED_TOTAL),
      featureFlagsLo: m(MET.FEATURE_FLAGS_LO),
      featureFlagsHi: m(MET.FEATURE_FLAGS_HI),
      demandArrived: m(MET.DEMAND_ARRIVED),
      demandWaiting: m(MET.DEMAND_WAITING),
      demandInflight: m(MET.DEMAND_INFLIGHT),
      demandDropped: m(MET.DEMAND_DROPPED),
      dualDirtyViolations: m(MET.DUAL_DIRTY_VIOLATIONS),
      memStoreOverflows: m(MET.MEM_STORE_OVERFLOWS),
      inputStreamHash: m(MET.INPUT_STREAM_HASH),
      dramCommandsIssued: m(MET.DRAM_COMMANDS),
      rtArrived: m(MET.RT_ARRIVED),
      rtOnTimeCompleted: m(MET.RT_ONTIME_COMPLETED),
      rtLateCompleted: m(MET.RT_LATE_COMPLETED),
      rtLateUncompleted: m(MET.RT_LATE_UNCOMPLETED),
      rtInflightWithinDeadline: m(MET.RT_INFLIGHT_WITHIN_DEADLINE),
      dramBytesPerCycle: m(MET.DRAM_BYTES_PER_CYCLE),
      energyPjPerCycle: m(MET.ENERGY_PJ_PER_CYCLE),
      histOverflowPct: m(MET.HIST_OVERFLOW_PCT),
      latP99Overflow: m(MET.LAT_P99_OVERFLOW) > 0.5,
      clockDomains: {
        simTimeNs: m(MET.SIM_TIME_NS),
        pCycles: m(MET.CLK_P_CYCLES),
        eCycles: m(MET.CLK_E_CYCLES),
        fabCycles: m(MET.CLK_FAB_CYCLES),
        mcCycles: m(MET.CLK_MC_CYCLES),
        avgPFreqMHz: m(MET.AVG_P_FREQ_MHZ),
        avgEFreqMHz: m(MET.AVG_E_FREQ_MHZ),
        avgFabFreqMHz: m(MET.AVG_FAB_FREQ_MHZ),
        avgMcFreqMHz: m(MET.AVG_MC_FREQ_MHZ),
        dramPhysicalBwGBps: m(MET.DRAM_PHYSICAL_BW_GBPS)
      },
      pmc: {
        voteRequests: m(MET.PMC_VOTE_REQUESTS),
        voteAcks: m(MET.PMC_VOTE_ACKS),
        oppTransitions: m(MET.PMC_OPP_TRANSITIONS),
        crossDomainClamps: m(MET.PMC_CROSS_DOMAIN_CLAMPS),
        plannedPOpp: m(MET.PMC_PLANNED_P_OPP),
        effectivePOpp: m(MET.PMC_EFFECTIVE_P_OPP),
        hardwareClamps: m(MET.PMC_HARDWARE_CLAMPS),
        clpcClamps: m(MET.PMC_CLPC_CLAMPS),
        deferredVotes: m(MET.PMC_DEFERRED_VOTES),
        conflictReplans: m(MET.PMC_CONFLICT_REPLANS)
      },
      scheduler: {
        workStreamHash: m(MET.WORK_STREAM_HASH),
        jobsArrived: m(MET.JOBS_ARRIVED),
        jobsRunnable: m(MET.JOBS_RUNNABLE),
        jobsRunning: m(MET.JOBS_RUNNING),
        jobsOffloaded: m(MET.JOBS_OFFLOADED),
        jobsCompleted: m(MET.JOBS_COMPLETED),
        jobsDropped: m(MET.JOBS_DROPPED),
        jobsDeadlineMet: m(MET.JOBS_DEADLINE_MET),
        jobsDeadlineMissed: m(MET.JOBS_DEADLINE_MISSED),
        framesArrived: m(MET.FRAMES_ARRIVED),
        framesOnTimeCompleted: m(MET.FRAMES_ONTIME_COMPLETED),
        framesLateCompleted: m(MET.FRAMES_LATE_COMPLETED),
        framesLateUncompleted: m(MET.FRAMES_LATE_UNCOMPLETED),
        framesInflightWithinDeadline: m(MET.FRAMES_INFLIGHT_WITHIN_DEADLINE),
        framesDropped: m(MET.FRAMES_DROPPED),
        framesDroppedLate: m(MET.FRAMES_DROPPED_LATE),
        framesDroppedDlUnresolved: m(MET.FRAMES_DROPPED_DL_UNRESOLVED),
        bgDeadlineArrived: m(MET.BG_DEADLINE_ARRIVED),
        bgDeadlineMissed: m(MET.BG_DEADLINE_MISSED),
        bgDeadlineMet: m(MET.BG_DEADLINE_MET),
        realRetiredInstr: m(MET.REAL_RETIRED_INSTR),
        realIpcP: m(MET.REAL_IPC_P),
        realIpcE: m(MET.REAL_IPC_E),
        coreMemStallCycles: m(MET.CORE_MEM_STALL_CYCLES),
        schedQueueMeanNs: m(MET.SCHED_QUEUE_MEAN_NS),
        jobSpanMeanNs: m(MET.JOB_SPAN_MEAN_NS),
        jobE2eMeanNs: m(MET.JOB_E2E_MEAN_NS),
        frameSlackMinNs: m(MET.FRAME_SLACK_MIN_NS),
        frameSlackMeanNs: m(MET.FRAME_SLACK_MEAN_NS),
        jobMigrations: m(MET.JOB_MIGRATIONS),
        realEnergyNj: m(MET.REAL_ENERGY_NJ),
        energyPerJobNj: m(MET.ENERGY_PER_JOB_NJ),
        completedJobMeanEnergyNj: m(MET.COMPLETED_JOB_MEAN_ENERGY_NJ)
      },
      clpc: {
        ticks: m(MET.CLPC_TICKS),
        avgPowerMw: m(MET.CLPC_AVG_POWER_MW),
        peakPowerMw: m(MET.CLPC_PEAK_POWER_MW),
        peakTempC: m(MET.CLPC_PEAK_TEMP_C),
        endTempC: m(MET.CLPC_END_TEMP_C),
        powerDecisionNs: m(MET.CLPC_POWER_DECISION_NS),
        candidatePowerMw: m(MET.CLPC_CANDIDATE_POWER_MW),
        candidatePOpp: m(MET.CLPC_CANDIDATE_P_OPP),
        cappedPOpp: m(MET.CLPC_CAPPED_P_OPP),
        peakTempTimeNs: m(MET.CLPC_PEAK_TEMP_TIME_NS),
        tailWindowStatus: m(MET.CLPC_TAIL_WINDOW_STATUS),
        requestedPOpp: m(MET.CLPC_REQUESTED_P_OPP),
        pOppCeiling: m(MET.CLPC_P_OPP_CEILING),
        thermalThrottleTicks: m(MET.CLPC_THERMAL_THROTTLE_TICKS),
        thermalViolations: m(MET.CLPC_THERMAL_VIOLATIONS),
        highOppPctP: m(MET.CLPC_HIGH_OPP_PCT_P),
        discardedFrames: m(MET.CLPC_DISCARDED_FRAMES),
        coprocRestores: m(MET.CLPC_COPROC_RESTORES),
        avgControlEffort: m(MET.CLPC_AVG_CONTROL_EFFORT),
        tgClampEvents: m(MET.TG_CLAMP_EVENTS),
        biuResourceMarks: m(MET.BIU_RESOURCE_MARKS),
        biuSatMigrations: m(MET.BIU_SAT_MIGRATIONS),
        biuPeerPlacements: m(MET.BIU_PEER_PLACEMENTS),
        biuFullPctP: m(MET.BIU_FULL_PCT_P),
        islandRebalances: m(MET.ISLAND_REBALANCES),
        slcLatBoostVotes: m(MET.SLC_LAT_BOOST_VOTES),
        mcIoClpcVotes: m(MET.MC_IO_CLPC_VOTES)
      },
      stageLatency: {
        l2: m(MET.STAGE_L2),
        fabric: m(MET.STAGE_FABRIC),
        snoop: m(MET.STAGE_SNOOP),
        slc: m(MET.STAGE_SLC),
        mcQueue: m(MET.STAGE_MC_QUEUE),
        dram: m(MET.STAGE_DRAM)
      },
      ip: {
        l2Hits: m(MET.L2_HITS),
        l2Misses: m(MET.L2_MISSES),
        l2NearHits: m(MET.L2_NEAR_HITS),
        l2FarHits: m(MET.L2_FAR_HITS),
        l2SkidStalls: m(MET.L2_SKID_STALLS),
        prefetchIssued: m(MET.PREFETCH_ISSUED),
        prefetchUseful: m(MET.PREFETCH_USEFUL),
        prefetchUnusedEvict: m(MET.PREFETCH_UNUSED_EVICT),
        prefetchDenied: m(MET.PREFETCH_DENIED),
        prefetchPriThrottled: m(MET.PREFETCH_PRI_THROTTLED),
        secPrefetchIssued: m(MET.SEC_PREFETCH_ISSUED),
        prefetchOverlapHits: m(MET.PREFETCH_OVERLAP_HITS),
        fabCopybackTotal: m(MET.FAB_COPYBACK_TOTAL),
        fabBypassConverted: m(MET.FAB_BYPASS_CONVERTED),
        fabConverterStalls: m(MET.FAB_CONVERTER_STALLS),
        fabDownlinkStalls: m(MET.FAB_DOWNLINK_STALLS),
        cpSnoopTotal: m(MET.CP_SNOOP_TOTAL),
        cpSnoopFiltered: m(MET.CP_SNOOP_FILTERED),
        cpSnoopReordered: m(MET.CP_SNOOP_REORDERED),
        cpSnoopStateRetry: m(MET.CP_SNOOP_STATE_RETRY),
        cpDirWaySaved: m(MET.CP_DIR_WAY_SAVED),
        cpDirTagCompares: m(MET.CP_DIR_TAG_COMPARES),
        cpDirPortCycles: m(MET.CP_DIR_PORT_CYCLES),
        cpDirWayMismatches: m(MET.CP_DIR_WAY_MISMATCHES),
        cpDirWayUpdates: m(MET.CP_DIR_WAY_UPDATES),
        slcHits: m(MET.SLC_HITS),
        slcMisses: m(MET.SLC_MISSES),
        slcPartialHits: m(MET.SLC_PARTIAL_HITS),
        slcPartialMerges: m(MET.SLC_PARTIAL_MERGES),
        slcCrossEvicts: m(MET.SLC_CROSS_EVICTS),
        slcSpecEnq: m(MET.SLC_SPEC_ENQ),
        slcSpecCancel: m(MET.SLC_SPEC_CANCEL),
        slcStagedFastHit: m(MET.SLC_STAGED_FAST_HIT),
        slcRetryStalls: m(MET.SLC_RETRY_STALLS),
        slcTagCoalesced: m(MET.SLC_TAG_COALESCED),
        slcActiveCleans: m(MET.SLC_ACTIVE_CLEANS),
        mcDramReads: m(MET.MC_DRAM_READS),
        mcDramWrites: m(MET.MC_DRAM_WRITES),
        mcRowHits: m(MET.MC_ROW_HITS),
        mcRowConflicts: m(MET.MC_ROW_CONFLICTS),
        mcTurnW2R: m(MET.MC_TURN_W2R),
        mcTurnR2W: m(MET.MC_TURN_R2W),
        mcCritSwitches: m(MET.MC_CRIT_SWITCHES),
        mcRtCreditGrants: m(MET.MC_RT_CREDIT_GRANTS),
        mcNonRtCreditStalls: m(MET.MC_NON_RT_CREDIT_STALLS),
        mcWriteQPeak: m(MET.MC_WRITE_Q_PEAK),
        mcReadQPeak: m(MET.MC_READ_Q_PEAK)
      },
      latencyHistogram,
      hookHits
    };
  }
  function decodeTimeseries(buf, count) {
    const n = Math.min(count, MAX_TS_SAMPLES);
    const rows = [];
    for (let i = 0; i < n; i++) {
      const b = i * TS_CHANNELS;
      rows.push({
        cycle: buf[b] ?? 0,
        ipc: buf[b + 1] ?? 0,
        meanLat: buf[b + 2] ?? 0,
        p95Lat: buf[b + 3] ?? 0,
        l2HitRate: buf[b + 4] ?? 0,
        slcHitRate: buf[b + 5] ?? 0,
        dramBwGBps: buf[b + 6] ?? 0,
        powerProxyW: buf[b + 7] ?? 0,
        l2SkidUtil: buf[b + 8] ?? 0,
        fabConvQ: buf[b + 9] ?? 0,
        snoopQ: buf[b + 10] ?? 0,
        slcRetryUtil: buf[b + 11] ?? 0,
        mcWrQUtil: buf[b + 12] ?? 0,
        mcRdQUtil: buf[b + 13] ?? 0,
        rtMisses: buf[b + 14] ?? 0,
        hookRate: buf[b + 15] ?? 0
      });
    }
    return rows;
  }
  function decodeTraceRing(buf, count, head) {
    const n = Math.min(count, TRACE_RING_CAP);
    const start = count < TRACE_RING_CAP ? 0 : head;
    const entries = [];
    for (let i = 0; i < n; i++) {
      const idx = (start + i) % TRACE_RING_CAP;
      const b = idx * TRACE_ENTRY_U32S;
      const clientOp = buf[b + 1] ?? 0;
      const meta = buf[b + 3] ?? 0;
      entries.push({
        txId: buf[b] ?? 0,
        clientId: clientOp & 255,
        op: clientOp >>> 8 & 255,
        flags: clientOp >>> 16 & 255,
        addr: buf[b + 2] ?? 0,
        wordMask: meta & 15,
        outcome: meta >>> 8 & 255,
        tArrive: buf[b + 18] ?? 0,
        tIssue: buf[b + 4] ?? 0,
        tL2Done: buf[b + 5] ?? 0,
        tFabricIn: buf[b + 6] ?? 0,
        tCpArrive: buf[b + 16] ?? 0,
        tSnoopIssue: buf[b + 19] ?? 0,
        tSnoopDone: buf[b + 7] ?? 0,
        tSlcDone: buf[b + 8] ?? 0,
        tMcEnq: buf[b + 9] ?? 0,
        tDramStart: buf[b + 10] ?? 0,
        tDramDone: buf[b + 17] ?? 0,
        tComplete: buf[b + 11] ?? 0,
        hookMaskLo: buf[b + 12] ?? 0,
        hookMaskHi: buf[b + 13] ?? 0,
        stallMask: buf[b + 14] ?? 0,
        totalLat: buf[b + 15] ?? 0,
        jobId: buf[b + 20] ?? 0,
        memSeq: buf[b + 21] ?? 0,
        hasJobOrigin: (meta >>> 16 & 1) !== 0
      });
    }
    return entries;
  }
  function decodeJobTraceRing(buf, count, head) {
    const n = Math.min(count, JOB_TRACE_CAP);
    const start = count < JOB_TRACE_CAP ? 0 : head;
    const entries = [];
    for (let i = 0; i < n; i++) {
      const idx = (start + i) % JOB_TRACE_CAP;
      const b = idx * JOB_TRACE_U32S;
      const qPs = buf[b + 19] ?? 0;
      const tWakeupNs = qPs > 0 ? (buf[b + 16] ?? 0) * qPs * 1e-3 : buf[b + 5] ?? 0;
      const tDispatchNs = qPs > 0 ? (buf[b + 17] ?? 0) * qPs * 1e-3 : buf[b + 6] ?? 0;
      const tCompleteNs = qPs > 0 ? (buf[b + 18] ?? 0) * qPs * 1e-3 : buf[b + 7] ?? 0;
      entries.push({
        jobId: buf[b] ?? 0,
        groupId: buf[b + 1] ?? 0,
        clusterMask: buf[b + 2] ?? 0,
        flags: buf[b + 3] ?? 0,
        tArriveNs: buf[b + 4] ?? 0,
        tWakeupNs,
        tDispatchNs,
        tCompleteNs,
        deadlineNs: buf[b + 8] ?? 0,
        startOpp: buf[b + 9] ?? 0,
        endOpp: buf[b + 10] ?? 0,
        stallNs: buf[b + 11] ?? 0,
        energyNj: (buf[b + 12] ?? 0) * 0.01,
        migrations: buf[b + 13] ?? 0,
        retiredInstr: buf[b + 14] ?? 0,
        memReqs: buf[b + 15] ?? 0
      });
    }
    return entries;
  }
  function decodeSnapshot(buf) {
    const dramBanks = [];
    for (let b = 0; b < 8; b++) {
      const base = 32 + b * 4;
      const rawRow = buf[base] ?? 4294967295;
      dramBanks.push({
        bankId: b,
        openRow: rawRow === 4294967295 ? -1 : rawRow,
        busyUntil: buf[base + 1] ?? 0,
        lastIsWrite: (buf[base + 2] ?? 0) !== 0,
        conflicts: buf[base + 3] ?? 0
      });
    }
    const slcSampleSets = [];
    for (let s = 0; s < 16; s++) {
      const ways = [];
      for (let w = 0; w < 8; w++) {
        const base = 64 + (s * 8 + w) * 2;
        const packed = buf[base] ?? 0;
        ways.push({
          valid: (packed & 1) !== 0,
          dirty: (packed >>> 1 & 1) !== 0,
          group: packed >>> 2 & 3,
          validMask: packed >>> 4 & 15,
          tag: buf[base + 1] ?? 0
        });
      }
      slcSampleSets.push(ways);
    }
    return {
      cycle: buf[0] ?? 0,
      activeTx: buf[1] ?? 0,
      l2SkidDepth: buf[2] ?? 0,
      fabConvDepth: buf[3] ?? 0,
      snoopQDepth: buf[4] ?? 0,
      slcRetryDepth: buf[5] ?? 0,
      mcRdDepth: buf[6] ?? 0,
      mcWrDepth: buf[7] ?? 0,
      slcGroupCounts: [buf[16] ?? 0, buf[17] ?? 0, buf[18] ?? 0, buf[19] ?? 0],
      dramBanks,
      slcSampleSets
    };
  }
  var WasmSimBridge = class _WasmSimBridge {
    exports;
    presetRequests = false;
    presetWorkItems = false;
    constructor(instance) {
      this.exports = instance.exports;
      const ver = this.exports.getAbiVersion();
      if (ver !== ABI_VERSION) {
        throw new Error(`ABI version mismatch: host=${ABI_VERSION}, wasm=${ver}`);
      }
      const expectedBuffers = [
        ["config", CONFIG_U32_COUNT * 4, "getConfigBytes"],
        ["metrics", METRICS_F64_COUNT * 8, "getMetricsBytes"],
        ["timeseries", MAX_TS_SAMPLES * TS_CHANNELS * 4, "getTimeseriesBytes"],
        ["traceRing", TRACE_RING_CAP * TRACE_ENTRY_U32S * 4, "getTraceRingBytes"],
        ["snapshot", SNAPSHOT_U32_COUNT * 4, "getSnapshotBytes"],
        ["jobTrace", JOB_TRACE_CAP * JOB_TRACE_U32S * 4, "getJobTraceBytes"]
      ];
      for (const [name, expectedBytes, exportName] of expectedBuffers) {
        const fn = this.exports[exportName];
        if (typeof fn !== "function") {
          throw new Error(`ABI missing required buffer size export "${String(exportName)}" for ${name}`);
        }
        const actualBytes = fn();
        if (actualBytes !== expectedBytes) {
          throw new Error(
            `ABI buffer size mismatch for ${name}: host=${expectedBytes}B, wasm=${actualBytes}B`
          );
        }
      }
    }
    static async instantiate(wasmBytes) {
      const result = await WebAssembly.instantiate(wasmBytes, {
        env: {
          abort: (msg, file, line, col) => {
            throw new Error(`WASM abort(${msg}, ${file}, ${line}:${col})`);
          }
        }
      });
      return new _WasmSimBridge(result.instance);
    }
    configView() {
      return new Uint32Array(this.exports.memory.buffer, this.exports.getConfigPtr(), CONFIG_U32_COUNT);
    }
    metricsView() {
      return new Float64Array(this.exports.memory.buffer, this.exports.getMetricsPtr(), METRICS_F64_COUNT);
    }
    timeseriesView() {
      return new Float32Array(
        this.exports.memory.buffer,
        this.exports.getTimeseriesPtr(),
        MAX_TS_SAMPLES * TS_CHANNELS
      );
    }
    traceView() {
      return new Uint32Array(
        this.exports.memory.buffer,
        this.exports.getTraceRingPtr(),
        TRACE_RING_CAP * TRACE_ENTRY_U32S
      );
    }
    snapshotView() {
      return new Uint32Array(this.exports.memory.buffer, this.exports.getSnapshotPtr(), SNAPSHOT_U32_COUNT);
    }
    inputReqView() {
      return new Uint32Array(
        this.exports.memory.buffer,
        this.exports.getInputReqPtr(),
        INPUT_REQ_CAP * INPUT_REQ_U32S
      );
    }
    workItemView() {
      return new Uint32Array(
        this.exports.memory.buffer,
        this.exports.getWorkItemPtr(),
        WORK_ITEM_CAP * WORK_ITEM_U32S
      );
    }
    jobTraceView() {
      return new Uint32Array(
        this.exports.memory.buffer,
        this.exports.getJobTracePtr(),
        JOB_TRACE_CAP * JOB_TRACE_U32S
      );
    }
    injectWorkItems(items) {
      if (items.length > WORK_ITEM_CAP) {
        throw new RangeError(
          `injectWorkItems received ${items.length} items, exceeding WORK_ITEM_CAP (${WORK_ITEM_CAP}); refusing silent truncation`
        );
      }
      const seenJobIds = /* @__PURE__ */ new Set();
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const jobId = item.jobId;
        if (!Number.isInteger(jobId) || jobId < 0 || jobId > 4294967295) {
          throw new RangeError(
            `injectWorkItems[${i}].jobId=${String(jobId)} is outside supported unsigned 32-bit jobId range 0..4294967295`
          );
        }
        if (seenJobIds.has(jobId)) {
          throw new RangeError(
            `injectWorkItems[${i}].jobId=${jobId} duplicates an earlier work item ID; frozen work streams require unique jobId values for unambiguous (jobId, memSeq) A/B pairing`
          );
        }
        seenJobIds.add(jobId);
        const gid = item.groupId;
        if (!Number.isInteger(gid) || gid < 0 || gid > MAX_THREAD_GROUP_ID) {
          throw new RangeError(
            `injectWorkItems[${i}].groupId=${String(gid)} is outside supported thread-group range 0..${MAX_THREAD_GROUP_ID} (NUM_THREAD_GROUPS=${NUM_THREAD_GROUPS})`
          );
        }
        const flags = item.flags ?? JOB_FLAGS.BLOCKING_MEM;
        if (flags & JOB_FLAGS.LOAD_WINDOW) {
          const interval = item.memInterval ?? 0;
          if (flags & (JOB_FLAGS.SHARED_RW | JOB_FLAGS.DISCARDABLE | JOB_FLAGS.SERIAL_OFFLOAD) || (item.coprocOffloadNs ?? 0) !== 0 || !Number.isInteger(interval) || interval < 1 || !Number.isInteger(item.workInstr) || interval > item.workInstr || item.workInstr > 4294967295) {
            throw new RangeError(`Job ${jobId}: LOAD_WINDOW requires a read-only workload with a valid load interval and no offload or discard`);
          }
        }
      }
      const view = this.workItemView();
      const sorted = [...items].sort((a, b) => a.arriveNs - b.arriveNs || a.jobId - b.jobId);
      const n = sorted.length;
      for (let i = 0; i < n; i++) {
        const w = sorted[i];
        const b = i * WORK_ITEM_U32S;
        view[b] = w.jobId >>> 0;
        view[b + 1] = w.groupId >>> 0;
        view[b + 2] = w.arriveNs >>> 0;
        view[b + 3] = (w.deadlineNs ?? 0) >>> 0;
        view[b + 4] = w.workInstr >>> 0;
        view[b + 5] = (w.memInterval ?? 0) >>> 0;
        view[b + 6] = (w.wsBaseLine ?? 0) >>> 0;
        view[b + 7] = (w.wsSpanLines ?? 1) >>> 0;
        view[b + 8] = (w.coprocOffloadNs ?? 0) >>> 0;
        view[b + 9] = (w.priority ?? 8) >>> 0;
        view[b + 10] = (w.prefCluster ?? 255) >>> 0;
        view[b + 11] = (w.flags ?? JOB_FLAGS.BLOCKING_MEM) >>> 0;
      }
      this.exports.setWorkInputMode(1);
      this.exports.setWorkItemCount(n);
      this.presetWorkItems = false;
    }
    useSyntheticWork() {
      this.exports.setWorkInputMode(0);
      this.exports.setWorkItemCount(0);
      this.presetWorkItems = false;
    }
    readJobTraceRing() {
      return decodeJobTraceRing(
        this.jobTraceView(),
        this.exports.getJobTraceCount(),
        this.exports.getJobTraceHead()
      );
    }
    runWithWorkItems(items, config = {}) {
      const restoreSynthetic = this.presetWorkItems || this.exports.getWorkInputMode() === 0;
      this.injectWorkItems(items);
      try {
        const res = this.runFull({ ...config, workStreamEnable: 1 });
        return {
          ...res,
          jobTraces: this.readJobTraceRing()
        };
      } finally {
        if (restoreSynthetic) {
          this.useSyntheticWork();
        }
      }
    }
    injectRequests(requests) {
      if (requests.length > INPUT_REQ_CAP) {
        throw new RangeError(
          `injectRequests received ${requests.length} requests, exceeding INPUT_REQ_CAP (${INPUT_REQ_CAP}); refusing silent truncation`
        );
      }
      const seenReqIds = /* @__PURE__ */ new Set();
      for (let i = 0; i < requests.length; i++) {
        const reqId = requests[i].reqId;
        if (!Number.isInteger(reqId) || reqId < 0 || reqId > MAX_EXTERNAL_REQ_ID) {
          throw new RangeError(
            `injectRequests[${i}].reqId=${String(reqId)} is outside the allowed external request ID range 0x00000000..0x${MAX_EXTERNAL_REQ_ID.toString(16)} (0..${MAX_EXTERNAL_REQ_ID}); IDs >= 0x40000000 are reserved for job-demand and internal transactions`
          );
        }
        if (seenReqIds.has(reqId)) {
          throw new RangeError(
            `injectRequests[${i}].reqId=${reqId} duplicates an earlier request ID; frozen open-loop requests require unique reqId values for unambiguous A/B Trace pairing`
          );
        }
        seenReqIds.add(reqId);
      }
      const view = this.inputReqView();
      const sorted = [...requests].sort((a, b) => a.arriveCycle - b.arriveCycle || a.reqId - b.reqId);
      const n = sorted.length;
      for (let i = 0; i < n; i++) {
        const r = sorted[i];
        const b = i * INPUT_REQ_U32S;
        view[b] = r.reqId >>> 0;
        view[b + 1] = r.arriveCycle >>> 0;
        view[b + 2] = r.clientId >>> 0;
        view[b + 3] = r.op >>> 0;
        view[b + 4] = r.addr >>> 0;
        view[b + 5] = (r.flags ?? 0) >>> 0;
        view[b + 6] = (r.wordMask ?? 15) >>> 0;
        view[b + 7] = (r.writeVer ?? 0) >>> 0;
      }
      this.exports.setInputMode(1);
      this.exports.setInputReqCount(n);
      this.presetRequests = false;
    }
    useSyntheticInput() {
      this.exports.setInputMode(0);
      this.exports.setInputReqCount(0);
      this.presetRequests = false;
    }
    init(config = {}) {
      const merged = { ...DEFAULT_SIM_CONFIG, ...config };
      if (this.presetRequests) this.useSyntheticInput();
      if (this.presetWorkItems) this.useSyntheticWork();
      if (merged.workloadId === SHARED_MC_WORKLOAD_ID) {
        const q = merged.timeQuantumPs ?? 250;
        if (merged.simMode !== 1 || !Number.isInteger(q) || q < 50 || q > 250) {
          throw new RangeError("The shared MC trace requires physical-time mode with a 50\u2013250 ps quantum");
        }
        const needsRequests = this.exports.getInputMode() === 0;
        const needsWork = merged.workStreamEnable !== 0 && this.exports.getWorkInputMode() === 0;
        if (needsRequests || needsWork) {
          const { requests, workItems } = sharedMcInputs(q);
          if (needsRequests) {
            this.injectRequests(requests);
            this.presetRequests = true;
          }
          if (needsWork) {
            this.injectWorkItems(workItems);
            this.presetWorkItems = true;
          }
        }
      }
      const directedInput = DIRECTED_REQUEST_INPUTS[merged.workloadId];
      if (directedInput && this.exports.getInputMode() === 0) {
        const q = merged.timeQuantumPs ?? 250;
        if (merged.simMode !== 1 || !Number.isInteger(q) || q < 50 || q > 250) {
          throw new RangeError("The directed workload requires physical-time mode with a 50\u2013250 ps quantum");
        }
        this.injectRequests(directedInput(q));
        this.presetRequests = true;
      }
      encodeConfig(merged, this.configView());
      return this.exports.initFromConfig();
    }
    assertNoRuntimeError() {
      const code = this.exports.getRuntimeErrorCode();
      if (code !== ERR_OK) {
        throw new SimRuntimeError(
          code,
          this.exports.getRuntimeErrorCycle(),
          this.exports.getRuntimeErrorAddr()
        );
      }
    }
    runWithRequests(requests, config = {}) {
      const restoreSynthetic = this.presetRequests || this.exports.getInputMode() === 0;
      this.injectRequests(requests);
      try {
        return this.runFull(config);
      } finally {
        if (restoreSynthetic) {
          this.useSyntheticInput();
        }
      }
    }
    step(cycles) {
      const reached = this.exports.stepCycles(cycles >>> 0);
      this.assertNoRuntimeError();
      return reached;
    }
    finalize() {
      this.exports.finalizeMetrics();
    }
    readMetrics() {
      return decodeMetrics(this.metricsView());
    }
    readTimeseries() {
      return decodeTimeseries(this.timeseriesView(), this.exports.getTimeseriesCount());
    }
    readTraceRing() {
      return decodeTraceRing(this.traceView(), this.exports.getTraceCount(), this.exports.getTraceHead());
    }
    readSnapshot() {
      return decodeSnapshot(this.snapshotView());
    }
    runFull(config = {}) {
      const merged = { ...DEFAULT_SIM_CONFIG, ...config };
      const rc = this.init(merged);
      if (rc !== ERR_OK) {
        throw new Error(`initFromConfig failed with code ${rc}`);
      }
      this.step(merged.maxCycles);
      this.finalize();
      this.assertNoRuntimeError();
      return {
        metrics: this.readMetrics(),
        timeseries: this.readTimeseries(),
        traces: this.readTraceRing(),
        jobTraces: this.readJobTraceRing(),
        snapshot: this.readSnapshot()
      };
    }
  };

  // sim/ts/ui/diff-panel.ts
  function fmtNum(v, digits = 2) {
    if (!Number.isFinite(v)) return "\u2014";
    if (Number.isInteger(v)) return v.toLocaleString();
    return v.toFixed(digits);
  }
  function deltaBadge(base, treat, lowerIsBetter) {
    const diff = treat - base;
    if (Math.abs(diff) < 1e-6) return `<span class="delta-flat">0.0%</span>`;
    const pct = base !== 0 ? diff / Math.abs(base) * 100 : 0;
    const good = lowerIsBetter ? diff < 0 : diff > 0;
    const cls = good ? "delta-good" : "delta-bad";
    const sign = diff > 0 ? "+" : "";
    const pctStr = base !== 0 ? `${sign}${pct.toFixed(1)}%` : `${sign}${diff.toFixed(1)}`;
    return `<span class="${cls}">${pctStr}</span>`;
  }
  function renderOwnerSnoopComparison(res) {
    const { config, baseline, treatment } = res;
    if (config.workloadId !== 17 && config.workloadId !== 18) return "";
    const readsByGrant = (traces) => traces.filter((row) => row.clientId === 1 && row.op === 0 && row.tSnoopIssue > 0).sort((a, b) => a.tSnoopIssue - b.tSnoopIssue);
    const base = readsByGrant(baseline.traces);
    const treatById = new Map(readsByGrant(treatment.traces).map((row, index) => [row.txId, { row, rank: index + 1 }]));
    const matched = base.flatMap((row, index) => {
      const treat = treatById.get(row.txId);
      return treat ? [{ row, baseRank: index + 1, treat }] : [];
    }).sort((a, b) => a.row.tArrive - b.row.tArrive);
    const latency = (row) => (row.tComplete - row.tIssue) * (config.timeQuantumPs ?? 250) / 1e3;
    const sensitiveOnly = config.workloadId === 17;
    const readCount = sensitiveOnly ? 9 : 14;
    const complete = matched.length === readCount;
    const rows = matched.map(({ row, baseRank, treat }) => `<tr>
    <th scope="row"><code>#${row.txId}</code></th>
    <td>${row.flags & 1 ? "<strong>\u5EF6\u8FDF\u654F\u611F</strong>" : "\u666E\u901A"}</td>
    <td class="num">${row.txId - readCount}</td>
    <td class="num">${baseRank}</td><td class="num">${formatNsTrimmed(latency(row))}</td>
    <td class="num">${treat.rank}</td><td class="num">${formatNsTrimmed(latency(treat.row))}</td>
  </tr>`).join("");
    const measured = matched.filter(({ row }) => !sensitiveOnly || (row.flags & 1) !== 0);
    const maxBase = Math.max(...measured.map(({ row }) => latency(row)));
    const maxTreat = Math.max(...measured.map(({ treat }) => latency(treat.row)));
    return `<section class="stage-card owner-snoop-card" aria-labelledby="owner-snoop-title">
    <div class="stage-head"><h4 id="owner-snoop-title">\u6240\u6709\u8005 snoop \u7684\u670D\u52A1\u987A\u5E8F</h4></div>
    <p>\u5199\u5165\u5B8C\u6210\u540E\uFF0CE-core cluster \u8BFB\u53D6 P-core cluster \u6301\u6709\u7684\u810F\u884C\u3002\u8868\u683C\u6309\u8BFB\u8BF7\u6C42\u5230\u8FBE\u987A\u5E8F\u6392\u5217\uFF0C\u7F16\u53F7\u53EF\u5728\u4E8B\u52A1\u660E\u7EC6\u4E2D\u5B9A\u4F4D\u3002\u5B8C\u6210\u5EF6\u8FDF\u4ECE\u8BFB\u8BF7\u6C42\u53D1\u51FA\u65F6\u8BA1\u8D77\u3002</p>
    ${complete ? `<p>${sensitiveOnly ? "\u5EF6\u8FDF\u654F\u611F\u8BFB" : "\u5168\u90E8\u8DE8 cluster \u8BFB"}\uFF08${measured.length} \u7B14\uFF09\u7684\u6700\u5927\u5B8C\u6210\u5EF6\u8FDF
      <strong>${formatNsTrimmed(maxBase)} \u2192 ${formatNsTrimmed(maxTreat)} ns</strong></p>` : `<p class="subdued">\u5F53\u524D\u7A97\u53E3\u5185\u5171\u6709 ${matched.length} \u7B14\u8BFB\u5728\u4E24\u4FA7\u5747\u5B8C\u6210 snoop\u3002</p>`}
    ${matched.length ? `<div class="sim-table-wrap" tabindex="0" role="region" aria-labelledby="owner-snoop-title">
      <table class="sim-mini-table">
        <thead><tr><th scope="col" rowspan="2">\u8BF7\u6C42</th><th scope="col" rowspan="2">\u7C7B\u522B</th>
          <th scope="col" rowspan="2" class="num">\u5230\u8FBE\u6B21\u5E8F</th>
          <th scope="colgroup" colspan="2">\u57FA\u7EBF</th><th scope="colgroup" colspan="2">\u5904\u7406</th></tr>
          <tr><th scope="col" class="num">\u670D\u52A1\u6B21\u5E8F</th><th scope="col" class="num">\u5B8C\u6210\u5EF6\u8FDF\uFF08ns\uFF09</th>
            <th scope="col" class="num">\u670D\u52A1\u6B21\u5E8F</th><th scope="col" class="num">\u5B8C\u6210\u5EF6\u8FDF\uFF08ns\uFF09</th></tr></thead>
        <tbody>${rows}</tbody>
      </table></div>` : ""}
  </section>`;
  }
  function renderSystemDiffPanel(container, res) {
    const b = res.baseline.metrics;
    const t = res.treatment.metrics;
    const cfg = res.config;
    const unit = cfg.simMode ? "tick" : "cyc";
    const rtMissRateB = b.rtArrived > 0 ? (b.rtLateCompleted + b.rtLateUncompleted) / b.rtArrived * 100 : 0;
    const rtMissRateT = t.rtArrived > 0 ? (t.rtLateCompleted + t.rtLateUncompleted) / t.rtArrived * 100 : 0;
    const p99Fmt = (v, ov) => ov ? `\u2265${Math.round(v)}` : `${Math.round(v)}`;
    const isP2b = (cfg.simMode ?? 0) !== 0 && (cfg.workStreamEnable ?? 0) !== 0 && !!t.scheduler && !!t.clpc && !!t.clockDomains;
    const bs = b.scheduler;
    const ts = t.scheduler;
    const bc = b.clpc;
    const tc = t.clpc;
    const bcd = b.clockDomains;
    const tcd = t.clockDomains;
    const sameCompletedJobs = isP2b && haveSameCompletedJobs(res);
    const tailWindowText = (status) => status < 0 ? "\u65E0\u5C3E\u7A97" : status === 0 ? "\u672A\u8D8A\u9650" : "\u8D8A\u9650";
    const kpis = isP2b && bs && ts && bc && tc && bcd && tcd ? [
      {
        title: "\u771F\u5B9E P-core IPC\uFF08\u7269\u7406\u65F6\u949F\uFF09",
        obs: `\u9000\u4F11\u6307\u4EE4 ${ts.realRetiredInstr.toLocaleString()} \xB7 \u8BBF\u5B58\u505C\u987F ${ts.coreMemStallCycles.toLocaleString()} \u62CD`,
        base: bs.realIpcP,
        treat: ts.realIpcP,
        unit: "inst/cyc",
        lowerIsBetter: false,
        digits: 2
      },
      {
        title: "\u4F5C\u4E1A\u6267\u884C\u8DE8\u5EA6\u5747\u503C",
        obs: ts.jobsCompleted > 0 ? `\u9996\u6B21\u6D3E\u53D1\u2192\u5B8C\u6210\uFF08\u5B8C\u6210 ${ts.jobsCompleted}/${ts.jobsArrived} \xB7 \u7AEF\u5230\u7AEF ${formatNsTrimmed(ts.jobE2eMeanNs)} ns \xB7 \u6392\u961F ${formatNsTrimmed(ts.schedQueueMeanNs)} ns\uFF09` : `\u65E0\u5B8C\u6210\u6837\u672C\uFF08\u5230\u8FBE ${ts.jobsArrived} \u9879\u5747\u672A\u5B8C\u6210\uFF09`,
        base: bs.jobSpanMeanNs,
        treat: ts.jobSpanMeanNs,
        baseText: bs.jobsCompleted > 0 ? void 0 : "\u65E0\u5B8C\u6210\u6837\u672C",
        treatText: ts.jobsCompleted > 0 ? void 0 : "\u65E0\u5B8C\u6210\u6837\u672C",
        unit: ts.jobsCompleted > 0 ? "ns" : "",
        lowerIsBetter: true,
        digits: 2
      },
      {
        title: "\u5230\u8FBE\u53E3\u5F84\u5E27\u622A\u6B62\u8FDD\u7EA6",
        obs: `\u5206\u6BCD=\u5230\u8FBE\u5E27 ${ts.framesArrived}\uFF08\u6309\u65F6 ${ts.framesOnTimeCompleted} \xB7 \u8D85\u671F\u5B8C ${ts.framesLateCompleted} \xB7 \u5728\u9014\u8FC7\u671F ${ts.framesLateUncompleted} \xB7 \u672A\u5230\u671F ${ts.framesInflightWithinDeadline} \xB7 \u4E22\u5F03 ${ts.framesDropped}\uFF09\xB7 \u6700\u5C0F\u4F59\u91CF ${ts.framesOnTimeCompleted + ts.framesLateCompleted > 0 ? `${formatNsTrimmed(ts.frameSlackMinNs, true)} ns` : "\u65E0\u5B8C\u6210\u6837\u672C"}${ts.bgDeadlineArrived > 0 ? ` \xB7 \u540E\u53F0\u5E26\u671F\u9650\u8FDD\u7EA6 ${ts.bgDeadlineMissed}/${ts.bgDeadlineArrived}` : ""}`,
        base: bs.jobsDeadlineMissed,
        treat: ts.jobsDeadlineMissed,
        baseText: `${bs.jobsDeadlineMissed}/${bs.framesArrived}`,
        treatText: `${ts.jobsDeadlineMissed}/${ts.framesArrived}`,
        unit: "\u5E27\u8FDD\u7EA6",
        lowerIsBetter: true,
        digits: 0
      },
      {
        title: "\u5B8C\u6210\u4F5C\u4E1A\u5E73\u5747\u6838\u5FC3\u52A8\u6001\u80FD\u91CF",
        obs: `\u5B8C\u6210\u6570\uFF0F\u5230\u8FBE\u6570\uFF0C\u57FA\u7EBF ${bs.jobsCompleted}/${bs.jobsArrived}\uFF0C\u5904\u7406 ${ts.jobsCompleted}/${ts.jobsArrived} \xB7 \u7A97\u672B\u5728\u9014\uFF0C\u57FA\u7EBF ${bs.jobsRunnable + bs.jobsRunning + bs.jobsOffloaded}\uFF0C\u5904\u7406 ${ts.jobsRunnable + ts.jobsRunning + ts.jobsOffloaded}${sameCompletedJobs ? "" : " \xB7 \u4E24\u4FA7\u5B8C\u6210\u96C6\u5408\u65E0\u6CD5\u786E\u8BA4\u76F8\u540C\uFF0C\u4EC5\u5C55\u793A\u5404\u4FA7\u5747\u503C"}`,
        base: bs.completedJobMeanEnergyNj,
        treat: ts.completedJobMeanEnergyNj,
        baseText: bs.jobsCompleted > 0 ? void 0 : "\u65E0\u5B8C\u6210\u6837\u672C",
        treatText: ts.jobsCompleted > 0 ? void 0 : "\u65E0\u5B8C\u6210\u6837\u672C",
        compare: sameCompletedJobs,
        unit: ts.jobsCompleted > 0 ? "nJ/job" : "",
        lowerIsBetter: true,
        digits: 1
      },
      {
        title: "\u6838\u5FC3\u52A8\u6001\u80FD\u91CF\uFF0F\u5B8C\u6210\u91CF",
        obs: `\u5168\u7A97 ${formatNsTrimmed(tcd.simTimeNs)} ns \xB7 \u5168\u7A97\u6838\u5FC3\u52A8\u6001\u80FD\u91CF\uFF0C\u57FA\u7EBF ${bs.realEnergyNj.toFixed(0)} nJ\uFF0C\u5904\u7406 ${ts.realEnergyNj.toFixed(0)} nJ`,
        compare: sameCompletedJobs,
        base: bs.energyPerJobNj,
        treat: ts.energyPerJobNj,
        baseText: bs.jobsCompleted > 0 ? void 0 : "\u65E0\u5B8C\u6210\u6837\u672C",
        treatText: ts.jobsCompleted > 0 ? void 0 : "\u65E0\u5B8C\u6210\u6837\u672C",
        unit: ts.jobsCompleted > 0 ? "nJ/job" : "",
        lowerIsBetter: true,
        digits: 1
      },
      {
        title: "\u6574\u673A\u4EE3\u7406\u529F\u8017\u4E0E\u5CF0\u503C\u7ED3\u6E29",
        obs: `RC \u5CF0\u503C\u7ED3\u6E29 ${tc.peakTempC.toFixed(1)} \xB0C @ ${formatNsTrimmed(tc.peakTempTimeNs)} ns\uFF08\u57FA\u7EBF ${bc.peakTempC.toFixed(1)} \xB0C @ ${formatNsTrimmed(bc.peakTempTimeNs)} ns\uFF09 \xB7 \u5B8C\u6574\u63A7\u5236\u7A97\u8D8A\u9650\uFF0C\u57FA\u7EBF ${bc.thermalViolations}\uFF0C\u5904\u7406 ${tc.thermalViolations} \xB7 \u5C3E\u7A97\uFF0C\u57FA\u7EBF ${tailWindowText(bc.tailWindowStatus)}\uFF0C\u5904\u7406 ${tailWindowText(tc.tailWindowStatus)} \xB7 CLPC \u9650\u6863\u91C7\u6837\uFF0C\u57FA\u7EBF ${bc.thermalThrottleTicks}\uFF0C\u5904\u7406 ${tc.thermalThrottleTicks}`,
        base: bc.avgPowerMw,
        treat: tc.avgPowerMw,
        unit: "mW",
        lowerIsBetter: true,
        digits: 0
      },
      {
        title: "4 \u57DF\u7269\u7406\u9891\u7387\u4E0E LPDDR \u5E26\u5BBD",
        obs: `E ${tcd.avgEFreqMHz.toFixed(0)} / Fab ${tcd.avgFabFreqMHz.toFixed(0)} / MC ${tcd.avgMcFreqMHz.toFixed(0)} MHz \xB7 DRAM ${tcd.dramPhysicalBwGBps.toFixed(2)} GB/s`,
        base: bcd.avgPFreqMHz,
        treat: tcd.avgPFreqMHz,
        unit: "MHz (P)",
        lowerIsBetter: true,
        digits: 0
      }
    ] : [
      { title: cfg.simMode ? "\u6BCF\u6B65\u6307\u4EE4\u6570\uFF08\u4F30\u7B97\uFF09" : "\u6709\u6548\u6574\u673A IPC\uFF08\u4F30\u7B97\uFF09", obs: "\u57FA\u4E8E MSHR \u5360\u7528\u4F30\u7B97\uFF0C\u975E O3 ROB \u9000\u4F11", base: b.effectiveIpc, treat: t.effectiveIpc, unit: `inst/${unit}`, lowerIsBetter: false, digits: 2 },
      { title: "\u7AEF\u5230\u7AEF\u5E73\u5747\u5EF6\u8FDF", obs: "LSU \u53D1\u51FA\u81F3\u6570\u636E\u8FD4\u56DE\u6838\u5FC3", base: b.latMean, treat: t.latMean, unit, lowerIsBetter: true, digits: 1 },
      {
        title: "P50 / P99 \u5EF6\u8FDF",
        obs: t.histOverflowPct > 0 ? `\u5BBD\u5C3E\u5206\u6876 \xB7 \u6EA2\u51FA\u5360\u6BD4 ${t.histOverflowPct.toFixed(1)}%` : "\u9700\u6C42\u8BBF\u5B58\u5206\u4F4D\u6570\uFF08\u7CBE\u786E/\u5BBD\u5C3E\uFF09",
        base: b.latP99,
        treat: t.latP99,
        treatText: p99Fmt(t.latP99, t.latP99Overflow),
        baseText: p99Fmt(b.latP99, b.latP99Overflow),
        unit: `${unit} (P99)`,
        lowerIsBetter: true,
        digits: 0
      },
      {
        title: "RT \u5230\u8FBE\u53E3\u5F84\u8FDD\u7EA6\u7387",
        obs: `\u5206\u6BCD=\u5230\u8FBE ${t.rtArrived}\uFF08\u6309\u671F ${t.rtOnTimeCompleted} \xB7 \u8D85\u671F\u5B8C ${t.rtLateCompleted} \xB7 \u8D85\u671F\u672A\u5B8C ${t.rtLateUncompleted} \xB7 \u672A\u5230\u671F ${t.rtInflightWithinDeadline}\uFF09`,
        base: rtMissRateB,
        treat: rtMissRateT,
        unit: "%",
        lowerIsBetter: true,
        digits: 1
      },
      {
        title: "DRAM \u6D41\u91CF",
        obs: `\u7A97\u53E3\u5E26\u5BBD ${fmtNum(t.dramBwGBps, 1)} GB/s`,
        base: b.dramBytesPerCycle,
        treat: t.dramBytesPerCycle,
        unit: `B/${unit}`,
        lowerIsBetter: true,
        digits: 2
      },
      {
        title: "\u4E8B\u4EF6\u80FD\u8017\u6743\u91CD",
        obs: `${fmtNum(t.energyPjPerCycle, 0)} pJ/${unit}\uFF08\u6A21\u578B\u6743\u91CD\uFF0C\u975E\u5B9E\u673A\uFF09`,
        base: b.energyPerReqNj,
        treat: t.energyPerReqNj,
        unit: "nJ/req",
        lowerIsBetter: true,
        digits: 2
      }
    ];
    const kpiCards = kpis.map(
      (k) => `<div class="kpi-card">
        <div class="kpi-top">
          <span class="kpi-title">${k.title}</span>
          ${k.compare === false ? "" : deltaBadge(k.base, k.treat, k.lowerIsBetter)}
        </div>
        <div class="kpi-val">${k.treatText ?? fmtNum(k.treat, k.digits ?? 2)} <small>${k.unit}</small></div>
        <div class="kpi-base">\u57FA\u7EBF ${k.baseText ?? fmtNum(k.base, k.digits ?? 2)} \xB7 ${k.obs}</div>
      </div>`
    ).join("");
    const stageMeta = [
      { key: "l2", label: "L2", color: "#166b73" },
      { key: "fabric", label: "Fabric/Merge", color: "#205f9a" },
      { key: "snoop", label: "CP Snoop", color: "#6650a3" },
      { key: "slc", label: "SLC", color: "#42834c" },
      { key: "mcQueue", label: "MC \u6392\u961F", color: "#b67217" },
      { key: "dram", label: "DRAM Bank", color: "#a7443d" }
    ];
    const maxMean = Math.max(1, b.latMean, t.latMean);
    const renderBar = (label, m) => {
      const segs = stageMeta.map((s) => {
        const val = m.stageLatency[s.key];
        const pct = val / maxMean * 100;
        if (pct < 0.4) return "";
        return `<span class="stage-seg" style="width:${pct.toFixed(2)}%;background:${s.color}" title="${s.label}: ${val.toFixed(1)} ${unit}">${pct > 8 ? `${s.label} ${val.toFixed(1)}` : ""}</span>`;
      }).join("");
      return `<div class="stage-row"><span class="stage-row-label">${label} (${m.latMean.toFixed(1)} ${unit})</span><div class="stage-track">${segs}</div></div>`;
    };
    const baseBitSet = new Set(cfg.baseFeatureBits ?? []);
    const enabledHooks = cfg.featureBits.map((bit) => {
      const p = PATENTS_BY_BIT.get(bit);
      if (!p) return "";
      const hits = t.hookHits[bit] ?? 0;
      const roleTag = baseBitSet.has(bit) ? `<span class="hook-ref">[A/B \u516C\u5171\u524D\u7F6E]</span>` : "";
      return `<li>
        <a href="patents/${p.id}.html#fig-${p.figure}"><code>${p.id}</code></a>
        <span class="hook-name">${p.name}</span>
        <span class="hook-ref">${p.claimRef}</span>
        ${roleTag}
        <strong class="hook-hits">\u89E6\u53D1 ${hits.toLocaleString()} \u6B21</strong>
      </li>`;
    }).filter(Boolean).join("");
    const hooksSection = enabledHooks ? `<ul class="active-hooks-list">${enabledHooks}</ul>` : `<p class="subdued">\u5F53\u524D\u672A\u542F\u7528\u4EFB\u4F55\u4E13\u5229\u673A\u5236\uFF0CBaseline \u4E0E Treatment \u76F8\u540C\u3002\u8BF7\u5728\u5DE6\u4FA7\u52FE\u9009\u4E00\u9879\u6216\u591A\u9879\u4E13\u5229\u4EE5\u5BF9\u6BD4\u5355 IP \u4E0E\u6574\u7CFB\u7EDF\u53D8\u5316\u3002</p>`;
    const genericSummary = `
    <div class="kpi-grid">${kpiCards}</div>

    <div class="stage-card">
      <div class="stage-head">
        <h4>\u7AEF\u5230\u7AEF\u8BBF\u5B58\u5EF6\u8FDF 6 \u6BB5\u8017\u65F6\u62C6\u89E3\uFF08\u5747\u503C \xB7 \u5355\u4F4D ${unit}\uFF09</h4>
        <div class="stage-legend">${stageMeta.map((s) => `<span><i style="background:${s.color}"></i>${s.label}</span>`).join("")}</div>
      </div>
      ${renderBar("Baseline", b)}
      ${renderBar("Treatment", t)}
      <div class="stage-quantiles">
        <span>P50: <strong>${b.latP50} \u2192 ${t.latP50}</strong> ${unit}</span>
        <span>P90: <strong>${b.latP90} \u2192 ${t.latP90}</strong> ${unit}</span>
        <span>P95: <strong>${b.latP95} \u2192 ${t.latP95}</strong> ${unit}</span>
        <span>P99: <strong>${p99Fmt(b.latP99, b.latP99Overflow)} \u2192 ${p99Fmt(t.latP99, t.latP99Overflow)}</strong> ${unit}</span>
        <span>Max: <strong>${b.latMax} \u2192 ${t.latMax}</strong> ${unit}</span>
        <span>RT(\u5230/\u6309/\u8D85\u5B8C/\u8D85\u672A/\u5728\u9014): <strong>${t.rtArrived}/${t.rtOnTimeCompleted}/${t.rtLateCompleted}/${t.rtLateUncompleted}/${t.rtInflightWithinDeadline}</strong></span>
        <span>A/B \u8017\u65F6: <strong>${res.elapsedMs.toFixed(1)} ms</strong></span>
      </div>
    </div>`;
    container.innerHTML = `
    ${renderOwnerSnoopComparison(res) || genericSummary}
    <div class="hooks-summary-card">
      <h4>\u5DF2\u88C5\u914D\u4E13\u5229\u673A\u5236\u4E0E\u539F\u6587\u4F9D\u636E\uFF08\u540C\u79CD\u5B50 seed=${cfg.seed} \u5BF9\u7167\uFF09</h4>
      ${hooksSection}
    </div>

    <details class="assumptions-box">
      <summary>\u4EFF\u771F\u6A21\u578B\u53C2\u6570\u4E0E\u8FB9\u754C\u58F0\u660E\uFF08\u533A\u5206\u4E13\u5229\u673A\u5236\u4E0E\u5EFA\u6A21\u5047\u8BBE\uFF09</summary>
      <ul>
        <li><strong>\u65F6\u949F\u4E0E\u5730\u5740\u6A21\u578B</strong>\uFF1A32-bit \u7269\u7406\u5730\u5740\u6309 64B cacheline \u5BF9\u9F50\uFF0C4 KB \u9875\uFF0864 \u884C\uFF09\uFF0CLPDDR \u9ED8\u8BA4 ${cfg.dramBanks} banks\uFF08tRCD=${cfg.dramTRcd}\u3001tRP=${cfg.dramTRp}\u3001tCAS=${cfg.dramTCas}\u3001tWTR=${cfg.dramTWtr}\u3001tRTW=${cfg.dramTRtw} \u62CD\uFF09\u3002</li>
        <li><strong>\u6838\u5FC3\u505C\u987F\u8FD1\u4F3C</strong>\uFF1AP-cluster\uFF08\u53D1\u5C04\u5BBD ${cfg.pIssueWidth}\uFF09\u4E0E E-cluster\uFF08\u53D1\u5C04\u5BBD ${cfg.eIssueWidth}\uFF09\u4EE5 MSHR \u5360\u7528\u7387\u8FD1\u4F3C\u975E\u8BBF\u5B58\u6307\u4EE4\u9000\u4F11\u9000\u5316\uFF0C\u7528\u4E8E\u53CD\u6620\u8BBF\u5B58\u5EF6\u8FDF\u5BF9 IPC \u7684\u65B9\u5411\u6027\u5F71\u54CD\uFF0C\u4E0D\u4EE3\u8868 Apple \u5B9E\u673A\u5FAE\u67B6\u6784 RTL\u3002</li>
        <li><strong>\u80FD\u8017\u4EE3\u7406\u53E3\u5F84</strong>\uFF1A\u6309 L2(${cfg.eL2Pj}pJ)\u3001Fabric/hop(${cfg.eFabricHopPj}pJ)\u3001Snoop(${cfg.eSnoopPj}pJ)\u3001SLC(${cfg.eSlcPj}pJ)\u3001DRAM ACT(${cfg.eDramActPj}pJ)/RW(${cfg.eDramRdWrPj}pJ) \u7EBF\u6027\u7D2F\u52A0\uFF0C\u4EC5\u7528\u4E8E\u673A\u5236\u95F4\u76F8\u5BF9\u80FD\u6548\u5BF9\u6BD4\u3002</li>
      </ul>
    </details>`;
  }

  // sim/ts/ui/ip-inspector.ts
  function fmtDelta(base, treat, lowerIsBetter) {
    const diff = treat - base;
    if (Math.abs(diff) < 1e-6) return `<span class="delta-flat">0</span>`;
    const pct = base !== 0 ? ` (${diff > 0 ? "+" : ""}${(diff / Math.abs(base) * 100).toFixed(1)}%)` : "";
    const good = lowerIsBetter ? diff < 0 : diff > 0;
    const cls = good ? "delta-good" : "delta-bad";
    const sign = diff > 0 ? "+" : "";
    const valStr = Number.isInteger(diff) ? `${sign}${diff}` : `${sign}${diff.toFixed(2)}`;
    return `<span class="${cls}">${valStr}${pct}</span>`;
  }
  function rowHtml(label, base, treat, unit, lowerIsBetter, compare = true) {
    const fmt = (v) => Number.isInteger(v) ? v.toLocaleString() : v.toFixed(2);
    return `<tr>
    <th scope="row">${label}</th>
    <td class="num">${base === null ? "\u2014" : `${fmt(base)} ${unit}`}</td>
    <td class="num">${treat === null ? "\u2014" : `${fmt(treat)} ${unit}`}</td>
    <td class="num">${!compare || base === null || treat === null ? "\u2014" : fmtDelta(base, treat, lowerIsBetter)}</td>
  </tr>`;
  }
  var GROUP_NAMES = ["P-core", "E-core", "RT", "GPU"];
  var GROUP_COLORS = ["#076047", "#205f9a", "#9a426a", "#b67217"];
  function renderIpInspector(container, res, selectedIp) {
    const bm = res.baseline.metrics;
    const tm = res.treatment.metrics;
    const ts = res.treatment.snapshot;
    const cfg = res.config;
    const meta = IP_GROUP_META[selectedIp];
    let rows = "";
    let visualHtml = "";
    if (selectedIp === "cpu-l2") {
      const bHitRate = bm.ip.l2Hits / Math.max(1, bm.ip.l2Hits + bm.ip.l2Misses) * 100;
      const tHitRate = tm.ip.l2Hits / Math.max(1, tm.ip.l2Hits + tm.ip.l2Misses) * 100;
      rows = [
        rowHtml("L2 \u547D\u4E2D\u7387", bHitRate, tHitRate, "%", false),
        rowHtml("L2 \u9636\u6BB5\u5E73\u5747\u5EF6\u8FDF", bm.stageLatency.l2, tm.stageLatency.l2, "cyc", true),
        rowHtml("\u8FD1\u7EC4\u547D\u4E2D / \u8FDC\u7EC4\u547D\u4E2D", bm.ip.l2NearHits, tm.ip.l2NearHits, "\u6B21(\u8FD1)", false),
        rowHtml("Skid Buffer \u505C\u987F", bm.ip.l2SkidStalls, tm.ip.l2SkidStalls, "\u62CD", true),
        rowHtml("\u786C\u4EF6\u9884\u53D6\u53D1\u51FA\u603B\u6570", bm.ip.prefetchIssued, tm.ip.prefetchIssued, "\u6B21", true),
        rowHtml("\u6709\u7528\u9884\u53D6\u547D\u4E2D", bm.ip.prefetchUseful, tm.ip.prefetchUseful, "\u6B21", false),
        rowHtml("\u672A\u7528\u9884\u53D6\u9010\u51FA", bm.ip.prefetchUnusedEvict, tm.ip.prefetchUnusedEvict, "\u6B21", true),
        rowHtml("\u9884\u53D6\u9650\u5236\u8868\u62E6\u622A (US12306762B1)", bm.ip.prefetchDenied, tm.ip.prefetchDenied, "\u6B21", false),
        rowHtml("\u4E3B\u9884\u53D6\u5668\u9650\u6D41\u6B21\u6570 (US11176045B2)", bm.ip.prefetchPriThrottled, tm.ip.prefetchPriThrottled, "\u6B21", false)
      ].join("");
    } else if (selectedIp === "fabric-cp") {
      rows = [
        rowHtml("Fabric \u4F20\u8F93\u4E0E\u8F6C\u6362\u5E73\u5747\u8017\u65F6", bm.stageLatency.fabric, tm.stageLatency.fabric, "cyc", true),
        rowHtml("CP Snoop \u9636\u6BB5\u5E73\u5747\u8017\u65F6", bm.stageLatency.snoop, tm.stageLatency.snoop, "cyc", true),
        rowHtml("\u8DE8 cluster Copy-Back \u603B\u6570", bm.ip.fabCopybackTotal, tm.ip.fabCopybackTotal, "\u6B21", true),
        rowHtml("\u6C47\u805A\u8282\u70B9\u65C1\u8DEF\u8F6C\u56DE\u586B (US11016913B1)", bm.ip.fabBypassConverted, tm.ip.fabBypassConverted, "\u6B21", false),
        rowHtml("\u65C1\u8DEF\u8F6C\u6362 FIFO \u62E5\u585E", bm.ip.fabConverterStalls, tm.ip.fabConverterStalls, "\u6B21", true),
        rowHtml("\u4E0B\u884C\u51FA\u53E3\u4EF2\u88C1\u6392\u961F", bm.ip.fabDownlinkStalls, tm.ip.fabDownlinkStalls, "\u6B21", true),
        rowHtml("\u8FDB\u5165 CP Snoop \u961F\u5217\u6570", bm.ip.cpSnoopTotal, tm.ip.cpSnoopTotal, "\u6B21", true),
        rowHtml("\u9875\u7EA7\u8FC7\u6EE4\u7701\u53BB Snoop (US8868847B2)", bm.ip.cpSnoopFiltered, tm.ip.cpSnoopFiltered, "\u6B21", false),
        rowHtml("\u654F\u611F Snoop \u63D0\u524D\u91CD\u6392 (US10795818B1)", bm.ip.cpSnoopReordered, tm.ip.cpSnoopReordered, "\u6B21", false),
        rowHtml("\u56DE\u586B\u7ADE\u6001 NACK \u91CD\u8BD5", bm.ip.cpSnoopStateRetry, tm.ip.cpSnoopStateRetry, "\u6B21", true),
        rowHtml("\u76EE\u5F55 Way \u6807\u8BC6\u7701\u53BB\u5168\u8DEF\u67E5\u8868 (US12423235B2)", bm.ip.cpDirWaySaved, tm.ip.cpDirWaySaved, "\u6B21", false)
      ].join("");
    } else if (selectedIp === "slc") {
      const bHitRate = bm.ip.slcHits / Math.max(1, bm.ip.slcHits + bm.ip.slcMisses) * 100;
      const tHitRate = tm.ip.slcHits / Math.max(1, tm.ip.slcHits + tm.ip.slcMisses) * 100;
      rows = [
        rowHtml("SLC \u547D\u4E2D\u7387", bHitRate, tHitRate, "%", false),
        rowHtml("SLC \u9636\u6BB5\u5E73\u5747\u5EF6\u8FDF", bm.stageLatency.slc, tm.stageLatency.slc, "cyc", true),
        rowHtml("\u8DE8\u7EC4\u9010\u51FA\u6B21\u6570", bm.ip.slcCrossEvicts, tm.ip.slcCrossEvicts, "\u6B21", true),
        rowHtml("\u90E8\u5206\u6709\u6548\u884C\u76F4\u63A5\u547D\u4E2D / \u8BFB\u5408\u5E76 (US11586552B2)", bm.ip.slcPartialHits + bm.ip.slcPartialMerges, tm.ip.slcPartialHits + tm.ip.slcPartialMerges, "\u6B21", false),
        rowHtml("\u63A8\u6D4B\u63D0\u524D\u5360\u7F3A\u5931\u69FD (US9201796B2)", bm.ip.slcSpecEnq, tm.ip.slcSpecEnq, "\u6B21", false),
        rowHtml("\u63A8\u6D4B\u547D\u4E2D\u64A4\u9500\u5F00\u9500", bm.ip.slcSpecCancel, tm.ip.slcSpecCancel, "\u6B21", true),
        rowHtml("\u7F3A\u5931\u6C60\u6EE1\u65F6\u5FEB\u8DEF\u5F84\u547D\u4E2D (US12619558B2)", bm.ip.slcStagedFastHit, tm.ip.slcStagedFastHit, "\u6B21", false),
        rowHtml("\u91CD\u8BD5\u69FD\u6392\u961F\u505C\u987F", bm.ip.slcRetryStalls, tm.ip.slcRetryStalls, "\u62CD", true),
        rowHtml("\u5171\u4EAB Tag \u7F3A\u5931\u5408\u5E76\u53D6\u6570 (US12248399B2)", bm.ip.slcTagCoalesced, tm.ip.slcTagCoalesced, "\u6B21", false),
        rowHtml("\u4E3B\u52A8\u810F\u884C\u6E05\u6D17 (US12524344B1)", bm.ip.slcActiveCleans, tm.ip.slcActiveCleans, "\u6B21", false)
      ].join("");
      const totalCap = Math.max(1, cfg.slcSets * cfg.slcWays);
      const barSegs = ts.slcGroupCounts.map((cnt, g) => {
        const w = cnt / totalCap * 100;
        return `<div class="slc-bar-seg" style="width:${w.toFixed(1)}%;background:${GROUP_COLORS[g]}" title="${GROUP_NAMES[g]}: ${cnt} \u884C"></div>`;
      }).join("");
      const legend = ts.slcGroupCounts.map(
        (cnt, g) => `<span class="slc-legend-item"><i style="background:${GROUP_COLORS[g]}"></i>${GROUP_NAMES[g]}: ${cnt}</span>`
      ).join("");
      const sampleRows = ts.slcSampleSets.slice(0, 8).map((ways, sIdx) => {
        const cells = ways.slice(0, Math.min(8, cfg.slcWays)).map((w) => {
          if (!w.valid) return `<span class="way-cell is-empty" title="Set ${sIdx}: \u7A7A\u95F2">\xB7</span>`;
          const partial = w.validMask !== 15 ? "P" : "";
          const dirtyMark = w.dirty ? "D" : "";
          const title = `Set ${sIdx} | ${GROUP_NAMES[w.group]} | tag=0x${w.tag.toString(16)} | mask=0b${w.validMask.toString(2).padStart(4, "0")} | ${w.dirty ? "Dirty" : "Clean"}`;
          return `<span class="way-cell" style="background:${GROUP_COLORS[w.group]}" title="${title}">${dirtyMark || partial || "V"}</span>`;
        }).join("");
        return `<div class="way-row"><span class="way-set-id">S${sIdx}</span>${cells}</div>`;
      }).join("");
      visualHtml = `
      <div class="ip-subvisual">
        <h4>SLC \u5BA2\u6237\u7AEF\u7EC4\u5360\u7528\u5206\u5E03\uFF08\u672B\u6001\u5FEB\u7167 \xB7 \u603B\u5BB9\u91CF ${totalCap} \u884C\uFF09</h4>
        <div class="slc-group-bar">${barSegs}</div>
        <div class="slc-legend">${legend}</div>
        <h4>SLC \u91C7\u6837\u7EC4\u9A7B\u7559\u77E9\u9635\uFF08Set 0\u20137 \xD7 Way \xB7 D=\u810F\u884C P=\u90E8\u5206\u6709\u6548 V=\u5E72\u51C0\u5B8C\u6574\u884C\uFF09</h4>
        <div class="way-grid">${sampleRows}</div>
      </div>`;
    } else if (selectedIp === "mc-dram") {
      const bRowHr = bm.ip.mcRowHits / Math.max(1, bm.ip.mcRowHits + bm.ip.mcRowConflicts) * 100;
      const tRowHr = tm.ip.mcRowHits / Math.max(1, tm.ip.mcRowHits + tm.ip.mcRowConflicts) * 100;
      rows = [
        rowHtml("MC \u961F\u5217\u5E73\u5747\u7B49\u5F85", bm.stageLatency.mcQueue, tm.stageLatency.mcQueue, "cyc", true),
        rowHtml("DRAM Bank \u5E73\u5747\u670D\u52A1", bm.stageLatency.dram, tm.stageLatency.dram, "cyc", true),
        rowHtml("DRAM \u8BFB\u4E8B\u52A1\u6570", bm.ip.mcDramReads, tm.ip.mcDramReads, "\u6B21", true),
        rowHtml("DRAM \u5199\u4E8B\u52A1\u6570", bm.ip.mcDramWrites, tm.ip.mcDramWrites, "\u6B21", true),
        rowHtml("DRAM \u884C\u7F13\u51B2\u547D\u4E2D\u7387", bRowHr, tRowHr, "%", false),
        rowHtml("\u5199\u8F6C\u8BFB / \u8BFB\u8F6C\u5199\u7FFB\u8F6C", bm.ip.mcTurnW2R + bm.ip.mcTurnR2W, tm.ip.mcTurnW2R + tm.ip.mcTurnR2W, "\u6B21", true),
        rowHtml("\u5173\u952E\u8BFB\u63D0\u524D\u5207\u8F6E\u6B21 (US12730763B2)", bm.ip.mcCritSwitches, tm.ip.mcCritSwitches, "\u6B21", false),
        rowHtml("RT \u72EC\u7ACB Credit \u6388\u4E88 (US11900146B2)", bm.ip.mcRtCreditGrants, tm.ip.mcRtCreditGrants, "\u6B21", false),
        rowHtml("\u975E\u5B9E\u65F6 Credit \u963B\u585E\u6B21\u6570", bm.ip.mcNonRtCreditStalls, tm.ip.mcNonRtCreditStalls, "\u6B21", true),
        rowHtml("\u8BFB\u961F\u5217 / \u5199\u961F\u5217\u5CF0\u503C\u6DF1\u5EA6", bm.ip.mcWriteQPeak, tm.ip.mcWriteQPeak, "\u9879(\u5199)", true)
      ].join("");
      const bankRows = ts.dramBanks.slice(0, Math.min(8, cfg.dramBanks)).map(
        (b) => `<tr>
          <td>Bank ${b.bankId}</td>
          <td class="num">${b.openRow < 0 ? "Closed" : `Row 0x${b.openRow.toString(16)}`}</td>
          <td>${b.lastIsWrite ? "WRITE" : "READ"}</td>
          <td class="num">${b.conflicts}</td>
        </tr>`
      ).join("");
      visualHtml = `
      <div class="ip-subvisual">
        <h4>LPDDR Bank \u884C\u7F13\u51B2\u672B\u6001\u5FEB\u7167</h4>
        <table class="sim-mini-table">
          <thead><tr><th>Bank</th><th>\u5F53\u524D\u6253\u5F00\u884C</th><th>\u672B\u6B21\u64CD\u4F5C</th><th>\u884C\u51B2\u7A81\u6B21\u6570</th></tr></thead>
          <tbody>${bankRows}</tbody>
        </table>
      </div>`;
    } else if (selectedIp === "clpc-sched") {
      const bc = bm.clpc;
      const tc = tm.clpc;
      const bs = bm.scheduler;
      const ts2 = tm.scheduler;
      const bcd = bm.clockDomains;
      const tcd = tm.clockDomains;
      const bpmc = bm.pmc;
      const tpmc = tm.pmc;
      const tailWindowText = (status = -1) => status < 0 ? "\u65E0\u5C3E\u7A97" : status === 0 ? "\u672A\u8D8A\u9650" : "\u8D8A\u9650";
      const sameCompletedJobs = haveSameCompletedJobs(res);
      rows = [
        rowHtml("P-core cluster \u5E73\u5747\u9891\u7387", bcd?.avgPFreqMHz ?? cfg.pFreqMHz, tcd?.avgPFreqMHz ?? cfg.pFreqMHz, "MHz", false),
        rowHtml("E-core cluster \u5E73\u5747\u9891\u7387", bcd?.avgEFreqMHz ?? cfg.eFreqMHz, tcd?.avgEFreqMHz ?? cfg.eFreqMHz, "MHz", false),
        rowHtml("Fabric / SLC \u57DF\u5E73\u5747\u9891\u7387", bcd?.avgFabFreqMHz ?? (cfg.fabricFreqMHz ?? 1200), tcd?.avgFabFreqMHz ?? (cfg.fabricFreqMHz ?? 1200), "MHz", false),
        rowHtml("\u771F\u5B9E P-core IPC\uFF08\u9000\u4F11\u6307\u4EE4 / \u6D3B\u8DC3\u62CD\uFF09", bs?.realIpcP ?? 0, ts2?.realIpcP ?? 0, "inst/cyc", false),
        rowHtml("\u4F5C\u4E1A\u6267\u884C\u8DE8\u5EA6\u5747\u503C\uFF08\u9996\u6B21\u6D3E\u53D1\u2192\u5B8C\u6210\uFF09", bs?.jobSpanMeanNs ?? 0, ts2?.jobSpanMeanNs ?? 0, (ts2?.jobsCompleted ?? 0) > 0 ? "ns" : "\u65E0\u5B8C\u6210\u6837\u672C", true),
        rowHtml("\u5230\u8FBE\u53E3\u5F84\u5E27\u622A\u6B62\u8FDD\u7EA6\u6570\uFF08\u542B\u5728\u9014\u8FC7\u671F\u4E0E\u4E22\u5F03\uFF09", bs?.jobsDeadlineMissed ?? 0, ts2?.jobsDeadlineMissed ?? 0, "\u5E27", true),
        rowHtml("\u4E22\u5F03\u5E27\u622A\u6B62\u6876\u6EA2\u51FA\u672A\u5206\u7C7B\u6570", bs?.framesDroppedDlUnresolved ?? 0, ts2?.framesDroppedDlUnresolved ?? 0, "\u5E27", true),
        rowHtml("\u540E\u53F0\u5E26\u671F\u9650\u4F5C\u4E1A\u8FDD\u7EA6\u6570\uFF08\u5355\u72EC\u7EDF\u8BA1\uFF09", bs?.bgDeadlineMissed ?? 0, ts2?.bgDeadlineMissed ?? 0, "\u9879", true),
        rowHtml("\u5B8C\u6210\u4F5C\u4E1A\u5E73\u5747\u6838\u5FC3\u52A8\u6001\u80FD\u91CF", bs?.jobsCompleted ? bs.completedJobMeanEnergyNj : null, ts2?.jobsCompleted ? ts2.completedJobMeanEnergyNj : null, "nJ/job", true, sameCompletedJobs),
        rowHtml("\u5168\u7A97\u6838\u5FC3\u52A8\u6001\u80FD\u91CF\uFF0F\u5B8C\u6210\u91CF", bs?.jobsCompleted ? bs.energyPerJobNj : null, ts2?.jobsCompleted ? ts2.energyPerJobNj : null, "nJ/job", true, sameCompletedJobs),
        rowHtml("\u6574\u673A\u4EE3\u7406\u5E73\u5747\u529F\u8017 / \u5CF0\u503C\u7ED3\u6E29", bc?.avgPowerMw ?? 0, tc?.avgPowerMw ?? 0, "mW", true),
        rowHtml("RC \u70ED\u6A21\u578B\u5CF0\u503C\u7ED3\u6E29 (US11579934B2)", bc?.peakTempC ?? 35, tc?.peakTempC ?? 35, "\xB0C", true),
        rowHtml("RC \u5CF0\u503C\u7ED3\u6E29\u65F6\u523B", bc?.peakTempTimeNs ?? 0, tc?.peakTempTimeNs ?? 0, "ns", false),
        rowHtml("\u5B8C\u6574\u63A7\u5236\u7A97\u8D8A\u9650\u6570", bc?.thermalViolations ?? 0, tc?.thermalViolations ?? 0, "\u7A97", true),
        `<tr><th scope="row">\u5C3E\u7A97\u72B6\u6001</th><td class="num">${tailWindowText(bc?.tailWindowStatus)}</td><td class="num">${tailWindowText(tc?.tailWindowStatus)}</td><td class="num">\u2014</td></tr>`,
        rowHtml("CLPC \u9650\u6863\u91C7\u6837\u6B21\u6570", bc?.thermalThrottleTicks ?? 0, tc?.thermalThrottleTicks ?? 0, "\u6B21", true),
        rowHtml("PMC \u8DE8\u57DF\u4F9B\u7535\u9650\u5E45\u6B21\u6570", bpmc?.crossDomainClamps ?? 0, tpmc?.crossDomainClamps ?? 0, "\u6B21", true),
        rowHtml("PMC \u5916\u90E8\u786C\u4EF6\u4E0A\u9650\u9650\u5E45\u6B21\u6570", bpmc?.hardwareClamps ?? 0, tpmc?.hardwareClamps ?? 0, "\u6B21", true),
        rowHtml("PMC CLPC \u4E0A\u9650\u9650\u5E45\u6B21\u6570", bpmc?.clpcClamps ?? 0, tpmc?.clpcClamps ?? 0, "\u6B21", true),
        rowHtml("CLPC \u6700\u8FD1\u529F\u7387\u51B3\u7B56\u65F6\u523B", bc?.powerDecisionNs || null, tc?.powerDecisionNs || null, "ns", false),
        rowHtml("CLPC \u5019\u9009 P OPP", bc?.powerDecisionNs ? bc.candidatePOpp : null, tc?.powerDecisionNs ? tc.candidatePOpp : null, "", false),
        rowHtml("CLPC \u5019\u9009\u6574\u673A\u529F\u7387", bc?.powerDecisionNs ? bc.candidatePowerMw : null, tc?.powerDecisionNs ? tc.candidatePowerMw : null, "mW", true),
        rowHtml("CLPC \u539F\u59CB\u8BF7\u6C42 P OPP", bc?.powerDecisionNs ? bc.requestedPOpp : null, tc?.powerDecisionNs ? tc.requestedPOpp : null, "", false),
        rowHtml("CLPC \u4E0A\u9650 P OPP", bc?.powerDecisionNs ? bc.pOppCeiling : null, tc?.powerDecisionNs ? tc.pOppCeiling : null, "", false),
        rowHtml("PMC \u8BA1\u5212 P OPP", bpmc?.plannedPOpp ?? null, tpmc?.plannedPOpp ?? null, "", false),
        rowHtml("\u5F53\u524D\u751F\u6548 P OPP", bpmc?.effectivePOpp ?? null, tpmc?.effectivePOpp ?? null, "", false),
        rowHtml("\u6295\u673A\u5E9F\u5F03\u5E27 (US12361630B2)", bc?.discardedFrames ?? 0, tc?.discardedFrames ?? 0, "\u5E27", true),
        rowHtml("\u534F\u5904\u7406 CE \u521D\u503C\u6062\u590D (US11494193B2)", bc?.coprocRestores ?? 0, tc?.coprocRestores ?? 0, "\u6B21", false),
        rowHtml("\u7EBF\u7A0B\u7EC4\u5C40\u90E8\u529F\u7387\u94B3\u4F4D (US20260086624A1)", bc?.tgClampEvents ?? 0, tc?.tgClampEvents ?? 0, "\u6B21", false),
        rowHtml("BIU \u9971\u548C\u6807\u8BB0 (US12147839B2)", bc?.biuResourceMarks ?? 0, tc?.biuResourceMarks ?? 0, "\u6B21", false, false),
        rowHtml("\u5DF2\u6807\u8BB0\u4F5C\u4E1A\u6D3E\u53D1\u5230 E-core", bc?.biuSatMigrations ?? 0, tc?.biuSatMigrations ?? 0, "\u6B21", false, false),
        rowHtml("\u5DF2\u6807\u8BB0\u4F5C\u4E1A\u6D3E\u53D1\u5230\u540C\u7C7B P1", bc?.biuPeerPlacements ?? 0, tc?.biuPeerPlacements ?? 0, "\u6B21", false, false),
        rowHtml("\u6027\u80FD\u5C9B\u52A8\u6001\u518D\u5E73\u8861 (US12306789B2)", bc?.islandRebalances ?? 0, tc?.islandRebalances ?? 0, "\u6B21", false),
        rowHtml("Fabric/SLC \u5EF6\u8FDF\u7968\u91C7\u6837\u7A97 (US12026108B1)", bc?.slcLatBoostVotes ?? 0, tc?.slcLatBoostVotes ?? 0, "\u7A97", false),
        rowHtml("MC \u541E\u5410\u9A71\u52A8 CPU \u8C03\u9891 (US11062673B2)", bc?.mcIoClpcVotes ?? 0, tc?.mcIoClpcVotes ?? 0, "\u6B21", false),
        rowHtml("PMC \u751F\u6548\u786E\u8BA4", bpmc?.voteAcks ?? 0, tpmc?.voteAcks ?? 0, "\u6B21", false),
        rowHtml("PMC \u53D8\u6863\u671F\u95F4\u6682\u5B58\u7684\u5F02\u6863\u6295\u7968", bpmc?.deferredVotes ?? 0, tpmc?.deferredVotes ?? 0, "\u6B21", false),
        rowHtml("PMC \u5728\u9014\u91CD\u89C4\u5212\u6216\u62D2\u7EDD", bpmc?.conflictReplans ?? 0, tpmc?.conflictReplans ?? 0, "\u6B21", true)
      ].join("");
      visualHtml = `
      <div class="ip-subvisual">
        <h4>5 \u6001\u5DE5\u4F5C\u5B88\u6052\u4E0E\u5230\u8FBE\u53E3\u5F84\u5E27\u622A\u6B62\u5B88\u6052\uFF08Treatment\uFF09</h4>
        <table class="sim-mini-table">
          <thead><tr><th>\u53E3\u5F84</th><th>\u5230\u8FBE</th><th>\u5C31\u7EEA</th><th>\u8FD0\u884C</th><th>\u534F\u5904\u7406\u5378\u8F7D</th><th>\u5B8C\u6210</th><th>\u4E22\u5F03</th></tr></thead>
          <tbody>
            <tr>
              <td>\u4F5C\u4E1A 5 \u6001\u5B88\u6052</td>
              <td class="num">${ts2?.jobsArrived ?? 0}</td>
              <td class="num">${ts2?.jobsRunnable ?? 0}</td>
              <td class="num">${ts2?.jobsRunning ?? 0}</td>
              <td class="num">${ts2?.jobsOffloaded ?? 0}</td>
              <td class="num">${ts2?.jobsCompleted ?? 0}</td>
              <td class="num">${ts2?.jobsDropped ?? 0}</td>
            </tr>
          </tbody>
        </table>
        <table class="sim-mini-table" style="margin-top:8px">
          <thead><tr><th>\u5E27\u622A\u6B62\u53E3\u5F84</th><th>\u5230\u8FBE\u5E27</th><th>\u6309\u65F6\u5B8C\u6210</th><th>\u8D85\u671F\u5B8C\u6210</th><th>\u5728\u9014\u5DF2\u8FC7\u671F</th><th>\u672A\u5230\u671F\u5728\u9014</th><th>\u4E22\u5F03\uFF08\u5DF2\u786E\u8BA4\u8FC7\u671F / \u672A\u5206\u7C7B\uFF09</th></tr></thead>
          <tbody>
            <tr>
              <td>\u5230\u8FBE\u53E3\u5F84 5 \u9879\u5B88\u6052</td>
              <td class="num">${ts2?.framesArrived ?? 0}</td>
              <td class="num">${ts2?.framesOnTimeCompleted ?? 0}</td>
              <td class="num">${ts2?.framesLateCompleted ?? 0}</td>
              <td class="num">${ts2?.framesLateUncompleted ?? 0}</td>
              <td class="num">${ts2?.framesInflightWithinDeadline ?? 0}</td>
              <td class="num">${formatDroppedFramesCell(ts2?.framesDropped ?? 0, ts2?.framesDroppedLate ?? 0, ts2?.framesDroppedDlUnresolved ?? 0)}</td>
            </tr>
          </tbody>
        </table>
      </div>`;
    }
    container.innerHTML = `
    <div class="inspector-head">
      <div>
        <h3>\u5355 IP \u5FAE\u67B6\u6784\u5256\u6790 \xB7 ${meta.title}</h3>
        <p class="inspector-sub">${meta.subtitle}</p>
      </div>
    </div>
    <div class="sim-table-wrap">
      <table class="sim-diff-table">
        <thead>
          <tr><th>\u5355 IP \u89C2\u6D4B\u6307\u6807</th><th class="num">\u57FA\u7EBF Baseline</th><th class="num">\u5F53\u524D\u5B9E\u9A8C Treatment</th><th class="num">\u53D8\u5316 Delta</th></tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
    ${visualHtml}`;
  }

  // sim/ts/ui/latency-view.ts
  function buildCdfPoints(hist) {
    const total = hist.reduce((s, v) => s + v, 0);
    if (total <= 0) return [];
    let acc = 0;
    const pts = [
      { x: 0, cdf: 0, pdf: 0, isOverflow: false }
    ];
    for (let i = 0; i < hist.length; i++) {
      const c = hist[i] ?? 0;
      acc += c;
      pts.push({
        x: histBinEdge(i),
        cdf: acc / total,
        pdf: c / total,
        isOverflow: i === hist.length - 1
      });
    }
    return pts;
  }
  function renderLatencyView(container, res) {
    const unit = res.config.simMode ? "tick" : "cyc";
    const bm = res.baseline.metrics;
    const tm = res.treatment.metrics;
    const stages = [
      { key: "l2", label: "CPU L2 \u547D\u4E2D/\u7F3A\u5931\u67E5\u627E" },
      { key: "fabric", label: "\u7247\u4E0A Fabric \u4E0E\u6C47\u805A\u8F6C\u6362" },
      { key: "snoop", label: "\u4E00\u81F4\u6027\u70B9\uFF08CP\uFF09Snoop \u6392\u961F\u4E0E\u670D\u52A1" },
      { key: "slc", label: "\u7CFB\u7EDF\u7EA7\u7F13\u5B58\uFF08SLC\uFF09\u51C6\u5165\u4E0E\u6807\u7B7E/\u6570\u636E" },
      { key: "mcQueue", label: "\u5185\u5B58\u63A7\u5236\u5668\uFF08MC\uFF09Credit \u4E0E\u961F\u5217\u7B49\u5F85" },
      { key: "dram", label: "LPDDR Bank \u884C\u6FC0\u6D3B\u4E0E\u8BFB\u5199\u670D\u52A1" }
    ];
    const rowsHtml = stages.map((s) => {
      const bv = bm.stageLatency[s.key];
      const tv = tm.stageLatency[s.key];
      const diff = tv - bv;
      const shareB = bm.latMean > 0 ? bv / bm.latMean * 100 : 0;
      const shareT = tm.latMean > 0 ? tv / tm.latMean * 100 : 0;
      const cls = Math.abs(diff) < 0.05 ? "delta-flat" : diff < 0 ? "delta-good" : "delta-bad";
      return `<tr>
        <th scope="row">${s.label}</th>
        <td class="num">${bv.toFixed(2)} ${unit} (${shareB.toFixed(1)}%)</td>
        <td class="num">${tv.toFixed(2)} ${unit} (${shareT.toFixed(1)}%)</td>
        <td class="num"><span class="${cls}">${diff >= 0 ? "+" : ""}${diff.toFixed(2)} ${unit}</span></td>
      </tr>`;
    }).join("");
    const fmtP99 = (v, ov) => ov ? `\u2265${Math.round(v)}` : `${Math.round(v)}`;
    const ovNote = bm.histOverflowPct > 0 || tm.histOverflowPct > 0 ? ` \xB7 \u6EA2\u51FA\u6876(\u2265${HIST_OVERFLOW_EDGE} ${unit}) \u5360\u6BD4\uFF1ABase ${bm.histOverflowPct.toFixed(2)}% / Treat ${tm.histOverflowPct.toFixed(2)}%` : ` \xB7 64-bin \u5BBD\u5C3E\u5BF9\u6570\u5206\u6876\u8986\u76D6 0\u2013${HIST_OVERFLOW_EDGE}+ ${unit}\uFF08\u6EA2\u51FA 0%\uFF09`;
    container.innerHTML = `
    <div class="sim-panel">
      <div class="wf-header">
        <div>
          <h3>\u7AEF\u5230\u7AEF\u9700\u6C42\u8BBF\u5B58\u5EF6\u8FDF CDF \u66F2\u7EBF\u4E0E\u5BC6\u5EA6\u5206\u5E03\uFF08\u5BBD\u5C3E 64-bin \u76F4\u65B9\u56FE\uFF09</h3>
          <p class="panel-hint">\u6A2A\u8F74\u4E3A\u7AEF\u5230\u7AEF\u5EF6\u8FDF\uFF08\u8BF7\u6C42\u53D1\u51FA\u81F3\u5B8C\u6210\uFF0C${unit}\uFF09\uFF1B\u66F2\u7EBF\u8D8A\u9760\u5DE6\u8BF4\u660E\u5C3E\u5EF6\u8FDF\u8D8A\u4F4E\u3002\u865A\u7EBF Baseline \xB7 \u5B9E\u7EBF Treatment${ovNote}\u3002</p>
        </div>
        <div class="stage-quantiles">
          <span>P50 <strong>${Math.round(bm.latP50)}\u2192${Math.round(tm.latP50)}</strong></span>
          <span>P95 <strong>${Math.round(bm.latP95)}\u2192${Math.round(tm.latP95)}</strong></span>
          <span>P99 <strong>${fmtP99(bm.latP99, bm.latP99Overflow)}\u2192${fmtP99(tm.latP99, tm.latP99Overflow)}</strong></span>
          <span>RT P99 <strong>${Math.round(bm.rtLatP99)}\u2192${Math.round(tm.rtLatP99)}</strong></span>
        </div>
      </div>
      <div class="wf-canvas-wrap">
        <canvas id="lat-cdf-canvas" class="wf-canvas" width="880" height="310"></canvas>
      </div>
    </div>
    <div class="sim-panel">
      <h3>6 \u7EA7\u8BBF\u5B58\u8DEF\u5F84\u5E73\u5747\u8017\u65F6\u62C6\u89E3\u5BF9\u7167\uFF08\u5B9A\u4F4D\u74F6\u9888\u8F6C\u79FB\uFF09</h3>
      <div class="sim-table-wrap">
        <table class="sim-diff-table">
          <thead>
            <tr><th>\u6D41\u6C34\u9636\u6BB5</th><th class="num">Baseline\uFF08\u5360\u6BD4\uFF09</th><th class="num">Treatment\uFF08\u5360\u6BD4\uFF09</th><th class="num">\u53D8\u5316 Delta</th></tr>
          </thead>
          <tbody>
            ${rowsHtml}
            <tr class="total-row">
              <th scope="row">\u7AEF\u5230\u7AEF\u5747\u503C\u5408\u8BA1</th>
              <td class="num">${bm.latMean.toFixed(2)} ${unit} (100%)</td>
              <td class="num">${tm.latMean.toFixed(2)} ${unit} (100%)</td>
              <td class="num">${tm.latMean - bm.latMean >= 0 ? "+" : ""}${(tm.latMean - bm.latMean).toFixed(2)} ${unit}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>`;
    const canvas = container.querySelector("#lat-cdf-canvas");
    if (!canvas) return;
    drawCdfChart(canvas, bm.latencyHistogram, tm.latencyHistogram, unit);
  }
  function drawCdfChart(canvas, baseHist, treatHist, unit) {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const cssW = Math.max(520, canvas.parentElement?.clientWidth || 840);
    const cssH = 300;
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    canvas.style.width = `${cssW}px`;
    canvas.style.height = `${cssH}px`;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = "#fbfdfc";
    ctx.fillRect(0, 0, cssW, cssH);
    const bPts = buildCdfPoints(baseHist);
    const tPts = buildCdfPoints(treatHist);
    if (bPts.length < 2 || tPts.length < 2) return;
    const padL = 56;
    const padR = 24;
    const padT = 20;
    const padB = 34;
    const plotW = cssW - padL - padR;
    const plotH = cssH - padT - padB;
    let maxNonEmptyBin = 15;
    for (let i = baseHist.length - 1; i >= 0; i--) {
      if ((baseHist[i] ?? 0) > 0 || (treatHist[i] ?? 0) > 0) {
        maxNonEmptyBin = Math.max(maxNonEmptyBin, i);
        break;
      }
    }
    const maxX = Math.max(160, histBinEdge(maxNonEmptyBin));
    const useLogX = maxX > 320;
    const xOf = (x) => {
      const clamped = Math.min(maxX, Math.max(0, x));
      if (useLogX) {
        return padL + Math.log1p(clamped) / Math.log1p(maxX) * plotW;
      }
      return padL + clamped / maxX * plotW;
    };
    const yOf = (p) => padT + plotH - p * plotH;
    for (const pct of [0.25, 0.5, 0.75, 0.95, 0.99, 1]) {
      const y = yOf(pct);
      ctx.strokeStyle = pct === 0.5 || pct === 0.95 || pct === 0.99 ? "#c6dad1" : "#eaf0ed";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(cssW - padR, y);
      ctx.stroke();
      ctx.fillStyle = "#4b6159";
      ctx.font = "10.5px monospace";
      ctx.fillText(`P${Math.round(pct * 100)}`, 10, y + 3);
    }
    const ticks = useLogX ? [0, 8, 32, 100, 300, 1e3, 2500, HIST_OVERFLOW_EDGE].filter((v) => v <= maxX) : Array.from({ length: 9 }, (_, i) => Math.round(maxX / 8 * i));
    for (const x of ticks) {
      const px = xOf(x);
      ctx.strokeStyle = "#edf2ef";
      ctx.beginPath();
      ctx.moveTo(px, padT);
      ctx.lineTo(px, cssH - padB);
      ctx.stroke();
      ctx.fillStyle = "#4b6159";
      ctx.font = "10.5px monospace";
      const lbl = x >= HIST_OVERFLOW_EDGE ? `\u2265${x}` : `${x}`;
      ctx.fillText(lbl, px - 10, cssH - 12);
    }
    ctx.fillText(`\u5EF6\u8FDF (${unit}${useLogX ? ", \u5BF9\u6570\u8F74" : ""})`, cssW - 140, cssH - 12);
    const maxPdf = Math.max(0.05, ...bPts.map((p) => p.pdf), ...tPts.map((p) => p.pdf));
    for (let i = 1; i < tPts.length; i++) {
      const x0 = xOf(tPts[i - 1].x);
      const x1 = xOf(tPts[i].x);
      const bh = bPts[i].pdf / maxPdf * (plotH * 0.35);
      const th = tPts[i].pdf / maxPdf * (plotH * 0.35);
      ctx.fillStyle = "rgba(123, 143, 135, 0.20)";
      ctx.fillRect(x0, padT + plotH - bh, Math.max(1, x1 - x0 - 1), bh);
      ctx.fillStyle = "rgba(7, 96, 71, 0.22)";
      ctx.fillRect(x0, padT + plotH - th, Math.max(1, x1 - x0 - 1), th);
    }
    ctx.save();
    ctx.strokeStyle = "#6c7f77";
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    bPts.forEach((p, idx) => {
      const x = xOf(p.x);
      const y = yOf(p.cdf);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = "#076047";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    tPts.forEach((p, idx) => {
      const x = xOf(p.x);
      const y = yOf(p.cdf);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
  }

  // sim/ts/ui/sweep-view.ts
  var SWEEP_PARAMS = [
    { key: "mergeConvertLat", label: "\u65C1\u8DEF\u8F6C\u6362\u8017\u65F6 (cyc)", min: 1, max: 18, steps: 10 },
    { key: "mergeToCpHops", label: "\u6C47\u805A\u70B9\u2192CP \u8DF3\u6570 (hops)", min: 1, max: 14, steps: 10 },
    { key: "snoopOrdinaryLimit", label: "\u654F\u611F Snoop \u524D\u666E\u901A\u4E0A\u9650", min: 0, max: 10, steps: 11 },
    { key: "slcMissPoolSlots", label: "SLC \u7F3A\u5931\u6C60\u69FD\u6570", min: 2, max: 20, steps: 10 },
    { key: "slcRetrySlots", label: "SLC \u91CD\u8BD5\u69FD\u6570", min: 1, max: 12, steps: 12 },
    { key: "slcQuotaP", label: "SLC P-core \u914D\u989D\uFF08\u7B49\u6548\u8DEF\u6570\uFF09", min: 1, max: 8, steps: 8 },
    { key: "slcQuotaGPU", label: "SLC GPU \u914D\u989D\uFF08\u7B49\u6548\u8DEF\u6570\uFF09", min: 1, max: 8, steps: 8 },
    { key: "mcCritReadFreeMin", label: "\u5173\u952E\u8BFB\u5207\u8F6E\u5199\u7A7A\u4F4D\u4E0B\u9650", min: 0, max: 12, steps: 7 },
    { key: "mcRtReservedCredits", label: "MC RT \u9884\u7559 Credit", min: 0, max: 10, steps: 11 },
    { key: "dramTWtr", label: "DRAM \u5199\u8F6C\u8BFB\u7FFB\u8F6C (tWTR)", min: 2, max: 20, steps: 10 },
    { key: "sharedDataPct", label: "\u8DE8 cluster \u5171\u4EAB\u6BD4\u4F8B (%)", min: 5, max: 95, steps: 10 },
    { key: "writeRatioPct", label: "\u5199\u8BF7\u6C42\u6BD4\u4F8B (%)", min: 5, max: 85, steps: 9 },
    { key: "workingSetLines", label: "\u5DE5\u4F5C\u96C6\u5927\u5C0F (lines)", min: 64, max: 1024, steps: 9 },
    { key: "pageFilterEntries", label: "\u9875\u7EA7 Snoop Filter \u8868\u9879", min: 4, max: 128, steps: 9 }
  ];
  var SWEEP_METRICS = [
    { id: "latMean", label: "\u7AEF\u5230\u7AEF\u5747\u5EF6\u8FDF", unit: "cyc", lowerIsBetter: true, extract: (m) => m.latMean },
    { id: "latP99", label: "\u7AEF\u5230\u7AEF P99 \u5EF6\u8FDF", unit: "cyc", lowerIsBetter: true, extract: (m) => m.latP99 },
    { id: "rtLatP99", label: "RT P99 \u5EF6\u8FDF", unit: "cyc", lowerIsBetter: true, extract: (m) => m.rtLatP99 },
    { id: "stageFabric", label: "Fabric \u9636\u6BB5\u5EF6\u8FDF", unit: "cyc", lowerIsBetter: true, extract: (m) => m.stageLatency.fabric },
    { id: "stageSlc", label: "SLC \u9636\u6BB5\u5EF6\u8FDF", unit: "cyc", lowerIsBetter: true, extract: (m) => m.stageLatency.slc },
    { id: "effectiveIpc", label: "\u6709\u6548\u6574\u673A IPC", unit: "inst/cyc", lowerIsBetter: false, extract: (m) => m.effectiveIpc },
    { id: "dramBwGBps", label: "DRAM \u6709\u6548\u5E26\u5BBD", unit: "GB/s", lowerIsBetter: true, extract: (m) => m.dramBwGBps },
    { id: "energyPerReqNj", label: "\u5355\u4F4D\u9700\u6C42\u80FD\u8017\u4EE3\u7406", unit: "nJ/req", lowerIsBetter: true, extract: (m) => m.energyPerReqNj },
    {
      id: "slcHitRate",
      label: "SLC \u547D\u4E2D\u7387",
      unit: "%",
      lowerIsBetter: false,
      extract: (m) => m.ip.slcHits / Math.max(1, m.ip.slcHits + m.ip.slcMisses) * 100
    }
  ];
  function detectCrossovers(points, extract) {
    const crossings = [];
    for (let i = 1; i < points.length; i++) {
      const p0 = points[i - 1];
      const p1 = points[i];
      const b0 = extract(p0.baseline);
      const t0 = extract(p0.treatment);
      const b1 = extract(p1.baseline);
      const t1 = extract(p1.treatment);
      const d0 = t0 - b0;
      const d1 = t1 - b1;
      if (d0 < 0 && d1 > 0 || d0 > 0 && d1 < 0) {
        const frac = Math.abs(d0) / (Math.abs(d0) + Math.abs(d1));
        const x = p0.paramValue + frac * (p1.paramValue - p0.paramValue);
        const y = b0 + frac * (b1 - b0);
        crossings.push({ x, y });
      }
    }
    return crossings;
  }
  function buildLinearValues(min, max, steps) {
    const n = Math.max(3, Math.min(20, Math.floor(steps)));
    const out = [];
    for (let i = 0; i < n; i++) {
      const v = Math.round(min + i / (n - 1) * (max - min));
      if (out.length === 0 || out[out.length - 1] !== v) out.push(v);
    }
    return out;
  }
  var SweepView = class {
    selectedParamKey = "mergeConvertLat";
    selectedMetricId = "latMean";
    lastSweep = null;
    lastSweepConfig = null;
    lastSweepFingerprint = null;
    inflightFingerprint = null;
    activeRunGen = 0;
    mounted = false;
    syncParamBounds(container, curCfg) {
      const minIn = container.querySelector("#sw-min");
      const maxIn = container.querySelector("#sw-max");
      const fixedInput = curCfg.workloadId === SHARED_MC_WORKLOAD_ID;
      const traceInputParams = ["sharedDataPct", "writeRatioPct", "workingSetLines"];
      for (const key of traceInputParams) {
        const option = container.querySelector(`#sw-param option[value=${key}]`);
        if (option) option.disabled = fixedInput;
      }
      if (fixedInput && traceInputParams.includes(this.selectedParamKey)) {
        const first = SWEEP_PARAMS[0];
        this.selectedParamKey = first.key;
        container.querySelector("#sw-param").value = first.key;
        if (minIn) minIn.value = String(first.min);
        if (maxIn) maxIn.value = String(first.max);
        container.querySelector("#sw-steps").value = String(first.steps);
      }
      const bounds = getSweepParamBounds(this.selectedParamKey, curCfg);
      if (minIn && maxIn && bounds) {
        minIn.min = String(bounds.min);
        minIn.max = String(bounds.max);
        maxIn.min = String(bounds.min);
        maxIn.max = String(bounds.max);
      }
    }
    clearRenderedResult(container) {
      const tableWrap = container.querySelector("#sw-table-wrap");
      if (tableWrap) {
        if (typeof tableWrap.replaceChildren === "function") tableWrap.replaceChildren();
        else tableWrap.innerHTML = "";
      }
      const canvas = container.querySelector("#sw-canvas");
      if (canvas) {
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
      }
    }
    /**
     * Synchronizes SweepView with the current main-experiment config & stepping state.
     * Invalidates stale completed charts AND cancels acceptance of in-flight sweeps if main config changed.
     */
    syncMainConfig(container, curCfg, steppingCycle = null) {
      const curFp = sweepConfigFingerprint(curCfg);
      if (this.inflightFingerprint !== null && this.inflightFingerprint !== curFp) {
        this.activeRunGen++;
      }
      if (!this.mounted || !container) {
        if (this.lastSweepFingerprint !== null && this.lastSweepFingerprint !== curFp) {
          this.lastSweep = null;
          this.lastSweepConfig = null;
          this.lastSweepFingerprint = null;
        }
        return;
      }
      const winEl = container.querySelector("#sw-window-spec");
      if (winEl) winEl.textContent = formatSweepWindowSpec(curCfg, steppingCycle);
      this.syncParamBounds(container, curCfg);
      if (this.lastSweep !== null && this.lastSweepFingerprint !== curFp) {
        const prevCfg = this.lastSweepConfig;
        const oldCycles = this.lastSweep.maxCycles ?? prevCfg?.maxCycles ?? 0;
        const oldSeed = this.lastSweep.seed ?? prevCfg?.seed ?? 0;
        this.lastSweep = null;
        this.lastSweepConfig = null;
        this.lastSweepFingerprint = null;
        this.clearRenderedResult(container);
        const statusEl = container.querySelector("#sw-status");
        if (statusEl) {
          statusEl.textContent = `\u4E3B\u5B9E\u9A8C\u914D\u7F6E\u5DF2\u53D8\u66F4\uFF08\u65E7\u626B\u63CF\u5C5E\u4E8E ${oldCycles.toLocaleString()} ${prevCfg?.simMode ? "ticks" : "cycles"} \xB7 seed ${oldSeed}\uFF09\uFF0C\u5DF2\u6E05\u7A7A\u65E7\u626B\u63CF\u56FE\u8868\uFF1B\u70B9\u51FB\u300C\u5F00\u59CB\u53C2\u6570\u626B\u63CF\u300D\u6309\u5F53\u524D\u914D\u7F6E\u91CD\u65B0\u626B\u63CF\u3002`;
        }
      }
    }
    render(container, getConfig, runSweep, getSteppingCycle = () => null) {
      const curCfg = getConfig();
      const curStep = getSteppingCycle();
      if (!this.mounted) {
        this.mounted = true;
        const defaultOpt = SWEEP_PARAMS[0];
        container.innerHTML = `
        <div class="sim-panel">
          <div class="wf-header">
            <div>
              <h3>1D \u53C2\u6570\u7075\u654F\u5EA6\u4E0E\u6536\u76CA/\u9000\u5316\u62D0\u70B9\u626B\u63CF</h3>
              <p class="panel-hint">\u6CBF\u9009\u5B9A\u53C2\u6570\u626B\u9891\u8FD0\u884C Baseline \u4E0E\u5F53\u524D\u5DF2\u88C5\u914D\u4E13\u5229\u7EC4\u5408\uFF0C\u81EA\u52A8\u6807\u51FA\u4E24\u6761\u66F2\u7EBF\u4EA4\u53C9\u62D0\u70B9\uFF08\u9ED8\u8BA4\u4E25\u683C\u6CBF\u7528\u4E3B\u5B9E\u9A8C\u7A97\u53E3\u4E0E\u968F\u673A\u79CD\u5B50\uFF1B\u4E3B\u5B9E\u9A8C\u914D\u7F6E\u53D8\u66F4\u540E\u81EA\u52A8\u6E05\u7A7A\u8FC7\u671F\u626B\u63CF\u7ED3\u679C\uFF09\u3002</p>
              <p id="sw-window-spec" class="panel-hint">${formatSweepWindowSpec(curCfg, curStep)}</p>
            </div>
          </div>
          <div class="sweep-controls">
            <label>\u626B\u63CF\u53C2\u6570 (X \u8F74)
              <select id="sw-param">
                ${SWEEP_PARAMS.map((p) => `<option value="${String(p.key)}">${p.label}</option>`).join("")}
              </select>
            </label>
            <label>\u89C2\u6D4B\u6307\u6807 (Y \u8F74)
              <select id="sw-metric">
                ${SWEEP_METRICS.map((m) => `<option value="${m.id}">${m.label} (${curCfg.simMode ? m.unit.replace("cyc", "tick") : m.unit})</option>`).join("")}
              </select>
            </label>
            <label>\u6700\u5C0F <input id="sw-min" type="number" value="${defaultOpt.min}" class="mini-num"></label>
            <label>\u6700\u5927 <input id="sw-max" type="number" value="${defaultOpt.max}" class="mini-num"></label>
            <label>\u70B9\u6570 <input id="sw-steps" type="number" min="4" max="18" value="${defaultOpt.steps}" class="mini-num"></label>
            <button type="button" id="sw-run-btn" class="sim-btn sim-btn-primary">\u5F00\u59CB\u53C2\u6570\u626B\u63CF</button>
          </div>
          <div id="sw-status" class="sim-status">\u63D0\u793A\uFF1A\u5148\u5728\u5DE6\u4FA7\u52FE\u9009\u81F3\u5C11 1 \u9879\u4E13\u5229\uFF0C\u518D\u70B9\u51FB\u300C\u5F00\u59CB\u53C2\u6570\u626B\u63CF\u300D\u89C2\u5BDF\u62D0\u70B9\u66F2\u7EBF\u3002</div>
          <div class="wf-canvas-wrap">
            <canvas id="sw-canvas" class="wf-canvas" width="880" height="320"></canvas>
          </div>
          <div id="sw-table-wrap" class="sim-table-wrap"></div>
        </div>`;
        const paramSel = container.querySelector("#sw-param");
        const metricSel = container.querySelector("#sw-metric");
        const minIn = container.querySelector("#sw-min");
        const maxIn = container.querySelector("#sw-max");
        const stepsIn = container.querySelector("#sw-steps");
        const statusEl = container.querySelector("#sw-status");
        const runBtn = container.querySelector("#sw-run-btn");
        this.syncParamBounds(container, curCfg);
        paramSel.addEventListener("change", () => {
          this.selectedParamKey = paramSel.value;
          const opt = SWEEP_PARAMS.find((p) => p.key === this.selectedParamKey);
          const latestCfg = getConfig();
          this.syncParamBounds(container, latestCfg);
          if (opt) {
            const bounds = getSweepParamBounds(this.selectedParamKey, latestCfg);
            minIn.value = String(bounds ? Math.max(bounds.min, opt.min) : opt.min);
            maxIn.value = String(bounds ? Math.min(bounds.max, opt.max) : opt.max);
            stepsIn.value = String(opt.steps);
          }
        });
        metricSel.addEventListener("change", () => {
          this.selectedMetricId = metricSel.value;
          if (this.lastSweep) this.draw(container);
        });
        runBtn.addEventListener("click", async () => {
          const runCfg = getConfig();
          const runFp = sweepConfigFingerprint(runCfg);
          const stepAtStart = getSteppingCycle();
          const myGen = ++this.activeRunGen;
          this.inflightFingerprint = runFp;
          const winEl = container.querySelector("#sw-window-spec");
          if (winEl) winEl.textContent = formatSweepWindowSpec(runCfg, stepAtStart);
          this.syncParamBounds(container, runCfg);
          if (runCfg.featureBits.length === 0) {
            statusEl.textContent = "\u5F53\u524D\u672A\u542F\u7528\u4EFB\u4F55\u4E13\u5229\uFF0CBaseline \u4E0E Treatment \u66F2\u7EBF\u5C06\u91CD\u5408\uFF08\u4ECD\u53EF\u6267\u884C\u626B\u63CF\u4EE5\u89C2\u5BDF\u57FA\u7EBF\u7075\u654F\u5EA6\uFF09\u3002";
          }
          const rawValues = buildLinearValues(Number(minIn.value), Number(maxIn.value), Number(stepsIn.value));
          const norm = normalizeSweepValues(this.selectedParamKey, rawValues, runCfg);
          const values = norm.values;
          const clampNote = norm.clampedCount > 0 && norm.bounds ? ` \xB7 \u5DF2\u6309\u5185\u6838\u6709\u6548\u8303\u56F4 [${norm.bounds.min}, ${norm.bounds.max}] \u5F52\u4E00\u5316\u53BB\u91CD\u4E3A ${values.length} \u4E2A\u751F\u6548\u503C\uFF08${values.join(", ")}\uFF09` : "";
          runBtn.disabled = true;
          statusEl.textContent = `\u6B63\u5728\u540E\u53F0 Worker \u626B\u63CF ${values.length} \u4E2A\u53C2\u6570\u70B9\uFF08\u7A97\u53E3 ${runCfg.maxCycles.toLocaleString()} ${runCfg.simMode ? "ticks" : "cycles"} \xB7 seed ${runCfg.seed}\uFF09${clampNote}\u2026`;
          try {
            const sweepRes = await runSweep(this.selectedParamKey, values, (done, total) => {
              if (myGen !== this.activeRunGen) return;
              statusEl.textContent = `\u626B\u63CF\u8FDB\u5EA6\uFF1A${done} / ${total} \u70B9\uFF08\u7A97\u53E3 ${runCfg.maxCycles.toLocaleString()} ${runCfg.simMode ? "ticks" : "cycles"} \xB7 seed ${runCfg.seed}\uFF09\u2026`;
            });
            const latestCfg = getConfig();
            const latestFp = sweepConfigFingerprint(latestCfg);
            if (myGen !== this.activeRunGen || latestFp !== runFp) {
              this.lastSweep = null;
              this.lastSweepConfig = null;
              this.lastSweepFingerprint = null;
              this.clearRenderedResult(container);
              statusEl.textContent = `\u626B\u63CF\u671F\u95F4\u4E3B\u5B9E\u9A8C\u914D\u7F6E\u5DF2\u53D8\u66F4\uFF0C\u5DF2\u4E22\u5F03\u65E7\u914D\u7F6E\uFF08${runCfg.maxCycles.toLocaleString()} ${runCfg.simMode ? "ticks" : "cycles"} \xB7 seed ${runCfg.seed}\uFF09\u7684\u626B\u63CF\u7ED3\u679C\uFF0C\u8BF7\u6309\u5F53\u524D\u914D\u7F6E\u91CD\u65B0\u626B\u63CF\u3002`;
              return;
            }
            this.lastSweep = sweepRes;
            this.lastSweepConfig = runCfg;
            this.lastSweepFingerprint = runFp;
            const metric = SWEEP_METRICS.find((m) => m.id === this.selectedMetricId) ?? SWEEP_METRICS[0];
            const crosses = detectCrossovers(this.lastSweep.points, metric.extract);
            const crossMsg = this.lastSweep.points.length <= 1 ? " \xB7 \u5355\u70B9\u5BF9\u6BD4\uFF08\u672A\u6784\u6210\u591A\u70B9\u626B\u9891\u66F2\u7EBF\uFF09" : crosses.length > 0 ? ` \xB7 \u68C0\u6D4B\u5230 ${crosses.length} \u5904\u6536\u76CA/\u9000\u5316\u62D0\u70B9\uFF08\u2248 ${crosses.map((c) => c.x.toFixed(1)).join("\u3001")}\uFF09` : " \xB7 \u5F53\u524D\u533A\u95F4\u5185\u4E24\u6761\u66F2\u7EBF\u672A\u53D1\u751F\u4EA4\u53C9";
            const usedCycles = this.lastSweep.maxCycles ?? runCfg.maxCycles;
            const usedSeed = this.lastSweep.seed ?? runCfg.seed;
            const stepNow = getSteppingCycle();
            const stepNote = stepNow !== null ? stepNow > latestCfg.maxCycles ? ` \xB7 \u6CE8\uFF1A\u4E3B\u5B9E\u9A8C\u5355\u6B65\u5DF2\u8D85\u51FA\u76EE\u6807\u7A97\u53E3\uFF08${stepNow.toLocaleString()} > ${latestCfg.maxCycles.toLocaleString()} \u62CD\uFF09` : ` \xB7 \u6CE8\uFF1A\u4E3B\u5B9E\u9A8C\u5355\u6B65\u505C\u5728\u7B2C ${stepNow.toLocaleString()} / ${latestCfg.maxCycles.toLocaleString()} \u62CD` : "";
            let rtCreditNote = "";
            if (this.lastSweep.paramKey === "mcRtReservedCredits") {
              const masks = resolveAbBitMasks(runCfg);
              const baseHas17 = masks.baseBits.includes(17);
              const treatHas17 = masks.treatBits.includes(17);
              const tot = getEffectiveMcCreditSplit(runCfg, false).totalCredits;
              if (!baseHas17 && !treatHas17) {
                rtCreditNote = ` \xB7 \u6CE8\uFF1ABit 17 \u672A\u542F\u7528\uFF0C\u4E24\u4FA7\u5B9E\u9645\u751F\u6548\u5747\u4E3A RT 0 / \u5171\u4EAB ${tot}`;
              } else {
                rtCreditNote = ` \xB7 \u4EF2\u88C1\u5668\u81F3\u5C11\u4FDD\u7559 1 \u4E2A\u5171\u4EAB credit\uFF08\u603B ${tot}\uFF0C\u6709\u6548 RT \u4E0A\u9650 ${Math.max(0, tot - 1)}\uFF09`;
              }
            }
            statusEl.textContent = `\u626B\u63CF\u5B8C\u6210\uFF08${this.lastSweep.points.length} \u70B9 \xB7 \u5B9E\u6D4B\u7A97\u53E3 ${usedCycles.toLocaleString()} ${runCfg.simMode ? "ticks" : "cycles"} \xB7 seed ${usedSeed} \xB7 ${this.lastSweep.elapsedMs.toFixed(0)} ms\uFF09${crossMsg}${clampNote}${rtCreditNote}${stepNote}`;
            this.draw(container);
          } catch (err) {
            this.lastSweep = null;
            this.lastSweepConfig = null;
            this.lastSweepFingerprint = null;
            this.clearRenderedResult(container);
            statusEl.textContent = `\u626B\u63CF\u4E2D\u6B62\uFF08\u7ED3\u679C\u5DF2\u4E22\u5F03\uFF09\uFF1A${err instanceof Error ? err.message : String(err)}`;
          } finally {
            if (myGen === this.activeRunGen) {
              this.inflightFingerprint = null;
            }
            runBtn.disabled = false;
          }
        });
      } else {
        this.syncMainConfig(container, curCfg, curStep);
      }
      if (this.lastSweep) this.draw(container);
    }
    draw(container) {
      const res = this.lastSweep;
      const canvas = container.querySelector("#sw-canvas");
      const tableWrap = container.querySelector("#sw-table-wrap");
      if (!res || !canvas) return;
      const metric = SWEEP_METRICS.find((m) => m.id === this.selectedMetricId) ?? SWEEP_METRICS[0];
      const unit = this.lastSweepConfig?.simMode ? metric.unit.replace("cyc", "tick") : metric.unit;
      const paramMeta = SWEEP_PARAMS.find((p) => p.key === res.paramKey);
      const pts = res.points;
      if (pts.length === 0) {
        this.clearRenderedResult(container);
        return;
      }
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const cssW = Math.max(520, canvas.parentElement?.clientWidth || 840);
      const cssH = 310;
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      canvas.style.width = `${cssW}px`;
      canvas.style.height = `${cssH}px`;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.fillStyle = "#fbfdfc";
        ctx.fillRect(0, 0, cssW, cssH);
        const padL = 62;
        const padR = 26;
        const padT = 26;
        const padB = 38;
        const plotW = cssW - padL - padR;
        const plotH = cssH - padT - padB;
        const minX = pts[0].paramValue;
        const maxX = pts[pts.length - 1].paramValue;
        let minY = Infinity;
        let maxY = -Infinity;
        for (const p of pts) {
          const bv = metric.extract(p.baseline);
          const tv = metric.extract(p.treatment);
          if (bv < minY) minY = bv;
          if (tv < minY) minY = tv;
          if (bv > maxY) maxY = bv;
          if (tv > maxY) maxY = tv;
        }
        const ySpan = Math.max(1e-3, maxY - minY);
        minY = Math.max(0, minY - ySpan * 0.12);
        maxY = maxY + ySpan * 0.14;
        const xOf = (x) => pts.length === 1 ? padL + plotW * 0.5 : padL + (x - minX) / Math.max(1e-6, maxX - minX) * plotW;
        const yOf = (y) => padT + plotH - (y - minY) / Math.max(1e-6, maxY - minY) * plotH;
        for (let k = 0; k <= 4; k++) {
          const val = minY + k / 4 * (maxY - minY);
          const y = yOf(val);
          ctx.strokeStyle = "#e6efeb";
          ctx.beginPath();
          ctx.moveTo(padL, y);
          ctx.lineTo(cssW - padR, y);
          ctx.stroke();
          ctx.fillStyle = "#4b6159";
          ctx.font = "10.5px monospace";
          ctx.fillText(val.toFixed(1), 8, y + 3);
        }
        for (const p of pts) {
          const x = xOf(p.paramValue);
          ctx.fillStyle = "#4b6159";
          ctx.font = "10.5px monospace";
          ctx.fillText(String(p.paramValue), x - 8, cssH - 14);
        }
        ctx.fillStyle = "#162521";
        ctx.font = "600 11.5px system-ui, sans-serif";
        ctx.fillText(`${metric.label} (${unit})`, padL, 15);
        ctx.fillText(paramMeta?.label ?? String(res.paramKey), cssW - 180, cssH - 2);
        if (pts.length === 1) {
          const p = pts[0];
          const x = xOf(p.paramValue);
          const by = yOf(metric.extract(p.baseline));
          const ty = yOf(metric.extract(p.treatment));
          ctx.save();
          ctx.strokeStyle = "#70847c";
          ctx.lineWidth = 1.6;
          ctx.setLineDash([4, 3]);
          ctx.beginPath();
          ctx.moveTo(x, by);
          ctx.lineTo(x, ty);
          ctx.stroke();
          ctx.restore();
          ctx.fillStyle = "#70847c";
          ctx.beginPath();
          ctx.arc(x, by, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.font = "600 10.5px monospace";
          ctx.fillText(`Base ${metric.extract(p.baseline).toFixed(2)}`, x + 10, by + 3);
          ctx.fillStyle = "#076047";
          ctx.beginPath();
          ctx.arc(x, ty, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillText(
            `Treat ${metric.extract(p.treatment).toFixed(2)}`,
            x + 10,
            Math.abs(ty - by) < 14 ? ty + 17 : ty + 3
          );
        } else {
          ctx.save();
          ctx.strokeStyle = "#70847c";
          ctx.lineWidth = 2;
          ctx.setLineDash([5, 4]);
          ctx.beginPath();
          pts.forEach((p, idx) => {
            const x = xOf(p.paramValue);
            const y = yOf(metric.extract(p.baseline));
            if (idx === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          });
          ctx.stroke();
          ctx.restore();
          ctx.strokeStyle = "#076047";
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          pts.forEach((p, idx) => {
            const x = xOf(p.paramValue);
            const y = yOf(metric.extract(p.treatment));
            if (idx === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          });
          ctx.stroke();
          for (const p of pts) {
            const x = xOf(p.paramValue);
            ctx.fillStyle = "#076047";
            ctx.beginPath();
            ctx.arc(x, yOf(metric.extract(p.treatment)), 3.2, 0, Math.PI * 2);
            ctx.fill();
          }
          const crosses = detectCrossovers(pts, metric.extract);
          for (const c of crosses) {
            const cx = xOf(c.x);
            const cy = yOf(c.y);
            ctx.save();
            ctx.strokeStyle = "#b4372d";
            ctx.setLineDash([3, 2]);
            ctx.beginPath();
            ctx.moveTo(cx, padT);
            ctx.lineTo(cx, padT + plotH);
            ctx.stroke();
            ctx.restore();
            ctx.fillStyle = "#b4372d";
            ctx.beginPath();
            ctx.arc(cx, cy, 5.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.font = "700 11px monospace";
            ctx.fillText(`\u62D0\u70B9 \u2248 ${c.x.toFixed(1)}`, Math.min(cssW - 95, cx + 8), Math.max(padT + 14, cy - 8));
          }
        }
      }
      if (tableWrap) {
        const isRtCredSweep = res.paramKey === "mcRtReservedCredits";
        const masksForTable = this.lastSweepConfig ? resolveAbBitMasks(this.lastSweepConfig) : null;
        const baseHas17 = masksForTable ? masksForTable.baseBits.includes(17) : false;
        const treatHas17 = masksForTable ? masksForTable.treatBits.includes(17) : false;
        const rows = pts.map((p) => {
          const bv = metric.extract(p.baseline);
          const tv = metric.extract(p.treatment);
          const diff = tv - bv;
          const good = metric.lowerIsBetter ? diff < 0 : diff > 0;
          const cls = Math.abs(diff) < 1e-4 ? "delta-flat" : good ? "delta-good" : "delta-bad";
          let paramCell = `${p.paramValue}`;
          if (isRtCredSweep && this.lastSweepConfig) {
            const ptCfg = { ...this.lastSweepConfig, mcRtReservedCredits: p.paramValue };
            const bSplit = getEffectiveMcCreditSplit(ptCfg, baseHas17);
            const tSplit = getEffectiveMcCreditSplit(ptCfg, treatHas17);
            paramCell = `${p.paramValue} <span class="subdued">(Base RT ${bSplit.rtCap}/\u5171\u4EAB ${bSplit.sharedCap} \xB7 Treat RT ${tSplit.rtCap}/\u5171\u4EAB ${tSplit.sharedCap})</span>`;
          }
          return `<tr>
            <th scope="row" class="num">${paramCell}</th>
            <td class="num">${bv.toFixed(2)} ${unit}</td>
            <td class="num">${tv.toFixed(2)} ${unit}</td>
            <td class="num"><span class="${cls}">${diff >= 0 ? "+" : ""}${diff.toFixed(2)}</span></td>
          </tr>`;
        }).join("");
        const srcCycles = res.maxCycles ?? this.lastSweepConfig?.maxCycles ?? 0;
        const srcSeed = res.seed ?? this.lastSweepConfig?.seed ?? 0;
        const srcBits = this.lastSweepConfig ? this.lastSweepConfig.featureBits.join(",") : "";
        const caption = srcCycles > 0 ? `<p class="panel-hint" id="sw-result-origin">\u56FE\u8868\u6240\u5C5E\u5B9E\u9A8C\u914D\u7F6E\uFF1A${srcCycles.toLocaleString()} ${this.lastSweepConfig?.simMode ? "ticks" : "cycles"} \xB7 seed ${srcSeed}${srcBits ? ` \xB7 Treatment Bits [${srcBits}]` : ""}</p>` : "";
        const paramColHead = isRtCredSweep ? `${paramMeta?.label ?? String(res.paramKey)}\uFF08\u8BF7\u6C42\u503C \xB7 \u4E24\u4FA7\u751F\u6548 RT/\u5171\u4EAB\uFF09` : paramMeta?.label ?? String(res.paramKey);
        tableWrap.innerHTML = `${caption}<table class="sim-diff-table">
        <thead><tr><th class="num">${paramColHead}</th><th class="num">Baseline</th><th class="num">Treatment</th><th class="num">Delta</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>`;
      }
    }
  };

  // sim/ts/ui/topology-view.ts
  function esc(text) {
    return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
  }
  function fmtPct(num, den) {
    return den > 0 ? `${(num / den * 100).toFixed(1)}%` : "\u2014";
  }
  function heatStroke(util) {
    if (util >= 0.75) return "#b4372d";
    if (util >= 0.4) return "#b67217";
    return "#076047";
  }
  function renderTopologySvg(container, res, selectedIp, onSelectIp) {
    const tm = res.treatment.metrics;
    const ts = res.treatment.snapshot;
    const cfg = res.config;
    const unit = cfg.simMode ? "tick" : "cyc";
    const activeByIp = {
      "cpu-l2": [],
      "fabric-cp": [],
      slc: [],
      "mc-dram": [],
      "clpc-sched": []
    };
    const enabledSet = new Set(cfg.featureBits);
    for (const p of SIM_REGISTRY.patents) {
      if (enabledSet.has(p.bit)) activeByIp[p.ip].push(p.id);
    }
    const l2HitRate = fmtPct(tm.ip.l2Hits, tm.ip.l2Hits + tm.ip.l2Misses);
    const slcHitRate = fmtPct(tm.ip.slcHits, tm.ip.slcHits + tm.ip.slcMisses);
    const dramRowHr = fmtPct(tm.ip.mcRowHits, tm.ip.mcRowHits + tm.ip.mcRowConflicts);
    const l2Util = Math.min(1, ts.l2SkidDepth / Math.max(1, cfg.l2SkidSize));
    const fabUtil = Math.min(1, (ts.fabConvDepth + ts.snoopQDepth) / Math.max(1, cfg.mergeQueueDepth));
    const slcUtil = Math.min(
      1,
      ts.slcGroupCounts.reduce((a, b) => a + b, 0) / Math.max(1, cfg.slcSets * cfg.slcWays)
    );
    const mcUtil = Math.min(
      1,
      Math.max(tm.ip.mcReadQPeak / Math.max(1, cfg.mcReadQDepth), tm.ip.mcWriteQPeak / Math.max(1, cfg.mcWriteQDepth))
    );
    const badgeText = (ip) => {
      const list = activeByIp[ip];
      if (list.length === 0) return "\u57FA\u7EBF\u6A21\u5F0F";
      return `${list.length} \u9879\u4E13\u5229\u6FC0\u6D3B`;
    };
    const cls = (ip) => ip === selectedIp ? "topo-node is-selected" : "topo-node";
    const isP2b = (cfg.simMode ?? 0) !== 0;
    const cd = tm.clockDomains;
    const clpc = tm.clpc;
    const sched = tm.scheduler;
    const tempUtil = clpc ? Math.min(1, Math.max(0, (clpc.peakTempC - 40) / 55)) : 0;
    const cyclePillText = isP2b && cd ? `${cd.simTimeNs.toFixed(0)} ns \xB7 P ${cd.avgPFreqMHz.toFixed(0)} / E ${cd.avgEFreqMHz.toFixed(0)} / Fab ${cd.avgFabFreqMHz.toFixed(0)} / MC ${cd.avgMcFreqMHz.toFixed(0)} MHz` : `Cycle ${tm.totalCycles.toLocaleString()} \xB7 \u5728\u9014 ${ts.activeTx}`;
    container.innerHTML = `
  <div class="topo-header">
    <div>
      <h3>SoC \u8BBF\u5B58\u3001\u4E00\u81F4\u6027\u4E0E\u591A\u65F6\u949F\u57DF CLPC \u4EA4\u4E92\u62D3\u6251</h3>
      <p class="topo-sub">\u70B9\u51FB\u4EFB\u610F IP \u6A21\u5757\u4E0B\u94BB\u67E5\u770B\u5185\u90E8\u5FAE\u67B6\u6784\u72B6\u6001 \xB7 \u8FB9\u6846\u8272\u53CD\u6620\u961F\u5217/\u70ED\u538B\uFF08\u7EFF &lt; 40% \xB7 \u7425\u73C0 40\u201375% \xB7 \u7EA2 \u2265 75%\uFF09</p>
    </div>
    <span class="topo-cycle-pill">${esc(cyclePillText)}</span>
  </div>
  <svg class="topo-svg" viewBox="0 0 880 486" role="group" aria-label="Apple AP \u8BBF\u5B58\u3001\u4E00\u81F4\u6027\u4E0E CLPC \u4EFF\u771F\u62D3\u6251">
    <defs>
      <marker id="sim-arrow" viewBox="0 0 8 8" markerWidth="6" markerHeight="6" refX="7" refY="4" orient="auto">
        <path d="M0 0L8 4L0 8Z" fill="#5b7269"/>
      </marker>
      <marker id="sim-arrow-accent" viewBox="0 0 8 8" markerWidth="6" markerHeight="6" refX="7" refY="4" orient="auto">
        <path d="M0 0L8 4L0 8Z" fill="#076047"/>
      </marker>
    </defs>

    <!-- Links -->
    <g class="topo-links" fill="none" stroke="#6f877e" stroke-width="2">
      <path d="M125 96 L125 130 L300 130 L300 152" marker-end="url(#sim-arrow)"/>
      <path d="M335 96 L335 152" marker-end="url(#sim-arrow)"/>
      <path d="M555 96 L555 130 L420 130 L420 152" marker-end="url(#sim-arrow)"/>
      <path d="M755 96 L755 130 L450 130 L450 152" marker-end="url(#sim-arrow)"/>
      <path d="M445 198 L515 198" stroke="#076047" stroke-width="2.4" marker-end="url(#sim-arrow-accent)"/>
      <path d="M685 244 L685 272 L450 272 L450 288" marker-end="url(#sim-arrow)"/>
      <path d="M460 330 L520 330" stroke="#076047" stroke-width="2.4" marker-end="url(#sim-arrow-accent)"/>
      <path d="M240 398 L240 376" stroke="#205f9a" stroke-dasharray="4 3" marker-end="url(#sim-arrow)"/>
      <path d="M690 398 L690 376" stroke="#205f9a" stroke-dasharray="4 3" marker-end="url(#sim-arrow)"/>
    </g>

    <!-- Link telemetry labels -->
    <g class="topo-link-labels" font-size="11" fill="#3a5249">
      <text x="148" y="124">L2 \u7F3A\u5931 \u2192 Fabric (${tm.stageLatency.fabric.toFixed(1)} ${unit})</text>
      <text x="454" y="190">Snoop ${tm.ip.cpSnoopTotal} / \u8FC7\u6EE4 ${tm.ip.cpSnoopFiltered}</text>
      <text x="466" y="322">DRAM ${(isP2b && cd ? cd.dramPhysicalBwGBps : tm.dramBwGBps).toFixed(1)} GB/s</text>
    </g>

    <!-- Row 1: Clients -->
    <g class="${cls("cpu-l2")}" data-ip="cpu-l2" tabindex="0" role="button" aria-label="\u4E0B\u94BB CPU Cluster \u4E0E L2">
      <rect x="20" y="16" width="210" height="80" rx="10" stroke="${heatStroke(l2Util)}"/>
      <text x="32" y="37" class="topo-title">P-core cluster \xB7 ${isP2b && cd ? `${cd.avgPFreqMHz.toFixed(0)} MHz` : "L1/L2"}</text>
      <text x="32" y="55" class="topo-metric">L2 \u547D\u4E2D ${l2HitRate} \xB7 \u5747\u8017 ${tm.stageLatency.l2.toFixed(1)} ${unit}</text>
      <text x="32" y="72" class="topo-metric">${isP2b && sched ? `\u771F\u5B9E IPC ${sched.realIpcP.toFixed(2)} \xB7 \u505C\u987F ${sched.coreMemStallCycles}` : `\u5B8C\u6210 ${tm.pCompleted} \xB7 \u9884\u53D6 ${tm.ip.prefetchIssued}`}</text>
      <text x="32" y="88" class="topo-badge">${esc(badgeText("cpu-l2"))}</text>
    </g>

    <g class="${cls("cpu-l2")}" data-ip="cpu-l2" tabindex="0" role="button" aria-label="\u4E0B\u94BB E-core Cluster \u4E0E L2">
      <rect x="245" y="16" width="185" height="80" rx="10" stroke="${heatStroke(l2Util)}"/>
      <text x="257" y="37" class="topo-title">E-core cluster \xB7 ${isP2b && cd ? `${cd.avgEFreqMHz.toFixed(0)} MHz` : "L2"}</text>
      <text x="257" y="55" class="topo-metric">\u5B8C\u6210 ${tm.eCompleted} \xB7 \u5171\u4EAB\u56DE\u586B</text>
      <text x="257" y="72" class="topo-metric">${isP2b && sched ? `\u771F\u5B9E E-IPC ${sched.realIpcE.toFixed(2)}` : `\u6709\u6548\u6574\u673A IPC ${tm.effectiveIpc.toFixed(2)}`}</text>
      <text x="257" y="88" class="topo-badge">Skid \u505C\u987F ${tm.ip.l2SkidStalls}</text>
    </g>

    <g class="topo-node topo-passive">
      <rect x="445" y="16" width="205" height="80" rx="10" stroke="${tm.rtDeadlineMisses > 0 ? "#b4372d" : "#076047"}"/>
      <text x="457" y="37" class="topo-title">RT Display / ISP \u6D41</text>
      <text x="457" y="55" class="topo-metric">\u5B8C\u6210 ${tm.rtCompleted} \xB7 P99 ${tm.rtLatP99.toFixed(0)} ${unit}</text>
      <text x="457" y="72" class="topo-metric">\u8D85\u671F\u8FDD\u7EA6 ${tm.rtDeadlineMisses}\uFF08\u9650 ${cfg.rtDeadlineCycles} ${unit}\uFF09</text>
      <text x="457" y="88" class="topo-badge">\u5B9E\u65F6\u76F4\u8FDE Fabric</text>
    </g>

    <g class="topo-node topo-passive">
      <rect x="665" y="16" width="195" height="80" rx="10" stroke="#4b6159"/>
      <text x="677" y="37" class="topo-title">GPU / DMA \u6D41\u5F0F\u4EE3\u7406</text>
      <text x="677" y="55" class="topo-metric">\u5B8C\u6210 ${tm.gpuCompleted} \xB7 \u7A81\u53D1\u957F\u5EA6 ${cfg.burstLength}</text>
      <text x="677" y="72" class="topo-metric">SLC \u5360\u884C ${ts.slcGroupCounts[3]}</text>
      <text x="677" y="88" class="topo-badge">\u5E26\u5BBD\u4E0E\u914D\u989D\u7ADE\u4E89\u6E90</text>
    </g>

    <!-- Row 2: Fabric Merge & CP -->
    <g class="${cls("fabric-cp")}" data-ip="fabric-cp" tabindex="0" role="button" aria-label="\u4E0B\u94BB Fabric \u6C47\u805A\u8282\u70B9\u4E0E CP">
      <rect x="190" y="152" width="255" height="92" rx="10" stroke="${heatStroke(fabUtil)}"/>
      <text x="204" y="174" class="topo-title">\u6C47\u805A\u8282\u70B9\uFF08Merge Node\uFF09</text>
      <text x="204" y="193" class="topo-metric">Copy-Back ${tm.ip.fabCopybackTotal} \xB7 \u65C1\u8DEF\u8F6C\u56DE\u586B ${tm.ip.fabBypassConverted}</text>
      <text x="204" y="211" class="topo-metric">\u8F6C\u6362\u62E5\u585E ${tm.ip.fabConverterStalls} \xB7 \u4E0B\u884C\u6392\u961F ${tm.ip.fabDownlinkStalls}</text>
      <text x="204" y="231" class="topo-badge">${esc(badgeText("fabric-cp"))}</text>
    </g>

    <g class="${cls("fabric-cp")}" data-ip="fabric-cp" tabindex="0" role="button" aria-label="\u4E0B\u94BB\u4E00\u81F4\u6027\u70B9 CP \u4E0E\u76EE\u5F55">
      <rect x="515" y="152" width="345" height="92" rx="10" stroke="${heatStroke(fabUtil)}"/>
      <text x="529" y="174" class="topo-title">\u4E00\u81F4\u6027\u70B9\uFF08CP\uFF09\xB7 \u76EE\u5F55\u4E0E Snoop Filter</text>
      <text x="529" y="193" class="topo-metric">Snoop \u5747\u8017 ${tm.stageLatency.snoop.toFixed(1)} ${unit} \xB7 \u91CD\u6392 ${tm.ip.cpSnoopReordered}</text>
      <text x="529" y="211" class="topo-metric">\u8FC7\u6EE4 ${tm.ip.cpSnoopFiltered} \xB7 \u7ADE\u6001\u91CD\u8BD5 ${tm.ip.cpSnoopStateRetry} \xB7 \u7701\u8DEF ${tm.ip.cpDirWaySaved}</text>
      <text x="529" y="231" class="topo-badge">\u961F\u5217\u5F53\u524D\u6DF1\u5EA6 ${ts.snoopQDepth}</text>
    </g>

    <!-- Row 3: SLC & MC/LPDDR -->
    <g class="${cls("slc")}" data-ip="slc" tabindex="0" role="button" aria-label="\u4E0B\u94BB SLC \u7CFB\u7EDF\u7EA7\u7F13\u5B58">
      <rect x="20" y="288" width="440" height="88" rx="10" stroke="${heatStroke(slcUtil)}"/>
      <text x="34" y="310" class="topo-title">\u7CFB\u7EDF\u7EA7\u7F13\u5B58\uFF08SLC \xB7 ${cfg.slcSets}\xD7${cfg.slcWays}${isP2b && cd ? ` \xB7 ${cd.avgFabFreqMHz.toFixed(0)} MHz` : ""}\uFF09</text>
      <text x="34" y="329" class="topo-metric">\u547D\u4E2D\u7387 ${slcHitRate} \xB7 \u5747\u8017 ${tm.stageLatency.slc.toFixed(1)} ${unit} \xB7 \u8DE8\u7EC4\u9010\u51FA ${tm.ip.slcCrossEvicts}</text>
      <text x="34" y="347" class="topo-metric">\u5FEB\u8DEF\u5F84\u547D\u4E2D ${tm.ip.slcStagedFastHit} \xB7 \u5408\u5E76\u53D6\u6570 ${tm.ip.slcTagCoalesced} \xB7 \u5EF6\u8FDF\u7968 ${clpc?.slcLatBoostVotes ?? 0} \u7A97</text>
      <text x="34" y="365" class="topo-badge">${esc(badgeText("slc"))}</text>
    </g>

    <g class="${cls("mc-dram")}" data-ip="mc-dram" tabindex="0" role="button" aria-label="\u4E0B\u94BB MC \u4E0E LPDDR \u5185\u5B58\u63A7\u5236\u5668">
      <rect x="520" y="288" width="340" height="88" rx="10" stroke="${heatStroke(mcUtil)}"/>
      <text x="534" y="310" class="topo-title">MC &amp; ${cfg.dramBanks}-Bank LPDDR${isP2b && cd ? ` \xB7 ${cd.avgMcFreqMHz.toFixed(0)} MHz` : ""}</text>
      <text x="534" y="329" class="topo-metric">\u8BFB/\u5199 ${tm.ip.mcDramReads}/${tm.ip.mcDramWrites} \xB7 \u884C\u547D\u4E2D ${dramRowHr}</text>
      <text x="534" y="347" class="topo-metric">\u6392\u961F ${tm.stageLatency.mcQueue.toFixed(1)} + DRAM ${tm.stageLatency.dram.toFixed(1)} ${unit} \xB7 I/O CLPC ${clpc?.mcIoClpcVotes ?? 0}</text>
      <text x="534" y="365" class="topo-badge">${esc(badgeText("mc-dram"))}</text>
    </g>

    <!-- Row 4: Phase 2B CLPC / OS Scheduler / PMC Multi-Clock Control Plane -->
    <g class="${cls("clpc-sched")}" data-ip="clpc-sched" tabindex="0" role="button" aria-label="\u4E0B\u94BB CLPC\u3001\u5F02\u6784\u8C03\u5EA6\u4E0E PMC \u7535\u6E90\u57DF">
      <rect x="20" y="398" width="840" height="76" rx="10" stroke="${heatStroke(tempUtil)}"/>
      <text x="34" y="420" class="topo-title">CLPC \u95ED\u73AF\u6027\u80FD\u63A7\u5236 \xB7 OS \u5F02\u6784\u8C03\u5EA6\u5668 \xB7 PMC \u591A\u57DF\u7535\u6E90\u4EF2\u88C1\uFF084 \u72EC\u7ACB\u65F6\u949F\u57DF\uFF09</text>
      <text x="34" y="439" class="topo-metric">\u4EE3\u7406\u529F\u8017 ${clpc ? clpc.avgPowerMw.toFixed(0) : "\u2014"} mW\uFF08\u5CF0 ${clpc ? clpc.peakPowerMw.toFixed(0) : "\u2014"}\uFF09 \xB7 RC \u5CF0\u503C\u7ED3\u6E29 ${clpc ? clpc.peakTempC.toFixed(1) : "\u2014"} \xB0C \xB7 \u4F5C\u4E1A\u5B8C\u6210 ${sched?.jobsCompleted ?? 0}/${sched?.jobsArrived ?? 0} \xB7 \u8FC1\u79FB ${sched?.jobMigrations ?? 0}</text>
      <text x="34" y="458" class="topo-badge">${esc(badgeText("clpc-sched"))} \xB7 PMC \u6295\u7968 ACK ${tm.pmc?.voteAcks ?? 0} \xB7 OPP \u5207\u6362 ${tm.pmc?.oppTransitions ?? 0} \xB7 \u8DE8\u57DF\u62A4\u680F ${tm.pmc?.crossDomainClamps ?? 0}</text>
    </g>
  </svg>
  <div class="topo-ip-tabs" role="tablist" aria-label="\u9009\u62E9\u5355 IP \u5256\u9762">
    ${["cpu-l2", "fabric-cp", "slc", "mc-dram", "clpc-sched"].map(
      (ip) => `<button type="button" role="tab" class="ip-tab-btn${ip === selectedIp ? " is-active" : ""}" data-ip="${ip}" aria-selected="${String(ip === selectedIp)}">${esc(IP_GROUP_META[ip].title)}</button>`
    ).join("")}
  </div>`;
    const bindSelect = (el) => {
      const ip = el.getAttribute("data-ip");
      if (!ip) return;
      el.addEventListener("click", () => onSelectIp(ip));
      el.addEventListener("keydown", (ev) => {
        const kev = ev;
        if (kev.key === "Enter" || kev.key === " ") {
          kev.preventDefault();
          onSelectIp(ip);
        }
      });
    };
    container.querySelectorAll("[data-ip]").forEach(bindSelect);
  }

  // sim/ts/ui/trace-view.ts
  function formatClusterMask(mask) {
    const names = [];
    if ((mask & 1) !== 0) names.push("P0");
    if ((mask & 2) !== 0) names.push("P1");
    if ((mask & 4) !== 0) names.push("E0");
    return names.join("+") || "\u2014";
  }
  function renderJobGanttSection(res) {
    const tJobs = res.treatment.jobTraces ?? [];
    if (tJobs.length === 0) return "";
    const bById = new Map(
      (res.baseline.jobTraces ?? []).map((j) => [j.jobId, j])
    );
    const sample = tJobs.slice(-24);
    const maxTimeNs = Math.max(
      1,
      ...sample.map((j) => Math.max(j.tCompleteNs, j.deadlineNs, bById.get(j.jobId)?.tCompleteNs ?? 0))
    );
    const rows = sample.map((tj) => {
      const bj = bById.get(tj.jobId);
      const bar = (label, j, color) => {
        const spanNs = Math.max(0, j.tCompleteNs - j.tDispatchNs);
        const qLeft = j.tWakeupNs / maxTimeNs * 100;
        const qWidth = Math.max(0, j.tDispatchNs - j.tWakeupNs) / maxTimeNs * 100;
        const eLeft = j.tDispatchNs / maxTimeNs * 100;
        const eWidth = Math.max(0.01, spanNs) / maxTimeNs * 100;
        const dlMark = j.deadlineNs > 0 ? `<span class="trace-life-end" style="left:${Math.min(100, j.deadlineNs / maxTimeNs * 100).toFixed(1)}%" title="\u622A\u6B62\u7EBF ${formatNsTrimmed(j.deadlineNs)} ns"></span>` : "";
        const slack = j.deadlineNs > 0 ? `${formatNsTrimmed(j.deadlineNs - j.tCompleteNs, true)} ns` : "\u65E0\u671F\u9650";
        return `<div class="trace-life-row">
          <span class="trace-life-label">${label} \xB7 ${formatClusterMask(j.clusterMask)} \xB7 OPP ${j.startOpp}\u2192${j.endOpp} \xB7 ${formatNsTrimmed(spanNs)} ns \xB7 \u4F59\u91CF ${slack}</span>
          <div class="trace-life-track">
            ${qWidth > 0.2 ? `<span class="trace-bar-seg" style="left:${qLeft.toFixed(1)}%;width:${qWidth.toFixed(1)}%;background:#8b9b95" title="\u6392\u961F ${formatNsTrimmed(j.tWakeupNs)}\u2192${formatNsTrimmed(j.tDispatchNs)} ns"></span>` : ""}
            <span class="trace-bar-seg" style="left:${eLeft.toFixed(1)}%;width:${Math.max(1.2, eWidth).toFixed(1)}%;background:${color}" title="\u6267\u884C ${formatNsTrimmed(j.tDispatchNs)}\u2192${formatNsTrimmed(j.tCompleteNs)} ns (\u505C\u987F ${formatNsTrimmed(j.stallNs)} ns, \u8FC1\u79FB ${j.migrations}, \u80FD\u8017 ${j.energyNj.toFixed(1)} nJ)">${eWidth > 7 ? `#${j.jobId}` : ""}</span>
            ${dlMark}
          </div>
        </div>`;
      };
      return `<div class="job-gantt-pair">
        ${bj ? bar(`Base #${bj.jobId} (G${bj.groupId})`, bj, "#5f7a70") : ""}
        ${bar(`Treat #${tj.jobId} (G${tj.groupId})`, tj, "#076047")}
      </div>`;
    }).join("");
    return `<div class="sim-panel" id="tr-job-gantt">
    <div class="wf-header">
      <div>
        <h3>\u5DE5\u4F5C\u9879\u4E0E\u5E27\u751F\u547D\u5468\u671F\u7518\u7279\u56FE\uFF08\u6309 jobId \u4E25\u683C A/B \u914D\u5BF9 \xB7 \u6700\u8FD1 ${sample.length} / ${tJobs.length} \u7B14\uFF09</h3>
        <p class="panel-hint">\u7070\u6BB5=\u8C03\u5EA6\u6392\u961F\uFF08tWakeup\u2192tDispatch\uFF09\uFF0C\u7EFF\u6BB5=\u6267\u884C\u8DE8\u5EA6\uFF08tDispatch\u2192tComplete\uFF0C\u542B\u8BBF\u5B58\u505C\u987F\u4E0E\u8FC1\u79FB\uFF09\uFF0C\u7AD6\u7EBF=\u622A\u6B62\u7EBF\uFF08deadline\uFF09\u3002</p>
      </div>
    </div>
    ${rows}
  </div>`;
  }
  var CLIENT_NAMES = ["P-core", "E-core", "RT", "GPU", "P1-Island"];
  var OP_NAMES = ["READ", "WRITE", "PREFETCH", "WB"];
  var OUTCOME_NAMES = ["L2 Hit", "Copy-Back", "SLC Hit", "DRAM Miss", "Partial Merge", "Write Done", "MC \u5199\u961F\u5217\u8F6C\u53D1", "L1D Hit", "L1D \u7F3A\u5931\u5408\u5E76"];
  var STALL_LABELS = [
    [1 << 0, "L2-Skid"],
    [1 << 1, "Fab-Conv"],
    [1 << 2, "Fab-DL"],
    [1 << 3, "Snoop-Q"],
    [1 << 4, "SLC-Admit"],
    [1 << 5, "SLC-Retry"],
    [1 << 6, "MC-Cred"],
    [1 << 7, "MC-Q"],
    [1 << 8, "DRAM-Bank"],
    [1 << 9, "SLC-WB-Full"],
    [1 << 10, "Fab-Up"],
    [1 << 11, "SLC-Port"],
    [1 << 15, "L1D MSHR"],
    [1 << 16, "L1D \u7B49\u5F85 L2 \u63A5\u53D7"]
  ];
  function decodeStalls(mask) {
    if (mask === 0) return "\u2014";
    return STALL_LABELS.filter(([bit]) => (mask & bit) !== 0).map(([, name]) => name).join(", ");
  }
  function decodeHooks(lo, hi) {
    const names = [];
    for (let b = 0; b < 32; b++) {
      if ((lo & 1 << b) !== 0) {
        const p = PATENTS_BY_BIT.get(b);
        if (p) names.push(p.id);
      }
    }
    for (let b = 0; b < 32; b++) {
      if ((hi & 1 << b) !== 0) {
        const p = PATENTS_BY_BIT.get(b + 32);
        if (p) names.push(p.id);
      }
    }
    return names;
  }
  function renderLifecycleBar(label, tr, maxSpan, unit) {
    const t0 = tr.tIssue;
    const stages = [];
    if (tr.tL2Done > t0) {
      stages.push(["L2", t0, tr.tL2Done, "#166b73"]);
    }
    if (tr.tFabricIn > 0 && tr.tCpArrive > tr.tFabricIn) {
      stages.push(["Fabric \u4E0A\u884C", tr.tFabricIn, tr.tCpArrive, "#205f9a"]);
    }
    if (tr.tCpArrive > 0 && tr.tSnoopDone > tr.tCpArrive) {
      if (tr.tSnoopIssue > tr.tCpArrive && tr.tSnoopIssue < tr.tSnoopDone) {
        stages.push(["CP \u5230\u8FBE\u5230 snoop \u6388\u4E88", tr.tCpArrive, tr.tSnoopIssue, "#7d68b8"]);
        stages.push(["Snoop \u670D\u52A1", tr.tSnoopIssue, tr.tSnoopDone, "#564096"]);
      } else {
        stages.push(["CP Snoop", tr.tCpArrive, tr.tSnoopDone, "#6650a3"]);
      }
    }
    if (tr.tSlcDone > 0 && tr.tSnoopDone > 0 && tr.tSlcDone > tr.tSnoopDone) {
      stages.push(["SLC", tr.tSnoopDone, tr.tSlcDone, "#42834c"]);
    }
    if (tr.tMcEnq > 0 && tr.tDramStart > tr.tMcEnq) {
      stages.push(["MC \u6392\u961F", tr.tMcEnq, tr.tDramStart, "#b67217"]);
    } else if (tr.tMcEnq > 0 && tr.tDramStart === 0 && tr.tDramDone > tr.tMcEnq) {
      stages.push(["MC \u5199\u961F\u5217\u8F6C\u53D1", tr.tMcEnq, tr.tDramDone, "#b67217"]);
    }
    if (tr.tDramStart > 0 && tr.tDramDone > tr.tDramStart) {
      stages.push(["DRAM", tr.tDramStart, tr.tDramDone, "#a7443d"]);
    }
    const lastDownstream = Math.max(tr.tDramDone, tr.tSlcDone, tr.tSnoopDone, tr.tL2Done, t0);
    if (tr.tComplete > lastDownstream) {
      stages.push(["Fabric \u8FD4\u56DE", lastDownstream, tr.tComplete, "#3275a8"]);
    }
    const span = Math.max(1, maxSpan);
    const segs = stages.filter(([, a, b]) => b > a).map(([name, a, b, color]) => {
      const left = (a - t0) / span * 100;
      const width = (b - a) / span * 100;
      return `<span class="trace-bar-seg" style="left:${left.toFixed(1)}%;width:${Math.max(1.2, width).toFixed(1)}%;background:${color}" title="${name}: t${a}\u2192t${b} (${b - a} ${unit})">${width > 9 ? name : ""}</span>`;
    }).join("");
    const endPct = Math.min(100, tr.totalLat / span * 100);
    return `<div class="trace-life-row">
    <span class="trace-life-label">${label} (${tr.totalLat} ${unit} \xB7 ${OUTCOME_NAMES[tr.outcome] ?? "?"})</span>
    <div class="trace-life-track">
      ${segs}
      <span class="trace-life-end" style="left:${endPct.toFixed(1)}%" title="\u5B8C\u6210\u65F6\u523B t${tr.tComplete}"></span>
    </div>
  </div>`;
  }
  var TraceView = class {
    clientFilter = "all";
    opFilter = "all";
    condFilter = "all";
    sortMode = "slowest";
    searchQuery = "";
    // Collision-free index into res.treatment.traces (never relies on truncated 14-bit txId!)
    selectedTraceIdx = null;
    lastRes = null;
    mounted = false;
    render(container, res) {
      this.lastRes = res;
      if (!this.mounted) {
        this.mounted = true;
        container.innerHTML = `
        <div id="tr-job-gantt-wrap"></div>
        <div class="sim-panel">
          <div class="wf-header">
            <div>
              <h3>\u4E8B\u52A1\u7EA7 Trace \u8C03\u8BD5\u5668\uFF08\u6700\u8FD1 ${res.treatment.traces.length.toLocaleString()} \u6761\u5B8C\u6210\u4E8B\u52A1\uFF09</h3>
              <p class="panel-hint">\u6309\u5BA2\u6237\u7AEF\u3001\u64CD\u4F5C\u7C7B\u578B\u3001\u4E13\u5229\u89E6\u53D1\u6216\u9AD8\u5C3E\u5EF6\u8FDF\u8FC7\u6EE4\uFF1B\u70B9\u51FB\u4EFB\u610F\u884C\u67E5\u770B\u5355\u7B14\u4E8B\u52A1\u7684\u9010\u9636\u6BB5\u751F\u547D\u5468\u671F\u4E0E Baseline \u5BF9\u6BD4\u3002</p>
            </div>
          </div>
          <div class="trace-filters">
            <label>\u5BA2\u6237\u7AEF
              <select id="tr-client">
                <option value="all">\u5168\u90E8</option>
                <option value="0">P-core</option>
                <option value="4">P1 Island</option>
                <option value="1">E-core</option>
                <option value="2">RT Display/ISP</option>
                <option value="3">GPU/DMA</option>
              </select>
            </label>
            <label>\u64CD\u4F5C
              <select id="tr-op">
                <option value="all">\u5168\u90E8</option>
                <option value="0">READ</option>
                <option value="1">WRITE</option>
                <option value="2">PREFETCH</option>
                <option value="3">WB</option>
              </select>
            </label>
            <label>\u6761\u4EF6
              <select id="tr-cond">
                <option value="all">\u5168\u90E8</option>
                <option value="hook">\u4EC5\u89E6\u53D1\u4E13\u5229 Hook</option>
                <option value="p95">\u4EC5\u9AD8\u5C3E\u5EF6\u8FDF (\u2265 P95)</option>
                <option value="stall">\u4EC5\u53D1\u751F\u961F\u5217\u505C\u987F</option>
              </select>
            </label>
            <label>\u6392\u5E8F
              <select id="tr-sort">
                <option value="slowest" selected>\u6309\u603B\u5EF6\u8FDF\u964D\u5E8F</option>
                <option value="recent">\u6309\u5B8C\u6210\u987A\u5E8F\uFF08\u6700\u65B0\u4F18\u5148\uFF09</option>
              </select>
            </label>
            <label>\u5730\u5740/ID
              <input id="tr-search" type="search" placeholder="\u5982 0x1a0\u3001J16385:m0 \u6216 txId" class="seed-input">
            </label>
          </div>
          <div id="tr-detail" class="trace-detail-box" hidden></div>
          <div id="tr-count" class="panel-hint"></div>
          <div class="sim-table-wrap trace-table-scroll">
            <table class="sim-diff-table">
              <thead>
                <tr>
                  <th>TxID</th><th>\u5BA2\u6237\u7AEF</th><th>\u64CD\u4F5C</th><th>\u7269\u7406\u5730\u5740</th><th>\u7ED3\u679C</th>
                  <th class="num">\u53D1\u51FA\u2192\u5B8C\u6210</th><th class="num">\u603B\u5EF6\u8FDF</th><th>\u505C\u987F\u6E90</th><th>\u89E6\u53D1\u4E13\u5229</th>
                </tr>
              </thead>
              <tbody id="tr-tbody"></tbody>
            </table>
          </div>
        </div>`;
        container.querySelector("#tr-client").addEventListener("change", (ev) => {
          this.clientFilter = ev.target.value;
          this.updateTable(container);
        });
        container.querySelector("#tr-op").addEventListener("change", (ev) => {
          this.opFilter = ev.target.value;
          this.updateTable(container);
        });
        container.querySelector("#tr-cond").addEventListener("change", (ev) => {
          this.condFilter = ev.target.value;
          this.updateTable(container);
        });
        container.querySelector("#tr-sort").addEventListener("change", (ev) => {
          this.sortMode = ev.target.value;
          this.updateTable(container);
        });
        container.querySelector("#tr-search").addEventListener("input", (ev) => {
          this.searchQuery = ev.target.value.trim().toLowerCase();
          this.updateTable(container);
        });
        container.querySelector("#tr-tbody").addEventListener("click", (ev) => {
          const tr = ev.target.closest("tr[data-trace-idx]");
          if (!tr) return;
          const idx = Number(tr.getAttribute("data-trace-idx"));
          if (!Number.isInteger(idx) || idx < 0) return;
          this.selectedTraceIdx = idx;
          const rows = container.querySelectorAll("#tr-tbody tr[data-trace-idx]");
          rows.forEach((row) => {
            row.classList.toggle("is-selected", Number(row.getAttribute("data-trace-idx")) === idx);
          });
          this.updateDetail(container);
        });
      }
      const ganttWrap = container.querySelector("#tr-job-gantt-wrap");
      if (ganttWrap) {
        ganttWrap.innerHTML = renderJobGanttSection(res);
      }
      this.updateTable(container);
    }
    updateTable(container) {
      const res = this.lastRes;
      if (!res) return;
      const tbody = container.querySelector("#tr-tbody");
      const countEl = container.querySelector("#tr-count");
      if (!tbody || !countEl) return;
      const p95 = res.treatment.metrics.latP95;
      let list = res.treatment.traces.map((trace, traceIdx) => ({ trace, traceIdx })).filter(({ trace: t }) => {
        if (this.clientFilter !== "all" && String(t.clientId) !== this.clientFilter) return false;
        if (this.opFilter !== "all" && String(t.op) !== this.opFilter) return false;
        if (this.condFilter === "hook" && t.hookMaskLo === 0 && t.hookMaskHi === 0) return false;
        if (this.condFilter === "p95" && t.totalLat < p95) return false;
        if (this.condFilter === "stall" && t.stallMask === 0) return false;
        if (this.searchQuery) {
          const hex = `0x${t.addr.toString(16)}`;
          const jt = getTraceJobTag(t);
          const jobTag = jt ? `j${jt.jobId}:m${jt.memSeq}` : "";
          if (!hex.includes(this.searchQuery) && !String(t.txId).includes(this.searchQuery) && !jobTag.includes(this.searchQuery)) {
            return false;
          }
        }
        return true;
      });
      if (this.sortMode === "slowest") {
        list = [...list].sort((a, b) => b.trace.totalLat - a.trace.totalLat || a.traceIdx - b.traceIdx);
      } else {
        list = [...list].reverse();
      }
      const visible = list.slice(0, 80);
      countEl.textContent = `\u5339\u914D ${list.length.toLocaleString()} \u6761\u4E8B\u52A1\uFF08\u5C55\u793A\u524D ${visible.length} \u6761 \xB7 \u70B9\u51FB\u884C\u5C55\u5F00\u9010\u9636\u6BB5\u5256\u6790\uFF09`;
      if (visible.length > 0 && (this.selectedTraceIdx === null || !visible.some((x) => x.traceIdx === this.selectedTraceIdx))) {
        this.selectedTraceIdx = visible[0].traceIdx;
      } else if (visible.length === 0) {
        this.selectedTraceIdx = null;
      }
      tbody.innerHTML = visible.map(({ trace: t, traceIdx }) => {
        const hooks = decodeHooks(t.hookMaskLo, t.hookMaskHi);
        const selCls = traceIdx === this.selectedTraceIdx ? " is-selected" : "";
        const jobTag = getTraceJobTag(t);
        const idLabel = jobTag ? `J${jobTag.jobId}:m${jobTag.memSeq}` : isInternalTxId(t.txId) ? `INT#${(t.txId >>> 0) - 2147483648}` : `#${t.txId}`;
        return `<tr class="trace-row${selCls}" data-trace-idx="${traceIdx}" data-txid="${t.txId}">
          <td class="num" title="row=${traceIdx}, txId=${t.txId}">${idLabel}</td>
          <td>${CLIENT_NAMES[t.clientId] ?? t.clientId}</td>
          <td>${OP_NAMES[t.op] ?? t.op}</td>
          <td class="num"><code>0x${t.addr.toString(16)}</code></td>
          <td>${OUTCOME_NAMES[t.outcome] ?? t.outcome}</td>
          <td class="num">t${t.tIssue}\u2192t${t.tComplete}</td>
          <td class="num"><strong>${t.totalLat}</strong> ${res.config.simMode ? "tick" : "cyc"}</td>
          <td>${decodeStalls(t.stallMask)}</td>
          <td>${hooks.length > 0 ? hooks.map((h) => `<code>${h}</code>`).join(" ") : "\u2014"}</td>
        </tr>`;
      }).join("");
      this.updateDetail(container);
    }
    updateDetail(container) {
      const res = this.lastRes;
      const detailEl = container.querySelector("#tr-detail");
      if (!res || !detailEl || this.selectedTraceIdx === null) {
        if (detailEl) detailEl.hidden = true;
        return;
      }
      const treatTx = res.treatment.traces[this.selectedTraceIdx];
      if (!treatTx) {
        detailEl.hidden = true;
        return;
      }
      const paired = findBaselinePairedTrace(treatTx, res.baseline.traces);
      const baseTx = paired.match;
      const maxSpan = Math.max(treatTx.totalLat, baseTx?.totalLat ?? 0, 1);
      const hooks = decodeHooks(treatTx.hookMaskLo, treatTx.hookMaskHi);
      const jobTag = getTraceJobTag(treatTx);
      const headId = jobTag ? `\u4F5C\u4E1A\u8BBF\u5B58 J${jobTag.jobId}:m${jobTag.memSeq} (txId=#${treatTx.txId})` : isInternalTxId(treatTx.txId) ? `\u5185\u90E8\u4E8B\u52A1 #${treatTx.txId}` : `\u4E8B\u52A1 #${treatTx.txId}`;
      detailEl.hidden = false;
      detailEl.innerHTML = `
      <div class="trace-detail-head">
        <strong>${headId} \xB7 ${CLIENT_NAMES[treatTx.clientId]} ${OP_NAMES[treatTx.op]} @ <code>0x${treatTx.addr.toString(16)}</code></strong>
        <span>\u5B57\u63A9\u7801 <code>0b${treatTx.wordMask.toString(2).padStart(4, "0")}</code> \xB7 \u505C\u987F\uFF1A${decodeStalls(treatTx.stallMask)} \xB7 \u4E13\u5229\uFF1A${hooks.join("\u3001") || "\u65E0"}</span>
      </div>
      ${baseTx ? renderLifecycleBar(paired.label, baseTx, maxSpan, res.config.simMode ? "tick" : "cyc") : `<p class="subdued">${paired.unpairedReason}</p>`}
      ${renderLifecycleBar("Treatment \u5F53\u524D\u4E8B\u52A1", treatTx, maxSpan, res.config.simMode ? "tick" : "cyc")}
      <div class="trace-timestamps">
        <span>Issue t${treatTx.tIssue}</span>
        <span>L2 t${treatTx.tL2Done}</span>
        <span>Fabric t${treatTx.tFabricIn}</span>
        <span>Snoop t${treatTx.tSnoopDone}</span>
        <span>SLC t${treatTx.tSlcDone}</span>
        <span>MC \u5165\u961F t${treatTx.tMcEnq}</span>
        <span>DRAM \u542F\u52A8 t${treatTx.tDramStart}</span>
        <span>\u5B8C\u6210 t${treatTx.tComplete}</span>
      </div>`;
    }
  };

  // sim/ts/ui/waveform-view.ts
  var TRACKS = [
    { key: "ipc", title: "\u4F30\u7B97 IPC", unit: "inst/cyc", digits: 2, color: "#076047" },
    { key: "meanLat", title: "\u7A97\u53E3\u5747\u5EF6\u8FDF", unit: "cyc", digits: 1, color: "#205f9a" },
    { key: "slcHitRate", title: "SLC \u547D\u4E2D\u7387", unit: "%", scale: 100, digits: 1, color: "#42834c" },
    { key: "dramBwGBps", title: "DRAM \u5E26\u5BBD(1.6G)", unit: "GB/s", digits: 1, color: "#9a426a" },
    { key: "mcWrQUtil", title: "MC \u5199\u961F\u5217\u6C34\u4F4D", unit: "%", scale: 100, digits: 0, color: "#b67217" },
    { key: "powerProxyW", title: "\u80FD\u8017\u4EE3\u7406(1.6G)", unit: "W", digits: 2, color: "#a7443d" }
  ];
  var WaveformView = class {
    zoomStart = 0;
    // normalized [0, 1]
    zoomEnd = 1;
    hoverNorm = null;
    dragging = false;
    dragOriginX = 0;
    dragStart0 = 0;
    dragEnd0 = 1;
    lastRes = null;
    canvas = null;
    readoutEl = null;
    render(container, res) {
      this.lastRes = res;
      if (!this.canvas || !container.contains(this.canvas)) {
        container.innerHTML = `
        <div class="wf-header">
          <div>
            <h3>\u591A\u8F68\u540C\u6B65\u65F6\u95F4\u8F74\u6CE2\u5F62\uFF08Baseline \u865A\u7EBF vs Treatment \u5B9E\u7EBF\uFF09</h3>
            <p class="panel-hint">\u6EDA\u8F6E\u7F29\u653E\u65F6\u95F4\u7A97 \xB7 \u62D6\u62FD\u5E73\u79FB \xB7 \u60AC\u505C\u5341\u5B57\u5149\u6807\u540C\u6B65\u8BFB\u6570\uFF08\u91C7\u6837\u7A97 ${res.config.sampleInterval} ${res.config.simMode ? "ticks" : "cycles"}\uFF09</p>
          </div>
          <div class="wf-controls">
            <button type="button" class="sim-btn" id="wf-zoom-in">\u653E\u5927</button>
            <button type="button" class="sim-btn" id="wf-zoom-out">\u7F29\u5C0F</button>
            <button type="button" class="sim-btn" id="wf-zoom-reset">\u5168\u7A97\u53E3</button>
          </div>
        </div>
        <div id="wf-readout" class="wf-readout">\u79FB\u52A8\u9F20\u6807\u81F3\u6CE2\u5F62\u533A\u57DF\u67E5\u770B\u9010\u7A97 Baseline / Treatment \u6570\u503C</div>
        <div class="wf-canvas-wrap">
          <canvas id="wf-canvas" class="wf-canvas" width="900" height="540"></canvas>
        </div>`;
        this.canvas = container.querySelector("#wf-canvas");
        this.readoutEl = container.querySelector("#wf-readout");
        container.querySelector("#wf-zoom-in")?.addEventListener("click", () => this.zoomBy(0.65, 0.5));
        container.querySelector("#wf-zoom-out")?.addEventListener("click", () => this.zoomBy(1.5, 0.5));
        container.querySelector("#wf-zoom-reset")?.addEventListener("click", () => {
          this.zoomStart = 0;
          this.zoomEnd = 1;
          this.draw();
        });
        this.canvas.addEventListener(
          "wheel",
          (ev) => {
            ev.preventDefault();
            const rect = this.canvas.getBoundingClientRect();
            const relX = Math.max(0, Math.min(1, (ev.clientX - rect.left - 110) / Math.max(1, rect.width - 130)));
            this.zoomBy(ev.deltaY < 0 ? 0.75 : 1.35, relX);
          },
          { passive: false }
        );
        this.canvas.addEventListener("mousedown", (ev) => {
          this.dragging = true;
          this.dragOriginX = ev.clientX;
          this.dragStart0 = this.zoomStart;
          this.dragEnd0 = this.zoomEnd;
        });
        window.addEventListener("mouseup", () => {
          this.dragging = false;
        });
        this.canvas.addEventListener("mousemove", (ev) => {
          const rect = this.canvas.getBoundingClientRect();
          const plotW = Math.max(1, rect.width - 130);
          if (this.dragging) {
            const span = this.dragEnd0 - this.dragStart0;
            const dxNorm = (ev.clientX - this.dragOriginX) / plotW * span;
            let ns = this.dragStart0 - dxNorm;
            let ne = this.dragEnd0 - dxNorm;
            if (ns < 0) {
              ne -= ns;
              ns = 0;
            }
            if (ne > 1) {
              ns -= ne - 1;
              ne = 1;
            }
            this.zoomStart = Math.max(0, ns);
            this.zoomEnd = Math.min(1, ne);
            this.draw();
            return;
          }
          const rel = (ev.clientX - rect.left - 110) / plotW;
          this.hoverNorm = rel >= 0 && rel <= 1 ? rel : null;
          this.draw();
        });
        this.canvas.addEventListener("mouseleave", () => {
          this.hoverNorm = null;
          this.draw();
        });
      }
      this.draw();
    }
    zoomBy(factor, anchorRel) {
      const span = this.zoomEnd - this.zoomStart;
      const anchor = this.zoomStart + span * anchorRel;
      const newSpan = Math.max(0.05, Math.min(1, span * factor));
      let ns = anchor - newSpan * anchorRel;
      let ne = ns + newSpan;
      if (ns < 0) {
        ne -= ns;
        ns = 0;
      }
      if (ne > 1) {
        ns -= ne - 1;
        ne = 1;
      }
      this.zoomStart = Math.max(0, ns);
      this.zoomEnd = Math.min(1, ne);
      this.draw();
    }
    draw() {
      const canvas = this.canvas;
      const res = this.lastRes;
      if (!canvas || !res) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const cssW = Math.max(540, canvas.parentElement?.clientWidth || 860);
      const cssH = 540;
      if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
        canvas.width = Math.round(cssW * dpr);
        canvas.height = Math.round(cssH * dpr);
        canvas.style.width = `${cssW}px`;
        canvas.style.height = `${cssH}px`;
      }
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssW, cssH);
      ctx.fillStyle = "#fbfdfc";
      ctx.fillRect(0, 0, cssW, cssH);
      const bRows = res.baseline.timeseries;
      const tRows = res.treatment.timeseries;
      const count = Math.min(bRows.length, tRows.length);
      if (count < 2) {
        ctx.fillStyle = "#4b6159";
        ctx.font = "13px system-ui, sans-serif";
        ctx.fillText("\u91C7\u6837\u70B9\u4E0D\u8DB3\uFF08\u8BF7\u8FD0\u884C\u81F3\u5C11 2 \u4E2A\u91C7\u6837\u7A97\u53E3\u4EE5\u4E0A\u5468\u671F\uFF09\u3002", 24, 40);
        return;
      }
      const idxStart = Math.max(0, Math.floor(this.zoomStart * (count - 1)));
      const idxEnd = Math.min(count - 1, Math.max(idxStart + 1, Math.ceil(this.zoomEnd * (count - 1))));
      const visCount = idxEnd - idxStart + 1;
      const padLeft = 110;
      const padRight = 20;
      const padTop = 14;
      const padBottom = 26;
      const plotW = cssW - padLeft - padRight;
      const trackH = (cssH - padTop - padBottom) / TRACKS.length;
      const xOf = (i) => padLeft + (i - idxStart) / Math.max(1, visCount - 1) * plotW;
      for (let ti = 0; ti < TRACKS.length; ti++) {
        const tr = TRACKS[ti];
        const top = padTop + ti * trackH;
        const innerTop = top + 12;
        const innerH = trackH - 22;
        const scale = tr.scale ?? 1;
        let maxVal = 1e-3;
        for (let i = idxStart; i <= idxEnd; i++) {
          const bv = bRows[i][tr.key] * scale;
          const tv = tRows[i][tr.key] * scale;
          if (bv > maxVal) maxVal = bv;
          if (tv > maxVal) maxVal = tv;
        }
        maxVal *= 1.12;
        ctx.strokeStyle = "#dce6e1";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(padLeft, top + trackH - 4);
        ctx.lineTo(cssW - padRight, top + trackH - 4);
        ctx.stroke();
        ctx.fillStyle = "#162521";
        ctx.font = "600 11.5px system-ui, sans-serif";
        ctx.fillText(tr.title, 10, innerTop + 12);
        ctx.fillStyle = "#5c736a";
        ctx.font = "10.5px monospace";
        ctx.fillText(`max ${maxVal.toFixed(tr.digits)} ${res.config.simMode ? tr.unit.replace("cyc", "tick") : tr.unit}`, 10, innerTop + 26);
        const yOf = (val) => innerTop + innerH - val / maxVal * innerH;
        ctx.save();
        ctx.strokeStyle = "#7b8f87";
        ctx.lineWidth = 1.4;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        for (let i = idxStart; i <= idxEnd; i++) {
          const x = xOf(i);
          const y = yOf(bRows[i][tr.key] * scale);
          if (i === idxStart) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.restore();
        ctx.strokeStyle = tr.color;
        ctx.lineWidth = 1.9;
        ctx.beginPath();
        for (let i = idxStart; i <= idxEnd; i++) {
          const x = xOf(i);
          const y = yOf(tRows[i][tr.key] * scale);
          if (i === idxStart) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.fillStyle = "#4b6159";
      ctx.font = "11px monospace";
      const tickCount = 6;
      for (let k = 0; k <= tickCount; k++) {
        const idx = Math.round(idxStart + k / tickCount * (idxEnd - idxStart));
        const x = xOf(idx);
        const cyc = Math.round(tRows[idx].cycle);
        ctx.fillText(`t${cyc}`, Math.max(padLeft, Math.min(cssW - 46, x - 14)), cssH - 8);
      }
      if (this.hoverNorm !== null) {
        const hoverIdx = Math.round(idxStart + this.hoverNorm * (idxEnd - idxStart));
        const hx = xOf(hoverIdx);
        ctx.save();
        ctx.strokeStyle = "#076047";
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(hx, padTop);
        ctx.lineTo(hx, cssH - padBottom);
        ctx.stroke();
        ctx.restore();
        if (this.readoutEl) {
          const br = bRows[hoverIdx];
          const trRow = tRows[hoverIdx];
          const parts = TRACKS.map((t) => {
            const sc = t.scale ?? 1;
            const bv = (br[t.key] * sc).toFixed(t.digits);
            const tv = (trRow[t.key] * sc).toFixed(t.digits);
            return `<span><strong>${t.title}</strong> ${bv}\u2192${tv}${res.config.simMode ? t.unit.replace("cyc", "tick") : t.unit}</span>`;
          }).join("");
          this.readoutEl.innerHTML = `<span class="wf-cyc-tag">${res.config.simMode ? "Tick" : "Cycle"} ${Math.round(trRow.cycle)}</span>${parts}`;
        }
      }
    }
  };

  // sim/ts/ui/app.ts
  var PARAM_SPECS = [
    { key: "l2NearLat", label: "L2 \u8FD1\u7EC4\u5EF6\u8FDF (cyc)", min: 1, max: 16, group: "cpu" },
    { key: "l2FarLat", label: "L2 \u8FDC\u7EC4\u5EF6\u8FDF (cyc)", min: 2, max: 24, group: "cpu" },
    { key: "l2SkidSize", label: "L2 Skid Buffer \u6DF1\u5EA6", min: 1, max: 16, group: "cpu" },
    { key: "prefetchDegree", label: "\u4E3B\u9884\u53D6\u53D1\u5C04\u5EA6\u6570", min: 0, max: 6, group: "cpu" },
    { key: "prefetchDenyThresh", label: "\u9884\u53D6\u9650\u5236\u8868\u95E8\u69DB", min: 1, max: 8, group: "cpu" },
    { key: "mergeToCpHops", label: "\u6C47\u805A\u70B9\u2192CP \u8DF3\u6570 (hops)", min: 1, max: 16, group: "fabric" },
    { key: "mergeConvertLat", label: "\u65C1\u8DEF\u8F6C\u6362\u8017\u65F6 (cyc)", min: 1, max: 20, group: "fabric" },
    { key: "snoopOrdinaryLimit", label: "\u654F\u611F Snoop \u524D\u666E\u901A\u4E0A\u9650", min: 0, max: 12, group: "fabric" },
    { key: "pageFilterEntries", label: "\u9875\u7EA7\u8FC7\u6EE4\u8868\u9879\u6570", min: 4, max: 256, group: "fabric" },
    { key: "slcSets", label: "SLC \u7EC4\u6570 (sets)", min: 8, max: 128, group: "slc" },
    { key: "slcWays", label: "SLC \u8DEF\u6570 (ways)", min: 4, max: 16, group: "slc" },
    { key: "slcMissPoolSlots", label: "SLC \u7F3A\u5931\u6C60\u69FD\u6570", min: 2, max: 32, group: "slc" },
    { key: "slcRetrySlots", label: "SLC \u91CD\u8BD5\u69FD\u6570", min: 1, max: 16, group: "slc" },
    { key: "slcQuotaP", label: "SLC P-core \u914D\u989D\uFF08\u7B49\u6548\u8DEF\u6570\uFF09", min: 1, max: 16, group: "slc" },
    { key: "slcQuotaGPU", label: "SLC GPU \u914D\u989D\uFF08\u7B49\u6548\u8DEF\u6570\uFF09", min: 1, max: 16, group: "slc" },
    { key: "mcTotalCredits", label: "MC \u603B Credit \u6570", min: 4, max: 32, group: "mc" },
    { key: "mcRtReservedCredits", label: "MC RT \u9884\u7559 Credit", min: 0, max: 16, group: "mc" },
    { key: "mcRtReadPriority", label: "MC RT \u8BFB\u961F\u5217\u4F18\u5148\u7EA7 (0/1)", min: 0, max: 1, group: "mc" },
    { key: "mcCritReadFreeMin", label: "\u5173\u952E\u8BFB\u5207\u8F6E\u5199\u7A7A\u4F4D\u4E0B\u9650", min: 0, max: 12, group: "mc" },
    { key: "dramTWtr", label: "DRAM W\u2192R \u7FFB\u8F6C (tWTR)", min: 2, max: 20, group: "mc" },
    { key: "pInjectPct", label: "P-core \u6CE8\u5165\u7387 (%)", min: 0, max: 95, group: "workload" },
    { key: "gpuInjectPct", label: "GPU/DMA \u6CE8\u5165\u7387 (%)", min: 0, max: 95, group: "workload" },
    { key: "sharedDataPct", label: "\u8DE8 cluster \u5171\u4EAB\u6BD4\u4F8B (%)", min: 0, max: 95, group: "workload" },
    { key: "writeRatioPct", label: "\u5199\u8BF7\u6C42\u6BD4\u4F8B (%)", min: 0, max: 90, group: "workload" },
    { key: "workingSetLines", label: "\u5DE5\u4F5C\u96C6\u5927\u5C0F (lines)", min: 32, max: 2048, step: 32, group: "workload" },
    { key: "simMode", label: "\u7269\u7406\u591A\u65F6\u949F\u57DF\u6A21\u5F0F (0/1)", min: 0, max: 1, group: "clpc" },
    { key: "workStreamEnable", label: "\u7EBF\u7A0B\u7EC4\u5DE5\u4F5C\u6D41\u8C03\u5EA6 (0/1)", min: 0, max: 1, group: "clpc" },
    { key: "pFreqMHz", label: "P-core \u521D\u59CB\u9891\u7387 (MHz)", min: 800, max: 3500, step: 100, group: "clpc" },
    { key: "eFreqMHz", label: "E-core \u521D\u59CB\u9891\u7387 (MHz)", min: 600, max: 2200, step: 100, group: "clpc" },
    { key: "fabricFreqMHz", label: "Fabric/SLC \u521D\u59CB\u9891\u7387 (MHz)", min: 600, max: 1800, step: 100, group: "clpc" },
    { key: "thermalPowerCapMw", label: "CLPC \u70ED\u529F\u7387\u4E0A\u9650 (mW)", min: 1e3, max: 1e4, step: 200, group: "clpc" },
    { key: "tgPowerLimitMw", label: "\u5355\u7EBF\u7A0B\u7EC4\u529F\u7387\u9608\u503C (mW)", min: 500, max: 6e3, step: 100, group: "clpc" },
    { key: "biuSatThreshPct", label: "BIU \u961F\u5217\u6EE1\u5468\u671F\u5360\u6BD4\u9608\u503C (%)", min: 20, max: 100, step: 5, group: "clpc" },
    { key: "biuPreferSameType", label: "BIU \u4F18\u5148\u72EC\u7ACB P1\uFF08Bit 24 + 25\uFF0C0/1\uFF09", min: 0, max: 1, group: "clpc" },
    { key: "slcLatBoostThreshNs", label: "Fabric \u5F80\u8FD4\u5EF6\u8FDF\u5347\u6863\u9608\u503C (ns)", min: 10, max: 200, step: 5, group: "clpc" },
    { key: "mcIoTargetGbpsX10", label: "MC \u7684 CPU IN / OUT \u541E\u5410\u9608\u503C (0.1 GB/s)", min: 5, max: 200, step: 5, group: "clpc" },
    { key: "crossDomainRailGuard", label: "PMC \u8DE8\u57DF\u8F68\u538B\u62A4\u680F (0/1)", min: 0, max: 1, group: "clpc" }
  ];
  var SimClient = class {
    constructor(assetBase, assetVersion) {
      this.assetBase = assetBase;
      this.assetVersion = assetVersion;
      try {
        const workerUrl = new URL(`${assetBase}sim-worker.js?v=${encodeURIComponent(assetVersion)}`, window.location.href);
        this.worker = new Worker(workerUrl);
        this.worker.onmessage = (ev) => {
          const msg = ev.data;
          if (msg.type === "ab_result") {
            const slot = this.pendingAb.get(msg.id);
            if (slot) {
              this.pendingAb.delete(msg.id);
              slot.resolve(msg.result);
            }
            return;
          }
          if (msg.type === "sweep_progress") {
            this.pendingSweep.get(msg.id)?.onProgress?.(msg.done, msg.total);
            return;
          }
          if (msg.type === "sweep_result") {
            const slot = this.pendingSweep.get(msg.id);
            if (slot) {
              this.pendingSweep.delete(msg.id);
              slot.resolve(msg.result);
            }
            return;
          }
          if (msg.type === "error") {
            const ab = this.pendingAb.get(msg.id);
            if (ab) {
              this.pendingAb.delete(msg.id);
              ab.reject(new Error(msg.message));
            }
            const sw = this.pendingSweep.get(msg.id);
            if (sw) {
              this.pendingSweep.delete(msg.id);
              sw.reject(new Error(msg.message));
            }
          }
        };
        this.worker.onerror = () => {
          this.worker = null;
        };
      } catch {
        this.worker = null;
      }
    }
    assetBase;
    assetVersion;
    worker = null;
    reqId = 1;
    pendingAb = /* @__PURE__ */ new Map();
    pendingSweep = /* @__PURE__ */ new Map();
    fallbackModPromise = null;
    stepBase = null;
    stepTreat = null;
    stepCfg = null;
    async fallbackBridge() {
      if (!this.fallbackModPromise) {
        const wasmUrl = new URL(`${this.assetBase}sim-kernel.wasm?v=${encodeURIComponent(this.assetVersion)}`, window.location.href);
        this.fallbackModPromise = fetch(wasmUrl).then((r) => r.arrayBuffer()).then((b) => WebAssembly.compile(b));
      }
      const mod = await this.fallbackModPromise;
      const inst = await WebAssembly.instantiate(mod, {
        env: { abort: () => {
          throw new Error("WASM abort");
        } }
      });
      return new WasmSimBridge(inst);
    }
    async runAb(config) {
      if (this.worker) {
        const id = this.reqId++;
        return new Promise((resolve, reject) => {
          this.pendingAb.set(id, { resolve, reject });
          const req = { id, type: "run_ab", config };
          this.worker.postMessage(req);
        });
      }
      const t0 = performance.now();
      const commonBits = [...config.baseFeatureBits ?? []];
      const treatBits = [.../* @__PURE__ */ new Set([...commonBits, ...config.featureBits])].sort((a, b2) => a - b2);
      const treatCfg = { ...config, featureBits: treatBits, baseFeatureBits: commonBits };
      const [b, t] = await Promise.all([this.fallbackBridge(), this.fallbackBridge()]);
      const baseline = b.runFull({ ...treatCfg, featureBits: commonBits });
      const treatment = t.runFull(treatCfg);
      return { config: treatCfg, baseline, treatment, elapsedMs: performance.now() - t0 };
    }
    async runSweep(config, paramKey, values, onProgress) {
      if (this.worker) {
        const id = this.reqId++;
        return new Promise((resolve, reject) => {
          this.pendingSweep.set(id, { resolve, reject, onProgress });
          this.worker.postMessage({ id, type: "run_sweep", config, paramKey, values });
        });
      }
      const t0 = performance.now();
      const commonBits = [...config.baseFeatureBits ?? []];
      const treatBits = [.../* @__PURE__ */ new Set([...commonBits, ...config.featureBits])].sort((a, b) => a - b);
      const effectiveValues = normalizeSweepValues(paramKey, values, config).values;
      const bridge = await this.fallbackBridge();
      const points = [];
      for (let i = 0; i < effectiveValues.length; i++) {
        const val = effectiveValues[i];
        const ptCfg = { ...config, [paramKey]: val, featureBits: treatBits, baseFeatureBits: commonBits };
        points.push({
          paramValue: val,
          baseline: bridge.runFull({ ...ptCfg, featureBits: commonBits }).metrics,
          treatment: bridge.runFull(ptCfg).metrics
        });
        onProgress?.(i + 1, effectiveValues.length);
      }
      return {
        paramKey,
        values: effectiveValues,
        points,
        elapsedMs: performance.now() - t0,
        maxCycles: config.maxCycles,
        seed: config.seed
      };
    }
    async stepInit(config) {
      if (this.worker) {
        const id = this.reqId++;
        return new Promise((resolve, reject) => {
          this.pendingAb.set(id, { resolve, reject });
          this.worker.postMessage({ id, type: "step_init", config });
        });
      }
      const t0 = performance.now();
      const commonBits = [...config.baseFeatureBits ?? []];
      const treatBits = [.../* @__PURE__ */ new Set([...commonBits, ...config.featureBits])].sort((a, b) => a - b);
      const treatCfg = { ...config, featureBits: treatBits, baseFeatureBits: commonBits };
      this.stepBase = await this.fallbackBridge();
      this.stepTreat = await this.fallbackBridge();
      this.stepCfg = treatCfg;
      if (this.stepBase.init({ ...treatCfg, featureBits: commonBits }) !== ERR_OK || this.stepTreat.init(treatCfg) !== ERR_OK) {
        throw new Error("initFromConfig failed");
      }
      this.stepBase.finalize();
      this.stepTreat.finalize();
      return {
        config: treatCfg,
        baseline: {
          metrics: this.stepBase.readMetrics(),
          timeseries: this.stepBase.readTimeseries(),
          traces: this.stepBase.readTraceRing(),
          jobTraces: this.stepBase.readJobTraceRing(),
          snapshot: this.stepBase.readSnapshot()
        },
        treatment: {
          metrics: this.stepTreat.readMetrics(),
          timeseries: this.stepTreat.readTimeseries(),
          traces: this.stepTreat.readTraceRing(),
          jobTraces: this.stepTreat.readJobTraceRing(),
          snapshot: this.stepTreat.readSnapshot()
        },
        elapsedMs: performance.now() - t0
      };
    }
    async stepAdvance(cycles) {
      if (this.worker) {
        const id = this.reqId++;
        return new Promise((resolve, reject) => {
          this.pendingAb.set(id, { resolve, reject });
          this.worker.postMessage({ id, type: "step_advance", cycles });
        });
      }
      if (!this.stepBase || !this.stepTreat || !this.stepCfg) {
        throw new Error("Stepping not initialized");
      }
      const t0 = performance.now();
      this.stepBase.step(cycles);
      this.stepTreat.step(cycles);
      this.stepBase.finalize();
      this.stepTreat.finalize();
      return {
        config: this.stepCfg,
        baseline: {
          metrics: this.stepBase.readMetrics(),
          timeseries: this.stepBase.readTimeseries(),
          traces: this.stepBase.readTraceRing(),
          jobTraces: this.stepBase.readJobTraceRing(),
          snapshot: this.stepBase.readSnapshot()
        },
        treatment: {
          metrics: this.stepTreat.readMetrics(),
          timeseries: this.stepTreat.readTimeseries(),
          traces: this.stepTreat.readTraceRing(),
          jobTraces: this.stepTreat.readJobTraceRing(),
          snapshot: this.stepTreat.readSnapshot()
        },
        elapsedMs: performance.now() - t0
      };
    }
  };
  function mountWorkbench(root) {
    const assetBase = root.getAttribute("data-sim-base");
    const assetVersion = root.getAttribute("data-sim-version");
    if (!assetBase || !assetVersion) throw new Error("Simulation build metadata is missing");
    const client = new SimClient(assetBase, assetVersion);
    const limited = true;
    const query = new URLSearchParams(window.location.search);
    if (limited && (query.has("patents") && query.get("patents") !== "US10795818B1" || query.has("preset") && !["benefit", "counterexample"].includes(query.get("preset")) || query.has("basePatents") || query.has("workload"))) {
      root.innerHTML = '<p>\u6B64\u914D\u7F6E\u672A\u5F00\u653E\u3002<a href="lab.html">\u6253\u5F00 snoop \u9650\u6D41\u5B9E\u9A8C</a></p>';
      return;
    }
    const initial = initConfigFromUrlSearch(limited ? "?patents=US10795818B1&preset=" + (query.get("preset") ?? "benefit") : window.location.search);
    let config = initial.config;
    let selectedIp = initial.selectedIp;
    let activePreset = initial.activePreset;
    let depNotice = initial.notice;
    let activeTab = "overview";
    let lastResult = null;
    let displayedEvidenceBits = "";
    let steppingReady = false;
    let busy = false;
    root.innerHTML = `
  <div class="sim-shell">
    <section class="sim-toolbar" aria-label="\u4EFF\u771F\u63A7\u5236\u680F">
      <div class="toolbar-group">
        <label>\u57FA\u51C6\u8D1F\u8F7D
          <select id="sim-workload">
            ${SIM_REGISTRY.workloads.map((w) => `<option value="${w.id}">${w.name}</option>`).join("")}
          </select>
        </label>
        <label>\u89C2\u6D4B\u7A97\u53E3
          <select id="sim-cycles">
            <option value="2000">2,000 cyc</option>
            <option value="10000" selected>10,000 cyc</option>
            <option value="20000">20,000 cyc</option>
            <option value="24000">24,000 cyc (6 \xB5s)</option>
            <option value="28000">28,000 cyc (7 \xB5s)</option>
            <option value="32000">32,000 cyc (8 \xB5s)</option>
            <option value="36000">36,000 cyc (9 \xB5s)</option>
            <option value="50000">50,000 cyc</option>
            <option value="840000" id="sim-shared-mc-window">840,000 cyc (210 \xB5s)</option>
          </select>
        </label>
        <label>Seed
          <input id="sim-seed" type="number" min="1" max="99999999" value="${config.seed}" class="seed-input">
        </label>
      </div>
      <div class="toolbar-actions">
        <button type="button" id="sim-run-btn" class="sim-btn sim-btn-primary">\u8FD0\u884C A/B \u4EFF\u771F</button>
        <button type="button" id="sim-step10-btn" class="sim-btn">\u5355\u6B65 +10</button>
        <button type="button" id="sim-step100-btn" class="sim-btn">+100</button>
        <button type="button" id="sim-reset-btn" class="sim-btn">\u91CD\u7F6E\u9ED8\u8BA4</button>
      </div>
      <div id="sim-status" class="sim-status" role="status">\u5C31\u7EEA \xB7 WASM \u5F15\u64CE\u5F85\u547D</div>
    </section>

    <div class="sim-grid">
      <aside class="sim-sidebar" aria-label="\u4E13\u5229\u63D2\u4EF6\u88C5\u914D\u4E0E\u53C2\u6570">
        <div class="sim-panel">
          <div class="panel-head">
            <h3>\u4E13\u5229\u673A\u5236\u63D2\u4EF6\uFF08${SIM_REGISTRY.patents.length} \u9879\uFF09</h3>
            <button type="button" id="sim-clear-patents" class="link-btn">\u6E05\u7A7A</button>
          </div>
          <p class="panel-hint">\u52FE\u9009\u4EFB\u610F\u5355\u9879\u6216\u591A\u9879\u4E13\u5229\uFF0C\u4E0E\u57FA\u7EBF\u5728\u540C\u968F\u673A\u79CD\u5B50\u4E0B A/B \u5BF9\u7167\u3002\u70B9\u300C\u6536\u76CA / \u53CD\u4F8B\u300D\u88C5\u8F7D\u5DF2\u9A8C\u6536\u8FB9\u754C\u914D\u7F6E\uFF08\u81EA\u52A8\u8865\u9F50\u516C\u5171\u524D\u7F6E\uFF09\u3002</p>
          <div id="sim-dep-notice" class="dep-notice" role="status" hidden></div>
          <div id="sim-combo-bar" class="combo-bar" hidden></div>
          <div id="sim-patent-list" class="patent-groups"></div>
        </div>

        <details class="sim-panel params-panel">
          <summary>\u5FAE\u67B6\u6784\u3001\u591A\u65F6\u949F\u57DF\u4E0E CLPC \u53C2\u6570\u8C03\u8282\uFF08${PARAM_SPECS.length} \u9879\uFF09</summary>
          <div id="sim-params-list" class="params-grid"></div>
        </details>
      </aside>

      <div class="sim-main">
        <section id="sim-topology" class="sim-panel topo-panel"></section>

        <nav class="sim-view-tabs" role="tablist" aria-label="\u5DE5\u7A0B\u5206\u6790\u89C6\u56FE">
          <button type="button" role="tab" class="view-tab is-active" data-tab="overview">\u603B\u89C8\u4E0E\u5355 IP \u5256\u6790</button>
          <button type="button" role="tab" class="view-tab" data-tab="waveforms">\u591A\u8F68\u6CE2\u5F62</button>
          <button type="button" role="tab" class="view-tab" data-tab="latency">\u5EF6\u8FDF CDF \u4E0E\u62C6\u89E3</button>
          <button type="button" role="tab" class="view-tab" data-tab="sweep">\u53C2\u6570\u62D0\u70B9\u626B\u63CF</button>
          <button type="button" role="tab" class="view-tab" data-tab="trace">\u4E8B\u52A1 Trace</button>
        </nav>

        <section id="sim-tab-overview" class="tab-pane">
          <div id="sim-diff-panel" class="sim-panel"></div>
          <section id="sim-xnu-evidence" class="sim-panel xnu-evidence" aria-labelledby="sim-xnu-title" hidden>
            <div class="panel-head"><h3 id="sim-xnu-title">XNU \u6E90\u7801\u5BF9\u7167</h3></div>
            <div id="sim-xnu-paths"></div>
          </section>
          <div id="sim-ip-inspector" class="sim-panel"></div>
        </section>
        <section id="sim-tab-waveforms" class="tab-pane" hidden>
          <div id="sim-waveforms-box" class="sim-panel"></div>
        </section>
        <section id="sim-tab-latency" class="tab-pane" hidden></section>
        <section id="sim-tab-sweep" class="tab-pane" hidden></section>
        <section id="sim-tab-trace" class="tab-pane" hidden></section>
      </div>
    </div>
  </div>`;
    const wlSelect = root.querySelector("#sim-workload");
    const cycSelect = root.querySelector("#sim-cycles");
    const sharedMcWindow = root.querySelector("#sim-shared-mc-window");
    const seedInput = root.querySelector("#sim-seed");
    const statusEl = root.querySelector("#sim-status");
    const patentListEl = root.querySelector("#sim-patent-list");
    const depNoticeEl = root.querySelector("#sim-dep-notice");
    const comboBarEl = root.querySelector("#sim-combo-bar");
    const paramsListEl = root.querySelector("#sim-params-list");
    const topoEl = root.querySelector("#sim-topology");
    const diffEl = root.querySelector("#sim-diff-panel");
    const xnuEl = root.querySelector("#sim-xnu-evidence");
    const xnuPathsEl = root.querySelector("#sim-xnu-paths");
    const inspectorEl = root.querySelector("#sim-ip-inspector");
    const waveformsBoxEl = root.querySelector("#sim-waveforms-box");
    const latencyTabEl = root.querySelector("#sim-tab-latency");
    const sweepTabEl = root.querySelector("#sim-tab-sweep");
    const traceTabEl = root.querySelector("#sim-tab-trace");
    const waveformView = new WaveformView();
    const sweepView = new SweepView();
    const traceView = new TraceView();
    if (limited) {
      root.querySelector(".sim-sidebar").remove();
      root.querySelector(".sim-grid").style.gridTemplateColumns = "minmax(0,1fr)";
      root.querySelector('[data-tab="sweep"]').remove();
      root.querySelector("#sim-reset-btn").remove();
      root.querySelector(".toolbar-group").innerHTML = `
      <a href="patents/US10795818B1.html">snoop \u9650\u6D41</a>
      <label>\u8D1F\u8F7D <select id="sim-preset">
        <option value="benefit">\u666E\u901A\u8BFB\u79EF\u538B</option>
        <option value="counterexample">\u654F\u611F\u8BFB\u5360\u6BD4\u9AD8</option>
      </select></label>`;
      const preset = root.querySelector("#sim-preset");
      preset.value = activePreset.mode;
      preset.onchange = () => location.assign("lab.html?patents=US10795818B1&preset=" + preset.value);
    }
    function syncToolbar() {
      wlSelect.value = String(config.workloadId);
      sharedMcWindow.hidden = config.workloadId !== SHARED_MC_WORKLOAD_ID && config.maxCycles !== 84e4;
      for (const option of Array.from(cycSelect.options)) {
        const n = Number(option.value);
        option.textContent = config.simMode ? `${n.toLocaleString()} \u6B65\uFF08${n * config.timeQuantumPs / 1e6} \xB5s\uFF09` : `${n.toLocaleString()} \u5468\u671F`;
      }
      cycSelect.value = String(config.maxCycles);
      seedInput.value = String(config.seed);
    }
    function syncDepNotice() {
      if (depNotice) {
        depNoticeEl.hidden = false;
        depNoticeEl.textContent = depNotice;
      } else {
        depNoticeEl.hidden = true;
        depNoticeEl.textContent = "";
      }
    }
    function renderPatentList() {
      syncDepNotice();
      const active = new Set(config.featureBits);
      const baseSet = new Set(config.baseFeatureBits ?? []);
      const groups = ["cpu-l2", "fabric-cp", "slc", "mc-dram", "clpc-sched"];
      patentListEl.innerHTML = groups.map((ip) => {
        const items = SIM_REGISTRY.patents.filter((p) => p.ip === ip).map((p) => {
          const checked = active.has(p.bit) ? "checked" : "";
          const baseBadge = baseSet.has(p.bit) ? `<em class="prereq-tag">\u516C\u5171\u524D\u7F6E</em>` : "";
          return `<div class="patent-row${checked ? " is-enabled" : ""}">
              <label class="patent-check">
                <input type="checkbox" data-bit="${p.bit}" ${checked}>
                <span><code>${p.id}</code> ${p.name} ${baseBadge}</span>
              </label>
              <div class="patent-preset-btns">
                <button type="button" class="mini-btn" data-preset="benefit" data-pid="${p.id}">\u6536\u76CA</button>
                <button type="button" class="mini-btn mini-btn-warn" data-preset="counterexample" data-pid="${p.id}">\u53CD\u4F8B</button>
              </div>
            </div>`;
        }).join("");
        return `<div class="patent-group"><h4>${IP_GROUP_META[ip].title}</h4>${items}</div>`;
      }).join("");
      const recs = /* @__PURE__ */ new Set();
      for (const p of SIM_REGISTRY.patents) {
        if (active.has(p.bit)) {
          for (const c of p.combos) {
            const target = PATENTS_BY_ID.get(c);
            if (target && !active.has(target.bit)) recs.add(c);
          }
        }
      }
      if (recs.size > 0) {
        comboBarEl.hidden = false;
        comboBarEl.innerHTML = `<span class="combo-label">\u5173\u8054\u7EC4\u5408\u5EFA\u8BAE\uFF1A</span>` + [...recs].slice(0, 4).map((id) => `<button type="button" class="combo-chip" data-add-pid="${id}">+ ${id}</button>`).join("");
      } else {
        comboBarEl.hidden = true;
        comboBarEl.replaceChildren();
      }
    }
    function renderParams() {
      const isTraceWorkload = config.workloadId === SHARED_MC_WORKLOAD_ID || Boolean(DIRECTED_REQUEST_INPUTS[config.workloadId]);
      const specs = isTraceWorkload ? PARAM_SPECS.filter((spec) => spec.group !== "workload" && spec.key !== "simMode") : PARAM_SPECS.filter((spec) => !config.syntheticPeriodPs || spec.key !== "simMode");
      paramsListEl.innerHTML = specs.map((spec) => {
        const val = config[spec.key];
        return `<label class="param-item">
        <span>${spec.label}${config.syntheticPeriodPs && spec.key.endsWith("InjectPct") ? " / 625 ps" : ""}</span>
        <input type="number" data-param="${String(spec.key)}" min="${spec.min}" max="${spec.max}" step="${spec.step ?? 1}" value="${val}">
      </label>`;
      }).join("");
    }
    function getSteppingCycle() {
      if (!steppingReady || !lastResult) return null;
      return lastResult.treatment.snapshot.cycle;
    }
    function renderXnuEvidence(result) {
      const { baseBits, treatBits } = resolveAbBitMasks(result.config);
      const selected = treatBits.filter((bit) => !baseBits.includes(bit));
      const key = selected.join(",");
      if (key === displayedEvidenceBits) return;
      displayedEvidenceBits = key;
      const fragment = document.createDocumentFragment();
      for (const bit of selected) {
        const patent = PATENTS_BY_BIT.get(bit);
        if (!patent) continue;
        const template = document.getElementById(`xnu-${patent.id}`);
        if (!template) continue;
        const evidence = document.importNode(template.content, true);
        if (selected.length === 1) evidence.querySelector("details[data-xnu-linked]")?.setAttribute("open", "");
        fragment.append(evidence);
      }
      xnuEl.hidden = fragment.childElementCount === 0;
      xnuPathsEl.replaceChildren(fragment);
    }
    function renderViews() {
      if (!lastResult) return;
      renderTopologySvg(topoEl, lastResult, selectedIp, (ip) => {
        selectedIp = ip;
        renderViews();
      });
      renderSystemDiffPanel(diffEl, lastResult);
      renderXnuEvidence(lastResult);
      renderIpInspector(inspectorEl, lastResult, selectedIp);
      sweepView.syncMainConfig(sweepTabEl, buildSweepConfig(config), getSteppingCycle());
      if (activeTab === "waveforms") {
        waveformView.render(waveformsBoxEl, lastResult);
      } else if (activeTab === "latency") {
        renderLatencyView(latencyTabEl, lastResult);
      } else if (activeTab === "sweep") {
        sweepView.render(
          sweepTabEl,
          () => buildSweepConfig(config),
          (paramKey, values, onProgress) => client.runSweep(buildSweepConfig(config), paramKey, values, onProgress),
          () => getSteppingCycle()
        );
      } else if (activeTab === "trace") {
        traceView.render(traceTabEl, lastResult);
      }
    }
    const abScheduler = new AbRunScheduler({
      cloneConfig: (c) => ({
        ...c,
        featureBits: [...c.featureBits],
        baseFeatureBits: [...c.baseFeatureBits ?? []]
      }),
      execute: (runCfg) => client.runAb(runCfg),
      onStart: (runCfg) => {
        steppingReady = false;
        statusEl.textContent = `\u6B63\u5728\u8FD0\u884C ${runCfg.maxCycles.toLocaleString()} ${runCfg.simMode ? "\u65F6\u95F4\u6B65" : "\u5468\u671F"} WASM A/B \u4EFF\u771F\uFF08\u5DF2\u9009 ${runCfg.featureBits.length} \u9879\u4E13\u5229\uFF09\u2026`;
      },
      onQueued: (queuedCfg) => {
        statusEl.textContent = `\u5F53\u524D\u4EFF\u771F\u5B8C\u6210\u540E\u5C06\u81EA\u52A8\u5207\u6362\u81F3 ${queuedCfg.maxCycles.toLocaleString()} ${queuedCfg.simMode ? "\u65F6\u95F4\u6B65" : "\u5468\u671F"}\uFF08${queuedCfg.featureBits.length} \u9879\u4E13\u5229\uFF09\u2026`;
      },
      onResult: (res) => {
        lastResult = res;
        const rc = res.config;
        const masks = resolveAbBitMasks(rc);
        const baseTag = masks.baseBits.length > 0 ? ` \xB7 \u57FA\u7EBF\u524D\u7F6E Bit [${masks.baseBits.join(",")}]` : "";
        const presetTag = activePreset ? activePreset.verified ? ` \xB7 \u5DF2\u9A8C\u6536\u9884\u8BBE(${activePreset.patentId} ${activePreset.mode === "counterexample" ? "\u53CD\u4F8B" : "\u6536\u76CA"})` : ` \xB7 \u81EA\u5B9A\u4E49\u5B9E\u9A8C(\u5DF2\u6539\u52A8\u9884\u8BBE)` : " \xB7 \u81EA\u5B9A\u4E49\u5B9E\u9A8C";
        window.__simWorkbenchLastRun = {
          config: rc,
          activePreset,
          depNotice,
          baseBits: masks.baseBits,
          treatBits: masks.treatBits,
          wasmBaseFlagsLo: res.baseline.metrics.featureFlagsLo,
          wasmBaseFlagsHi: res.baseline.metrics.featureFlagsHi,
          wasmTreatFlagsLo: res.treatment.metrics.featureFlagsLo,
          wasmTreatFlagsHi: res.treatment.metrics.featureFlagsHi
        };
        statusEl.textContent = `\u5B8C\u6210 ${rc.maxCycles.toLocaleString()} ${rc.simMode ? "\u65F6\u95F4\u6B65" : "\u5468\u671F"} A/B \u5BF9\u7167 \xB7 seed=${rc.seed} \xB7 \u8017\u65F6 ${res.elapsedMs.toFixed(1)} ms \xB7 \u5DF2\u6FC0\u6D3B ${rc.featureBits.length} \u9879\u4E13\u5229${baseTag}${presetTag}`;
        renderViews();
      },
      onError: (err) => {
        const msg = err instanceof Error ? err.message : String(err);
        lastResult = null;
        xnuEl.hidden = true;
        displayedEvidenceBits = "";
        xnuPathsEl.replaceChildren();
        steppingReady = false;
        window.__simWorkbenchLastRun = { error: msg };
        statusEl.textContent = `\u4EFF\u771F\u4E2D\u6B62\uFF08\u7ED3\u679C\u5DF2\u4E22\u5F03\uFF09\uFF1A${msg}`;
        diffEl.innerHTML = `<p class="dep-notice" role="alert">\u672C\u6B21\u4EFF\u771F\u5F02\u5E38\u7EC8\u6B62\uFF0C\u7ED3\u679C\u5DF2\u4E22\u5F03\uFF1A${msg}</p>`;
      }
    });
    function executeAb() {
      sweepView.syncMainConfig(sweepTabEl, buildSweepConfig(config), null);
      abScheduler.schedule(config);
    }
    async function executeStep(cycles) {
      if (busy || abScheduler.isBusy()) return;
      busy = true;
      try {
        if (!steppingReady) {
          await client.stepInit({
            ...config,
            baseFeatureBits: [...config.baseFeatureBits ?? []],
            featureBits: [...config.featureBits]
          });
          steppingReady = true;
        }
        lastResult = await client.stepAdvance(cycles);
        const rc = lastResult.config;
        const masks = resolveAbBitMasks(rc);
        window.__simWorkbenchLastRun = {
          config: rc,
          baseBits: masks.baseBits,
          treatBits: masks.treatBits,
          wasmBaseFlagsLo: lastResult.baseline.metrics.featureFlagsLo,
          wasmBaseFlagsHi: lastResult.baseline.metrics.featureFlagsHi,
          wasmTreatFlagsLo: lastResult.treatment.metrics.featureFlagsLo,
          wasmTreatFlagsHi: lastResult.treatment.metrics.featureFlagsHi
        };
        statusEl.textContent = `\u5355\u6B65\u63A8\u8FDB\u81F3\u7B2C ${lastResult.treatment.snapshot.cycle.toLocaleString()} \u6B65\uFF08+${cycles} \u6B65 \xB7 seed=${rc.seed}\uFF09\xB7 \u8017\u65F6 ${lastResult.elapsedMs.toFixed(1)} ms`;
        renderViews();
      } catch (err) {
        statusEl.textContent = `\u5355\u6B65\u5931\u8D25\uFF1A${err instanceof Error ? err.message : String(err)}`;
      } finally {
        busy = false;
      }
    }
    wlSelect.addEventListener("change", () => {
      const wid = Number(wlSelect.value);
      config = applyWorkloadChange(config, wid);
      if (activePreset) activePreset = { ...activePreset, verified: false };
      syncToolbar();
      renderParams();
      void executeAb();
    });
    cycSelect.addEventListener("change", () => {
      config.maxCycles = Number(cycSelect.value);
      if (activePreset && config.maxCycles !== activePreset.verifiedCycles) {
        activePreset = { ...activePreset, verified: false };
      }
      void executeAb();
    });
    seedInput.addEventListener("change", () => {
      const n = Number(seedInput.value);
      if (Number.isFinite(n) && n >= 1) {
        config.seed = Math.floor(n);
        if (activePreset && config.seed !== activePreset.verifiedSeed) {
          activePreset = { ...activePreset, verified: false };
        }
        void executeAb();
      }
    });
    root.querySelector("#sim-run-btn")?.addEventListener("click", () => void executeAb());
    root.querySelector("#sim-step10-btn")?.addEventListener("click", () => void executeStep(10));
    root.querySelector("#sim-step100-btn")?.addEventListener("click", () => void executeStep(100));
    root.querySelector("#sim-reset-btn")?.addEventListener("click", () => {
      config = { ...DEFAULT_SIM_CONFIG, baseFeatureBits: [], featureBits: [] };
      activePreset = null;
      depNotice = "";
      syncToolbar();
      renderPatentList();
      renderParams();
      void executeAb();
    });
    root.querySelector("#sim-clear-patents")?.addEventListener("click", () => {
      config.baseFeatureBits = [];
      config.featureBits = [];
      activePreset = null;
      depNotice = "";
      renderPatentList();
      void executeAb();
    });
    patentListEl.addEventListener("change", (ev) => {
      const input = ev.target;
      const bitStr = input.getAttribute("data-bit");
      if (bitStr === null) return;
      const bit = Number(bitStr);
      const res = togglePatentBit(config, bit, input.checked, activePreset);
      config = res.config;
      activePreset = res.activePreset;
      depNotice = res.notice;
      renderPatentList();
      void executeAb();
    });
    patentListEl.addEventListener("click", (ev) => {
      const btn = ev.target.closest("button[data-preset]");
      if (!btn) return;
      const pid = btn.getAttribute("data-pid");
      const mode = btn.getAttribute("data-preset") === "counterexample" ? "counterexample" : "benefit";
      const applied = applyPatentPreset(pid, mode);
      if (!applied) return;
      config = applied.config;
      selectedIp = applied.selectedIp;
      activePreset = applied.activePreset;
      depNotice = applied.notice;
      syncToolbar();
      renderPatentList();
      renderParams();
      void executeAb();
    });
    comboBarEl.addEventListener("click", (ev) => {
      const btn = ev.target.closest("button[data-add-pid]");
      if (!btn) return;
      const pid = btn.getAttribute("data-add-pid");
      const res = addComboPatent(config, pid, activePreset);
      config = res.config;
      activePreset = res.activePreset;
      depNotice = res.notice;
      renderPatentList();
      void executeAb();
    });
    paramsListEl.addEventListener("change", (ev) => {
      const input = ev.target;
      const key = input.getAttribute("data-param");
      if (!key) return;
      const v = Number(input.value);
      if (!Number.isFinite(v)) return;
      config = applyParamChange(config, key, v);
      if (key === "simMode") syncToolbar();
      if (activePreset) activePreset = { ...activePreset, verified: false };
      void executeAb();
    });
    root.querySelectorAll(".view-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeTab = btn.getAttribute("data-tab") || "overview";
        root.querySelectorAll(".view-tab").forEach((b) => {
          b.classList.toggle("is-active", b === btn);
        });
        ["overview", "waveforms", "latency", "sweep", "trace"].forEach((t) => {
          const pane = root.querySelector(`#sim-tab-${t}`);
          if (pane) pane.hidden = t !== activeTab;
        });
        renderViews();
      });
    });
    if (!limited) {
      syncToolbar();
      renderPatentList();
      renderParams();
    }
    void executeAb();
  }
  var autoRoot = document.getElementById("sim-workbench-root");
  if (autoRoot) {
    mountWorkbench(autoRoot);
  }
})();
