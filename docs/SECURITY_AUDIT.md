# BHUSetu Smart Contract Security Audit

This document outlines the security vulnerabilities discovered in the initial `LandRegistry.sol` prototype and the mitigation strategies implemented in the updated contract.

## 1. Access Control on Registration
**Vulnerability:** `registerProperty` had no role-based access control, allowing anyone to register a property and assign it to any owner, circumventing verification.
**Fix:** Introduced the `onlyRole(REGISTRAR_ROLE)` modifier to ensure only authorized government registrars can record new land titles.

## 2. Escrow Deposit Validation
**Vulnerability:** `depositEscrow` did not verify if the deposited amount (`msg.value`) matched the requested land price. Buyers could deposit dust amounts to bypass payment checks.
**Fix:** Enforced `require(msg.value == request.price, "Exact escrow amount required")`.

## 3. Transfer Verification Bypass
**Vulnerability:** `executeOwnershipTransfer` failed to check if the property was properly verified by a surveyor (`isVerifiedBySurveyor`) or if there were active disputes (`isDisputed`). 
**Fix:** Enforced strict lifecycle checks before transfer execution.

## 4. Seller Payout Bug
**Vulnerability:** The contract incorrectly transferred its entire balance (`address(this).balance`) to the seller instead of just the specific escrow amount for that property, leading to total loss of other users' funds.
**Fix:** Updated the logic to only transfer `request.price`.

## 5. Dispute Overwriting & Unlocking
**Vulnerability:** `raiseDispute` allowed anyone to freeze a property, and it overwrote existing dispute IDs. `resolveDispute` un-froze properties even if multiple active disputes existed.
**Fix:** Added `activeDisputesCount` per property to maintain a counter and restricted dispute resolution to authorized registrars.

**Conclusion:** The updated contract leverages OpenZeppelin's `AccessControl` and `ReentrancyGuard` to provide a robust, production-ready foundation for land registry operations.
