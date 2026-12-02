import React, { useState, useMemo } from 'react';
import {
  Globe,
  Shield,
  Cpu,
  Activity,
  Layers,
  Radio,
  FileText,
  AlertTriangle,
  CheckCircle2,
  Lock,
  Unlock,
  RefreshCcw,
  Zap,
  Droplets,
  Wind,
  Flame,
  Search,
  Sliders,
  Terminal,
  Download,
  Server,
  Compass,
  Sparkles,
  Award
} from 'lucide-react';
import {
  MOCK_INDUSTRIAL_RECORDS,
  MOCK_SITE_PROFILES,
  VALID_CODES,
  authorizeGate,
  evaluateOfflineProtocol,
  computePlanetaryRhythm,
  bootNeuralConstellation,
  evaluatePlanetaryReturn,
  buildConstellationPulse,
  buildStage1Report,
  buildStage2Report,
} from './logic';

export default function App() {
  const [operatorCode, setOperatorCode] = useState('EARTH-ADMIN');
  const [offlineDays, setOfflineDays] = useState(12);
  const [syncWindowDays, setSyncWindowDays] = useState(3);
  const [activeTab, setActiveTab] = useState<'command' | 'agents' | 'domains' | 'gate' | 'ceremony'>('command');
  const [selectedCluster, setSelectedCluster] = useState<string>('ALL');
  const [agentSearch, setAgentSearch] = useState('');
  const [userMode, setUserMode] = useState<'PLANETARY' | 'TRIBAL' | 'SCIENTIFIC' | 'SOVEREIGN' | 'CEREMONY'>('PLANETARY');
  const [notification, setNotification] = useState<string | null>(null);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3500);
  };

  // Run core simulation
  const gateResult = authorizeGate(operatorCode);
  const gateAuthorization = {
    gateUnlocked: gateResult.gateUnlocked,
    operatorId: gateResult.operatorId,
    accessLevel: gateResult.accessLevel,
  };

  const stage1Report = useMemo(() => buildStage1Report(MOCK_INDUSTRIAL_RECORDS), []);
  const stage2Report = useMemo(() => buildStage2Report(stage1Report, MOCK_SITE_PROFILES), [stage1Report]);
  const pulse = useMemo(
    () => buildConstellationPulse(stage2Report, gateAuthorization, offlineDays, syncWindowDays),
    [stage2Report, gateAuthorization, offlineDays, syncWindowDays]
  );
  const rhythm = useMemo(
    () => computePlanetaryRhythm(stage2Report, offlineDays, syncWindowDays),
    [stage2Report, offlineDays, syncWindowDays]
  );
  const agents = useMemo(() => bootNeuralConstellation(stage2Report, rhythm), [stage2Report, rhythm]);
  const returnBalance = useMemo(() => evaluatePlanetaryReturn(stage2Report, rhythm), [stage2Report, rhythm]);
  const offlineEval = useMemo(() => evaluateOfflineProtocol(offlineDays, syncWindowDays), [offlineDays, syncWindowDays]);

  const filteredAgents = useMemo(() => {
    return agents.filter((agent) => {
      const matchCluster = selectedCluster === 'ALL' || agent.cluster === selectedCluster;
      const matchSearch = agent.name.toLowerCase().includes(agentSearch.toLowerCase()) ||
                          agent.id.toLowerCase().includes(agentSearch.toLowerCase());
      return matchCluster && matchSearch;
    });
  }, [agents, selectedCluster, agentSearch]);

  const handleExportAudit = () => {
    const auditData = {
      system: "CONSTELLATION OS™",
      operator: operatorCode,
      timestamp: new Date().toISOString(),
      pulseStatus: pulse.status,
      overallCoherence: pulse.overallCoherence,
      returnBalance,
      offlineEval,
      flaggedSites: stage2Report.flaggedSites,
      systemHealth: stage2Report.systemHealthScore
    };
    const blob = new Blob([JSON.stringify(auditData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `constellation-audit-${Date.now()}.json`;
    a.click();
    showNotification("Immutable planetary audit bundle downloaded successfully.");
  };

  return (
    <div className="min-h-screen bg-[#070b0e] text-[#e2e8f0] flex flex-col scanline-effect relative">
      {/* Top Banner / Navigation */}
      <header className="border-b border-[#1b2631] bg-[#0b1015]/90 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-cyan-600 flex items-center justify-center shadow-lg shadow-emerald-500/20 border border-emerald-400/30">
              <Globe className="w-6 h-6 text-black" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold tracking-wider text-lg text-white font-mono">CONSTELLATION OS™</span>
                <span className="px-2 py-0.5 text-xs rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-mono">
                  {pulse.status}
                </span>
              </div>
              <p className="text-xs text-slate-400">The Maximus Planetary Intelligence System (1,000 Domains · 1 Trillion Nodes · 50 Agents)</p>
            </div>
          </div>

          {/* Quick Stats / Telemetry Pill */}
          <div className="flex items-center gap-4 bg-[#111822] border border-[#22303c] px-4 py-2 rounded-xl text-xs font-mono">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span className="text-slate-400">Coherence:</span>
              <span className="text-emerald-400 font-bold">{pulse.overallCoherence}%</span>
            </div>
            <div className="h-4 w-px bg-slate-700"></div>
            <div className="flex items-center gap-1.5">
              <span className="text-slate-400">Active Agents:</span>
              <span className="text-cyan-400 font-bold">{pulse.activeAgents}/50</span>
            </div>
            <div className="h-4 w-px bg-slate-700"></div>
            <div className="flex items-center gap-1.5">
              <span className="text-slate-400">Return &gt; Extraction:</span>
              <span className={returnBalance.invariantSatisfied ? "text-emerald-400 font-bold" : "text-rose-400 font-bold"}>
                {returnBalance.invariantSatisfied ? "VERIFIED" : "DEFICIT"}
              </span>
            </div>
          </div>
        </div>

        {/* Tab Bar */}
        <div className="max-w-7xl mx-auto px-4 flex space-x-1 overflow-x-auto pb-2 scrollbar-none">
          {[
            { id: 'command', label: 'Planetary Command', icon: Globe },
            { id: 'agents', label: '50-Agent Neural Constellation', icon: Cpu },
            { id: 'domains', label: '1,000 Domains & Telemetry', icon: Layers },
            { id: 'gate', label: 'Sovereign Gate & Audit', icon: Shield },
            { id: 'ceremony', label: 'Ceremony & Modes', icon: Sparkles },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 shadow-inner'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Notification Toast */}
      {notification && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#111822] border border-emerald-500/50 text-emerald-300 px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 animate-fade-in font-mono text-sm">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span>{notification}</span>
        </div>
      )}

      {/* Main Content Body */}
      <main className="max-w-7xl mx-auto px-4 py-6 flex-1 w-full space-y-6">

        {/* TAB 1: PLANETARY COMMAND */}
        {activeTab === 'command' && (
          <div className="space-y-6">
            {/* Top Alert Bar if Critical or Gate Locked */}
            {!gateResult.unlocked && (
              <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 flex items-center justify-between text-amber-300">
                <div className="flex items-center gap-3">
                  <Lock className="w-6 h-6 text-amber-400" />
                  <div>
                    <h4 className="font-bold">Sovereign Gate Locked</h4>
                    <p className="text-xs text-amber-200/80">Enter a valid operator code in the Gate tab to unlock full system command and override permissions.</p>
                  </div>
                </div>
                <button
                  onClick={() => setActiveTab('gate')}
                  className="px-4 py-2 bg-amber-500 text-black font-semibold rounded-xl text-xs hover:bg-amber-400 transition"
                >
                  Unlock Gate
                </button>
              </div>
            )}

            {/* Four Planetary Layers Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Layer 1: Earth */}
              <div className="bg-[#0e141c] border border-[#1e293b] rounded-2xl p-5 relative overflow-hidden group hover:border-emerald-500/40 transition">
                <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-emerald-500/5 rounded-full blur-xl group-hover:bg-emerald-500/10 transition"></div>
                <div className="flex items-center justify-between mb-4">
                  <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    <Globe className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400">LAYER 1</span>
                </div>
                <h3 className="font-bold text-white text-base">Earth Layer</h3>
                <p className="text-xs text-slate-400 mt-1">Planetary physics, tides, solar &amp; atmospheric circulation.</p>
                <div className="mt-4 pt-4 border-t border-slate-800 flex justify-between items-center text-xs font-mono">
                  <span className="text-slate-400">Biomes Aligned:</span>
                  <span className="text-emerald-400">100% Stable</span>
                </div>
              </div>

              {/* Layer 2: Human */}
              <div className="bg-[#0e141c] border border-[#1e293b] rounded-2xl p-5 relative overflow-hidden group hover:border-cyan-500/40 transition">
                <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-cyan-500/5 rounded-full blur-xl group-hover:bg-cyan-500/10 transition"></div>
                <div className="flex items-center justify-between mb-4">
                  <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                    <Shield className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-mono px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400">LAYER 2</span>
                </div>
                <h3 className="font-bold text-white text-base">Human Layer</h3>
                <p className="text-xs text-slate-400 mt-1">Sovereign identity, tribal law &amp; cultural boundaries.</p>
                <div className="mt-4 pt-4 border-t border-slate-800 flex justify-between items-center text-xs font-mono">
                  <span className="text-slate-400">Tribal Integration:</span>
                  <span className="text-cyan-400">All Tribes Bound</span>
                </div>
              </div>

              {/* Layer 3: System */}
              <div className="bg-[#0e141c] border border-[#1e293b] rounded-2xl p-5 relative overflow-hidden group hover:border-indigo-500/40 transition">
                <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-indigo-500/5 rounded-full blur-xl group-hover:bg-indigo-500/10 transition"></div>
                <div className="flex items-center justify-between mb-4">
                  <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                    <Cpu className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-mono px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400">LAYER 3</span>
                </div>
                <h3 className="font-bold text-white text-base">System Layer</h3>
                <p className="text-xs text-slate-400 mt-1">50-Agent Neural Constellation &amp; autonomous rhythm.</p>
                <div className="mt-4 pt-4 border-t border-slate-800 flex justify-between items-center text-xs font-mono">
                  <span className="text-slate-400">Active Agents:</span>
                  <span className="text-indigo-400">{pulse.activeAgents} / 50</span>
                </div>
              </div>

              {/* Layer 4: Return */}
              <div className="bg-[#0e141c] border border-[#1e293b] rounded-2xl p-5 relative overflow-hidden group hover:border-amber-500/40 transition">
                <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-amber-500/5 rounded-full blur-xl group-hover:bg-amber-500/10 transition"></div>
                <div className="flex items-center justify-between mb-4">
                  <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
                    <Award className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-mono px-2 py-0.5 rounded bg-amber-500/10 text-amber-400">LAYER 4</span>
                </div>
                <h3 className="font-bold text-white text-base">Return Layer</h3>
                <p className="text-xs text-slate-400 mt-1">Planetary regeneration &amp; immutable return ledger.</p>
                <div className="mt-4 pt-4 border-t border-slate-800 flex justify-between items-center text-xs font-mono">
                  <span className="text-slate-400">Return &gt; Extraction:</span>
                  <span className={returnBalance.invariantSatisfied ? "text-emerald-400" : "text-rose-400"}>
                    {returnBalance.netBalance > 0 ? `+${returnBalance.netBalance}` : returnBalance.netBalance} pts
                  </span>
                </div>
              </div>
            </div>

            {/* Simulation Controls & Offline / Sync Protocol Panel */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Offline Resilience Simulator */}
              <div className="bg-[#0e141c] border border-[#1e293b] rounded-2xl p-6 lg:col-span-2 space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-white text-base flex items-center gap-2">
                      <Radio className="w-5 h-5 text-emerald-400" />
                      28/3 Offline Edge Protocol
                    </h3>
                    <p className="text-xs text-slate-400">Simulate offline operating days without cloud dependency.</p>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-mono font-bold ${
                    offlineEval.mode === 'OFFLINE_EDGE' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30' :
                    offlineEval.mode === 'SYNC_WINDOW' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30' :
                    'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                  }`}>
                    {offlineEval.mode}
                  </span>
                </div>

                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-xs font-mono mb-2">
                      <span className="text-slate-400">Offline Days: <strong className="text-white">{offlineDays} days</strong> (Max: 28 days)</span>
                      <span className="text-slate-400">Sync Window: <strong className="text-white">{syncWindowDays} days</strong></span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="35"
                      value={offlineDays}
                      onChange={(e) => setOfflineDays(parseInt(e.target.value))}
                      className="w-full accent-emerald-500 bg-slate-800 h-2 rounded-lg cursor-pointer"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-3 pt-2">
                    <div className="bg-[#111822] p-3 rounded-xl border border-slate-800 text-center font-mono">
                      <div className="text-xs text-slate-400">Remaining Offline</div>
                      <div className="text-lg font-bold text-emerald-400 mt-1">{offlineEval.remainingOfflineDays} days</div>
                    </div>
                    <div className="bg-[#111822] p-3 rounded-xl border border-slate-800 text-center font-mono">
                      <div className="text-xs text-slate-400">Sync Required</div>
                      <div className={`text-lg font-bold mt-1 ${offlineEval.syncRequired ? 'text-amber-400' : 'text-emerald-400'}`}>
                        {offlineEval.syncRequired ? 'YES' : 'NO'}
                      </div>
                    </div>
                    <div className="bg-[#111822] p-3 rounded-xl border border-slate-800 text-center font-mono">
                      <div className="text-xs text-slate-400">Harmonic Coherence</div>
                      <div className="text-lg font-bold text-cyan-400 mt-1">{rhythm.overallCoherence}%</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Planetary Return Balance Card */}
              <div className="bg-[#0e141c] border border-[#1e293b] rounded-2xl p-6 flex flex-col justify-between space-y-4">
                <div>
                  <h3 className="font-bold text-white text-base flex items-center gap-2 mb-1">
                    <Compass className="w-5 h-5 text-cyan-400" />
                    Return &gt; Extraction Ledger
                  </h3>
                  <p className="text-xs text-slate-400">Core law: Planetary replenishment must exceed industrial extraction.</p>
                </div>

                <div className="space-y-3 font-mono text-xs bg-[#111822] p-4 rounded-xl border border-slate-800">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Planetary Return:</span>
                    <span className="text-emerald-400 font-bold">+{returnBalance.planetaryReturn} pts</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Planetary Extraction:</span>
                    <span className="text-rose-400 font-bold">-{returnBalance.planetaryExtraction} pts</span>
                  </div>
                  <div className="border-t border-slate-700 pt-2 flex justify-between text-sm">
                    <span className="text-white font-bold">Net Balance:</span>
                    <span className={returnBalance.netBalance >= 0 ? "text-emerald-400 font-bold" : "text-rose-400 font-bold"}>
                      {returnBalance.netBalance >= 0 ? `+${returnBalance.netBalance}` : returnBalance.netBalance} pts
                    </span>
                  </div>
                </div>

                <button
                  onClick={handleExportAudit}
                  className="w-full py-2.5 bg-gradient-to-r from-emerald-500 to-cyan-600 text-black font-bold rounded-xl text-xs flex items-center justify-center gap-2 hover:opacity-90 transition shadow-lg shadow-emerald-500/10"
                >
                  <Download className="w-4 h-4" />
                  Export Sovereign Audit Bundle
                </button>
              </div>
            </div>

            {/* Harmonic Rhythm Cycles Table */}
            <div className="bg-[#0e141c] border border-[#1e293b] rounded-2xl p-6 space-y-4">
              <h3 className="font-bold text-white text-base flex items-center gap-2">
                <Activity className="w-5 h-5 text-indigo-400" />
                Planetary Rhythm Engine (8 Harmonic Cycles)
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
                {rhythm.cycles.map((cycle) => (
                  <div
                    key={cycle.cycleIndex}
                    className={`p-3 rounded-xl border font-mono text-center ${
                      cycle.aligned
                        ? 'bg-emerald-500/5 border-emerald-500/30 text-emerald-300'
                        : 'bg-amber-500/5 border-amber-500/30 text-amber-300'
                    }`}
                  >
                    <div className="text-[10px] text-slate-400">CYCLE {cycle.cycleIndex}</div>
                    <div className="text-xs font-bold mt-1">{cycle.phaseOffsetDeg}°</div>
                    <div className="text-base font-extrabold mt-1">{cycle.coherenceScore}%</div>
                    <div className="text-[10px] mt-1 uppercase tracking-wider">{cycle.aligned ? 'Aligned' : 'Drift'}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: 50-AGENT NEURAL CONSTELLATION */}
        {activeTab === 'agents' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 bg-[#0e141c] border border-[#1e293b] p-5 rounded-2xl">
              <div>
                <h3 className="font-bold text-white text-lg">50-Agent Neural Constellation</h3>
                <p className="text-xs text-slate-400">Autonomous cooperative minds governing planetary rhythms, atmospheric sentinel, and industrial compliance.</p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    placeholder="Search agents..."
                    value={agentSearch}
                    onChange={(e) => setAgentSearch(e.target.value)}
                    className="bg-[#111822] border border-slate-700 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 font-mono"
                  />
                </div>
                <select
                  value={selectedCluster}
                  onChange={(e) => setSelectedCluster(e.target.value)}
                  className="bg-[#111822] border border-slate-700 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 font-mono"
                >
                  <option value="ALL">All Clusters (50)</option>
                  <option value="ATMOSPHERIC">Atmospheric</option>
                  <option value="HYDROLOGICAL">Hydrological</option>
                  <option value="BIOSPHERIC">Biospheric</option>
                  <option value="INDUSTRIAL_FLOW">Industrial Flow</option>
                  <option value="COMPLIANCE_GUARD">Compliance Guard</option>
                  <option value="PLANETARY_RETURN">Planetary Return</option>
                </select>
              </div>
            </div>

            {/* Agent Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {filteredAgents.map((agent) => (
                <div
                  key={agent.id}
                  className="bg-[#0e141c] border border-[#1e293b] rounded-2xl p-4 flex flex-col justify-between space-y-3 hover:border-slate-600 transition"
                >
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-xs font-mono font-bold text-emerald-400">{agent.id}</span>
                      <span className={`text-[10px] font-mono px-2 py-0.5 rounded ${
                        agent.status === 'ACTIVE' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30' :
                        agent.status === 'STANDBY' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30' :
                        'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                      }`}>
                        {agent.status}
                      </span>
                    </div>
                    <h4 className="font-bold text-white text-sm">{agent.name}</h4>
                    <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">{agent.cluster}</span>
                  </div>

                  <div className="space-y-1 pt-2 border-t border-slate-800 font-mono text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Coherence:</span>
                      <span className="text-cyan-400 font-bold">{agent.coherenceScore}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Weight:</span>
                      <span className="text-slate-200">{agent.weight}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: 1,000 DOMAINS & INDUSTRIAL TELEMETRY */}
        {activeTab === 'domains' && (
          <div className="space-y-6">
            <div className="bg-[#0e141c] border border-[#1e293b] p-6 rounded-2xl">
              <h3 className="font-bold text-white text-lg">1,000-Domain Matrix &amp; Stage 1/2 Telemetry</h3>
              <p className="text-xs text-slate-400 mt-1">Industrial OS™ integration streams, anomaly detection, and multi-site compliance scoring.</p>
            </div>

            {/* Stage 1 Streams */}
            <div className="bg-[#0e141c] border border-[#1e293b] p-6 rounded-2xl space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-white text-base">Stage 1 — Industrial Streams ({stage1Report.totalStreams} Streams, {stage1Report.totalRecords} Records)</h4>
                <span className={`px-2.5 py-1 rounded text-xs font-mono font-bold ${
                  stage1Report.overallStatus === 'NOMINAL' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'
                }`}>
                  Status: {stage1Report.overallStatus}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {stage1Report.streams.map((stream) => (
                  <div key={stream.streamId} className="bg-[#111822] border border-slate-800 p-4 rounded-xl space-y-2 font-mono">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-white text-sm">{stream.streamId}</span>
                      <span className="text-xs text-slate-400">{stream.totalRecords} records</span>
                    </div>
                    <div className="text-xs space-y-1 text-slate-300">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Range:</span>
                        <span>{stream.minValue} → {stream.maxValue}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Average:</span>
                        <span>{stream.avgValue}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Anomalies:</span>
                        <span className={stream.anomalyCount > 0 ? "text-amber-400 font-bold" : "text-emerald-400"}>
                          {stream.anomalyCount} detected
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Stage 2 Site Profiles & Compliance */}
            <div className="bg-[#0e141c] border border-[#1e293b] p-6 rounded-2xl space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-white text-base">Stage 2 — Multi-Site Compliance &amp; System Health</h4>
                <span className="px-3 py-1 rounded bg-indigo-500/10 text-indigo-400 text-xs font-mono font-bold border border-indigo-500/30">
                  System Health Score: {stage2Report.systemHealthScore}%
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {stage2Report.siteProfiles.map((site) => {
                  const isFlagged = stage2Report.flaggedSites.includes(site.siteId);
                  return (
                    <div key={site.siteId} className={`bg-[#111822] border p-4 rounded-xl space-y-3 font-mono ${
                      isFlagged ? 'border-rose-500/40 bg-rose-500/5' : 'border-slate-800'
                    }`}>
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-white">{site.siteId}</span>
                        <span className={`text-[10px] px-2 py-0.5 rounded ${
                          isFlagged ? 'bg-rose-500/20 text-rose-300' : 'bg-emerald-500/20 text-emerald-300'
                        }`}>
                          {isFlagged ? 'FLAGGED' : 'COMPLIANT'}
                        </span>
                      </div>
                      <div className="text-xs text-slate-300 space-y-1">
                        <div>Name: <span className="text-white">{site.name}</span></div>
                        <div>Region: <span className="text-white">{site.region}</span></div>
                        <div>Compliance: <strong className={site.complianceScore >= 80 ? "text-emerald-400" : "text-rose-400"}>{site.complianceScore}%</strong></div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Recommendations */}
              <div className="mt-4 pt-4 border-t border-slate-800 space-y-2">
                <h5 className="text-xs font-mono text-slate-400 uppercase tracking-wider">Planetary Recommendations</h5>
                <ul className="space-y-1.5 text-xs text-slate-300 font-mono">
                  {stage2Report.recommendations.map((rec, i) => (
                    <li key={i} className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                      {rec}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: SOVEREIGN GATE & AUDIT */}
        {activeTab === 'gate' && (
          <div className="space-y-6 max-w-2xl mx-auto">
            <div className="bg-[#0e141c] border border-[#1e293b] p-8 rounded-2xl space-y-6">
              <div className="text-center space-y-2">
                <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center justify-center mx-auto">
                  {gateResult.unlocked ? <Unlock className="w-7 h-7" /> : <Lock className="w-7 h-7" />}
                </div>
                <h3 className="font-bold text-white text-xl">Sovereign Gate Authorization</h3>
                <p className="text-xs text-slate-400">Authorize operator access to unlock planetary overrides and system control.</p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-mono text-slate-400 mb-2">Select or Enter Operator Code:</label>
                  <select
                    value={operatorCode}
                    onChange={(e) => setOperatorCode(e.target.value)}
                    className="w-full bg-[#111822] border border-slate-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-emerald-500 font-mono mb-3"
                  >
                    {VALID_CODES.map((code) => (
                      <option key={code} value={code}>{code} (Access Level {authorizeGate(code).accessLevel})</option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={operatorCode}
                    onChange={(e) => setOperatorCode(e.target.value)}
                    placeholder="Or type custom operator code..."
                    className="w-full bg-[#111822] border border-slate-700 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 font-mono"
                  />
                </div>

                <div className="bg-[#111822] p-4 rounded-xl border border-slate-800 space-y-2 font-mono text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Gate Unlocked:</span>
                    <span className={gateResult.unlocked ? "text-emerald-400 font-bold" : "text-rose-400 font-bold"}>
                      {gateResult.unlocked ? "TRUE" : "FALSE"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Operator ID:</span>
                    <span className="text-white">{gateResult.operatorId ?? 'NONE'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Access Level:</span>
                    <span className="text-cyan-400 font-bold">Level {gateResult.accessLevel ?? 0}</span>
                  </div>
                </div>

                <button
                  onClick={() => showNotification(`Gate status updated for operator: ${operatorCode}`)}
                  className="w-full py-3 bg-emerald-500 text-black font-bold rounded-xl text-sm hover:bg-emerald-400 transition shadow-lg shadow-emerald-500/20"
                >
                  Verify &amp; Apply Gate Authorization
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: CEREMONY & MODES */}
        {activeTab === 'ceremony' && (
          <div className="space-y-6">
            <div className="bg-[#0e141c] border border-[#1e293b] p-6 rounded-2xl">
              <h3 className="font-bold text-white text-lg">Ceremony Mode &amp; Planetary Operator Modes</h3>
              <p className="text-xs text-slate-400 mt-1">Align system governance with tribal law, scientific observation, or ancestral continuity.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {[
                { id: 'PLANETARY', label: 'Planetary Mode', desc: 'Global coordination & rhythm alignment' },
                { id: 'TRIBAL', label: 'Tribal Mode', desc: 'Cultural governance & lore boundaries' },
                { id: 'SCIENTIFIC', label: 'Scientific Mode', desc: 'Atmospheric & ecological telemetry' },
                { id: 'SOVEREIGN', label: 'Sovereign Mode', desc: 'Local offline edge autonomy' },
                { id: 'CEREMONY', label: 'Ceremony Mode', desc: 'Country-first ancestral initialization' },
              ].map((mode) => (
                <div
                  key={mode.id}
                  onClick={() => {
                    setUserMode(mode.id as any);
                    showNotification(`Switched to ${mode.label}`);
                  }}
                  className={`bg-[#0e141c] border p-5 rounded-2xl cursor-pointer transition flex flex-col justify-between space-y-4 ${
                    userMode === mode.id
                      ? 'border-emerald-500 bg-emerald-500/5 shadow-lg shadow-emerald-500/10'
                      : 'border-[#1e293b] hover:border-slate-600'
                  }`}
                >
                  <div>
                    <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-wider">MODE</span>
                    <h4 className="font-bold text-white text-base mt-1">{mode.label}</h4>
                    <p className="text-xs text-slate-400 mt-1">{mode.desc}</p>
                  </div>
                  <div className="text-xs font-mono text-slate-500 pt-2 border-t border-slate-800">
                    {userMode === mode.id ? '● ACTIVE' : '○ Select'}
                  </div>
                </div>
              ))}
            </div>

            {/* Ancestral Boot Sequence Log */}
            <div className="bg-[#0e141c] border border-[#1e293b] p-6 rounded-2xl space-y-3 font-mono">
              <h4 className="font-bold text-white text-sm flex items-center gap-2">
                <Terminal className="w-4 h-4 text-emerald-400" />
                Ancestral Boot Sequence Log (Country-First Initialization)
              </h4>
              <div className="bg-[#111822] p-4 rounded-xl border border-slate-800 text-xs text-slate-300 space-y-1.5">
                <div>[01] Barefoot grounding .................................................... <span className="text-emerald-400">OK</span></div>
                <div>[02] Country-first alignment ............................................. <span className="text-emerald-400">OK</span></div>
                <div>[03] Listening to tides &amp; seasonal breath ............................... <span className="text-emerald-400">OK</span></div>
                <div>[04] Reading wind corridors &amp; atmospheric telemetry ................... <span className="text-emerald-400">OK</span></div>
                <div>[05] Acknowledging all tribes and cultural boundaries .................. <span className="text-emerald-400">OK</span></div>
                <div>[06] Activating 50-Agent Neural Constellation ............................ <span className="text-emerald-400">OK</span></div>
                <div>[07] Enforcing Planetary Return (&gt; Extraction) .......................... <span className="text-emerald-400">VERIFIED</span></div>
              </div>
            </div>
          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="border-t border-[#1b2631] bg-[#0b1015] py-4 text-center text-xs text-slate-500 font-mono">
        <p>CONSTELLATION OS™ · System Operator: EARTH—I PTY LTD · ABN 15 698 220 692</p>
      </footer>
    </div>
  );
}
