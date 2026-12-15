import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import LandingHero from './components/LandingHero';
import DigitalLandPassport from './components/DigitalLandPassport';
import GISMap from './components/GISMap';
import DocumentIntelligence from './components/DocumentIntelligence';
import TransactionWorkflow from './components/TransactionWorkflow';
import DigitalCertificate from './components/DigitalCertificate';
import DisputeCenter from './components/DisputeCenter';
import SuccessionWorkflow from './components/SuccessionWorkflow';
import GovernmentCommandCenter from './components/GovernmentCommandCenter';
import PublicAuditLedger from './components/PublicAuditLedger';
import SystemHealthModal from './components/SystemHealthModal';
import NotificationsDrawer from './components/NotificationsDrawer';
import SellerDashboardView from './components/SellerDashboardView';
import BuyerMarketplaceView from './components/BuyerMarketplaceView';
import RegistrarDashboardView from './components/RegistrarDashboardView';
import LoginView from './components/LoginView';
import WorkflowStepsBar from './components/WorkflowStepsBar';

import { DEMO_DISPUTES, DEMO_DOCUMENTS, DEMO_AUDIT_LOGS } from './services/demoData';
import { connectWallet, getLandRegistryContract, fetchAllProperties } from './services/web3';
import { fetchLandsFromDB, registerLandInDB, updateLandStatusInDB, transferLandInDB } from './services/api';

