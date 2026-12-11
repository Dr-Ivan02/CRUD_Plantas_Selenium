import { byTestId, markInvalidFields, showMessages } from '../shared/dom.js';

export function createPlantFormView({ onSubmit, onCancel }) {
  const form = document.getElementById('plant-form');
  // Las claves son los nombres que usa la API: así los campos con error del servidor se localizan directo
  const inputs = {
    name: byTestId('plant-name'),
    species: byTestId('plant-species'),
    water_every_days: byTestId('plant-water'),
    location: byTestId('plant-location'),
  };
  const title = byTestId('form-title');
  const errorBox = byTestId('form-error');
  const saveButton = byTestId('save-button');
  const cancelButton = byTestId('cancel-edit-button');
  let shownPlantId = null;
  let isBusy = false;

  function updateSaveButton() {
    saveButton.disabled = isBusy;
    saveButton.textContent = isBusy ? 'Guardando…' : shownPlantId === null ? 'Guardar' : 'Guardar cambios';
  }

  function clearErrors() {
    errorBox.hidden = true;
    Object.values(inputs).forEach((input) => input.removeAttribute('aria-invalid'));
  }

  function clear() {
    form.reset();
    clearErrors();
    inputs.name.focus();
  }

  function fill(plant) {
    inputs.name.value = plant.name;
    inputs.species.value = plant.species;
    inputs.water_every_days.value = plant.water_every_days;
    inputs.location.value = plant.location ?? '';
    clearErrors();
    inputs.name.focus();
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    onSubmit(Object.fromEntries(Object.entries(inputs).map(([name, input]) => [name, input.value])));
  });
  cancelButton.addEventListener('click', onCancel);
  form.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && shownPlantId !== null) onCancel();
  });

  return {
    render({ editing }) {
      const plantId = editing?.id ?? null;
      // Si la planta no cambió no se toca el formulario: se perdería lo que el usuario escribe
      if (plantId === shownPlantId) return;

      shownPlantId = plantId;
      title.textContent = editing ? `Editar planta #${editing.id}` : 'Registrar planta';
      cancelButton.hidden = !editing;
      updateSaveButton();
      if (editing) fill(editing);
      else clear();
    },

    clear,
    clearErrors,

    setBusy(busy) {
      isBusy = busy;
      updateSaveButton();
    },

    showErrors(messages, invalidFields) {
      showMessages(errorBox, messages);
      markInvalidFields(inputs, invalidFields);
    },
  };
}
