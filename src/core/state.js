/**
 * Estado centralizado de la simulación.
 * Mantenerlo aquí evita variables globales sueltas y facilita "reset".
 */

window.AppState = (function createState() {
  return {
    drones: [],
    totalVisited: 0,
    activeEdges: [],
  };
})();