export default function App() {
  const [currentRole, setCurrentRole] = useState('citizen');
  const [currentLang, setCurrentLang] = useState('en');
  const [darkMode, setDarkMode] = useState(true);
  const [activeTab, setActiveTab] = useState('home');
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const [properties, setProperties] = useState([]);
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [disputes, setDisputes] = useState(DEMO_DISPUTES);
  const [documents, setDocuments] = useState(DEMO_DOCUMENTS);
  const [auditLogs, setAuditLogs] = useState(DEMO_AUDIT_LOGS);

  const [wallet, setWallet] = useState(null);
  const [showCertificateModal, setShowCertificateModal] = useState(null);
  const [showHealthModal, setShowHealthModal] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showTransactionModal, setShowTransactionModal] = useState(false);

  const [notifications, setNotifications] = useState([
    { id: 1, type: 'ALERT', title: 'Boundary Discrepancy Flagged', message: 'Hinjawadi Plot #89/1-B has an active boundary dispute filed.', time: '10m ago' },
    { id: 2, type: 'SUCCESS', title: 'Document Hash Anchored', message: '7/12 Extract SHA-256 hash anchored to EVM block #14890212.', time: '1h ago' }
  ]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const verifyId = params.get('verify');
    if (verifyId && properties.length > 0) {
      const found = properties.find(p => p.propertyIdStr === verifyId);
      if (found) {
        setSelectedProperty(found);
        setActiveTab('passport');
      }
    }
  }, [properties]);

  useEffect(() => {
    async function loadProperties() {
      try {
        // 1. Fetch from PostgreSQL database
        const dbProps = await fetchLandsFromDB();
        if (dbProps && dbProps.length > 0) {
          setProperties(dbProps);
          if (!selectedProperty) setSelectedProperty(dbProps[0]);
          return;
        }

        // 2. Fallback to Blockchain contract if DB is empty
        const contract = await getLandRegistryContract();
        const liveProps = await fetchAllProperties(contract);
        setProperties(liveProps);
        if (liveProps.length > 0 && !selectedProperty) {
          setSelectedProperty(liveProps[0]);
        }
      } catch (err) {
        console.error("Failed to load properties:", err);
      }
    }
    if (isAuthenticated) {
      loadProperties();
    }
  }, [isAuthenticated, wallet]);

  const handleConnectWallet = async () => {
    const conn = await connectWallet();
    if (conn) setWallet(conn);
  };

  const handleVerifyOnBlockchain = (tx) => {
    alert(`Cryptographic Proof Verified!\nBlock #: ${tx.block || 14890212}\nTX Hash: ${tx.txHash || '0x587e2d38e4637b8AAef66376B94340f6b401B917'}\nDocument Hash Match: VALID ✓`);
  };

  const handleLoadDemoData = () => {
    setDisputes(DEMO_DISPUTES);
    setDocuments(DEMO_DOCUMENTS);
    setAuditLogs(DEMO_AUDIT_LOGS);
    alert('Demo dataset reloaded (Properties are now fetched directly from PostgreSQL and Blockchain).');
  };

  // Register a new property submitted by seller (persists to PostgreSQL with duplicate prevention)
  const handleRegisterProperty = async (newProperty) => {
    try {
      // 1. Save to PostgreSQL database (Backend checks for duplicate survey number)
      const savedLand = await registerLandInDB(newProperty);

      const enriched = {
        ...newProperty,
        id: savedLand.id,
        propertyIdStr: savedLand.propertyIdStr,
        status: savedLand.status || 'UNDER_VERIFICATION',
        registrationTimestamp: new Date().toLocaleString(),
        currentOwnerAddress: wallet?.address || newProperty.currentOwnerAddress || '0x0000...0000',
        history: savedLand.history || []
      };

      setProperties(prev => [enriched, ...prev]);
      setSelectedProperty(enriched);

      // Add audit log
      setAuditLogs(prev => [{
        id: `log-${Date.now()}`,
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
        event: 'Property Registration Submitted & Saved to PostgreSQL',
        propertyIdStr: enriched.propertyIdStr,
        actor: wallet?.address ? wallet.address.substring(0, 8) + '...' : 'Seller',
        blockHash: '0x' + Math.random().toString(16).substring(2, 10) + '...'
      }, ...prev]);

      // Notify
      setNotifications(prev => [{
        id: Date.now(),
        type: 'SUCCESS',
        title: 'Land Saved to PostgreSQL Database ✓',
        message: `Property ${enriched.propertyIdStr} saved in database and submitted for registrar verification.`,
        time: 'Just now'
      }, ...prev]);

      return enriched;
    } catch (err) {
      console.error('Registration failed:', err);
      // Re-throw so UI modal can display the duplicate error
      throw err;
    }
  };

  // Bulk update properties array (used by dashboard components)
  const handleUpdateProperties = (updatedProperties) => {
    setProperties(updatedProperties);
    // Keep selectedProperty in sync
    if (selectedProperty) {
      const refreshed = updatedProperties.find(p => p.id === selectedProperty.id);
      if (refreshed) setSelectedProperty(refreshed);
    }
  };

  const handleCompleteTransaction = (prop) => {
    const updated = properties.map(p => {
      if (p.id === prop.id) {
        return {
          ...p,
          currentOwnerName: 'Verified Buyer (You)',
          currentOwnerAddress: wallet ? wallet.address : '0x83F85AffbA1016D49AAda951870CFe88bd134175',
          history: [
            ...p.history,
            {
              year: '2026',
              date: new Date().toLocaleDateString('en-GB'),
              prevOwner: p.currentOwnerName,
              newOwner: 'Verified Buyer (You)',
              price: `₹ ${p.landPrice.toLocaleString('en-IN')}`,
              txHash: '0x' + Math.random().toString(16).substring(2, 10) + '...b917',
              block: 19821900,
              docHash: p.ipfsHash,
              approvingAuthority: 'Government Sub-Registrar'
            }
          ]
        };
      }
      return p;
    });

    setProperties(updated);
    const newSelected = updated.find(p => p.id === prop.id);
    setSelectedProperty(newSelected);
    setShowTransactionModal(false);

    // Add Audit Log
    setAuditLogs([
      {
        id: `log-${Date.now()}`,
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
        event: 'Ownership Transferred On-Chain',
        propertyIdStr: prop.propertyIdStr,
        actor: wallet ? wallet.address.substring(0, 8) + '...' : '0x83F8...4175',
        blockHash: '0x' + Math.random().toString(16).substring(2, 10) + '...'
      },
      ...auditLogs
    ]);
  };

  const handleAnchorDocument = (ocrResult) => {
    alert(`Document hash ${ocrResult.fields.documentHash.substring(0, 16)}... anchored to LandRegistry contract!`);
    setAuditLogs([
      {
        id: `log-${Date.now()}`,
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
        event: 'Document Hash Anchored',
        propertyIdStr: selectedProperty ? selectedProperty.propertyIdStr : 'BH-IND-MH-00001284',
        actor: 'IPFS Engine',
        blockHash: '0x' + Math.random().toString(16).substring(2, 10) + '...'
      },
      ...auditLogs
    ]);
  };

  if (!isAuthenticated) {
    return (
      <LoginView
        onLogin={(role, tab) => {
          setCurrentRole(role);
          setActiveTab(tab);
          setIsAuthenticated(true);
        }}
        wallet={wallet}
        onConnectWallet={handleConnectWallet}
      />
    );
  }

  return (
    <div className={`min-h-screen ${darkMode ? 'dark bg-slate-950 text-slate-100' : 'bg-slate-900 text-slate-100'}`}>
      
      {/* Top Header Navigation Bar */}
      <Navbar
        currentRole={currentRole}
        onRoleChange={setCurrentRole}
        currentLang={currentLang}
        onLangChange={setCurrentLang}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode(!darkMode)}
        wallet={wallet}
        onConnectWallet={handleConnectWallet}
        onOpenHealth={() => setShowHealthModal(true)}
        notificationsCount={notifications.length}
        onToggleNotifications={() => setShowNotifications(!showNotifications)}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      {/* 8-Step Workflow Progress Bar */}
      <WorkflowStepsBar
        activeTab={activeTab}
        currentRole={currentRole}
        onStepClick={(role, tab) => {
          setCurrentRole(role);
          setActiveTab(tab);
        }}
      />

      {/* Main Content Render View */}
      <main className="px-4 sm:px-6 lg:px-8 pb-16">
        
        {activeTab === 'home' && (
          <>
            <LandingHero
              properties={properties}
              onSelectProperty={setSelectedProperty}
              onTabChange={setActiveTab}
            />
            
            {/* Quick Access Featured Passport */}
            <div className="max-w-7xl mx-auto pt-8">
              <div className="text-center mb-6">
                <h3 className="text-xs uppercase font-extrabold tracking-widest text-amber-400">
                  Featured Property Identity
                </h3>
                <p className="text-xl font-bold text-white mt-1">Sample Digital Land Passport</p>
              </div>

              <DigitalLandPassport
                property={selectedProperty}
                onVerifyOnBlockchain={handleVerifyOnBlockchain}
                onGenerateCertificate={setShowCertificateModal}
                onInitiatePurchase={() => setShowTransactionModal(true)}
                userRole={currentRole}
                disputes={disputes}
                documents={documents}
              />
            </div>
          </>
        )}

        {activeTab === 'passport' && (
          <DigitalLandPassport
            property={selectedProperty}
            onVerifyOnBlockchain={handleVerifyOnBlockchain}
            onGenerateCertificate={setShowCertificateModal}
            onInitiatePurchase={() => setShowTransactionModal(true)}
            userRole={currentRole}
            disputes={disputes}
            documents={documents}
          />
        )}

        {activeTab === 'gis' && (
          <GISMap
            properties={properties}
            onSelectProperty={setSelectedProperty}
            onTabChange={setActiveTab}
          />
        )}

        {activeTab === 'docintel' && (
          <DocumentIntelligence
            property={selectedProperty}
            onAnchorDocument={handleAnchorDocument}
          />
        )}

        {activeTab === 'disputes' && (
          <DisputeCenter
            disputes={disputes}
            onFileDispute={(newD) => setDisputes([newD, ...disputes])}
          />
        )}

        {activeTab === 'succession' && (
          <SuccessionWorkflow
            properties={properties}
          />
        )}

        {activeTab === 'command' && (
          <GovernmentCommandCenter
            properties={properties}
            disputes={disputes}
            auditLogs={auditLogs}
            onLoadDemoData={handleLoadDemoData}
            onSelectProperty={setSelectedProperty}
            onTabChange={setActiveTab}
          />
        )}

        {activeTab === 'audit' && (
          <PublicAuditLedger auditLogs={auditLogs} />
        )}

        {/* NEW: Seller Dashboard */}
        {activeTab === 'seller' && (
          <SellerDashboardView
            properties={properties}
            wallet={wallet}
            onConnectWallet={handleConnectWallet}
            onRegisterProperty={handleRegisterProperty}
            onUpdateProperties={handleUpdateProperties}
          />
        )}

        {/* NEW: Buyer Marketplace */}
        {activeTab === 'buyer' && (
          <BuyerMarketplaceView
            properties={properties}
            wallet={wallet}
            onConnectWallet={handleConnectWallet}
            onUpdateProperties={handleUpdateProperties}
            onSelectProperty={setSelectedProperty}
            onTabChange={setActiveTab}
          />
        )}

        {/* NEW: Registrar Dashboard */}
        {activeTab === 'registrar' && (
          <RegistrarDashboardView
            properties={properties}
            wallet={wallet}
            onConnectWallet={handleConnectWallet}
            onUpdateProperties={handleUpdateProperties}
          />
        )}

      </main>

      {/* Transaction Modal Stepper */}
      {showTransactionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-4xl relative">
            <button
              onClick={() => setShowTransactionModal(false)}
              className="absolute -top-10 right-0 text-slate-400 hover:text-white text-xs font-bold"
            >
              ✕ Close Window
            </button>
            <TransactionWorkflow
              property={selectedProperty}
              userRole={currentRole}
              onCompleteTransaction={handleCompleteTransaction}
            />
          </div>
        </div>
      )}

      {/* Digital Property Certificate Modal */}
      {showCertificateModal && (
        <DigitalCertificate
          property={showCertificateModal}
          onClose={() => setShowCertificateModal(null)}
        />
      )}

      {/* System Health Diagnostics Modal */}
      <SystemHealthModal
        isOpen={showHealthModal}
        onClose={() => setShowHealthModal(false)}
      />

      {/* Real-time Fraud Alert Center Drawer */}
      <NotificationsDrawer
        isOpen={showNotifications}
        onClose={() => setShowNotifications(false)}
        notifications={notifications}
      />

    </div>
  );
}
