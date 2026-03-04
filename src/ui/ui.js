/**
 * Módulo UI (DOM):
 * - Actualiza textos/colores del panel
 * - Controla medidor de energía
 */

window.UI = (function uiModule(config) {
  const estadoEl = () => document.getElementById('estadoAccion');
  const resumenEl = () => document.getElementById('resumenCobertura');

  function setStatus({ html, color = 'black' }) {
    const el = estadoEl();
    el.innerHTML = html;
    el.style.color = color;
  }

  function setStatusText({ text, color = 'black' }) {
    const el = estadoEl();
    el.innerText = text;
    el.style.color = color;
  }

  function renderSummary(visited) {
    const total = Object.keys(config.NODES).length - 1;
    const el = resumenEl();
    el.innerText = `Cobertura: ${visited} / ${total}`;
  }

  function renderDrones(drones) {
    drones.forEach((drone) => {
      const card = document.getElementById(`drone${drone.id}`);
      if (!card) return;

      card.style.borderColor = drone.color;

      const bateriaEl = card.querySelector('[data-field="bateria"]');
      const entregasEl = card.querySelector('[data-field="entregas"]');
      const distanciaEl = card.querySelector('[data-field="distancia"]');

      if (bateriaEl) bateriaEl.innerText = String(Math.max(0, Math.floor(drone.bateria)));
      if (entregasEl) entregasEl.innerText = String(drone.ruta.length > 0 ? drone.ruta.length - 2 : 0);
      if (distanciaEl) distanciaEl.innerText = drone.distanciaCuadras.toFixed(1);
    });
  }

  return { setStatus, setStatusText, renderSummary, renderDrones };
})(window.APP_CONFIG);