# BHUSetu — Production Transformation Roadmap

This roadmap outlines the multi-phase execution strategy to transform the legacy land registration repository into **BHUSetu**, a production-oriented GovTech land registry & property verification platform.

---

## Transformation Roadmap Overview

```
Phase 1: Codebase Audit & Baseline Run [COMPLETED]
   │
Phase 2: Product Architecture & System Setup
   │
Phase 3: Government-Grade UI/UX Redesign & Design System
   │
Phase 4: Multi-Role Authentication & Access Control Subsystem
   │
Phase 5: Digital Land Passport & Unified Property Identity
   │
Phase 6: Blockchain Ownership Timeline & Hash Anchor Verification
   │
Phase 7: AI Land Fraud Risk Engine & Anomaly Classifier
   │
Phase 8: Document Intelligence Engine & OCR Extraction
   │
Phase 9: Interactive GIS Cadastral Parcel Map Engine
   │
Phase 10: Citizen Public Property Verification Portal & Search
   │
Phase 11: End-to-End Digital Property Transaction & Escrow Workflow
   │
Phase 12: Digital Ownership Certificate Generator & QR Verification
   │
Phase 13: Land Dispute Resolution Center & Case Tracker
   │
Phase 14: Inheritance / Succession Workflow Manager
   │
Phase 15: Land Fraud Alert Engine & Real-Time Notifications
   │
Phase 16: Government Command Center & Registrar Analytics
   │
Phase 17: Public Audit Ledger & Transparency Portal
   │
Phase 18: Smart Contract Refactoring (Solidity ^0.8.20 + OpenZeppelin)
   │
Phase 19: Multilingual Citizen Interface (English, Hindi, Marathi)
   │
Phase 20: Comprehensive Test Suite, Demo Seeding & Staging Verification
```

---

## Detailed Milestone Objectives

### Phase 1–2: Architecture & Baseline Setup
- Audit legacy Truffle + React structure.
- Document baseline versions, dependencies, and contract compile steps.
- Create `/docs` technical specs (`ARCHITECTURE.md`, `SETUP.md`, `SECURITY_AUDIT.md`, `ROADMAP.md`).

### Phase 3–4: UI & Multi-Role Governance
- Modern civic-tech aesthetic ("India's Land Records, Reimagined").
- Integrated responsive navigation, hero landing page, dark/light civic theme.
- 8 Distinct Roles: Citizen, Buyer, Seller, Government Registrar, Survey Officer, Verification Officer, Compliance Auditor, System Admin.

### Phase 5–6: Digital Land Passport & Ownership History
- Unique Property Passport ID format (`BH-IND-MH-00001284`).
- Property metadata display (Owner, boundary, survey #, area, 7/12 status, encumbrances).
- Visual interactive ownership timeline with block numbers, hashes, and "Verify Record on Blockchain" engine.

### Phase 7–8: AI Fraud Risk & Document Intelligence
- Multi-factor Property Fraud Risk Score (0-100) with rule-based explanation breakdown.
- OCR document upload pipeline (Sale Deed, 7/12 extract, tax receipt, mutation proof).
- Automatic field extraction & discrepancy matcher (e.g. name variations, plot area mismatches).

### Phase 9–10: GIS & Citizen Search Portal
- Leaflet GeoJSON cadastral plot mapper with interactive parcel selection.
- Public search portal with privacy masking (hides PII while verifying ownership validity).

### Phase 11–13: Transaction Workflow, Certificates & Disputes
- Progress-tracked property purchase workflow with simulated escrow states.
- Downloadable official PDF/Digital Property Certificate with embeddable QR code.
- Dispute Center (`DISP-2026-000421`) for handling boundary overlaps or ownership claims.

### Phase 14–17: Succession, Alerts, Admin Center & Audit Ledger
- Multi-heir succession approval workflow.
- In-app notification bell & fraud alert trigger engine.
- Government Command Center with real-time state metrics, transaction trends, and high-risk maps.
- Anonymized public audit ledger displaying system-wide verification events.

### Phase 18–20: Refactored Contracts, Multilingual & Demo Mode
- Refactored `LandRegistry.sol` using Solidity ^0.8.20 and OpenZeppelin RBAC + ReentrancyGuard.
- Language switcher (English, Hindi, Marathi) with accessible civic terminology.
- One-click "Load Demo Data" button seeding 10 realistic properties, 5 historical transfers, 3 disputes, and 3 high-risk alerts.
- End-to-end automated test suite verifying smart contracts and UI state transitions.
