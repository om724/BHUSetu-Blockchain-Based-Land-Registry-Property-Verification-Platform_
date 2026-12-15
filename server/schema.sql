-- Create Lands Table
CREATE TABLE IF NOT EXISTS lands (
    id SERIAL PRIMARY KEY,
    property_id_str VARCHAR(100) UNIQUE NOT NULL,
    physical_survey_number VARCHAR(100) UNIQUE NOT NULL,
    title VARCHAR(255),
    area_sqft NUMERIC,
    area_unit VARCHAR(50) DEFAULT 'Sq.Ft',
    plot_number VARCHAR(100),
    village VARCHAR(100),
    taluka VARCHAR(100),
    district VARCHAR(100),
    state VARCHAR(100),
    pincode VARCHAR(20),
    land_price NUMERIC,
    eth_price NUMERIC,
    property_pid VARCHAR(100),
    ipfs_hash VARCHAR(255),
    current_owner_name VARCHAR(255),
    current_owner_address VARCHAR(100),
    land_type VARCHAR(100),
    status VARCHAR(50) DEFAULT 'UNDER_VERIFICATION',
    is_verified_by_surveyor BOOLEAN DEFAULT false,
    is_verified_by_registrar BOOLEAN DEFAULT false,
    is_disputed BOOLEAN DEFAULT false,
    description TEXT,
    boundary_info TEXT,
    purchase_requests JSONB DEFAULT '[]'::jsonb,
    uploaded_documents JSONB DEFAULT '[]'::jsonb,
    history JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Ownership History Table
CREATE TABLE IF NOT EXISTS ownership_history (
    id SERIAL PRIMARY KEY,
    property_id_str VARCHAR(100) NOT NULL,
    previous_owner_address VARCHAR(100),
    previous_owner_name VARCHAR(255),
    new_owner_address VARCHAR(100) NOT NULL,
    new_owner_name VARCHAR(255) NOT NULL,
    price NUMERIC,
    tx_hash VARCHAR(255),
    transfer_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
