import React, { useState } from "react";
import {
  VeklomActivityCue,
  VeklomEcosystemHeader,
  VeklomEcosystemSections,
  useVeklomLocale,
} from "../kit/VeklomEcosystemKit";
import { EDGE_API_BASE, getOrCreateMeterKey } from "../kit/veklom-ecosystem-kit.js";

interface OpsEcosystemLandingProps {
  onOpenShowcase: () => void;
}

const OPS_PROFILES = {
  fleet: {
    labelEn: "9-Department Fleet Sync",
    labelFr: "Synchro flotte 9 départements",
    payload: '{"fleet":"core-backend-4","departments":9,"regions":["YYZ","IAD","CDG"],"gateMode":"POLTERGEIST_BOUND"}',
    attack: false,
  },
  continuum: {
    labelEn: "CapabilityOS Continuum Gate",
    labelFr: "Porte Continuum CapabilityOS",
    payload: '{"continuum":"vgs-004","ledger":"hardware-attested","approver":"gate-quorum-ok"}',
    attack: false,
  },
  override: {
    labelEn: "Unapproved Critical Override (423 Block)",
    labelFr: "Forçage critique non approuvé (Blocage 423)",
    payload: '{"risk":"critical","requiresApproval":true,"gateToken":"MISSING","expectedHttp":423}',
    attack: true,
  },
} as const;

