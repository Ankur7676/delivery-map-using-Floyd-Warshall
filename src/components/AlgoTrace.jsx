import React from 'react';

export default function AlgoTrace({ isOpen, onClose, snapshots, places }) {
  if (!isOpen) return null;

  return (
    <>
      <div className="trace-backdrop is-visible" onClick={onClose}></div>
      <div className="trace-drawer is-visible">
        <div className="trace-drawer__header">
          <div className="trace-drawer__title">🧮 Floyd-Warshall Algorithm Trace</div>
          <button className="trace-drawer__close" onClick={onClose} aria-label="Close Trace">✕</button>
        </div>

        {snapshots.map((snap, snapIdx) => {
          const isFinal = snapIdx === snapshots.length - 1;
          return (
            <div className="snapshot" key={snapIdx}>
              <div className="snapshot__label">{snap.label}</div>
              <table className="snap-table">
                <thead>
                  <tr>
                    <th></th>
                    {places.map((p, j) => <th key={j}>{p.abbr}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {places.map((pI, i) => (
                    <tr key={i}>
                      <th>{pI.abbr}</th>
                      {places.map((pJ, j) => {
                        let cls = '';
                        if (i === j) {
                          cls = 'is-diag';
                        } else if (snap.u[i][j]) {
                          cls = 'is-updated';
                        } else if (isFinal && i !== j) {
                          const v = snap.d[i][j];
                          if (v <= 12) cls = 'heat-green';
                          else if (v <= 22) cls = 'heat-amber';
                          else cls = 'heat-red';
                        }
                        const val = i === j ? '–' : snap.d[i][j];
                        return <td key={j} className={cls}>{val}</td>;
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        })}
      </div>
    </>
  );
}
