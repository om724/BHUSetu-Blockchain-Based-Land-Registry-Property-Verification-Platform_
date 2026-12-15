const LandRegistry = artifacts.require("LandRegistry");

contract("LandRegistry", function(accounts) {
  let instance;
  const admin = accounts[0];
  const seller = accounts[1];
  const buyer = accounts[2];
  const surveyor = accounts[3];
  const registrar = accounts[4];

  before(async () => {
    instance = await LandRegistry.new({ from: admin });
    const SURVEYOR_ROLE = await instance.SURVEYOR_ROLE();
    const REGISTRAR_ROLE = await instance.REGISTRAR_ROLE();
    
    await instance.grantRole(SURVEYOR_ROLE, surveyor, { from: admin });
    await instance.grantRole(REGISTRAR_ROLE, registrar, { from: admin });
  });

  it("should deploy contract successfully and set roles", async () => {
    assert.notEqual(instance.address, "0x0");
    const SURVEYOR_ROLE = await instance.SURVEYOR_ROLE();
    const hasSurveyorRole = await instance.hasRole(SURVEYOR_ROLE, surveyor);
    assert.equal(hasSurveyorRole, true, "Surveyor role granted");
  });

  it("should allow property registration with status UNDER_VERIFICATION", async () => {
    const tx = await instance.registerProperty(
      "BH-IND-MH-00001284",
      1200,
      "Pune",
      "Haveli",
      "Maharashtra",
      5000000,
      10045,
      1423,
      "QmYdztkcPJLmGmwLmM4nyBfVatoBMRDuUjmgBupjmTodAP",
      "QmboundaryHashSample1234567890",
      seller,
      { from: seller }
    );

    const count = await instance.propertiesCount();
    assert.equal(count.toString(), "1", "Property count should be 1");

    const prop = await instance.properties(1);
    assert.equal(prop.propertyIdStr, "BH-IND-MH-00001284");
    assert.equal(prop.currentOwner, seller);
    assert.equal(prop.status.toString(), "0", "Status should be UNDER_VERIFICATION (0)");
  });

  it("should prevent unverified property from being listed for sale", async () => {
    try {
      await instance.listPropertyForSale(1, 6000000, { from: seller });
      assert.fail("Should have thrown error");
    } catch (err) {
      assert.include(err.message, "Property must be verified before listing");
    }
  });

  it("should allow Surveyor and Registrar to verify property", async () => {
    await instance.verifyBySurveyor(1, { from: surveyor });
    await instance.verifyByRegistrar(1, { from: registrar });

    const prop = await instance.properties(1);
    assert.equal(prop.isVerifiedBySurveyor, true);
    assert.equal(prop.isVerifiedByRegistrar, true);
    assert.equal(prop.status.toString(), "1", "Status should be VERIFIED (1)");
  });

  it("should allow owner to list verified property for sale", async () => {
    await instance.listPropertyForSale(1, 8500000, { from: seller });

    const prop = await instance.properties(1);
    assert.equal(prop.status.toString(), "4", "Status should be LISTED_FOR_SALE (4)");
    assert.equal(prop.landPrice.toString(), "8500000");
  });

  it("should allow buyer to request purchase and seller to approve", async () => {
    await instance.requestPurchase(1, { from: buyer });
    const reqCount = await instance.requestsCount();
    assert.equal(reqCount.toString(), "1");

    let prop = await instance.properties(1);
    assert.equal(prop.status.toString(), "5", "Status should be SALE_REQUESTED (5)");

    await instance.approveBySeller(1, { from: seller });
    const req = await instance.requests(1);
    assert.equal(req.status.toString(), "1"); // ApprovedBySeller

    prop = await instance.properties(1);
    assert.equal(prop.status.toString(), "6", "Status should be SALE_APPROVED (6)");
  });

  it("should allow buyer to deposit escrow", async () => {
    await instance.depositEscrow(1, { from: buyer, value: 8500000 });
    const req = await instance.requests(1);
    assert.equal(req.status.toString(), "2"); // EscrowFunded

    const prop = await instance.properties(1);
    assert.equal(prop.status.toString(), "8", "Status should be REGISTRAR_REVIEW (8)");
  });

  it("should execute ownership transfer by Registrar", async () => {
    await instance.executeOwnershipTransfer(1, "QmNewDeedHashUpdated123", { from: registrar });
    const prop = await instance.properties(1);
    assert.equal(prop.currentOwner, buyer, "Owner should now be buyer");
    assert.equal(prop.status.toString(), "9", "Status should be TRANSFERRED (9)");

    const history = await instance.getOwnershipHistory(1);
    assert.equal(history.length, 2, "History should record genesis + transfer");
    assert.equal(history[1].newOwner, buyer);
  });

  it("should open and resolve a dispute cleanly", async () => {
    await instance.raiseDispute("DISP-2026-000421", 1, "Boundary Mismatch", "Border overlap with Plot 1424", { from: seller });
    let prop = await instance.properties(1);
    assert.equal(prop.isDisputed, true);
    assert.equal(prop.status.toString(), "10", "Status should be DISPUTED (10)");

    await instance.resolveDispute("DISP-2026-000421", true, "Boundary surveyed and confirmed by Tehsil officer", { from: registrar });
    prop = await instance.properties(1);
    assert.equal(prop.isDisputed, false);
    assert.equal(prop.status.toString(), "1", "Status restored to VERIFIED (1)");
  });

  // --- Negative Tests ---

  it("should fail to register property if unauthorized", async () => {
    try {
      await instance.registerProperty(
        "BH-IND-MH-00009999", 1000, "Pune", "Haveli", "MH", 1000, 100, 100, "hash", "hash", buyer, { from: seller }
      );
      assert.fail("Should have failed");
    } catch (err) {
      assert.include(err.message, "Unauthorized registration");
    }
  });

  it("should fail to deposit escrow with incorrect amount", async () => {
    // Setup a new property for buyer to buy
    await instance.registerProperty("BH-IND-MH-00008888", 1000, "Pune", "Haveli", "MH", 2000, 100, 100, "hash", "hash", seller, { from: seller });
    await instance.verifyBySurveyor(2, { from: surveyor });
    await instance.verifyByRegistrar(2, { from: registrar });
    await instance.listPropertyForSale(2, 2000, { from: seller });
    await instance.requestPurchase(2, { from: buyer });
    await instance.approveBySeller(2, { from: seller });

    try {
      await instance.depositEscrow(2, { from: buyer, value: 1000 }); // Incorrect amount
      assert.fail("Should have failed");
    } catch (err) {
      assert.include(err.message, "Incorrect escrow amount");
    }
  });

  it("should fail to execute ownership transfer if property is disputed", async () => {
    // Escrow funded correctly
    await instance.depositEscrow(2, { from: buyer, value: 2000 });
    
    // Raise a dispute
    await instance.raiseDispute("DISP-TEST-999", 2, "Fraud", "Test", { from: seller });
    
    try {
      await instance.executeOwnershipTransfer(2, "QmNew", { from: registrar });
      assert.fail("Should have failed");
    } catch (err) {
      assert.include(err.message, "Cannot transfer disputed property");
    }
  });

  it("should fail to raise dispute with existing ID", async () => {
    try {
      await instance.raiseDispute("DISP-TEST-999", 1, "Fraud", "Test", { from: seller });
      assert.fail("Should have failed");
    } catch (err) {
      assert.include(err.message, "Dispute ID already exists");
    }
  });

});

