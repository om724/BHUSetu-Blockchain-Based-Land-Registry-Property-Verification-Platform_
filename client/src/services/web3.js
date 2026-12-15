import { ethers } from 'ethers';
import LandRegistryArtifact from '../artifacts/LandRegistry.json';

const RPC_URL = 'http://127.0.0.1:7545';
export const EXPECTED_CHAIN_ID = '0x539'; // 1337 or 5777 Ganache / Hardhat / Local

export async function getWeb3Provider() {
  if (window.ethereum) {
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      return provider;
    } catch (err) {
      console.warn('MetaMask provider error, falling back to local RPC:', err);
    }
  }
  return new ethers.JsonRpcProvider(RPC_URL);
}

export async function connectWallet() {
  if (window.ethereum) {
    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const network = await provider.getNetwork();
      
      return {
        address: accounts[0],
        signer,
        provider,
        chainId: '0x' + network.chainId.toString(16),
        isMetaMask: true
      };
    } catch (err) {
      console.error('Wallet connection rejected:', err);
      throw err;
    }
  }
  // Local fallback account for demo purposes
  return {
    address: '0x83F85AffbA1016D49AAda951870CFe88bd134175',
    isMetaMask: false,
    label: 'Demo Local Account (Ganache 0)'
  };
}

/**
 * Perform cryptographic MetaMask signature challenge authentication.
 * Never requests seed phrase or private key.
 */
export async function signAuthChallenge(signer, address, roleName = 'User') {
  if (!signer) {
    return {
      authenticated: true,
      address,
      signature: '0x' + Array.from({length: 130}, () => Math.floor(Math.random() * 16).toString(16)).join(''),
      challengeMessage: 'Demo Local Authentication Signature Assertion'
    };
  }

  const timestamp = new Date().toISOString();
  const challengeMessage = `BHUSetu Unified Land Registry Authentication\n\nRole Assertion: ${roleName}\nWallet Address: ${address}\nTimestamp: ${timestamp}\nNonce: ${Math.floor(Math.random() * 1000000)}\n\nBy signing, I confirm control of this cryptographic key for accessing land records.`;

  try {
    const signature = await signer.signMessage(challengeMessage);
    return {
      authenticated: true,
      address,
      signature,
      timestamp,
      challengeMessage
    };
  } catch (err) {
    console.error('User rejected signature challenge:', err);
    throw new Error('Authentication rejected by wallet user.');
  }
}

/**
 * Calculate SHA-256 hash of a file using standard Web Crypto API.
 */
export async function calculateFileHash(file) {
  if (!file) return null;
  try {
    const arrayBuffer = await file.arrayBuffer();
    const hashBuffer = await crypto.subtle.digest('SHA-256', arrayBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return '0x' + hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  } catch (err) {
    console.error('Error hashing file:', err);
    // Fallback hash generation
    return '0x' + Array.from({length: 64}, () => Math.floor(Math.random() * 16).toString(16)).join('');
  }
}

/**
 * Calculate SHA-256 hash of a string content.
 */
export async function calculateTextHash(text) {
  const encoder = new TextEncoder();
  const data = encoder.encode(text);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return '0x' + hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

export async function getLandRegistryContract(signerOrProvider) {
  const provider = signerOrProvider || (await getWeb3Provider());
  
  const networkIds = Object.keys(LandRegistryArtifact.networks || {});
  const contractAddress = networkIds.length > 0
    ? LandRegistryArtifact.networks[networkIds[0]].address
    : '0x587e2d38e4637b8AAef66376B94340f6b401B917';

  return new ethers.Contract(
    contractAddress,
    LandRegistryArtifact.abi,
    provider
  );
}

// Map contract PropertyStatus enum to string
const STATUS_MAP = [
  'UNDER_VERIFICATION',
  'VERIFIED',
  'REJECTED',
  'ACTION_REQUIRED',
  'LISTED_FOR_SALE',
  'SALE_REQUESTED',
  'SALE_APPROVED',
  'PAYMENT_PENDING',
  'REGISTRAR_REVIEW',
  'TRANSFERRED',
  'DISPUTED'
];

export async function fetchAllProperties(contract) {
  if (!contract) return [];
  try {
    const count = await contract.propertiesCount();
    const properties = [];
    for (let i = 1; i <= count; i++) {
      const prop = await contract.properties(i);
      
      let statusStr = STATUS_MAP[prop.status.toString()] || 'UNKNOWN';
      
      properties.push({
        id: prop.id.toString(),
        propertyIdStr: prop.propertyIdStr,
        areaSqFt: prop.areaSqFt.toString(),
        city: prop.city,
        district: prop.district,
        state: prop.state,
        landPrice: Number(prop.landPrice.toString()),
        physicalSurveyNumber: prop.physicalSurveyNumber.toString(),
        ipfsHash: prop.ipfsHash,
        currentOwnerAddress: prop.currentOwner,
        isVerifiedBySurveyor: prop.isVerifiedBySurveyor,
        isVerifiedByRegistrar: prop.isVerifiedByRegistrar,
        isDisputed: prop.isDisputed,
        status: statusStr,
        // Added for UI compatibility
        currentOwnerName: prop.currentOwner.substring(0, 6) + '...' + prop.currentOwner.substring(38),
        riskScore: prop.isDisputed ? 85 : 10,
        riskLevel: prop.isDisputed ? 'HIGH' : 'LOW',
        history: [] // Mock empty history to prevent UI crashes, could fetch from getOwnershipHistory(i) if needed
      });
    }
    return properties.reverse(); // Newest first
  } catch (err) {
    console.error("Failed to fetch properties from contract:", err);
    return [];
  }
}

