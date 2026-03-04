/**
 * Orquestador principal:
 * - Une UI + State + Graph + Map
 * - Define el flujo: primer click selecciona, segundo click intenta conectar
 */

(function main() {
  const state = window.AppState;
  const config = window.APP_CONFIG;
  const { DEPOT_ID, DRONES } = config;

  try {
    config.loadNodes();
  } catch (error) {
    console.error('Error cargando nodos desde window.NODES_DATA:', error);
    window.UI.setStatusText({ text: 'Error al cargar nodos-data.js', color: 'red' });
    return;
  }

  const { NODES } = config;
  if (!NODES[DEPOT_ID]) {
    window.UI.setStatusText({ text: `No existe el depósito ${DEPOT_ID} en nodos.json`, color: 'red' });
    return;
  }

  window.MapView.initMap('map');
  window.MapView.createNodeMarkers();

  const btnCalcular = document.getElementById('btnCalcular');
  const btnLimpiar = document.getElementById('btnLimpiar');

  function calcularDistanciaMetros(p1, p2) {
    const R = 6371e3;
    const phi1 = (p1[0] * Math.PI) / 180;
    const phi2 = (p2[0] * Math.PI) / 180;
    const deltaPhi = ((p2[0] - p1[0]) * Math.PI) / 180;
    const deltaLambda = ((p2[1] - p1[1]) * Math.PI) / 180;

    const a =
      Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
      Math.cos(phi1) * Math.cos(phi2) *
      Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  function metrosACuadras(metros) {
    return metros / config.LIMITS.blockMeters;
  }

  function getInitialDrones() {
    return DRONES.map((drone) => ({
      id: drone.id,
      color: drone.color,
      ruta: [],
      bateria: config.LIMITS.maxBattery,
      distanciaCuadras: 0,
    }));
  }

  function dronesToEdges(drones) {
    const edges = [];
    drones.forEach((drone) => {
      for (let i = 0; i < drone.ruta.length - 1; i += 1) {
        edges.push({
          originId: drone.ruta[i],
          destId: drone.ruta[i + 1],
          color: drone.color,
          dashArray: '10, 10',
        });
      }
    });
    return edges;
  }

  function runSimulation() {
    const visitados = new Set([DEPOT_ID]);
    const drones = getInitialDrones().map((drone) => ({ ...drone, ruta: [DEPOT_ID] }));

    let huboCambio = true;
    while (huboCambio) {
      huboCambio = false;

      drones.forEach((drone) => {
        const ultimaPosId = drone.ruta[drone.ruta.length - 1];
        const ultimaPos = NODES[ultimaPosId].coord;
        const depotPos = NODES[DEPOT_ID].coord;

        let mejorNodoId = '';
        let menorCosto = Infinity;

        Object.entries(NODES).forEach(([id, nodo]) => {
          if (id === DEPOT_ID || visitados.has(id)) return;

          const distAlNodo = calcularDistanciaMetros(ultimaPos, nodo.coord);
          const distNodoDepot = calcularDistanciaMetros(nodo.coord, depotPos);

          const costoAlNodo = metrosACuadras(distAlNodo);
          const costoRetornoSeguro = costoAlNodo + metrosACuadras(distNodoDepot);

          if (costoAlNodo < menorCosto && drone.bateria - costoRetornoSeguro >= 0) {
            menorCosto = costoAlNodo;
            mejorNodoId = id;
          }
        });

        if (mejorNodoId) {
          drone.ruta.push(mejorNodoId);
          drone.bateria -= menorCosto;
          drone.distanciaCuadras += menorCosto;
          visitados.add(mejorNodoId);
          huboCambio = true;
        }
      });
    }

    drones.forEach((drone) => {
      const ultimaPosId = drone.ruta[drone.ruta.length - 1];
      if (ultimaPosId !== DEPOT_ID) {
        const distRegreso = calcularDistanciaMetros(NODES[ultimaPosId].coord, NODES[DEPOT_ID].coord);
        const costoRegreso = metrosACuadras(distRegreso);
        drone.ruta.push(DEPOT_ID);
        drone.bateria -= costoRegreso;
        drone.distanciaCuadras += costoRegreso;
      }
    });

    state.drones = drones;
    state.totalVisited = visitados.size - 1;
    state.activeEdges = dronesToEdges(drones);

    window.MapView.renderEdges(state.activeEdges);
    window.UI.renderSummary(state.totalVisited);
    window.UI.renderDrones(state.drones);
    window.UI.setStatusText({ text: 'Rutas calculadas correctamente.', color: 'green' });
  }

  function resetSimulation() {
    state.drones = getInitialDrones();
    state.totalVisited = 0;
    state.activeEdges = [];

    window.MapView.clearEdges();
    window.UI.renderSummary(0);
    window.UI.renderDrones(state.drones);
    window.UI.setStatusText({ text: 'Listo para calcular rutas.', color: 'black' });
  }

  btnCalcular.addEventListener('click', runSimulation);
  btnLimpiar.addEventListener('click', resetSimulation);

  resetSimulation();
})();