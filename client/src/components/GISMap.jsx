import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Polygon, Popup, useMap } from 'react-leaflet';
import { MapPin, Search, ShieldCheck, AlertTriangle, ExternalLink, Filter } from 'lucide-react';

function ChangeView({ center, zoom }) {
  const map = useMap();
  map.setView(center, zoom);
  return null;
}

export default function GISMap({ properties = [], onSelectProperty, onTabChange }) {
  const [searchFilter, setSearchFilter] = useState('');
  const [selectedParcel, setSelectedParcel] = useState(null);
  const [center, setCenter] = useState([18.559, 73.786]); // Default Pune Baner center

  const filteredProperties = properties.filter(p => 
    p.propertyIdStr.toLowerCase().includes(searchFilter.toLowerCase()) ||
    p.physicalSurveyNumber.toString().includes(searchFilter) ||
    p.village.toLowerCase().includes(searchFilter.toLowerCase()) ||
    p.district.toLowerCase().includes(searchFilter.toLowerCase())
  );

  const getPolygonColor = (p) => {
    if (p.isDisputed || p.riskScore >= 60) return '#dc2626'; // Red
    if (!p.isVerifiedByRegistrar) return '#f59e0b'; // Yellow / Saffron
    return '#059669'; // Emerald
  };

  return (
    <div className="max-w-7xl mx-auto py-6 space-y-6">
      
      {/* Header & Spatial Search Bar */}
      <div className="glass-panel p-6 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-white flex items-center space-x-2">
            <MapPin className="w-5 h-5 text-amber-400" />
            <span>Interactive GIS Cadastral Parcel Map</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Real-time GeoJSON cadastral plot boundaries and verification status
          </p>
        </div>

        <div className="relative w-full sm:w-80">
          <input
            type="text"
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            placeholder="Search by Survey #, Village, District..."
            className="w-full px-4 py-2 pl-10 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs placeholder-slate-500 focus:outline-none focus:border-amber-500"
          />
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
        </div>
      </div>

      {/* Map Container Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Leaflet Map Box */}
        <div className="lg:col-span-3 h-[500px] rounded-2xl overflow-hidden glass-panel relative border border-slate-800">
          
          <MapContainer center={center} zoom={13} scrollWheelZoom={true} className="w-full h-full">
            <ChangeView center={center} zoom={13} />
            
            {/* OpenStreetMap Dark Carto Tiles */}
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {filteredProperties.map(p => (
              <Polygon
                key={p.id}
                positions={p.geoCoordinates}
                pathOptions={{
                  color: getPolygonColor(p),
                  fillColor: getPolygonColor(p),
                  fillOpacity: 0.45,
                  weight: 3
                }}
                eventHandlers={{
                  click: () => {
                    setSelectedParcel(p);
                    setCenter([p.geoCoordinates[0][0], p.geoCoordinates[0][1]]);
                  }
                }}
              >
                <Popup>
                  <div className="p-1 space-y-1">
                    <div className="font-bold text-amber-400 text-xs">{p.propertyIdStr}</div>
                    <div className="text-xs text-white">{p.title}</div>
                    <div className="text-[11px] text-slate-300">Survey #{p.physicalSurveyNumber}, {p.village}</div>
                    <div className="text-[11px] text-emerald-400 font-bold">Owner: {p.currentOwnerName}</div>
                  </div>
                </Popup>
              </Polygon>
            ))}
          </MapContainer>

          {/* Interactive Legend Overlay */}
          <div className="absolute bottom-4 left-4 z-[1000] glass-panel p-3 rounded-xl border border-slate-800 text-[11px] space-y-1.5 shadow-xl">
            <div className="font-bold text-slate-300">Cadastral Legend</div>
            <div className="flex items-center space-x-2">
              <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
              <span className="text-slate-200">Verified & Clear Title</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="w-3 h-3 rounded-full bg-amber-500"></span>
              <span className="text-slate-200">Pending Verification</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="w-3 h-3 rounded-full bg-red-500"></span>
              <span className="text-slate-200">Disputed / High Risk</span>
            </div>
          </div>

        </div>

        {/* Selected Parcel Detail Drawer */}
        <div className="glass-card p-6 rounded-2xl space-y-4">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center space-x-2">
            <Filter className="w-4 h-4 text-amber-400" />
            <span>Parcel Detail Drawer</span>
          </h3>

          {selectedParcel ? (
            <div className="space-y-4 text-xs">
              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
                <div className="font-mono text-amber-400 text-xs font-bold">{selectedParcel.propertyIdStr}</div>
                <div className="font-bold text-white">{selectedParcel.title}</div>
                <div className="text-slate-400 text-[11px]">Survey #{selectedParcel.physicalSurveyNumber}, Village {selectedParcel.village}</div>
              </div>

              <div className="space-y-2 text-slate-300">
                <div className="flex justify-between py-1 border-b border-slate-800/60">
                  <span className="text-slate-400">Current Owner:</span>
                  <span className="font-bold text-white">{selectedParcel.currentOwnerName}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-800/60">
                  <span className="text-slate-400">Land Area:</span>
                  <span className="font-semibold text-slate-200">{selectedParcel.areaSqFt} sq.ft</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-800/60">
                  <span className="text-slate-400">Valuation:</span>
                  <span className="font-bold text-emerald-400">₹ {selectedParcel.landPrice.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-800/60">
                  <span className="text-slate-400">Risk Score:</span>
                  <span className={`font-bold ${selectedParcel.riskScore >= 60 ? 'text-red-400' : 'text-emerald-400'}`}>
                    {selectedParcel.riskScore} / 100 ({selectedParcel.riskLevel})
                  </span>
                </div>
              </div>

              <button
                onClick={() => {
                  onSelectProperty(selectedParcel);
                  onTabChange('passport');
                }}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center space-x-1.5"
              >
                <span>Open Digital Land Passport</span>
                <ExternalLink className="w-3.5 h-3.5 text-slate-950" />
              </button>
            </div>
          ) : (
            <div className="text-slate-500 text-xs py-12 text-center">
              Click any land parcel on the map to inspect its cadastral plot details.
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
