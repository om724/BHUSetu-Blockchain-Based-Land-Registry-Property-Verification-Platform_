import express from 'express';
import { query } from '../db.js';

const router = express.Router();

// Helper to format DB row to frontend object shape
const formatLand = (row) => ({
  id: row.id,
  propertyIdStr: row.property_id_str,
  title: row.title,
  areaSqFt: Number(row.area_sqft),
  areaAcres: (Number(row.area_sqft) / 43560).toFixed(3),
  areaUnit: row.area_unit,
  plotNumber: row.plot_number,
  village: row.village,
  taluka: row.taluka,
  district: row.district,
  state: row.state,
  pincode: row.pincode,
  landPrice: Number(row.land_price),
  ethPrice: Number(row.eth_price),
  propertyPID: row.property_pid,
  physicalSurveyNumber: row.physical_survey_number,
  ipfsHash: row.ipfs_hash,
  currentOwnerName: row.current_owner_name,
  currentOwnerAddress: row.current_owner_address,
  landType: row.land_type,
  status: row.status,
  isVerifiedBySurveyor: row.is_verified_by_surveyor,
  isVerifiedByRegistrar: row.is_verified_by_registrar,
  isDisputed: row.is_disputed,
  description: row.description,
  boundaryInfo: row.boundary_info,
  purchaseRequests: row.purchase_requests || [],
  uploadedDocuments: row.uploaded_documents || [],
  history: row.history || [],
  createdAt: row.created_at,
  updatedAt: row.updated_at
});

// 1. GET ALL LANDS
router.get('/', async (req, res) => {
  try {
    const result = await query('SELECT * FROM lands ORDER BY id DESC');
    res.json(result.rows.map(formatLand));
  } catch (err) {
    console.error('Error fetching lands:', err);
    res.status(500).json({ error: 'DATABASE_ERROR', message: err.message });
  }
});

// 2. REGISTER NEW LAND (WITH DUPLICATE SURVEY NUMBER & PROPERTY ID CHECK)
router.post('/register', async (req, res) => {
  const p = req.body;

  try {
    // Check 1: Duplicate Physical Survey Number
    const surveyCheck = await query(
      'SELECT id, property_id_str, current_owner_name, status FROM lands WHERE LOWER(physical_survey_number) = LOWER($1)',
      [p.physicalSurveyNumber || p.surveyNumber]
    );

    if (surveyCheck.rows.length > 0) {
      const existing = surveyCheck.rows[0];
      return res.status(409).json({
        error: 'DUPLICATE_LAND',
        message: `? Land with Survey Number "${p.physicalSurveyNumber || p.surveyNumber}" is already registered in the system (Property ID: ${existing.property_id_str}, Status: ${existing.status}).`,
        existingLand: existing
      });
    }

    // Check 2: Duplicate Property ID String
    if (p.propertyIdStr) {
      const propIdCheck = await query(
        'SELECT id FROM lands WHERE property_id_str = $1',
        [p.propertyIdStr]
      );
      if (propIdCheck.rows.length > 0) {
        return res.status(409).json({
          error: 'DUPLICATE_ID',
          message: `? Property ID "${p.propertyIdStr}" already exists.`
        });
      }
    }

    const insertSql = `
      INSERT INTO lands (
        property_id_str, physical_survey_number, title, area_sqft, area_unit,
        plot_number, village, taluka, district, state, pincode,
        land_price, eth_price, property_pid, ipfs_hash,
        current_owner_name, current_owner_address, land_type,
        status, is_verified_by_surveyor, is_verified_by_registrar, is_disputed,
        description, boundary_info, purchase_requests, uploaded_documents, history
      ) VALUES (
        $1, $2, $3, $4, $5,
        $6, $7, $8, $9, $10, $11,
        $12, $13, $14, $15,
        $16, $17, $18,
        $19, $20, $21, $22,
        $23, $24, $25, $26, $27
      ) RETURNING *
    `;

    const values = [
      p.propertyIdStr || `BH-IND-MH-${Math.floor(10000000 + Math.random() * 90000000)}`,
      p.physicalSurveyNumber || p.surveyNumber,
      p.title || `${p.village} Land Survey #${p.physicalSurveyNumber || p.surveyNumber}`,
      Number(p.areaSqFt || p.landArea || 0),
      p.areaUnit || 'Sq.Ft',
      p.plotNumber || '',
      p.village || '',
      p.taluka || '',
      p.district || '',
      p.state || 'Maharashtra',
      p.pincode || '',
      Number(p.landPrice || 0),
      Number(p.ethPrice || 0),
      String(p.propertyPID || Math.floor(10000 + Math.random() * 90000)),
      p.ipfsHash || 'QmDefaultHash',
      p.currentOwnerName || 'Seller (You)',
      p.currentOwnerAddress || '0x0000000000000000000000000000000000000000',
      p.landType || 'Residential',
      p.status || 'UNDER_VERIFICATION',
      p.isVerifiedBySurveyor || false,
      p.isVerifiedByRegistrar || false,
      p.isDisputed || false,
      p.description || '',
      p.boundaryInfo || '',
      JSON.stringify(p.purchaseRequests || []),
      JSON.stringify(p.uploadedDocuments || []),
      JSON.stringify(p.history || [])
    ];

    const result = await query(insertSql, values);
    res.status(201).json(formatLand(result.rows[0]));
  } catch (err) {
    console.error('Error registering land:', err);
    res.status(500).json({ error: 'INSERT_ERROR', message: err.message });
  }
});

