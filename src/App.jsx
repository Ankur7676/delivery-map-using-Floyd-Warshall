import React, { useState } from 'react';
import { initialPlaces, initialMatrix } from './lib/data';
import { floydWarshall, getPath, nearestNeighborTSP } from './lib/algorithms';
import Sidebar from './components/Sidebar';
import MapArea from './components/MapArea';
import AlgoTrace from './components/AlgoTrace';

export default function App() {
  const [places, setPlaces] = useState(initialPlaces);
  const [matrix, setMatrix] = useState(initialMatrix);
  const [startIdx, setStartIdx] = useState(0);
  
  const [isOptimized, setIsOptimized] = useState(false);
  const [fwResult, setFwResult] = useState(null);
  const [routeData, setRouteData] = useState(null);
  const [traceOpen, setTraceOpen] = useState(false);

  const handleOptimize = () => {
    if (places.length < 2) return;
    // 1. Run Floyd-Warshall
    const fw = floydWarshall(matrix, places);
    const { dist, next, snapshots } = fw;

    // 2. Run Nearest Neighbor TSP based on FW distances
    const order = nearestNeighborTSP(dist, startIdx, places.length);

    // 3. Build Route Itinerary
    let totalTime = 0;
    let shortcuts = 0;
    const steps = [];

    // Calculate direct total without shortcuts
    let directTotal = 0;
    for (let s = 1; s < order.length; s++) {
      directTotal += matrix[order[s-1]][order[s]];
    }

    for (let s = 0; s < order.length; s++) {
      const from = s === 0 ? null : order[s - 1];
      const to = order[s];
      let segTime = 0;
      let isShortcut = false;
      let viaName = '';

      if (from !== null) {
        segTime = dist[from][to];
        totalTime += segTime;
        
        const path = getPath(next, from, to);
        if (path.length > 2) {
          isShortcut = true;
          shortcuts++;
          const intermediates = path.slice(1, -1);
          viaName = intermediates.map(idx => places[idx].name).join(' → ');
        }
      }

      steps.push({
        placeIdx: to,
        orderNum: s,
        segTime,
        totalTime,
        isShortcut,
        viaName,
      });
    }

    setFwResult(fw);
    setRouteData({
      order, steps, totalTime, directTotal, shortcuts
    });
    setIsOptimized(true);
  };

  return (
    <>
      <header className="header">
        <div className="header__left">
          <div className="header__logo">🛵</div>
          <span className="header__title">Delivery Router Pro</span>
          <span className="header__city">📍 Bangalore</span>
        </div>
        <div className="header__right">
          <button 
            className={`header__trace-btn ${isOptimized ? 'is-visible' : ''}`} 
            onClick={() => setTraceOpen(true)}
          >
            🧮 Algo Trace
          </button>
          <span className="header__fw-badge">Floyd-Warshall</span>
        </div>
      </header>
      
      <main className="main">
        <Sidebar 
          places={places} setPlaces={setPlaces}
          matrix={matrix} setMatrix={setMatrix}
          startIdx={startIdx} setStartIdx={setStartIdx}
          isOptimized={isOptimized} routeData={routeData}
          onOptimize={handleOptimize}
        />
        <MapArea 
          places={places}
          isOptimized={isOptimized}
          optimizedOrder={routeData?.order}
          fwNext={fwResult?.next}
          fwDist={fwResult?.dist}
          shortcutsFound={routeData?.shortcuts || 0}
        />
        <AlgoTrace 
          isOpen={traceOpen} 
          onClose={() => setTraceOpen(false)} 
          snapshots={fwResult?.snapshots || []}
          places={places}
        />
      </main>
    </>
  );
}
