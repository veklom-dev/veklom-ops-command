<div align="center">

<img src="./assets/veklom-logo.svg" alt="VEKLOM" width="96">

# Ops Command by Veklom

### Standalone cross-repository operating control plane & unified session bridge.

**A VEKLOM Technology Product**

[Website](https://veklom.com/) |
[Architecture Lock](./CURRENT_ARCHITECTURE_LOCK.md) |
[Manifest](./veklom.yaml) |
[Security](./SECURITY.md) |
[Licensing](./LICENSE)

</div>

---

# 01. Corporate & Product Identity

| Field | Value |
| --- | --- |
| Legal Entity | Veklom Inc. |
| Jurisdiction | Canada (CBCA) |
| Corporate Statute | Canada Business Corporations Act |
| Product | Ops Command by Veklom |
| Product ID | `VKLM-OPS-COMMAND-001` |
| Division | Capability OS & Operations Control Plane |
| Repository Type | Source |
| Product Version | `0.2.0` |
| Documentation Version | `VGS-004` (`1.0.0-draft`) |
| Development Status | `EXPERIMENTAL` |
| Verification Status | `PENDING` (local build & proxy verified; independent audit pending) |
| Ownership Status | `PENDING_VERIFICATION` |
| License | `PENDING_REVIEW` (see `LICENSE`) |
| Maintainer | PENDING |
| Last Reviewed | `2026-12-28` |

Corporate identity does not establish ownership of every asset contained in this repository.

---

# 02. Executive Overview

## What is Ops Command by Veklom?

**Ops Command by Veklom** (`veklom-ops-command`) is a standalone React 19 + TypeScript + Vite + Tailwind CSS operating control plane for VEKLOM's Capability OS continuum. It unifies the **Unified Session Bridge** (`VEKLOM-UNIFIED-SESSION-001`), the **Private Founder Control Cockpit**, **Core Backend 4** service monitoring, the **9 Autonomous Departments**, **Toolbox Meetings**, the **WebCrypto Ed25519 Veklom Gate Approver**, and the **Capability OS Continuum Explorer** into a single operator surface locked to non-overlapping local port **`8500`**.

## Who is it for?
- Platform operators and engineering leads governing AI-assisted development loops.
- Security and compliance evaluators reviewing fail-closed authority gates and session projections.

## Who is it not for?
- Unauthenticated public exposure of authority endpoints (place behind **Cloudflare Access** before sharing).
- Production compliance certification claims without independent third-party assurance.

---

# 03. Problem, Solution & Differentiation

| Capability | VEKLOM Approach | Evidence |
| --- | --- | --- |
| Unified Session Bridge | Connects `agent-in-a-box` (`:8450`) to Ops Command (`:8500`) via `/api/unified/*` with optimistic concurrency (`expectedVersion`) | `VKLM-CAP-001` |
| Device-Bound Gate Approval | Non-extractable WebCrypto Ed25519 keys in IndexedDB with 1.1s hold-to-approve single-use tokens | `VKLM-CAP-002` |
| Continuum Lock | Interactive explorer over `continuum/VEKLOM_CONTINUUM_MANIFEST.json` invariants | `VKLM-CAP-003` |

No competitive superiority is implied without documented comparative testing.

---

# 04. Capabilities & Maturity

| ID | Capability | Status | Falsification Condition |
| --- | --- | --- | --- |
| `VKLM-CAP-001` | Unified Session Bridge (`VEKLOM-UNIFIED-SESSION-001`) | `IMPLEMENTED` | `GET /api/unified/sessions` fails to return `veklom.unified.session.list.v1` or mutates state under HTTP `423` E-Stop |
| `VKLM-CAP-002` | Veklom Gate Approver (WebCrypto Ed25519) | `IMPLEMENTED` | Approval token can be replayed or key material is extractable |
| `VKLM-CAP-003` | Capability OS Continuum Explorer | `IMPLEMENTED` | Displayed invariants diverge from `continuum/VEKLOM_CONTINUUM_MANIFEST.json` |

---

# 05. System Architecture & Trust Boundaries

- **Frontend Surface**: `http://127.0.0.1:8500` (`strictPort: true`, loopback-only; public route `ops.veklom.com` pending DNS CNAME).
- **Proxied Authority API**: `/api/unified/*` → `http://127.0.0.1:8450` (`agent-in-a-box` backend; public route `studio.veklom.com` pending DNS CNAME).
- **Zero-Overlap Port Rule**: Keeps clear of CapabilityOS reserved ranges (`3000–3099`, `8000–8099`), RaftSlab (`8100`), V-Chip Sentinel (`8200`), and `vgpu-fabric-os` (`8300`/`8399`).
- **Sole Consequence Authority**: **CAPPO** remains the sole consequence authority; **GnomLedger / PGL** remains the canonical evidence domain.

---

# 06. Product Boundaries & Limitations

| ID | Limitation | Impact | Mitigation |
| --- | --- | --- | --- |
| `VKLM-LIM-001` | Public DNS CNAMEs for `ops.veklom.com` and `studio.veklom.com` not yet active | External resolution fails until DNS records exist | Access locally via `http://127.0.0.1:8500/#unified` |
| `VKLM-LIM-002` | Build warnings for `eval()` in `AntigravityDesktopIde.tsx` and bundle size >500 kB | Security lint warning and larger initial bundle | Planned removal and dynamic import splitting |

---

# 07. System Requirements

| Requirement | Specification |
| --- | --- |
| Operating System | Windows 11 / Linux / macOS |
| Runtime | Node.js `>= 22.12 LTS` |
| Network | Loopback (`127.0.0.1:8500` + `127.0.0.1:8450`) |

---

# 08. Installation & Quick Start

```bash
# Install dependencies
npm install

# Start Ops Command dev server (strict loopback port 8500)
npm run dev

# Type-check and build for production
npm run lint
npm run build
```

---

# 09. Reproducibility & Evidence

```bash
# 1. Verify TypeScript types (0 errors)
npm run lint

# 2. Verify production Vite build
npm run build

# 3. Verify live unified session proxy (with agent-in-a-box running on :8450)
curl http://127.0.0.1:8500/api/unified/sessions
```

Independent third-party verification status: **PENDING**.

---

# 10. Security & Privacy

- All sensitive operations are fail-closed behind inline backend policy gates and HTTP `423` E-Stop.
- No secrets, private keys, or credentials belong in this repository or in `veklom.yaml`.
- References to PIPEDA and Québec Law 25 are design considerations and do not constitute proof of compliance.

---

# 11. Intellectual Property & Licensing

Veklom Inc. identifies this repository as part of its technology portfolio. This designation does not independently establish legal ownership of every included asset. No patent protection or trademark registration is implied unless explicitly documented.

---

# 14. Machine & AI Discovery

- Manifest: [`./veklom.yaml`](./veklom.yaml)
- Discovery metadata does **not** grant execution authority, private source access, or permission to bypass authentication.

---

# 17. Roadmap

- **Implemented**: Unified Session Bridge (`VEKLOM-UNIFIED-SESSION-001`), Ed25519 Gate Approver, Continuum Explorer, zero-overlap port lock (`:8500`).
- **In Progress**: Remove `eval()` warning, code-split main bundle, configure DNS CNAMEs + Cloudflare Access for `ops.veklom.com`.
- **Planned**: JSON Schema validator + GitHub Actions VGS-004 compliance gate.

---

# 19. Federal Incorporation Disclaimer & Legal Notices

Veklom Inc. is identified as a Canadian corporation incorporated under the Canada Business Corporations Act. Federal incorporation does not constitute Government of Canada endorsement, regulatory certification, approval of software or security claims, patent protection, trademark registration, automatic IP transfer, or a guarantee of commercial or technical performance.

Copyright © 2026 Veklom Inc. All rights reserved except as expressly permitted by applicable licenses.

---

<div align="center">

**VEKLOM**
*Where Cloud Meets Its Private Side.*
Canadian Technology · Governed Execution · Sovereign Infrastructure
[https://veklom.com](https://veklom.com) · Standard: `VGS-004` (`1.0.0-draft`) · Last Reviewed: `2026-12-28`

</div>
