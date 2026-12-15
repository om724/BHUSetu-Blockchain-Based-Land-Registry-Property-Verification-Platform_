export const ROLES = [
  { id: 'citizen', name: 'Citizen / Buyer', badge: 'Citizen', icon: 'UserCheck', description: 'Search properties, request purchase, view passports & certificates' },
  { id: 'owner', name: 'Land Owner / Seller', badge: 'Owner', icon: 'Building', description: 'Manage properties, list lands, approve buyer requests' },
  { id: 'registrar', name: 'Government Registrar', badge: 'Registrar', icon: 'ShieldCheck', description: 'Approve land mutations, finalize escrow transfers, issue certificates' },
  { id: 'surveyor', name: 'Survey Officer', badge: 'Surveyor', icon: 'Compass', description: 'Inspect spatial boundaries, verify GeoJSON cadastral plots' },
  { id: 'verifier', name: 'Verification Officer', badge: 'Verification', icon: 'FileSearch', description: 'Review 7/12 extracts, deed proofs & identity attestations' },
  { id: 'auditor', name: 'Compliance Auditor', badge: 'Auditor', icon: 'Scale', description: 'Inspect public audit ledger, monitor institutional transparency' },
  { id: 'admin', name: 'System Administrator', badge: 'Admin', icon: 'Settings', description: 'Manage nodes, system health, RBAC policies & system configs' }
];

export const DEMO_PROPERTIES = []; // Removed, properties are now fetched from the Smart Contract.


export const DEMO_DISPUTES = [
  {
    disputeId: 'DISP-2026-000421',
    propertyIdStr: 'BH-IND-MH-00001285',
    propertyId: 2,
    petitionerName: 'Mulshi Farmer Co-op Society',
    petitionerAddress: '0x3C44CdD47a368029613800104B544563456789',
    disputeType: 'Boundary Overlap & Encroachment Claim',
    description: 'Boundary survey indicates 18 sq. meters overlap with adjacent Gram Panchayat road reserve plot #89/1-A.',
    status: 'Under Review',
    statusStep: 3, // 1: Filed, 2: Documents, 3: Review, 4: Hearing, 5: Decision
    filedDate: '2026-01-14',
    assignedOfficer: 'S. K. Kulkarni (District Survey Officer)',
    documentsSubmitted: ['Survey Map 1998', 'Cadastral Overlay 2024', '7/12 Extract 2025'],
    timeline: [
      { step: 'Dispute Filed', date: '14 Jan 2026', actor: 'Petitioner', note: 'Formal dispute filed with boundary discrepancy evidence' },
      { step: 'Documents Submitted', date: '18 Jan 2026', actor: 'Petitioner', note: 'Uploaded 1998 Survey Map and Gram Panchayat resolution' },
      { step: 'Officer Review', date: '02 Feb 2026', actor: 'Survey Officer Kulkarni', note: 'Physical survey scheduled with satellite RTK DGPS verification' }
    ]
  },
  {
    disputeId: 'DISP-2026-000422',
    propertyIdStr: 'BH-IND-GJ-00008819',
    propertyId: 4,
    petitionerName: 'Ramesh Patel & Sons',
    petitionerAddress: '0x90F79bf6EB2c4f870365E785982E1f101E93b906',
    disputeType: 'Inheritance Multi-Heir Claim',
    description: 'Co-parcenary inheritance right claimed by legal heirs under Hindu Succession Act amendment.',
    status: 'Documents Verification',
    statusStep: 2,
    filedDate: '2026-02-01',
    assignedOfficer: 'V. M. Mehta (Sub-Registrar Gandhinagar)',
    documentsSubmitted: ['Family Tree Certificate', 'Legal Heir Affidavit'],
    timeline: [
      { step: 'Dispute Filed', date: '01 Feb 2026', actor: 'Petitioner', note: 'Inheritance notice served on current title holder' }
    ]
  }
];