// 3. UPDATE LAND STATUS / DETAILS
router.put('/:id/status', async (req, res) => {
  const { id } = req.params;
  const { status, landPrice, isVerifiedByRegistrar, isVerifiedBySurveyor, purchaseRequests } = req.body;

  try {
    const existing = await query('SELECT * FROM lands WHERE id = $1', [id]);
    if (existing.rows.length === 0) {
      return res.status(404).json({ error: 'NOT_FOUND', message: 'Land not found' });
    }

    if (existing.rows[0].status === 'TRANSFERRED' && status !== 'TRANSFERRED') {
      return res.status(400).json({
        error: 'ALREADY_SOLD',
        message: '?? This land is already sold and transferred to a new buyer. Status cannot be reverted.'
      });
    }

    const updates = [];
    const values = [id];
    let idx = 2;

    if (status !== undefined) {
      updates.push(`status = $${idx++}`);
      values.push(status);
    }
    if (landPrice !== undefined) {
      updates.push(`land_price = $${idx++}`);
      values.push(Number(landPrice));
    }
    if (isVerifiedByRegistrar !== undefined) {
      updates.push(`is_verified_by_registrar = $${idx++}`);
      values.push(isVerifiedByRegistrar);
    }
    if (isVerifiedBySurveyor !== undefined) {
      updates.push(`is_verified_by_surveyor = $${idx++}`);
      values.push(isVerifiedBySurveyor);
    }
    if (purchaseRequests !== undefined) {
      updates.push(`purchase_requests = $${idx++}`);
      values.push(JSON.stringify(purchaseRequests));
    }

    updates.push(`updated_at = CURRENT_TIMESTAMP`);

    const updateSql = `UPDATE lands SET ${updates.join(', ')} WHERE id = $1 RETURNING *`;
    const result = await query(updateSql, values);

    res.json(formatLand(result.rows[0]));
  } catch (err) {
    console.error('Error updating land:', err);
    res.status(500).json({ error: 'UPDATE_ERROR', message: err.message });
  }
});

// 4. SUBMIT PURCHASE REQUEST (CHECKS IF ALREADY PURCHASED/SOLD)
router.post('/:id/request-purchase', async (req, res) => {
  const { id } = req.params;
  const { buyerAddress, buyerName, offeredPrice } = req.body;

  try {
    const existing = await query('SELECT * FROM lands WHERE id = $1', [id]);
    if (existing.rows.length === 0) {
      return res.status(404).json({ error: 'NOT_FOUND', message: 'Land not found' });
    }

    const land = existing.rows[0];

    // Already Sold Protection!
    if (land.status === 'TRANSFERRED') {
      return res.status(400).json({
        error: 'ALREADY_SOLD',
        message: '?? This land is already purchased and owned by someone else! You cannot purchase it.'
      });
    }

    const newRequest = {
      reqId: (land.purchase_requests?.length || 0) + 1,
      buyerAddress: buyerAddress || '0xBuyerAddress',
      buyerName: buyerName || 'Citizen Buyer',
      offeredPrice: Number(offeredPrice || land.land_price),
      timestamp: new Date().toISOString(),
      status: 'PENDING'
    };

    const updatedRequests = [...(land.purchase_requests || []), newRequest];

    const result = await query(
      `UPDATE lands SET purchase_requests = $1, status = 'SALE_REQUESTED', updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *`,
      [JSON.stringify(updatedRequests), id]
    );

    res.json(formatLand(result.rows[0]));
  } catch (err) {
    console.error('Error requesting purchase:', err);
    res.status(500).json({ error: 'REQUEST_ERROR', message: err.message });
  }
});

