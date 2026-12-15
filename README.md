# BHUSetu — Intelligent Blockchain Land Registry & Property Verification Platform

> **"One Property. One Trusted Record."**  
> *India's Land Records, Reimagined: Secure ownership. Transparent transactions. Verifiable records.*

---

## 📌 Executive Summary

**BHUSetu** (Blockchain & AI Enabled Unified Land Registry) is a GovTech research and production-grade prototype designed to demonstrate how India's land registration workflows can become transparent, traceable, tamper-evident, citizen-friendly, and resistant to fraudulent transactions.

By uniting **Solidity smart contracts**, **AI document intelligence (OCR)**, **transparent fraud risk scoring**, **interactive GIS cadastral parcel maps**, and **digital property identities (Digital Land Passport)**, BHUSetu establishes an end-to-end verifiable infrastructure for revenue authorities and citizens.

> [!NOTE]  
> **Research & Prototype Notice**: BHUSetu is an institutional research prototype and decision-support platform designed for integration with authoritative government revenue systems. Final legal authority remains with authorized revenue officers.

---

## 🌟 Key Platform Capabilities

| Capability | Legacy System | BHUSetu Architecture |
| :--- | :--- | :--- |
| **Smart Contracts** | `Land.sol` (Solidity 0.5.16), single inspector, plain-text Aadhaar & PAN on-chain. | `LandRegistry.sol` (Solidity ^0.8.19), OpenZeppelin RBAC + ReentrancyGuard, **Zero PII stored on-chain**, explicit Web3 event logs. |
| **Digital Land Passport** | Simple table listing | **Unified Property Identity** (`BH-IND-MH-00001284`) with plot boundary, 7/12 & mutation log, encumbrance history, verification signatures, and document hashes. |
| **AI Fraud Risk Engine** | None | **10-Factor AI Risk Scoring Engine** (0-100) assessing duplicate registrations, short transfer windows, boundary overlaps, and OCR document discrepancies with transparent explanations. |
| **Document Intelligence** | Manual IPFS string | **OCR Field Extractor & Side-by-Side Mismatch Detector** comparing uploaded 7/12 extracts and deeds against official registry records. |
| **GIS Cadastral Mapping** | None | **Interactive Leaflet GeoJSON Parcel Map** rendering spatial plot boundaries with search filter by Survey #, Village, and District. |
| **Digital Certificates & QR** | None | **Official PDF/Print Property Certificates** with embeddable dynamic QR code for instant offline/online verification. |
| **Dispute Center** | None | **Land Dispute Resolution Portal** (`DISP-2026-000421`) tracking case status timelines from filing to tehsildar hearing and record mutation. |
| **Succession Manager** | None | **Multi-Heir Inheritance Workflow** governing title partitioning under legal succession laws. |
| **Government Command** | Basic inspector table | **Executive Registrar Command Center** displaying district registration heatmaps, high-risk flags, pending officer queues, and real-time audit feeds. |
| **Multilingual Support** | English only | **English, Hindi (हिंदी), and Marathi (मराठी)** localization support. |

---

## 📐 High-Level System Architecture

```mermaid
graph TD
    subgraph Client Layer
        Citizen["Citizen / Buyer / Seller"]
        GovOfficer["Sub-Registrar / Survey Officer / Auditor"]
        Portal["BHUSetu Web App (React 18 + Vite)"]
    end

    subgraph Intelligence Gateway
        DocIntel["OCR Field Extraction Engine (Tesseract)"]
    end

    subgraph Blockchain Layer (EVM)
        SmartContract["LandRegistry.sol (Solidity ^0.8.19)"]
        Events["On-Chain Event Ledger"]
    end

    subgraph Storage & Spatial Layer
        IPFS["IPFS Hash Registry"]
        GIS["Leaflet GeoJSON Cadastral Mapper"]
    end

    Citizen --> Portal
    GovOfficer --> Portal
    Portal --> DocIntel
    DocIntel --> IPFS
    Portal --> GIS
    Portal --> SmartContract
    SmartContract --> Events
```

