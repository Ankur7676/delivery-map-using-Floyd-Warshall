/**
 * Floyd-Warshall Algorithm
 */
export function floydWarshall(inputMatrix, places) {
  const n = inputMatrix.length;
  const dist = inputMatrix.map(r => [...r]);
  const next = dist.map((r, i) =>
    r.map((v, j) => (i !== j && v < 9999) ? j : null)
  );
  const snapshots = [];

  snapshots.push({
    k: -1,
    label: 'Initial: direct distances only',
    d: dist.map(r => [...r]),
    u: Array.from({ length: n }, () => Array(n).fill(false)),
  });

  for (let k = 0; k < n; k++) {
    const updated = Array.from({ length: n }, () => Array(n).fill(false));
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (dist[i][k] + dist[k][j] < dist[i][j]) {
          dist[i][j] = dist[i][k] + dist[k][j];
          next[i][j] = next[i][k];
          updated[i][j] = true;
        }
      }
    }
    snapshots.push({
      k,
      label: `k=${k + 1}: Via "${places[k].name}"`,
      d: dist.map(r => [...r]),
      u: updated.map(r => [...r]),
    });
  }
  return { dist, next, snapshots };
}

export function getPath(next, u, v) {
  if (next[u][v] === null) return [];
  const path = [u];
  let cur = u, guard = 0;
  while (cur !== v && guard++ < 20) {
    cur = next[cur][v];
    path.push(cur);
  }
  return path;
}

/**
 * Nearest Neighbor TSP
 */
export function nearestNeighborTSP(dist, start, n) {
  const visited = new Set([start]);
  const order = [start];
  let cur = start;
  while (order.length < n) {
    let best = -1, bd = 9999;
    for (let j = 0; j < n; j++) {
      if (!visited.has(j) && dist[cur][j] < bd) {
        bd = dist[cur][j];
        best = j;
      }
    }
    visited.add(best);
    order.push(best);
    cur = best;
  }
  return order;
}