// 5. FINAL TRANSFER OWNERSHIP (EXECUTES TRANSFER & RECORDS TO DB)
router.post('/:id/transfer', async (req, res) => {
  const { id } = req.params;
  const { newOwnerAddress, newOwnerName, txHash, approvingRegistrar } = req.body;

  try {
    const existing = await query('SELECT * FROM lands WHERE id = $1', [id]);
    if (existing.rows.length === 0) {
      return res.status(404).json({ error: 'NOT_FOUND', message: 'Land not found' });
    }

    const land = existing.rows[0];

    if (land.status === 'TRANSFERRED') {
      return res.status(400).json({
        error: 'ALREADY_SOLD',
        message: '?? This land has already been transferred to a buyer.'
      });
    }

    const prevOwner = land.current_owner_name;
    const prevOwnerAddr = land.current_owner_address;

    const historyEntry = {
      year: new Date().getFullYear().toString(),
      date: new Date().toLocaleDateString('en-GB'),
      prevOwner,
      prevOwnerAddress: prevOwnerAddr,
      newOwner: newOwnerName || 'Verified Buyer',
      newOwnerAddress: newOwnerAddress,
      price: `? ${Number(land.land_price).toLocaleString('en-IN')}`,
      txHash: txHash || '0x' + Math.random().toString(16).substring(2),
      block: 19822000 + Math.floor(Math.random() * 500),
      docHash: land.ipfs_hash,
      approvingAuthority: approvingRegistrar || 'Government Sub-Registrar'
    };

    const updatedHistory = [...(land.history || []), historyEntry];

    // Update lands table
    const result = await query(
      `UPDATE lands 
       SET current_owner_name = $1, 
           current_owner_address = $2, 
           status = 'TRANSFERRED', 
           history = $3, 
           updated_at = CURRENT_TIMESTAMP 
       WHERE id = $4 RETURNING *`,
      [newOwnerName || 'Verified Buyer', newOwnerAddress, JSON.stringify(updatedHistory), id]
    );

    // Insert into ownership_history audit table
    await query(
      `INSERT INTO ownership_history 
       (property_id_str, previous_owner_address, previous_owner_name, new_owner_address, new_owner_name, price, tx_hash)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        land.property_id_str,
        prevOwnerAddr,
        prevOwner,
        newOwnerAddress,
        newOwnerName || 'Verified Buyer',
        Number(land.land_price),
        txHash
      ]
    );

    res.json({
      success: true,
      message: '? Ownership transferred successfully in PostgreSQL and audit record created!',
      land: formatLand(result.rows[0])
    });
  } catch (err) {
    console.error('Error transferring land:', err);
    res.status(500).json({ error: 'TRANSFER_ERROR', message: err.message });
  }
});

// 6. GET OWNERSHIP HISTORY FOR AUDIT
router.get('/:id/history', async (req, res) => {
  const { id } = req.params;
  try {
    const landResult = await query('SELECT property_id_str FROM lands WHERE id = $1', [id]);
    if (landResult.rows.length === 0) {
      return res.status(404).json({ error: 'NOT_FOUND', message: 'Land not found' });
    }
    const propIdStr = landResult.rows[0].property_id_str;
    const historyResult = await query(
      'SELECT * FROM ownership_history WHERE property_id_str = $1 ORDER BY transfer_date DESC',
      [propIdStr]
    );
    res.json(historyResult.rows);
  } catch (err) {
    res.status(500).json({ error: 'HISTORY_ERROR', message: err.message });
  }
});

export default router;
