/**
 * Módulo de mapa (Leaflet):
 * - Inicializa el mapa y capas
 * - Crea marcadores (nodos)
 * - Dibuja aristas + etiquetas de peso
 */

window.MapView = (function mapModule(config) {
  /** @type {import('leaflet').Map} */
  let map;
  /** @type {import('leaflet').LayerGroup} */
  let edgesLayer;

  /** @type {Record<string, import('leaflet').Marker>} */
  const markersById = {};

  function initMap(containerId) {
    const { center, zoom } = config.MAP.initialView;
    map = L.map(containerId).setView(center, zoom);

    L.tileLayer(config.MAP.tileUrl, { maxZoom: config.MAP.maxZoom }).addTo(map);

    edgesLayer = L.layerGroup().addTo(map);
    return map;
  }

  function buildNodeIcon(color, size = 10) {
    return L.divIcon({
      className: 'custom-icon',
      html: `<div style="background-color:${color}; width:${size}px; height:${size}px; border-radius:50%; border:2px solid white; box-shadow: 0 0 4px rgba(0,0,0,0.35);"></div>`,
      iconSize: [size + 4, size + 4],
      iconAnchor: [(size + 4) / 2, (size + 4) / 2],
    });
  }

  /**
   * Crea marcadores para todos los nodos configurados.
   * @param {(nodeId: string) => void} onNodeClick callback cuando se hace click en un nodo
   * @param {() => void} onAnyNodeDrag callback cuando se arrastra cualquier nodo (para redibujar aristas)
   */
  function createNodeMarkers(onNodeClick = null, onAnyNodeDrag = null) {
    Object.keys(config.NODES).forEach((id) => {
      const node = config.NODES[id];
      const isDepot = id === config.DEPOT_ID;

      const marker = L.marker(node.coord, {
        draggable: false,
        icon: buildNodeIcon(isDepot ? '#000' : '#cbd5e1', isDepot ? 16 : 8),
        title: node.nombre,
      }).addTo(map);

      marker.bindTooltip(`<b>${isDepot ? 'CENTRO DE MANDO' : `Punto ${id}`}</b>`, {
        permanent: false,
        direction: 'top',
        offset: [0, -8],
      });

      if (typeof onNodeClick === 'function') {
        marker.on('click', () => onNodeClick(id));
      }
      if (typeof onAnyNodeDrag === 'function') {
        marker.on('drag', onAnyNodeDrag);
      }

      markersById[id] = marker;
    });
  }

  function clearEdges() {
    edgesLayer.clearLayers();
  }

  /**
   * Dibuja todas las conexiones activas basándose en las posiciones actuales de los marcadores.
   * @param {{originId: string, destId: string, weight: number}[]} activeEdges
   */
  function renderEdges(activeEdges) {
    clearEdges();

    activeEdges.forEach((edge) => {
      const p1 = markersById[edge.originId]?.getLatLng();
      const p2 = markersById[edge.destId]?.getLatLng();
      if (!p1 || !p2) return;

      // Línea
      L.polyline([p1, p2], {
        color: edge.color || 'black',
        weight: 4,
        opacity: 0.85,
        dashArray: edge.dashArray || null,
      }).addTo(edgesLayer);

      if (typeof edge.weight === 'number') {
        const mid = { lat: (p1.lat + p2.lat) / 2, lng: (p1.lng + p2.lng) / 2 };
        L.marker([mid.lat, mid.lng], {
          icon: L.divIcon({ className: 'peso-label', html: String(edge.weight) }),
          interactive: false,
        }).addTo(edgesLayer);
      }
    });
  }

  return {
    initMap,
    createNodeMarkers,
    renderEdges,
    clearEdges,
  };
})(window.APP_CONFIG);