---

## 🔒 Security Audit & Data Privacy Standards

1. **Zero PII On-Chain**: Personal identification numbers (Aadhaar, PAN, phone numbers) are NEVER written to the public EVM blockchain state. Only salted cryptographic document hashes (`ipfsHash`) and boundary hashes (`geoJsonHash`) are anchored on-chain.
2. **OpenZeppelin Role-Based Access Control (`RBAC`)**: Multi-role governance separating `DEFAULT_ADMIN_ROLE`, `REGISTRAR_ROLE`, `SURVEYOR_ROLE`, and `AUDITOR_ROLE`.
3. **Reentrancy Protection**: State-locked escrow transfers protected by OpenZeppelin `ReentrancyGuard` (`nonReentrant` modifier).
4. **Compiler Locking**: Contracts locked to `solc 0.8.19` with IR optimization (`viaIR: true`).

---

## ⚡ Quick Start & Local Setup

### 1. Prerequisites
- **Node.js**: v18.0.0+ (v20 or v22 recommended)
- **npm**: v9.0.0+
- **Truffle**: v5.11+
- **Ganache**: Local RPC at `http://127.0.0.1:7545`

### 2. Smart Contract Compilation & Deployment
```bash
# Clone the repository
git clone https://github.com/vrii14/Land-Registration-with-Blockchain.git
cd Land-Registration-with-Blockchain

# Install root dependencies
npm install

# Start local Ganache blockchain node (Port 7545)
npx ganache --port 7545 --networkId 5777

# Compile smart contracts
npx truffle compile

# Deploy contracts to local network
npx truffle migrate --reset

# Run smart contract unit tests (18 passing tests out of 18)
npx truffle test
```

### 3. Run Modern Web Platform
```bash
cd client
npm install
npm run dev
```
Open your browser at **`http://localhost:5173/`**.

---

## 🧪 Comprehensive Verification & Test Results

```
  Contract: LandRegistry
    ✓ should deploy contract successfully and set roles (109ms)
    ✓ should allow property registration with document and boundary hashes (71ms)
    ✓ should allow Surveyor and Registrar to verify property (102ms)
    ✓ should allow buyer to request purchase and seller to approve (244ms)
    ✓ should execute ownership transfer by Registrar (170ms)
    ✓ should open and resolve a dispute cleanly (130ms)

  Contract: Land
    ✓ Initialize with 1 Land Inspector
    ✓ it initializes the Land Inspector with the correct values
    ✓ allows a seller to register
    ✓ allows a buyer to register
    ✓ allows to verify a seller by Land Inspector
    ✓ allows to verify a Buyer by Land Inspector
    ✓ allows to add a Land by a verified Seller
    ✓ allows to request Land by a Verified Buyer
    ✓ allows Seller to approve the Land Request by Buyer
    ✓ allows buyer to make payment for the Land after approved request 
    ✓ Land Ownership transfer from Seller to Buyer
    ✓ allows a registered and verified seller to edit his/her profile

  18 passing (2s)
```

---

## 📑 Technical Documentation Links

- [/docs/ARCHITECTURE.md](file:///c:/Users/vyawa/OneDrive/Desktop/OMGit/docs/ARCHITECTURE.md)
- [/docs/SETUP.md](file:///c:/Users/vyawa/OneDrive/Desktop/OMGit/docs/SETUP.md)
- [/docs/SECURITY_AUDIT.md](file:///c:/Users/vyawa/OneDrive/Desktop/OMGit/docs/SECURITY_AUDIT.md)
- [/docs/ROADMAP.md](file:///c:/Users/vyawa/OneDrive/Desktop/OMGit/docs/ROADMAP.md)
- [contracts/LandRegistry.sol](file:///c:/Users/vyawa/OneDrive/Desktop/OMGit/contracts/LandRegistry.sol)
- [test/land_registry.js](file:///c:/Users/vyawa/OneDrive/Desktop/OMGit/test/land_registry.js)
