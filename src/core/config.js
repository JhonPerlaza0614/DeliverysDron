/**
 * Configuración: datos estáticos del simulador
 * - NODOS: coordenadas, colores, nombres
 * - GRAFO: aristas "secretas" con pesos (bidireccional por lectura)
 * - LIMITES: valores de energía
 */

window.APP_CONFIG = (function createConfig() {
  function normalizeNodesData(nodesData) {
    const normalized = {};

    Object.entries(nodesData || {}).forEach(([id, node]) => {
      if (!node || !Array.isArray(node.coord) || node.coord.length !== 2) return;

      normalized[String(id)] = {
        coord: [Number(node.coord[0]), Number(node.coord[1])],
        color: node.color || (String(id) === '154' ? 'blue' : 'gray'),
        nombre: node.nombre || `Punto ${id}`,
      };
    });

    return normalized;
  }

  function loadNodesFromWindow(config) {
    const data = window.NODES_DATA;
    if (!data || typeof data !== 'object') {
      throw new Error('No se encontró window.NODES_DATA');
    }

    config.NODES = normalizeNodesData(data);
  }

  const appConfig = {
    MAP: {
      initialView: { center: [3.9014, -76.3025], zoom: 15 },
      tileUrl: 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
      maxZoom: 19,
    },

    DEPOT_ID: '154',

    LIMITS: {
      maxBattery: 100,
      blockMeters: 100,
    },

    DRONES: [
      { id: 1, color: '#ef4444' },
      { id: 2, color: '#3b82f6' },
      { id: 3, color: '#10b981' },
    ],

    NODES: {},

    GRAPH: {},

    loadNodes() {
      loadNodesFromWindow(appConfig);
    },
  };

  return appConfig;
})();