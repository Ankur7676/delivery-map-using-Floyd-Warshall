import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, Tooltip, useMap } from 'react-leaflet';
import { COLORS } from '../lib/data';
import L from 'leaflet';

function FitBounds({ places, optimizedOrder }) {
  const map = useMap();
  React.useEffect(() => {
    if (places.length > 0) {
      const bounds = places.map(p => [p.lat, p.lng]);
      map.fitBounds(bounds, { padding: [40, 40], animate: true, duration: 1 });
    }
  }, [places, optimizedOrder, map]);
  return null;
}

function CustomMarker({ place, index, orderIndex, isOptimized }) {
  const label = isOptimized ? (orderIndex + 1) : (index + 1);
  const color = COLORS[(isOptimized ? place.originalIndex : index) % 5] || '#4f7ef7';

  const icon = L.divIcon({
    className: '',
    html: `<div style="
      width: 28px; height: 28px; border-radius: 50%;
      background: ${color}; border: 2.5px solid #fff;
      display: flex; align-items: center; justify-content: center;
      font-family: 'Inter', sans-serif; font-size: 11px; font-weight: 700; color: #fff;
      box-shadow: 0 4px 12px rgba(0,0,0,0.5);
    ">${label}</div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  });

  return (
    <Marker position={[place.lat, place.lng]} icon={icon} zIndexOffset={isOptimized ? 1000 : 0}>
      <Tooltip direction="top" offset={[0, -16]} className="custom-tooltip">
        <div style={{ fontWeight: 600, marginBottom: '2px' }}>
          {isOptimized && <span style={{ color: 'var(--accent)', marginRight: '4px' }}>{orderIndex + 1}.</span>}
          {place.name}
        </div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--text2)', opacity: 0.8 }}>
          {place.lat.toFixed(4)}, {place.lng.toFixed(4)}
        </div>
      </Tooltip>
    </Marker>
  );
}

export default function MapArea({ places, isOptimized, optimizedOrder, fwNext, fwDist, shortcutsFound }) {
  const [routeSegments, setRouteSegments] = useState([]);

  React.useEffect(() => {
    if (!isOptimized) {
      setRouteSegments([]);
      return;
    }

    const segments = [];
    let delayCounter = 0;

    // Helper to add segment with delay
    const addSegment = (seg, isShortcut) => {
      setTimeout(() => {
        setRouteSegments(prev => [...prev, { ...seg, isShortcut }]);
      }, delayCounter * 350);
      delayCounter++;
    };

    // Calculate segments
    for (let s = 1; s < optimizedOrder.length; s++) {
      const fromIdx = optimizedOrder[s - 1];
      const toIdx = optimizedOrder[s];
      
      const getPath = (u, v) => {
        if (fwNext[u][v] === null) return [];
        const p = [u];
        let cur = u, guard = 0;
        while (cur !== v && guard++ < 20) { cur = fwNext[cur][v]; p.push(cur); }
        return p;
      };

      const path = getPath(fromIdx, toIdx);
      const isShortcut = path.length > 2;

      if (isShortcut) {
        for (let i = 0; i < path.length - 1; i++) {
          const a = places[path[i]];
          const b = places[path[i + 1]];
          addSegment({ positions: [[a.lat, a.lng], [b.lat, b.lng]], color: 'var(--warning)' }, true);
        }
      } else {
        const a = places[fromIdx];
        const b = places[toIdx];
        const color = COLORS[toIdx % 5];
        addSegment({ positions: [[a.lat, a.lng], [b.lat, b.lng]], color }, false);
      }
    }
  }, [isOptimized, optimizedOrder, fwNext, places]);

  // Generate background mesh
  const meshLines = [];
  if (isOptimized) {
    for (let i = 0; i < places.length; i++) {
      for (let j = i + 1; j < places.length; j++) {
        meshLines.push([[places[i].lat, places[i].lng], [places[j].lat, places[j].lng]]);
      }
    }
  }

  return (
    <div className="map-area">
      <MapContainer center={[12.9650, 77.5700]} zoom={13} zoomControl={false} style={{ width: '100%', height: '100%' }}>
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="© OpenStreetMap" />
        <FitBounds places={places} optimizedOrder={optimizedOrder} />
        
        {meshLines.map((positions, i) => (
          <Polyline key={`mesh-${i}`} positions={positions} pathOptions={{ color: '#ffffff', weight: 1, opacity: 0.04 }} />
        ))}

        {routeSegments.map((seg, i) => (
          <Polyline 
            key={`route-${i}`} 
            positions={seg.positions} 
            pathOptions={{ 
              color: seg.color, 
              weight: seg.isShortcut ? 2.5 : 3.5, 
              opacity: 0.9,
              dashArray: seg.isShortcut ? '8,6' : undefined
            }} 
          />
        ))}

        {places.map((p, i) => {
          let orderIndex = -1;
          if (isOptimized) {
            orderIndex = optimizedOrder.indexOf(i);
            if (orderIndex === -1) return null; // Shouldn't happen
          }
          return <CustomMarker key={`marker-${i}`} place={{...p, originalIndex: i}} index={i} orderIndex={orderIndex} isOptimized={isOptimized} />;
        })}
      </MapContainer>

      {isOptimized && (
        <>
          <div className="map-legend is-visible">
            <div className="map-legend__title">Map Legend</div>
            <div className="legend-row">
              <div className="legend-line legend-line--solid"></div>
              <span className="legend-text">Optimal route</span>
            </div>
            <div className="legend-row">
              <div className="legend-line legend-line--dashed"></div>
              <span className="legend-text">Floyd-Warshall shortcut</span>
            </div>
          </div>
          <div className="map-status is-visible" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <div className="map-status__dot" style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--success)' }}></div>
            ✓ {shortcutsFound} shortcut{shortcutsFound !== 1 ? 's' : ''} found by Floyd-Warshall
          </div>
        </>
      )}
    </div>
  );
}
