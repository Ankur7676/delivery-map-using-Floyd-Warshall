import React, { useState } from 'react';
import { Search, MapPin, Zap, CheckCircle2, Route, Clock, Navigation } from 'lucide-react';
import { COLORS } from '../lib/data';

export default function Sidebar({
  places, setPlaces, matrix, setMatrix,
  startIdx, setStartIdx,
  isOptimized, routeData,
  onOptimize
}) {
  const [activeTab, setActiveTab] = useState('plan');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [optimizing, setOptimizing] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setIsSearching(true);
    try {
      // Nominatim OpenStreetMap Search
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery + ', Bangalore')}&limit=5`, {
        headers: {
          'Accept-Language': 'en',
          'User-Agent': 'DeliveryRouterPro/1.0 (ankur@example.com)'
        }
      });
      const data = await res.json();
      setSearchResults(data);
    } catch (err) {
      console.error(err);
    }
    setIsSearching(false);
  };

  const addPlace = (result) => {
    const newPlace = {
      name: result.name || result.display_name.split(',')[0],
      lat: parseFloat(result.lat),
      lng: parseFloat(result.lon),
      abbr: (result.name || result.display_name.split(',')[0]).substring(0, 3).toUpperCase()
    };
    
    setPlaces(prev => [...prev, newPlace]);
    
    // Add row/col to matrix with 25 min default
    setMatrix(prev => {
      if (prev.length === 0) return [[0]];
      const newM = prev.map(row => [...row, 25]);
      const newRow = Array(newM[0].length).fill(25);
      newRow[newRow.length - 1] = 0;
      newM.push(newRow);
      return newM;
    });

    setSearchQuery('');
    setSearchResults([]);
  };

  const handleMatrixChange = (i, j, val) => {
    const v = parseInt(val) || 0;
    setMatrix(prev => {
      const newM = prev.map(r => [...r]);
      newM[i][j] = v;
      newM[j][i] = v;
      return newM;
    });
  };

  const doOptimize = () => {
    setOptimizing(true);
    setTimeout(() => {
      onOptimize();
      setOptimizing(false);
      setActiveTab('route');
    }, 800);
  };

  return (
    <aside className="sidebar" style={{ display: 'flex', flexDirection: 'column', height: '100%', width: 'var(--sidebar-w)', background: 'var(--surface)', borderRight: '1px solid var(--border)' }}>
      {/* Tabs */}
      <div className="sidebar__tabs" style={{ display: 'flex', borderBottom: '1px solid var(--border)' }}>
        <button 
          onClick={() => setActiveTab('plan')}
          style={{ flex: 1, padding: '12px 0', background: 'none', border: 'none', borderBottom: `2px solid ${activeTab === 'plan' ? 'var(--accent)' : 'transparent'}`, color: activeTab === 'plan' ? 'var(--accent)' : 'var(--text3)', fontWeight: 600, cursor: 'pointer', transition: 'all var(--t-fast)' }}
        >
          <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}><MapPin size={14} /> Plan</span>
        </button>
        <button 
          onClick={() => isOptimized && setActiveTab('route')}
          style={{ flex: 1, padding: '12px 0', background: 'none', border: 'none', borderBottom: `2px solid ${activeTab === 'route' ? 'var(--accent)' : 'transparent'}`, color: activeTab === 'route' ? 'var(--accent)' : 'var(--text3)', fontWeight: 600, cursor: isOptimized ? 'pointer' : 'not-allowed', opacity: isOptimized ? 1 : 0.4 }}
        >
          <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}><Route size={14} /> Route {isOptimized && <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--success)', animation: 'pulse-dot 2s infinite' }} />}</span>
        </button>
      </div>

        {/* Plan Tab */}
      <div style={{ flex: 1, overflowY: 'auto', display: activeTab === 'plan' ? 'block' : 'none' }}>
        <div className="section-label" style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', color: 'var(--text3)', padding: '14px 16px 8px' }}>Add Stop</div>
        
        {/* Search */}
        <div style={{ padding: '0 16px 12px' }}>
          <form onSubmit={handleSearch} style={{ display: 'flex', gap: '8px' }}>
            <input 
              value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search places in Bangalore..."
              style={{ flex: 1, background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: '6px', padding: '8px 12px', color: 'var(--text)', outline: 'none' }}
            />
            <button type="submit" disabled={isSearching} style={{ background: 'var(--surface3)', border: '1px solid var(--border)', borderRadius: '6px', padding: '0 12px', color: 'var(--text2)', cursor: 'pointer' }}>
              <Search size={14} />
            </button>
          </form>
          {isSearching && <div style={{ fontSize: '11px', color: 'var(--text3)', padding: '8px 4px' }}>Searching...</div>}
          {!isSearching && searchResults.length > 0 && (
            <div style={{ marginTop: '8px', background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: '6px', overflow: 'hidden' }}>
              {searchResults.map((res, i) => (
                <div key={i} onClick={() => addPlace(res)} style={{ padding: '8px 12px', borderBottom: i < searchResults.length - 1 ? '1px solid var(--border)' : 'none', cursor: 'pointer', fontSize: '12px' }}>
                  <div style={{ fontWeight: 600 }}>{res.name || res.display_name.split(',')[0]}</div>
                  <div style={{ fontSize: '10px', color: 'var(--text2)' }} className="truncate">{res.display_name}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {places.length > 0 ? (
          <>
            <div className="section-label" style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', color: 'var(--text3)', padding: '14px 16px 8px' }}>Places to Visit</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              {places.map((p, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', padding: '6px 16px' }}>
                  <div style={{ width: 26, height: 26, borderRadius: '50%', background: COLORS[i % 5] || '#4f7ef7', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: 700, color: '#fff', flexShrink: 0, marginTop: '2px' }}>{i + 1}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: '13px', padding: '2px 0' }}>{p.name}</div>
                    <div style={{ fontSize: '10px', fontFamily: 'var(--font-mono)', color: 'var(--text3)' }}>{p.lat.toFixed(4)}, {p.lng.toFixed(4)}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="section-label" style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', color: 'var(--text3)', padding: '16px 16px 8px', marginTop: '8px' }}>Starting Point</div>
            <div style={{ padding: '0 16px 12px' }}>
              <select 
                value={startIdx} onChange={e => setStartIdx(parseInt(e.target.value))}
                style={{ width: '100%', background: 'var(--surface2)', border: '1px solid var(--border2)', borderRadius: '6px', padding: '8px 12px', fontSize: '12px', color: 'var(--text)', outline: 'none' }}
              >
                {places.map((p, i) => <option key={i} value={i}>{p.name}</option>)}
              </select>
            </div>

            <div className="section-label" style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', color: 'var(--text3)', padding: '16px 16px 8px' }}>Travel Time Matrix (min)</div>
            <div style={{ padding: '0 16px 16px', overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px' }}>
                <thead>
                  <tr>
                    <th></th>
                    {places.map((p, j) => <th key={j} style={{ fontWeight: 600, color: 'var(--text3)', padding: '4px', textAlign: 'center' }}>{p.abbr}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {places.map((p, i) => (
                    <tr key={i}>
                      <th style={{ fontWeight: 600, color: 'var(--text3)', padding: '4px', textAlign: 'center' }}>{p.abbr}</th>
                      {places.map((_, j) => (
                        <td key={j} style={{ padding: '2px' }}>
                          {i === j ? (
                            <input value="–" disabled style={{ width: '100%', background: 'transparent', border: 'none', color: 'var(--text3)', textAlign: 'center', opacity: 0.5 }} />
                          ) : (
                            <input 
                              type="number" value={matrix[i]?.[j] ?? 0} onChange={e => handleMatrixChange(i, j, e.target.value)}
                              style={{ width: '100%', background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: '4px', padding: '6px 2px', textAlign: 'center', color: 'var(--text)', fontFamily: 'var(--font-mono)' }}
                            />
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <div style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--text3)', fontSize: '13px' }}>
            Search for places above to add them to your itinerary.
          </div>
        )}
      </div>

      {/* Route Tab */}
      <div style={{ flex: 1, overflowY: 'auto', display: activeTab === 'route' ? 'block' : 'none', padding: '16px' }}>
        {routeData && (
          <>
            <div className="summary-card" style={{ position: 'relative', borderRadius: '14px', padding: '20px', background: 'var(--surface2)', marginBottom: '18px', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', inset: 0, padding: 1, background: 'linear-gradient(135deg, var(--accent), var(--purple), var(--success))', backgroundSize: '300% 300%', animation: 'gradient-shift 6s ease infinite', WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)', WebkitMaskComposite: 'xor', opacity: 0.6 }}></div>
              <div style={{ position: 'relative', zIndex: 1 }}>
                <div style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--text3)', marginBottom: '6px' }}>Total Travel Time</div>
                <div style={{ fontSize: '36px', fontWeight: 700, color: 'var(--text)', lineHeight: 1.1 }}>{routeData.totalTime} <span style={{ fontSize: '18px', fontWeight: 500, color: 'var(--text2)' }}>min</span></div>
                <div style={{ fontSize: '11px', color: 'var(--text2)', marginTop: '6px' }}>{places.length} stops · Floyd-Warshall + Nearest Neighbor</div>
                <hr style={{ border: 'none', height: '1px', background: 'var(--border)', margin: '14px 0 12px' }} />
                <div style={{ display: 'flex' }}>
                  <div style={{ flex: 1, textAlign: 'center', borderRight: '1px solid var(--border)' }}>
                    <div style={{ fontSize: '18px', fontWeight: 700 }}>{places.length}</div>
                    <div style={{ fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text3)', marginTop: '2px' }}>Stops</div>
                  </div>
                  <div style={{ flex: 1, textAlign: 'center', borderRight: '1px solid var(--border)' }}>
                    <div style={{ fontSize: '18px', fontWeight: 700, color: 'var(--warning)' }}>{routeData.directTotal}</div>
                    <div style={{ fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text3)', marginTop: '2px' }}>Direct Time</div>
                  </div>
                  <div style={{ flex: 1, textAlign: 'center' }}>
                    <div style={{ fontSize: '18px', fontWeight: 700, color: 'var(--success)' }}>{routeData.shortcuts}</div>
                    <div style={{ fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text3)', marginTop: '2px' }}>Shortcuts</div>
                  </div>
                </div>
              </div>
            </div>

            <div style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', color: 'var(--text3)', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Navigation size={12} /> Step-by-Step Itinerary
            </div>

            <div style={{ position: 'relative' }}>
              {routeData.steps.map((step, idx) => {
                const p = places[step.placeIdx];
                const color = COLORS[(step.placeIdx) % 5] || '#4f7ef7';
                return (
                  <div key={idx} style={{ display: 'flex', gap: '12px', position: 'relative', paddingBottom: '16px', animation: `fade-slide-up 0.4s ease ${idx * 0.1}s both` }}>
                    {idx < routeData.steps.length - 1 && <div style={{ position: 'absolute', left: 14, top: 32, bottom: 0, width: 1, background: 'linear-gradient(to bottom, var(--border3), var(--border))' }}></div>}
                    <div style={{ width: 28, height: 28, borderRadius: '50%', background: color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: 700, color: '#fff', flexShrink: 0, marginTop: 2, position: 'relative' }}>
                      {idx === 0 ? '▶' : idx}
                      <div style={{ position: 'absolute', inset: -3, borderRadius: '50%', border: '1px solid currentColor', opacity: 0.15 }}></div>
                    </div>
                    <div style={{ flex: 1, paddingBottom: '4px' }}>
                      <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text)', lineHeight: 1.3 }}>{p.name}</div>
                      <div style={{ fontSize: '11px', color: 'var(--text2)', marginTop: '2px' }}>
                        {idx === 0 ? 'Starting point · 0 min' : <span><span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'var(--text)' }}>+{step.segTime} min</span> · {step.totalTime} min total</span>}
                      </div>
                      {step.isShortcut && (
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', background: 'var(--warning-bg)', color: 'var(--warning)', border: '1px solid var(--warning-bd)', borderRadius: '20px', padding: '3px 10px', fontSize: '10px', fontWeight: 700, marginTop: '8px', animation: 'glow-pulse 2s infinite' }}>
                          ⚡ Floyd shortcut via {step.viaName}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Action Button */}
      <div style={{ padding: '16px', borderTop: '1px solid var(--border)' }}>
        <button 
          onClick={doOptimize} disabled={optimizing || places.length < 2}
          style={{ width: '100%', padding: '12px 0', borderRadius: '8px', border: 'none', background: (isOptimized && !optimizing) ? 'var(--success)' : (places.length < 2 ? 'var(--surface3)' : 'var(--accent)'), color: places.length < 2 ? 'var(--text3)' : '#fff', fontSize: '13px', fontWeight: 700, cursor: (optimizing || places.length < 2) ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', transition: 'all 0.2s ease', position: 'relative', overflow: 'hidden' }}
        >
          {optimizing ? (
            <><div className="spinner" style={{ width: 14, height: 14, border: '2px solid rgba(255,255,255,0.2)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.6s linear infinite' }}></div> Computing Route…</>
          ) : places.length < 2 ? (
            <><Zap size={16} /> Add at least 2 places</>
          ) : isOptimized ? (
            <><CheckCircle2 size={16} /> Routing Optimized — Re-run</>
          ) : (
            <><Zap size={16} /> Build Optimal Route</>
          )}
        </button>
      </div>
    </aside>
  );
}
