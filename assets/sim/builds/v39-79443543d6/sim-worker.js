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

  // sim/ts/shared/workbench-state.ts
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
  function clampInt(v, lo, hi) {
    const r = Number.isFinite(v) ? Math.round(v) : lo;
    return r < lo ? lo : r > hi ? hi : r;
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

  // sim/ts/worker/sim-worker.ts
  var cachedModulePromise = null;
  var stepBase = null;
  var stepTreat = null;
  var stepConfig = null;
  async function getWasmModule() {
    if (!cachedModulePromise) {
      const workerVer = new URL(self.location.href).searchParams.get("v");
      if (!workerVer) throw new Error("Simulation Worker build ID is missing");
      const wasmUrl = new URL(`sim-kernel.wasm?v=${encodeURIComponent(workerVer)}`, self.location.href);
      cachedModulePromise = fetch(wasmUrl).then((res) => {
        if (!res.ok) throw new Error(`Failed to fetch WASM (${res.status}): ${wasmUrl.href}`);
        return res.arrayBuffer();
      }).then((buf) => WebAssembly.compile(buf));
    }
    return cachedModulePromise;
  }
  async function createBridge() {
    const mod = await getWasmModule();
    const instance = await WebAssembly.instantiate(mod, {
      env: {
        abort: (msg, file, line, col) => {
          throw new Error(`WASM abort(${msg}, ${file}, ${line}:${col})`);
        }
      }
    });
    return new WasmSimBridge(instance);
  }
  function readPayload(bridge) {
    bridge.finalize();
    return {
      metrics: bridge.readMetrics(),
      timeseries: bridge.readTimeseries(),
      traces: bridge.readTraceRing(),
      jobTraces: bridge.readJobTraceRing(),
      snapshot: bridge.readSnapshot()
    };
  }
  var ctx = self;
  ctx.onmessage = async (event) => {
    const req = event.data;
    try {
      if (req.type !== "step_advance") {
        if (req.type === "run_sweep" || !["benefit", "counterexample"].some((mode) => {
          const preset = initConfigFromUrlSearch("?patents=US10795818B1&preset=" + mode);
          return JSON.stringify(req.config) === JSON.stringify(preset.config);
        })) throw new Error("\u4EC5\u63A5\u53D7\u5DF2\u9A8C\u8BC1\u7684 snoop \u56FA\u5B9A\u9884\u8BBE");
      }
      if (req.type === "run_ab") {
        const t0 = performance.now();
        const merged = { ...DEFAULT_SIM_CONFIG, ...req.config };
        const commonBits = [...merged.baseFeatureBits ?? []];
        const treatBits = [.../* @__PURE__ */ new Set([...commonBits, ...merged.featureBits])].sort((a, b) => a - b);
        const baseCfg = { ...merged, featureBits: commonBits, baseFeatureBits: commonBits };
        const treatCfg = { ...merged, featureBits: treatBits, baseFeatureBits: commonBits };
        const [bBridge, tBridge] = await Promise.all([createBridge(), createBridge()]);
        const baseline = bBridge.runFull(baseCfg);
        const treatment = tBridge.runFull(treatCfg);
        const elapsedMs = performance.now() - t0;
        const msg = {
          id: req.id,
          type: "ab_result",
          result: { config: treatCfg, baseline, treatment, elapsedMs }
        };
        ctx.postMessage(msg);
        return;
      }
      if (req.type === "step_init") {
        const t0 = performance.now();
        const merged = { ...DEFAULT_SIM_CONFIG, ...req.config };
        const commonBits = [...merged.baseFeatureBits ?? []];
        const treatBits = [.../* @__PURE__ */ new Set([...commonBits, ...merged.featureBits])].sort((a, b) => a - b);
        const baseCfg = { ...merged, featureBits: commonBits, baseFeatureBits: commonBits };
        const treatCfg = { ...merged, featureBits: treatBits, baseFeatureBits: commonBits };
        stepBase = await createBridge();
        stepTreat = await createBridge();
        stepConfig = treatCfg;
        if (stepBase.init(baseCfg) !== ERR_OK || stepTreat.init(treatCfg) !== ERR_OK) {
          throw new Error("initFromConfig failed during step_init");
        }
        const result = {
          config: treatCfg,
          baseline: readPayload(stepBase),
          treatment: readPayload(stepTreat),
          elapsedMs: performance.now() - t0
        };
        ctx.postMessage({ id: req.id, type: "ab_result", result });
        return;
      }
      if (req.type === "step_advance") {
        if (!stepBase || !stepTreat || !stepConfig) {
          throw new Error("Stepping engine not initialized");
        }
        const t0 = performance.now();
        stepBase.step(req.cycles);
        stepTreat.step(req.cycles);
        const result = {
          config: stepConfig,
          baseline: readPayload(stepBase),
          treatment: readPayload(stepTreat),
          elapsedMs: performance.now() - t0
        };
        ctx.postMessage({ id: req.id, type: "ab_result", result });
        return;
      }
      if (req.type === "run_sweep") {
        const t0 = performance.now();
        const merged = { ...DEFAULT_SIM_CONFIG, ...req.config };
        const commonBits = [...merged.baseFeatureBits ?? []];
        const treatBits = [.../* @__PURE__ */ new Set([...commonBits, ...merged.featureBits])].sort((a, b) => a - b);
        const effectiveValues = normalizeSweepValues(req.paramKey, req.values, merged).values;
        const bridge = await createBridge();
        const points = [];
        for (let i = 0; i < effectiveValues.length; i++) {
          const val = effectiveValues[i];
          const pointCfg = { ...merged, [req.paramKey]: val, featureBits: treatBits, baseFeatureBits: commonBits };
          const baseRun = bridge.runFull({ ...pointCfg, featureBits: commonBits });
          const treatRun = bridge.runFull(pointCfg);
          points.push({
            paramValue: val,
            baseline: baseRun.metrics,
            treatment: treatRun.metrics
          });
          ctx.postMessage({
            id: req.id,
            type: "sweep_progress",
            done: i + 1,
            total: effectiveValues.length
          });
        }
        const result = {
          paramKey: req.paramKey,
          values: effectiveValues,
          points,
          elapsedMs: performance.now() - t0,
          maxCycles: merged.maxCycles,
          seed: merged.seed
        };
        ctx.postMessage({ id: req.id, type: "sweep_result", result });
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      ctx.postMessage({ id: req.id, type: "error", message });
    }
  };
})();
