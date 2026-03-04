/**
 * Funciones de grafo:
 * - getWeightBetween: devuelve peso si existe arista entre 2 nodos (bidireccional).
 */

window.Graph = (function graphModule(config) {
  const graph = config.GRAPH;

  /**
   * Retorna el peso entre origen/destino si hay conexión directa.
   * @param {string} originId
   * @param {string} destId
   * @returns {number|undefined}
   */
  function getWeightBetween(originId, destId) {
    return graph[`${originId}-${destId}`] ?? graph[`${destId}-${originId}`];
  }

  return { getWeightBetween };
})(window.APP_CONFIG);