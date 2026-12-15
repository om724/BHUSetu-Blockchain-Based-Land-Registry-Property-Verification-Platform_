// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

/**
 * @title LandRegistry
 * @dev BHUSetu — Intelligent Blockchain Land Registry & Property Verification Contract
 * Provides multi-role governance, document hash anchoring, escrow-protected transfer,
 * state-machine workflow, and dispute audit tracking without storing raw PII on-chain.
 */
contract LandRegistry is AccessControl, ReentrancyGuard {
    bytes32 public constant REGISTRAR_ROLE = keccak256("REGISTRAR_ROLE");
    bytes32 public constant SURVEYOR_ROLE = keccak256("SURVEYOR_ROLE");
    bytes32 public constant AUDITOR_ROLE = keccak256("AUDITOR_ROLE");

    enum RequestStatus { Pending, ApprovedBySeller, EscrowFunded, Completed, Rejected, Refunded }
    enum DisputeStatus { Filed, UnderReview, Resolved, Dismissed }
    enum PropertyStatus {
        UNDER_VERIFICATION,
        VERIFIED,
        REJECTED,
        ACTION_REQUIRED,
        LISTED_FOR_SALE,
        SALE_REQUESTED,
        SALE_APPROVED,
        PAYMENT_PENDING,
        REGISTRAR_REVIEW,
        TRANSFERRED,
        DISPUTED
    }

    struct Property {
        uint256 id;
        string propertyIdStr; // e.g. "BH-IND-MH-00001284"
        uint256 areaSqFt;
        string city;
        string district;
        string state;
        uint256 landPrice;
        uint256 propertyPID;
        uint256 physicalSurveyNumber;
        string ipfsHash;
        string geoJsonHash;
        address currentOwner;
        bool isVerifiedBySurveyor;
        bool isVerifiedByRegistrar;
        bool isDisputed;
        uint256 registrationTimestamp;
        PropertyStatus status;
        string rejectionReason;
        string actionRequiredDetails;
    }

    struct OwnershipRecord {
        uint256 propertyId;
        address previousOwner;
        address newOwner;
        uint256 price;
        uint256 timestamp;
        string documentHash;
        address approvingRegistrar;
    }

    struct TransactionRequest {
        uint256 reqId;
        uint256 propertyId;
        address sellerId;
        address buyerId;
        uint256 price;
        RequestStatus status;
        uint256 timestamp;
    }

    struct DisputeRecord {
        string disputeId; // e.g. "DISP-2026-000421"
        uint256 propertyId;
        address petitioner;
        string disputeType;
        string description;
        DisputeStatus status;
        uint256 timestamp;
        string resolutionNotes;
    }

    // State mappings
    mapping(uint256 => Property) public properties;
    mapping(uint256 => OwnershipRecord[]) public propertyHistory;
    mapping(uint256 => TransactionRequest) public requests;
    mapping(string => DisputeRecord) public disputes;
    mapping(uint256 => bool) public escrowFundedMap;
    mapping(string => bool) public propertyIdExists;
    mapping(uint256 => uint256) public activeDisputesCount;

    uint256 public propertiesCount;
    uint256 public requestsCount;

    // Events
    event PropertyRegistered(uint256 indexed id, string propertyIdStr, address indexed owner, uint256 areaSqFt);
    event DocumentAnchored(uint256 indexed id, string ipfsHash, string geoJsonHash);
    event VerificationCompleted(uint256 indexed id, address indexed officer, bytes32 role);
    event PropertyVerified(uint256 indexed id, address indexed registrar);
    event PropertyRejected(uint256 indexed id, string reason);
    event PropertyInfoRequested(uint256 indexed id, string details);
    event PropertyListedForSale(uint256 indexed id, address indexed seller, uint256 askingPrice, uint256 timestamp);
    event TransferRequested(uint256 indexed reqId, uint256 indexed propertyId, address indexed buyer, address seller);
    event SaleRequested(uint256 indexed reqId, uint256 indexed propertyId, address indexed buyer, address seller, uint256 price, uint256 timestamp);
    event TransferApprovedBySeller(uint256 indexed reqId);
    event SaleApproved(uint256 indexed reqId, uint256 indexed propertyId, address indexed seller, address buyer);
    event EscrowFunded(uint256 indexed reqId, uint256 amount);
    event PaymentConfirmed(uint256 indexed reqId, uint256 amount);
    event OwnershipTransferred(uint256 indexed propertyId, address indexed previousOwner, address indexed newOwner, uint256 reqId);
    event DisputeOpened(string disputeId, uint256 indexed propertyId, address indexed petitioner, string disputeType);
    event DisputeResolved(string disputeId, uint256 indexed propertyId, DisputeStatus status);

    constructor() {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(REGISTRAR_ROLE, msg.sender);
        _grantRole(SURVEYOR_ROLE, msg.sender);
        _grantRole(AUDITOR_ROLE, msg.sender);
    }

    /**
     * @dev Register a new property on the blockchain ledger. Initializes state to UNDER_VERIFICATION.
     */
    function registerProperty(
        string memory _propertyIdStr,
        uint256 _areaSqFt,
        string memory _city,
        string memory _district,
        string memory _state,
        uint256 _landPrice,
        uint256 _propertyPID,
        uint256 _physicalSurveyNumber,
        string memory _ipfsHash,
        string memory _geoJsonHash,
        address _owner
    ) public returns (uint256) {
        require(!propertyIdExists[_propertyIdStr], "Property ID already registered");

        address initialOwner = _owner == address(0) ? msg.sender : _owner;
        require(msg.sender == initialOwner || hasRole(REGISTRAR_ROLE, msg.sender) || hasRole(DEFAULT_ADMIN_ROLE, msg.sender), "Unauthorized registration");

        propertiesCount++;
        propertyIdExists[_propertyIdStr] = true;

        properties[propertiesCount] = Property({
            id: propertiesCount,
            propertyIdStr: _propertyIdStr,
            areaSqFt: _areaSqFt,
            city: _city,
            district: _district,
            state: _state,
            landPrice: _landPrice,
            propertyPID: _propertyPID,
            physicalSurveyNumber: _physicalSurveyNumber,
            ipfsHash: _ipfsHash,
            geoJsonHash: _geoJsonHash,
            currentOwner: initialOwner,
            isVerifiedBySurveyor: false,
            isVerifiedByRegistrar: false,
            isDisputed: false,
            registrationTimestamp: block.timestamp,
            status: PropertyStatus.UNDER_VERIFICATION,
            rejectionReason: "",
            actionRequiredDetails: ""
        });

        // Record initial ownership genesis event
        propertyHistory[propertiesCount].push(OwnershipRecord({
            propertyId: propertiesCount,
            previousOwner: address(0),
            newOwner: initialOwner,
            price: _landPrice,
            timestamp: block.timestamp,
            documentHash: _ipfsHash,
            approvingRegistrar: msg.sender
        }));

        emit PropertyRegistered(propertiesCount, _propertyIdStr, initialOwner, _areaSqFt);
        emit DocumentAnchored(propertiesCount, _ipfsHash, _geoJsonHash);

        return propertiesCount;
    }

    /**
     * @dev Surveyor verification of spatial boundary and parcel area.
     */
    function verifyBySurveyor(uint256 _propertyId) public onlyRole(SURVEYOR_ROLE) {
        require(_propertyId > 0 && _propertyId <= propertiesCount, "Invalid property ID");
        properties[_propertyId].isVerifiedBySurveyor = true;
        emit VerificationCompleted(_propertyId, msg.sender, SURVEYOR_ROLE);
    }

    /**
     * @dev Government Registrar verification of title deed and legal status.
     */
    function verifyByRegistrar(uint256 _propertyId) public onlyRole(REGISTRAR_ROLE) {
        require(_propertyId > 0 && _propertyId <= propertiesCount, "Invalid property ID");
        Property storage prop = properties[_propertyId];
        require(!prop.isDisputed, "Property currently under dispute");
        require(prop.status == PropertyStatus.UNDER_VERIFICATION || prop.status == PropertyStatus.ACTION_REQUIRED, "Property not pending verification");

        prop.isVerifiedByRegistrar = true;
        prop.status = PropertyStatus.VERIFIED;
        prop.rejectionReason = "";
        prop.actionRequiredDetails = "";

        emit VerificationCompleted(_propertyId, msg.sender, REGISTRAR_ROLE);
        emit PropertyVerified(_propertyId, msg.sender);
    }

    /**
     * @dev Reject property registration with reason.
     */
    function rejectProperty(uint256 _propertyId, string memory _reason) public onlyRole(REGISTRAR_ROLE) {
        require(_propertyId > 0 && _propertyId <= propertiesCount, "Invalid property ID");
        Property storage prop = properties[_propertyId];
        prop.status = PropertyStatus.REJECTED;
        prop.rejectionReason = _reason;

        emit PropertyRejected(_propertyId, _reason);
    }

    /**
     * @dev Request additional information/documents from seller.
     */
    function requestInfoProperty(uint256 _propertyId, string memory _details) public onlyRole(REGISTRAR_ROLE) {
        require(_propertyId > 0 && _propertyId <= propertiesCount, "Invalid property ID");
        Property storage prop = properties[_propertyId];
        prop.status = PropertyStatus.ACTION_REQUIRED;
        prop.actionRequiredDetails = _details;

        emit PropertyInfoRequested(_propertyId, _details);
    }

    /**
     * @dev Owner updates details after ACTION_REQUIRED status. Resets status to UNDER_VERIFICATION.
     */
    function updatePropertyDetails(
        uint256 _propertyId,
        uint256 _areaSqFt,
        uint256 _landPrice,
        string memory _ipfsHash
    ) public {
        require(_propertyId > 0 && _propertyId <= propertiesCount, "Invalid property ID");
        Property storage prop = properties[_propertyId];
        require(prop.currentOwner == msg.sender, "Only owner can update details");
        require(prop.status == PropertyStatus.ACTION_REQUIRED, "Property not in ACTION_REQUIRED status");

        prop.areaSqFt = _areaSqFt;
        prop.landPrice = _landPrice;
        if (bytes(_ipfsHash).length > 0) {
            prop.ipfsHash = _ipfsHash;
        }
        prop.status = PropertyStatus.UNDER_VERIFICATION;
        prop.actionRequiredDetails = "";
    }

    /**
     * @dev Owner lists a verified, non-disputed property for sale.
     */
    function listPropertyForSale(uint256 _propertyId, uint256 _askingPrice) public {
        require(_propertyId > 0 && _propertyId <= propertiesCount, "Invalid property ID");
        Property storage prop = properties[_propertyId];
        require(prop.currentOwner == msg.sender, "Only property owner can list for sale");
        require(prop.status == PropertyStatus.VERIFIED, "Property must be verified before listing");
        require(!prop.isDisputed, "Cannot list disputed property");
        require(_askingPrice > 0, "Price must be greater than zero");

        prop.landPrice = _askingPrice;
        prop.status = PropertyStatus.LISTED_FOR_SALE;

        emit PropertyListedForSale(_propertyId, msg.sender, _askingPrice, block.timestamp);
    }

    /**
     * @dev Initiate a purchase request for a listed property.
     */
    function requestPurchase(uint256 _propertyId) public returns (uint256) {
        require(_propertyId > 0 && _propertyId <= propertiesCount, "Invalid property ID");
        Property storage prop = properties[_propertyId];
        require(prop.currentOwner != msg.sender, "Owner cannot request own property");
        require(!prop.isDisputed, "Property currently under dispute");
        require(prop.status == PropertyStatus.LISTED_FOR_SALE || prop.isVerifiedByRegistrar, "Property not available for sale");

        requestsCount++;
        requests[requestsCount] = TransactionRequest({
            reqId: requestsCount,
            propertyId: _propertyId,
            sellerId: prop.currentOwner,
            buyerId: msg.sender,
            price: prop.landPrice,
            status: RequestStatus.Pending,
            timestamp: block.timestamp
        });

        prop.status = PropertyStatus.SALE_REQUESTED;

        emit TransferRequested(requestsCount, _propertyId, msg.sender, prop.currentOwner);
        emit SaleRequested(requestsCount, _propertyId, msg.sender, prop.currentOwner, prop.landPrice, block.timestamp);
        return requestsCount;
    }

    /**
     * @dev Land Owner/Seller approves the buyer request.
     */
    function approveBySeller(uint256 _reqId) public {
        require(_reqId > 0 && _reqId <= requestsCount, "Invalid request ID");
        TransactionRequest storage req = requests[_reqId];
        require(msg.sender == req.sellerId, "Only property seller can approve");
        require(req.status == RequestStatus.Pending, "Request not pending");

        req.status = RequestStatus.ApprovedBySeller;
        properties[req.propertyId].status = PropertyStatus.SALE_APPROVED;

        emit TransferApprovedBySeller(_reqId);
        emit SaleApproved(_reqId, req.propertyId, msg.sender, req.buyerId);
    }

    /**
     * @dev Deposit demo payment into contract escrow.
     */
    function depositEscrow(uint256 _reqId) public payable nonReentrant {
        require(_reqId > 0 && _reqId <= requestsCount, "Invalid request ID");
        TransactionRequest storage req = requests[_reqId];
        require(msg.sender == req.buyerId, "Only buyer can deposit escrow");
        require(req.status == RequestStatus.ApprovedBySeller, "Must be seller approved first");
        require(msg.value == req.price, "Incorrect escrow amount");

        req.status = RequestStatus.EscrowFunded;
        escrowFundedMap[_reqId] = true;
        properties[req.propertyId].status = PropertyStatus.REGISTRAR_REVIEW;

        emit EscrowFunded(_reqId, msg.value);
        emit PaymentConfirmed(_reqId, msg.value);
    }

    /**
     * @dev Registrar approves transaction and transfers ownership on-chain.
     */
    function executeOwnershipTransfer(uint256 _reqId, string memory _newDocumentHash) public onlyRole(REGISTRAR_ROLE) nonReentrant {
        require(_reqId > 0 && _reqId <= requestsCount, "Invalid request ID");
        TransactionRequest storage req = requests[_reqId];
        require(req.status == RequestStatus.EscrowFunded, "Escrow not funded");

        uint256 propId = req.propertyId;
        Property storage prop = properties[propId];
        require(!prop.isDisputed, "Cannot transfer disputed property");
        require(prop.isVerifiedByRegistrar, "Property title not verified by registrar");
        require(prop.isVerifiedBySurveyor, "Property boundary not verified by surveyor");
        require(prop.currentOwner == req.sellerId, "Seller is no longer the owner");

        address prevOwner = prop.currentOwner;
        address newOwner = req.buyerId;

        prop.currentOwner = newOwner;
        prop.status = PropertyStatus.TRANSFERRED;

        if (bytes(_newDocumentHash).length > 0) {
            prop.ipfsHash = _newDocumentHash;
        }

        req.status = RequestStatus.Completed;

        // Record history event
        propertyHistory[propId].push(OwnershipRecord({
            propertyId: propId,
            previousOwner: prevOwner,
            newOwner: newOwner,
            price: req.price,
            timestamp: block.timestamp,
            documentHash: prop.ipfsHash,
            approvingRegistrar: msg.sender
        }));

        // Payout seller if escrow was deposited
        if (escrowFundedMap[_reqId] && address(this).balance >= req.price) {
            payable(prevOwner).transfer(req.price);
        }

        emit OwnershipTransferred(propId, prevOwner, newOwner, _reqId);
    }

    /**
     * @dev Raise a dispute against a property.
     */
    function raiseDispute(
        string memory _disputeId,
        uint256 _propertyId,
        string memory _disputeType,
        string memory _description
    ) public {
        require(_propertyId > 0 && _propertyId <= propertiesCount, "Invalid property ID");
        require(bytes(disputes[_disputeId].disputeId).length == 0, "Dispute ID already exists");
        
        properties[_propertyId].isDisputed = true;
        properties[_propertyId].status = PropertyStatus.DISPUTED;
        activeDisputesCount[_propertyId]++;

        disputes[_disputeId] = DisputeRecord({
            disputeId: _disputeId,
            propertyId: _propertyId,
            petitioner: msg.sender,
            disputeType: _disputeType,
            description: _description,
            status: DisputeStatus.Filed,
            timestamp: block.timestamp,
            resolutionNotes: ""
        });

        emit DisputeOpened(_disputeId, _propertyId, msg.sender, _disputeType);
    }

    /**
     * @dev Resolve a dispute by an authorized officer or registrar.
     */
    function resolveDispute(
        string memory _disputeId,
        bool _isResolved,
        string memory _notes
    ) public onlyRole(REGISTRAR_ROLE) {
        DisputeRecord storage disp = disputes[_disputeId];
        require(disp.propertyId > 0, "Dispute does not exist");

        if (_isResolved) {
            disp.status = DisputeStatus.Resolved;
        } else {
            disp.status = DisputeStatus.Dismissed;
        }
        
        activeDisputesCount[disp.propertyId]--;
        if (activeDisputesCount[disp.propertyId] == 0) {
            properties[disp.propertyId].isDisputed = false;
            properties[disp.propertyId].status = PropertyStatus.VERIFIED;
        }
        
        disp.resolutionNotes = _notes;

        emit DisputeResolved(_disputeId, disp.propertyId, disp.status);
    }

    // View helper functions
    function getOwnershipHistory(uint256 _propertyId) public view returns (OwnershipRecord[] memory) {
        return propertyHistory[_propertyId];
    }
}

