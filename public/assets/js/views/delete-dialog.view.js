import { byTestId } from '../shared/dom.js';

export function createDeleteDialogView({ onConfirm, onCancel }) {
  const modal = byTestId('confirm-modal');
  const cancelButton = byTestId('cancel-delete-button');
  let previouslyFocused = null;

  function open(plant) {
    previouslyFocused = document.activeElement;
    byTestId('confirm-message').textContent = `¿Eliminar "${plant.name}"? Esta acción no se puede deshacer.`;
    modal.hidden = false;
    // El foco empieza en la opción segura: un Enter accidental no elimina nada
    cancelButton.focus();
  }

  function close() {
    modal.hidden = true;
    // La fila puede haberse vuelto a dibujar mientras la ventana estaba abierta
    if (document.contains(previouslyFocused)) previouslyFocused.focus();
  }

  byTestId('confirm-delete-button').addEventListener('click', onConfirm);
  cancelButton.addEventListener('click', onCancel);
  modal.addEventListener('click', (event) => {
    if (event.target === modal) onCancel();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !modal.hidden) onCancel();
  });

  return {
    render({ deleting }) {
      if (deleting && modal.hidden) open(deleting);
      else if (!deleting && !modal.hidden) close();
    },
  };
}