export const DEMO_DOCUMENTS = [
  {
    id: 'doc-101',
    name: 'Maharashtra 7/12 Extract (Adhikar Patrak)',
    type: '7/12 Extract',
    propertyIdStr: 'BH-IND-MH-00001284',
    uploadDate: '2026-02-10',
    extractedFields: {
      ownerName: 'Rahul K. Sharma',
      surveyNumber: '142/3',
      area: '0.055 Hectare (2400 sq.ft)',
      village: 'Baner',
      district: 'Pune',
      mutationNumber: 'M-48912',
      encumbranceNote: 'NIL (Clean Record)'
    },
    registryState: {
      ownerName: 'Rahul K. Sharma',
      surveyNumber: '142/3',
      area: '2400 sq.ft',
      village: 'Baner',
      district: 'Pune'
    },
    mismatches: []
  },
  {
    id: 'doc-102',
    name: 'Registered Sale Deed Contract 2022',
    type: 'Sale Deed',
    propertyIdStr: 'BH-IND-MH-00001285',
    uploadDate: '2026-02-15',
    extractedFields: {
      ownerName: 'Priya N. Verma',
      surveyNumber: '89/1-B',
      area: '10890 sq.ft',
      village: 'Hinjawadi',
      district: 'Pune',
      considerationAmount: '₹ 3,20,00,000',
      stampDutyPaid: '₹ 19,20,000'
    },
    registryState: {
      ownerName: 'Priya N. Verma',
      surveyNumber: '89/1-B',
      area: '10890 sq.ft',
      village: 'Hinjawadi',
      district: 'Pune'
    },
    mismatches: []
  },
  {
    id: 'doc-103',
    name: 'Suspicious Duplicate Deed Copy (Sample Anomaly)',
    type: 'Sale Deed (Unverified Upload)',
    propertyIdStr: 'BH-IND-MH-00001285',
    uploadDate: '2026-03-01',
    extractedFields: {
      ownerName: 'Priya Verma (Spelled: Priya V. Sharma)',
      surveyNumber: '89/1-B',
      area: '12500 sq.ft (DISCREPANCY!)',
      village: 'Hinjawadi',
      district: 'Pune'
    },
    registryState: {
      ownerName: 'Priya N. Verma',
      surveyNumber: '89/1-B',
      area: '10890 sq.ft',
      village: 'Hinjawadi',
      district: 'Pune'
    },
    mismatches: [
      { field: 'Owner Name', document: 'Priya V. Sharma', registry: 'Priya N. Verma', severity: 'WARNING' },
      { field: 'Land Area', document: '12500 sq.ft', registry: '10890 sq.ft', severity: 'CRITICAL' }
    ]
  }
];

export const DEMO_AUDIT_LOGS = [
  { id: 'log-901', timestamp: '2026-03-19 20:45:12', event: 'Property Registered', propertyIdStr: 'BH-IND-MH-00001284', actor: '0x83F8...4175', blockHash: '0x587e...b917' },
  { id: 'log-902', timestamp: '2026-03-19 20:48:30', event: 'Document Hash Anchored', propertyIdStr: 'BH-IND-MH-00001284', actor: 'IPFS Engine', blockHash: '0xa58e...e47d' },
  { id: 'log-903', timestamp: '2026-03-19 20:52:10', event: 'Surveyor Boundary Verified', propertyIdStr: 'BH-IND-MH-00001284', actor: 'Survey Officer Kulkarni', blockHash: '0x12bc...991a' },
  { id: 'log-904', timestamp: '2026-03-19 21:01:05', event: 'Registrar Title Verification Passed', propertyIdStr: 'BH-IND-MH-00001284', actor: 'Registrar Haveli', blockHash: '0x992a...1102' },
  { id: 'log-905', timestamp: '2026-03-19 21:10:44', event: 'Dispute Case Opened', propertyIdStr: 'BH-IND-MH-00001285', actor: 'Mulshi Co-op', blockHash: '0x3310...77a9' }
];
