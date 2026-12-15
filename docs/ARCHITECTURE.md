# BHUSetu — System Architecture

**BHUSetu** (Blockchain & AI Enabled Unified Land Registry) is a modern civic-tech platform designed to transform land registration and property verification in India into a transparent, secure, fraud-resistant, and citizen-centric process.

---

## 1. Conceptual Framework & Vision

Traditional land registration systems face challenges such as:
- Fragmented records across local land offices (Tehsils/Talukas).
- Vulnerability to document forgery, impersonation, and double-selling.
- Opaque approval workflows leading to delays and dispute vulnerabilities.
- Lack of immutable audit trails for property mutations and encumbrances.

**BHUSetu** bridges this gap by unifying:
1. **Immutable Blockchain Ledger**: On-chain cryptographic hash anchoring, ownership transfers, encumbrance registry, and dispute tracking.
2. **AI Document Intelligence & Risk Engine**: OCR-based extraction, field cross-matching (e.g., 7/12 extract vs. Sale Deed vs. Registry), and a multi-factor fraud detection score.
3. **Interactive GIS Cadastral Mapping**: GeoJSON-based parcel boundary visualization, survey plot locator, and spatial query engine.
4. **Digital Land Passport & QR Verification**: Single source of truth for property identity (`BH-IND-MH-00001284`) with public cryptographic proof verification.

> [!NOTE]
> BHUSetu is a GovTech research and production-grade prototype built to demonstrate institutional feasibility. It does not replace official state revenue authority decisions, but serves as an immutable verification and decision-support infrastructure.

---

## 2. High-Level Architecture Diagram

```mermaid
graph TD
    subgraph Client Layer
        Citizen["Citizen / Buyer / Seller"]
        GovOfficer["Registrar / Survey / Auditor"]
        Portal["BHUSetu Web Platform (React + Vite + Tailwind CSS)"]
    end

    subgraph API & Backend Gateway
        API["REST API (Node.js / Express)"]
        Auth["RBAC & Identity Manager (JWT + Web3 Signature)"]
        RiskEngine["AI Fraud Risk Engine"]
        DocIntel["OCR & Document Intelligence"]
    end

    subgraph Storage & Verification Layer
        DB[(PostgreSQL / SQLite Storage)]
        IPFS["Decentralized Storage (IPFS Hash Registry)"]
        GIS["GIS Cadastral Engine (GeoJSON/Leaflet)"]
    end

    subgraph Blockchain Layer (Ethereum / EVM)
        SmartContract["BHUSetu LandRegistry.sol"]
        Events["On-Chain Event Ledger"]
    end

    Citizen --> Portal
    GovOfficer --> Portal
    Portal --> API
    API --> Auth
    API --> RiskEngine
    API --> DocIntel
    API --> DB
    DocIntel --> IPFS
    API --> GIS
    Portal --> SmartContract
    SmartContract --> Events
```

---

## 3. Core Component Subsystems

### 3.1 Frontend Web Platform
- **Framework**: React 18 / Vite with Tailwind CSS and Lucide Icons.
- **State & Web3 Integration**: Ethers.js v6 / Web3.js with MetaMask integration and local fallback provider.
- **GIS Mapping**: Leaflet / MapLibre with GeoJSON cadastral layer rendering.
- **Role Dashboards**:
  - Citizen Dashboard (Property Search, Purchase Request, Owned Assets, Digital Land Passport).
  - Seller Dashboard (Property Listing, Buyer Request Approval, Mutation Status).
  - Government Command Center (Registrar approvals, Survey verification, High-risk alerts, Dispute resolution).
  - Auditor & Public Verification Portal (Anonymized public ledger, QR code verification).

### 3.2 Smart Contract Subsystem (`LandRegistry.sol`)
- **EVM Compatibility**: Solidity ^0.8.20 with OpenZeppelin `AccessControl` and `ReentrancyGuard`.
- **Key Features**:
  - Role-Based Access Control (`REGISTRAR_ROLE`, `SURVEYOR_ROLE`, `AUDITOR_ROLE`).
  - Strict State Machine for Transactions (`Listed` -> `Requested` -> `SellerApproved` -> `DocumentVerified` -> `RegistrarApproved` -> `EscrowLocked` -> `Transferred`).
  - Sensitive Data Privacy: PII (Aadhar/PAN numbers) are NEVER stored on-chain. Cryptographic hashes of documents and anonymized verification proofs are anchored instead.
  - Comprehensive On-Chain Events: `PropertyRegistered`, `DocumentAnchored`, `VerificationCompleted`, `TransferRequested`, `OwnershipTransferred`, `DisputeOpened`, `DisputeResolved`.

### 3.3 Backend API & AI Engines
- **Auth & Authorization**: JWT tokens signed by user wallets or credentials, mapped to role permissions.
- **Document Intelligence (OCR)**: Extracts owner name, survey number, land area, registration date, and document type from uploaded documents (7/12 extract, sale deed, tax receipt).
- **Fraud Risk Detection Engine**: Evaluates 10+ risk factors:
  - Document field mismatches.
  - Unusually frequent transfers (<6 months).
  - Boundary overlap / area mismatch against GIS data.
  - Unverified seller/buyer identity.
  - Active dispute flag.
  Calculates a transparent Risk Score (0-100) with detailed explanatory breakdown.

### 3.4 GIS & Cadastral Mapping
- Standard GeoJSON features for plot boundaries (polygon coordinates).
- Spatial lookup by Property ID (`BH-IND-MH-00001284`), Survey Number, Village, or District.
- Interactive status overlays: Verified (Green), Pending (Yellow), Disputed / High-Risk (Red).

---

## 4. Data Privacy & Compliance Strategy

1. **Off-Chain Personal Data**: Personal identifiers (Aadhar, PAN, phone numbers) are kept in secure backend storage / encrypted DB, never broadcast to public blockchain nodes.
2. **On-Chain Hashes**: Only SHA-256 / IPFS CID hashes of documents and identity assertions are stored on-chain.
3. **Public Transparency**: The public audit ledger exposes anonymized transaction events, property IDs, land areas, and block hashes without violating personal privacy laws.
