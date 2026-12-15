const API_BASE_URL = 'http://localhost:5000/api/lands';

// 1. Fetch all properties from PostgreSQL
export const fetchLandsFromDB = async () => {
  try {
    const res = await fetch(`${API_BASE_URL}`);
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn('PostgreSQL fetch fallback:', err.message);
    return null;
  }
};

// 2. Register land in PostgreSQL (with duplicate prevention)
export const registerLandInDB = async (propertyData) => {
  const res = await fetch(`${API_BASE_URL}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(propertyData)
  });

  const data = await res.json();
  if (!res.ok) {
    const error = new Error(data.message || 'Failed to register land in database');
    error.code = data.error;
    error.details = data;
    throw error;
  }
  return data;
};

// 3. Update land status / price / verification in PostgreSQL
export const updateLandStatusInDB = async (id, updateData) => {
  try {
    const res = await fetch(`${API_BASE_URL}/${id}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updateData)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to update land in database');
    return data;
  } catch (err) {
    console.error('updateLandStatusInDB error:', err);
    throw err;
  }
};

// 4. Request purchase of land (with already sold protection)
export const requestPurchaseInDB = async (id, purchaseData) => {
  const res = await fetch(`${API_BASE_URL}/${id}/request-purchase`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(purchaseData)
  });
  const data = await res.json();
  if (!res.ok) {
    const error = new Error(data.message || 'Failed to submit purchase request');
    error.code = data.error;
    throw error;
  }
  return data;
};

// 5. Transfer land in PostgreSQL
export const transferLandInDB = async (id, transferData) => {
  const res = await fetch(`${API_BASE_URL}/${id}/transfer`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(transferData)
  });
  const data = await res.json();
  if (!res.ok) {
    const error = new Error(data.message || 'Failed to transfer land in database');
    error.code = data.error;
    throw error;
  }
  return data;
};

// 6. Fetch ownership history audit trail
export const fetchLandHistoryFromDB = async (id) => {
  try {
    const res = await fetch(`${API_BASE_URL}/${id}/history`);
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    return await res.json();
  } catch (err) {
    console.error('fetchLandHistoryFromDB error:', err);
    return [];
  }
};