export function OpsEcosystemLanding({ onOpenShowcase }: OpsEcosystemLandingProps) {
  const [locale] = useVeklomLocale();
  const isFr = locale === "fr-CA";

  const [profile, setProfile] = useState<keyof typeof OPS_PROFILES>("fleet");
  const [payload, setPayload] = useState<string>(OPS_PROFILES.fleet.payload);
  const [running, setRunning] = useState(false);
  const [cueCondition, setCueCondition] = useState<"present" | "active" | "verified" | "failed">("present");
  const [output, setOutput] = useState<string>(
    isFr
      ? "Prêt. Évaluez un ordre d’opération multi-régions ou testez le verrouillage d’approbation critique sur Cloudflare Edge."
      : "Ready. Dispatch a multi-region fleet gate probe or test critical approval containment on Cloudflare Edge."
  );

  const runOpsProbe = async (forceAttack?: boolean) => {
    setRunning(true);
    setCueCondition("active");
    const isAttack = forceAttack ?? OPS_PROFILES[profile].attack;
    try {
      const meterKey = getOrCreateMeterKey();
      const res = await fetch(`${EDGE_API_BASE}/api/demo/execute`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          meterKey,
          product: "ops-showcase",
          action: isAttack ? "critical_gate_unapproved" : `ops_dispatch_${profile}`,
          payload,
          attackSimulation: isAttack,
        }),
      });
      const data = await res.json();
      window.dispatchEvent(new CustomEvent("veklom:entitlement", { detail: data }));

      if (res.status === 423) setCueCondition("failed");
      else if (res.ok) setCueCondition("verified");
      else setCueCondition("present");

      setOutput(
        JSON.stringify(
          {
            httpStatus: res.status,
            epistemicState: data.epistemicState,
            surface: "PUBLIC_SHOWCASE (ops.veklom.com gated behind CF Access)",
            edgeColo: data.colo,
            payloadSha256: data.payloadSha256,
            receiptDigest: data.receiptDigest,
            meter: data.meter
              ? {
                  freeUsed: data.meter.freeUsed,
                  freeLimit: data.meter.freeLimit,
                  blockedCount: data.meter.blockedCount,
                  billedUsd: data.meter.billedUsd,
                }
              : null,
          },
          null,
          2
        )
      );
    } catch (err) {
      setCueCondition("failed");
      setOutput(err instanceof Error ? err.message : "Ops showcase probe failed.");
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="vk-scope min-h-screen bg-[#0B1219] text-white">
      <VeklomEcosystemHeader
        activeProduct="ops-showcase"
        productLabel="Ops Showcase"
        primaryCtaHref="#demo"
        primaryCtaLabel={isFr ? "Essayer la démo" : "Try Live Demo"}
      />

      <section id="demo" className="py-12 border-b border-[#1E3345] bg-[#0B1219]">
        <div className="vk-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
            <div className="lg:col-span-6 space-y-5">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="vk-badge vk-badge-cyan">
                  {isFr ? "VITRINE PUBLIQUE · OPS MULTI-RÉGIONS" : "PUBLIC SHOWCASE · MULTI-REGION OPS"}
                </span>
                <VeklomActivityCue
                  kind="system"
                  condition={cueCondition}
                  liveness="healthy"
                  showToken
                  domain="OPS"
                />
              </div>

              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white leading-tight">
                {isFr
                  ? "Veklom Ops Command — Vitrine publique du plan de contrôle de flotte"
                  : "Veklom Ops Command — Multi-Region Fleet Operations Showcase"}
              </h1>

              <p className="text-[#CBD5E1] text-base leading-relaxed">
                {isFr
                  ? "Vitrine publique de la console d’opérations VEKLOM reliant les 9 départements, le Gate Approver humain dans la boucle, Core Backend 4 et le continuum CapabilityOS (ops.veklom.com reste protégé par Cloudflare Access)."
                  : "Public showcase of the VEKLOM cross-repository operations control plane uniting 9 departments, human-in-the-loop Gate Approver, Core Backend 4, and the CapabilityOS continuum (ops.veklom.com remains protected under Cloudflare Access)."}
              </p>

              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => void runOpsProbe()}
                  disabled={running}
                  className="vk-btn vk-btn-primary"
                >
                  {running
                    ? isFr
                      ? "Validation Gate..."
                      : "Dispatching Gate Probe..."
                    : isFr
                      ? "Valider la porte d’opération"
                      : "Evaluate Fleet Gate"}
                </button>
                <button type="button" onClick={onOpenShowcase} className="vk-btn">
                  {isFr ? "Ouvrir l’interface Ops complète →" : "Open Full Ops Showcase Console →"}
                </button>
                <a href="#downloads" className="vk-btn">
                  {isFr ? "Télécharger / CLI" : "Download / CLI"}
                </a>
                <a href="#join" className="vk-btn vk-btn-verified">
                  {isFr ? "S’inscrire et adhérer" : "Sign Up & Join"}
                </a>
              </div>

              <div className="grid grid-cols-3 gap-3 pt-2">
                <div className="vk-stat-box">
                  <div className="vk-stat-label">{isFr ? "DÉPARTEMENTS" : "FLEET MATRIX"}</div>
                  <div className="vk-stat-val text-[#22D3EE]">9 DEPTS</div>
                </div>
                <div className="vk-stat-box">
                  <div className="vk-stat-label">{isFr ? "ADMIN OPS" : "ADMIN PLANE"}</div>
                  <div className="vk-stat-val">CF ACCESS</div>
                </div>
                <div className="vk-stat-box">
                  <div className="vk-stat-label">{isFr ? "IMMUNITÉ 423" : "423 IMMUNITY"}</div>
                  <div className="vk-stat-val text-[#10B981]">$0.00</div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 vk-card space-y-4">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="vk-kicker" style={{ marginBottom: 0 }}>
                  {isFr ? "DÉMO INTERACTIVE EN DIRECT · OPS-SHOWCASE.VEKLOM.COM" : "INTERACTIVE LIVE DEMO · OPS-SHOWCASE.VEKLOM.COM"}
                </div>
                <span className="vk-badge vk-badge-cyan">vgpu.veklom.com/api/demo/execute</span>
              </div>

              <div className="flex flex-wrap gap-2">
                {(Object.keys(OPS_PROFILES) as Array<keyof typeof OPS_PROFILES>).map((key) => {
                  const p = OPS_PROFILES[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        setProfile(key);
                        setPayload(p.payload);
                      }}
                      className={`vk-btn ${profile === key ? "vk-btn-primary" : ""}`}
                      style={{ padding: "5px 10px", fontSize: "11.5px" }}
                    >
                      {isFr ? p.labelFr : p.labelEn}
                    </button>
                  );
                })}
              </div>

              <div>
                <label className="vk-stat-label block mb-1">
                  {isFr ? "Ordre d’opération / Charge Gate" : "Fleet Dispatch / Gate Payload"}
                </label>
                <textarea
                  rows={3}
                  value={payload}
                  onChange={(e) => setPayload(e.target.value)}
                  className="vk-input"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => void runOpsProbe(false)}
                  disabled={running}
                  className="vk-btn vk-btn-primary"
                >
                  {isFr ? "Exécuter (200)" : "Execute Gate (200)"}
                </button>
                <button
                  type="button"
                  onClick={() => void runOpsProbe(true)}
                  disabled={running}
                  className="vk-btn vk-btn-danger"
                >
                  {isFr ? "Tester blocage critique (423 · $0.00)" : "Test Critical Block (423 · $0.00)"}
                </button>
              </div>

              <div>
                <div className="vk-stat-label mb-1">
                  {isFr ? "Verdict Gate Approver et compteur D1" : "Gate Approver Verdict & D1 Edge Meter"}
                </div>
                <pre className="vk-console">{output}</pre>
              </div>
            </div>
          </div>
        </div>
      </section>

      <VeklomEcosystemSections
        activeProduct="ops-showcase"
        productLabel="Ops Showcase"
        repo="veklom-ops-command"
        packageName="@veklom/ops-command"
        cliCommand="git clone https://github.com/veklom-dev/veklom-ops-command.git"
        quickstartCmd="npm install && npm run build"
      />
    </div>
  );
}
