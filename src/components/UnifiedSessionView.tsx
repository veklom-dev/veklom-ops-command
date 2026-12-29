import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  FileJson,
  Play,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Sparkles,
  XCircle,
} from 'lucide-react';

interface UnifiedSessionProjection {
  sessionId: string;
  title?: string;
  intent?: string;
  version?: number;
  status?: string;
  initiator?: string;
  modelId?: string;
  updatedAt?: string;
  receiptDigest?: string;
  evidenceTier?: string;
  lastDecision?: string;
  violationCode?: string;
  params?: Record<string, number>;
  [key: string]: unknown;
}

interface UnifiedListResponse {
  schema: string;
  eStopHalted: boolean;
  systemEpoch: number;
  sessions: UnifiedSessionProjection[];
}

interface UnifiedSessionViewProps {
  onOpenReport: (title: string, data: unknown) => void;
}

const DEFAULT_SESSION_ID = 'VEKLOM-UNIFIED-SESSION-001';

export const UnifiedSessionView: React.FC<UnifiedSessionViewProps> = ({ onOpenReport }) => {
  const [sessions, setSessions] = useState<UnifiedSessionProjection[]>([]);
  const [selectedId, setSelectedId] = useState<string>(DEFAULT_SESSION_ID);
  const [selectedDetail, setSelectedDetail] = useState<Record<string, unknown> | null>(null);
  const [eStopHalted, setEStopHalted] = useState(false);
  const [systemEpoch, setSystemEpoch] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [connected, setConnected] = useState<boolean | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastActionResult, setLastActionResult] = useState<{
    kind: 'allow' | 'deny' | 'info';
    message: string;
    detail?: unknown;
  } | null>(null);

  const [newSessionId, setNewSessionId] = useState(DEFAULT_SESSION_ID);
  const [paramName, setParamName] = useState('foldDepth');
  const [paramValue, setParamValue] = useState<number>(4);

  const fetchSessions = useCallback(async () => {
    const isLocal =
      typeof window !== 'undefined' &&
      (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
    if (!isLocal) {
      setConnected(false);
      setLoading(false);
      setErrorMsg('Static showcase mode — start agent-in-a-box backend on http://127.0.0.1:8450 for live unified sessions.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/unified/sessions', { cache: 'no-store' });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status} from /api/unified/sessions`);
      }
      const data = (await res.json()) as UnifiedListResponse;
      setConnected(true);
      setErrorMsg(null);
      setEStopHalted(Boolean(data.eStopHalted));
      setSystemEpoch(Number(data.systemEpoch ?? 0));
      const list = Array.isArray(data.sessions) ? data.sessions : [];
      setSessions(list);
      if (list.length > 0 && !list.some((s) => s.sessionId === selectedId)) {
        setSelectedId(list[0].sessionId);
      }
    } catch (err) {
      setConnected(false);
      setErrorMsg(
        err instanceof Error
          ? `${err.message} — ensure agent-in-a-box backend is running on http://127.0.0.1:8450`
          : 'Unable to reach agent-in-a-box unified session backend on :8450.'
      );
    } finally {
      setLoading(false);
    }
  }, [selectedId]);

  const fetchSessionDetail = useCallback(async (id: string) => {
    if (!id) return;
    try {
      const res = await fetch(`/api/unified/sessions/${encodeURIComponent(id)}`, {
        cache: 'no-store',
      });
      if (res.status === 404) {
        setSelectedDetail(null);
        return;
      }
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = (await res.json()) as Record<string, unknown>;
      setSelectedDetail(data);
    } catch {
      setSelectedDetail(null);
    }
  }, []);

  useEffect(() => {
    void fetchSessions();
  }, [fetchSessions]);

  useEffect(() => {
    if (connected && selectedId) {
      void fetchSessionDetail(selectedId);
    }
  }, [connected, selectedId, fetchSessionDetail]);

  const handleCreateSession = async () => {
    setErrorMsg(null);
    try {
      const res = await fetch('/api/unified/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: newSessionId.trim() || DEFAULT_SESSION_ID,
          title: 'VEKLOM Unified Session Bridge',
          intent: 'Studio -> Authority -> Command live closed-loop verification',
          initiator: 'command-factory',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLastActionResult({
          kind: 'deny',
          message: `Create rejected (HTTP ${res.status}): ${data?.error || 'Authority denied'}`,
          detail: data,
        });
        return;
      }
      const createdId = String(data?.session?.sessionId || newSessionId.trim());
      setSelectedId(createdId);
      setSelectedDetail(data);
      setLastActionResult({
        kind: 'allow',
        message: `Session "${createdId}" created (version ${data?.session?.version ?? 1})`,
        detail: data,
      });
      await fetchSessions();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Create session request failed.');
    }
  };

  const handleControlAdjustment = async (targetValue: number, reason: string) => {
    if (!selectedId) return;
    setErrorMsg(null);
    const currentVersion =
      typeof (selectedDetail?.session as { version?: number } | undefined)?.version === 'number'
        ? (selectedDetail?.session as { version: number }).version
        : undefined;
    try {
      const res = await fetch(`/api/unified/sessions/${encodeURIComponent(selectedId)}/control`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paramName: paramName.trim() || 'foldDepth',
          value: targetValue,
          actor: 'command-factory',
          reason,
          expectedVersion: currentVersion,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLastActionResult({
          kind: 'deny',
          message: `Authority refused (HTTP ${res.status}): ${data?.error || 'Policy violation'}`,
          detail: data,
        });
        await fetchSessions();
        await fetchSessionDetail(selectedId);
        return;
      }
      setSelectedDetail(data);
      setLastActionResult({
        kind: 'allow',
        message: `Control committed: ${paramName}=${targetValue} (version ${data?.session?.version ?? '?'})`,
        detail: data,
      });
      await fetchSessions();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Control adjustment failed.');
    }
  };

  const handleImprove = async () => {
    if (!selectedId) return;
    setErrorMsg(null);
    const currentVersion =
      typeof (selectedDetail?.session as { version?: number } | undefined)?.version === 'number'
        ? (selectedDetail?.session as { version: number }).version
        : undefined;
    try {
      const res = await fetch(`/api/unified/sessions/${encodeURIComponent(selectedId)}/improve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          actor: 'github-copilot-mcp',
          summary: 'Bounded improvement from structured evidence report',
          expectedVersion: currentVersion,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLastActionResult({
          kind: 'deny',
          message: `Improve refused (HTTP ${res.status}): ${data?.error || 'Policy violation'}`,
          detail: data,
        });
        return;
      }
      setSelectedDetail(data);
      setLastActionResult({
        kind: 'allow',
        message: `Governed improvement committed (version ${data?.session?.version ?? '?'})`,
        detail: data,
      });
      await fetchSessions();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Governed improve request failed.');
    }
  };

  const activeSessionObj = (selectedDetail?.session ?? null) as Record<string, unknown> | null;
  const commandFactoryObj = (selectedDetail?.commandFactory ?? null) as Record<string, unknown> | null;
  const copilotReportObj = (selectedDetail?.copilotReport ?? null) as Record<string, unknown> | null;

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="rounded-xl border border-[#26303d] bg-[#10151d] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#66e3c4] flex items-center gap-2">
            <Activity className="w-3.5 h-3.5" />
            VEKLOM-UNIFIED-SESSION-001 · Live Bridge
          </div>
          <h2 className="text-xl font-bold text-[#eef3f8] mt-1">
            Studio → Authority → Command Live Session Plane
          </h2>
          <p className="text-xs text-[#8d9aaa] mt-1">
            Proxied live from <code className="text-[#eef3f8]">/api/unified/*</code> →{' '}
            <code className="text-[#66e3c4]">http://127.0.0.1:8450</code> (Agent In A Box backend, zero overlap with CapabilityOS).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
          <span
            className={`px-2.5 py-1 rounded-full border flex items-center gap-1.5 ${
              connected === true
                ? 'bg-[#10241b] border-[#66e3c4]/40 text-[#66e3c4]'
                : connected === false
                ? 'bg-[#2a1414] border-[#ff7a7a]/40 text-[#ff7a7a]'
                : 'bg-[#181f2a] border-[#26303d] text-[#8d9aaa]'
            }`}
          >
            {connected === true ? (
              <ShieldCheck className="w-3.5 h-3.5" />
            ) : connected === false ? (
              <XCircle className="w-3.5 h-3.5" />
            ) : (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            )}
            {connected === true
              ? 'BRIDGE.VERIFIED'
              : connected === false
              ? 'BRIDGE.DISCONNECTED'
              : 'BRIDGE.DISCOVERY'}
          </span>

          <span
            className={`px-2.5 py-1 rounded-full border flex items-center gap-1.5 ${
              eStopHalted
                ? 'bg-[#2a1414] border-[#ff7a7a]/40 text-[#ff7a7a]'
                : 'bg-[#10151d] border-[#26303d] text-[#8d9aaa]'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            {eStopHalted ? 'E-STOP 423 HALTED' : `Epoch ${systemEpoch}`}
          </span>

          <button
            onClick={() => void fetchSessions()}
            disabled={loading}
            className="px-3 py-1.5 rounded-lg bg-[#151c27] border border-[#26303d] text-[#eef3f8] hover:border-[#66e3c4] transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Error State */}
      {errorMsg && (
        <div className="rounded-lg border border-[#ff7a7a]/40 bg-[#2a1414]/60 p-4 text-xs text-[#ffb3b3] flex items-start gap-2.5 font-mono">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#ff7a7a]" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Last Action Result Banner */}
      {lastActionResult && (
        <div
          className={`rounded-lg border p-3.5 text-xs font-mono flex items-center justify-between gap-3 ${
            lastActionResult.kind === 'allow'
              ? 'border-[#66e3c4]/40 bg-[#10241b]/60 text-[#66e3c4]'
              : lastActionResult.kind === 'deny'
              ? 'border-[#ffca6b]/40 bg-[#2e2410]/60 text-[#ffca6b]'
              : 'border-[#26303d] bg-[#121720] text-[#8d9aaa]'
          }`}
        >
          <div className="flex items-center gap-2">
            {lastActionResult.kind === 'allow' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <ShieldAlert className="w-4 h-4 shrink-0" />
            )}
            <span>{lastActionResult.message}</span>
          </div>
          {lastActionResult.detail !== undefined && (
            <button
              onClick={() => onOpenReport('Last Authority Verdict', lastActionResult.detail)}
              className="underline hover:text-[#eef3f8] cursor-pointer shrink-0"
            >
              Inspect JSON
            </button>
          )}
        </div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left: Create + Active Sessions */}
        <div className="space-y-4">
          <div className="rounded-xl border border-[#26303d] bg-[#10151d] p-4 space-y-3">
            <h3 className="text-xs font-mono uppercase tracking-wider text-[#8d9aaa] flex items-center gap-2">
              <Play className="w-3.5 h-3.5 text-[#66e3c4]" />
              1. Create Session
            </h3>
            <input
              type="text"
              value={newSessionId}
              onChange={(e) => setNewSessionId(e.target.value)}
              placeholder={DEFAULT_SESSION_ID}
              className="w-full px-3 py-2 rounded-lg bg-[#0b0e13] border border-[#26303d] text-xs font-mono text-[#eef3f8] focus:outline-none focus:border-[#66e3c4]"
            />
            <button
              onClick={() => void handleCreateSession()}
              className="w-full px-3 py-2 rounded-lg bg-[#66e3c4] text-[#0b0e13] font-semibold text-xs hover:bg-[#52d1b2] transition-colors cursor-pointer"
            >
              Create / Bind Session
            </button>
          </div>

          <div className="rounded-xl border border-[#26303d] bg-[#10151d] p-4 space-y-2.5">
            <h3 className="text-xs font-mono uppercase tracking-wider text-[#8d9aaa]">
              Active Sessions ({sessions.length})
            </h3>
            {sessions.length === 0 ? (
              <div className="text-xs text-[#8d9aaa] py-3">
                No active sessions yet. Create one above to start the closed loop.
              </div>
            ) : (
              <div className="space-y-2">
                {sessions.map((s) => (
                  <button
                    key={s.sessionId}
                    onClick={() => setSelectedId(s.sessionId)}
                    className={`w-full text-left p-2.5 rounded-lg border text-xs font-mono transition-colors cursor-pointer ${
                      selectedId === s.sessionId
                        ? 'bg-[#151c27] border-[#66e3c4] text-[#eef3f8]'
                        : 'bg-[#0b0e13] border-[#26303d] text-[#8d9aaa] hover:text-[#eef3f8]'
                    }`}
                  >
                    <div className="font-bold truncate">{s.sessionId}</div>
                    <div className="text-[10px] opacity-80 mt-0.5 flex justify-between">
                      <span>v{String(s.version ?? 1)}</span>
                      <span>{String(s.status ?? 'active')}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Middle: Control + Falsifier + Improve */}
        <div className="space-y-4">
          <div className="rounded-xl border border-[#26303d] bg-[#10151d] p-4 space-y-3">
            <h3 className="text-xs font-mono uppercase tracking-wider text-[#8d9aaa] flex items-center gap-2">
              <Sliders className="w-3.5 h-3.5 text-[#66e3c4]" />
              2. Inline Authority Control Gate
            </h3>
            <div className="grid grid-cols-2 gap-2">
              <label className="text-[11px] font-mono text-[#8d9aaa] space-y-1">
                <span>Parameter</span>
                <input
                  type="text"
                  value={paramName}
                  onChange={(e) => setParamName(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded bg-[#0b0e13] border border-[#26303d] text-xs text-[#eef3f8]"
                />
              </label>
              <label className="text-[11px] font-mono text-[#8d9aaa] space-y-1">
                <span>Value</span>
                <input
                  type="number"
                  value={paramValue}
                  onChange={(e) => setParamValue(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 rounded bg-[#0b0e13] border border-[#26303d] text-xs text-[#eef3f8]"
                />
              </label>
            </div>

            <div className="flex flex-col gap-2 pt-1">
              <button
                onClick={() => void handleControlAdjustment(paramValue, 'Operator bounded adjustment')}
                disabled={!selectedId}
                className="w-full px-3 py-2 rounded-lg bg-[#151c27] border border-[#66e3c4]/50 text-[#66e3c4] text-xs font-mono hover:bg-[#1a2634] transition-colors cursor-pointer disabled:opacity-40"
              >
                Commit Control (Allow Path)
              </button>
              <button
                onClick={() =>
                  void handleControlAdjustment(99, 'Hostile falsifier: out-of-bounds parameter probe')
                }
                disabled={!selectedId}
                className="w-full px-3 py-2 rounded-lg bg-[#2e2410] border border-[#ffca6b]/40 text-[#ffca6b] text-xs font-mono hover:bg-[#3a2d14] transition-colors cursor-pointer disabled:opacity-40"
              >
                Test Policy Refusal (value=99 Falsifier)
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-[#26303d] bg-[#10151d] p-4 space-y-3">
            <h3 className="text-xs font-mono uppercase tracking-wider text-[#8d9aaa] flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-[#66e3c4]" />
              3. Closed-Loop Copilot Improve
            </h3>
            <p className="text-xs text-[#8d9aaa]">
              Submits a bounded patch derived from the structured evidence report (no screenshots).
            </p>
            <button
              onClick={() => void handleImprove()}
              disabled={!selectedId}
              className="w-full px-3 py-2 rounded-lg bg-[#151c27] border border-[#26303d] text-[#eef3f8] text-xs font-mono hover:border-[#66e3c4] transition-colors cursor-pointer disabled:opacity-40"
            >
              Run Governed Improvement
            </button>
          </div>
        </div>

        {/* Right: Live Projection & Evidence */}
        <div className="rounded-xl border border-[#26303d] bg-[#10151d] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-mono uppercase tracking-wider text-[#8d9aaa] flex items-center gap-2">
              <FileJson className="w-3.5 h-3.5 text-[#66e3c4]" />
              4. Authoritative Projection
            </h3>
            {selectedDetail && (
              <button
                onClick={() => onOpenReport(`Unified Session: ${selectedId}`, selectedDetail)}
                className="text-[11px] font-mono text-[#66e3c4] hover:underline cursor-pointer"
              >
                Full JSON
              </button>
            )}
          </div>

          {!activeSessionObj ? (
            <div className="text-xs text-[#8d9aaa] py-6 text-center">
              Select or create a session to inspect live authority state and structured evidence.
            </div>
          ) : (
            <div className="space-y-3 text-xs font-mono">
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded bg-[#0b0e13] border border-[#26303d] p-2.5">
                  <div className="text-[10px] text-[#8d9aaa]">Session ID</div>
                  <div className="text-[#eef3f8] truncate">{String(activeSessionObj.sessionId ?? '')}</div>
                </div>
                <div className="rounded bg-[#0b0e13] border border-[#26303d] p-2.5">
                  <div className="text-[10px] text-[#8d9aaa]">Version</div>
                  <div className="text-[#66e3c4] font-bold">v{String(activeSessionObj.version ?? 1)}</div>
                </div>
              </div>

              <div className="rounded bg-[#0b0e13] border border-[#26303d] p-2.5 max-h-64 overflow-auto">
                <div className="text-[10px] text-[#8d9aaa] mb-1">Command Factory Projection</div>
                <pre className="text-[10px] text-[#cbd5e1] whitespace-pre-wrap break-all">
                  {JSON.stringify(commandFactoryObj ?? activeSessionObj, null, 2)}
                </pre>
              </div>

              {copilotReportObj && (
                <button
                  onClick={() => onOpenReport(`Copilot Report: ${selectedId}`, copilotReportObj)}
                  className="w-full px-3 py-1.5 rounded bg-[#151c27] border border-[#26303d] text-[#8d9aaa] hover:text-[#66e3c4] hover:border-[#66e3c4] text-[11px] cursor-pointer"
                >
                  Inspect Structured Copilot Report
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
