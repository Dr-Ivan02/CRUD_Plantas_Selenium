import { byTestId } from '../shared/dom.js';

const CELL_TEST_IDS = ['plant-id', 'plant-name-cell', 'plant-species-cell', 'plant-water-cell'];

function createButton({ label, ariaLabel, className, testId, onClick }) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = className;
  button.textContent = label;
  button.setAttribute('aria-label', ariaLabel);
  button.dataset.testid = testId;
  button.addEventListener('click', onClick);
  return button;
}

export function createPlantTableView({ onSearch, onEdit, onDelete, onRetry }) {
  const searchInput = byTestId('search-input');
  const table = byTestId('plants-table');
  const elements = {
    loading: byTestId('loading-state'),
    loadError: byTestId('load-error'),
    empty: byTestId('empty-state'),
    noResults: byTestId('no-results'),
  };

  // Las filas solo se dibujan de nuevo si cambian sus datos: así abrir o cerrar un diálogo
  // no destruye el botón que tiene el foco ni el que debe recuperarlo
  let renderedRows = null;

  searchInput.addEventListener('input', () => onSearch(searchInput.value));
  byTestId('retry-button').addEventListener('click', onRetry);

  function buildRow(plant, isEditing) {
    const row = document.createElement('tr');
    row.dataset.testid = `plant-row-${plant.id}`;
    row.classList.toggle('is-editing', isEditing);

    [plant.id, plant.name, plant.species, plant.water_every_days].forEach((value, index) => {
      const cell = document.createElement('td');
      cell.textContent = value;
      cell.dataset.testid = CELL_TEST_IDS[index];
      row.append(cell);
    });

    const actions = document.createElement('td');
    actions.className = 'actions';
    actions.append(
      createButton({
        label: 'Editar',
        ariaLabel: `Editar ${plant.name}`,
        className: 'btn btn-ghost',
        testId: `edit-button-${plant.id}`,
        onClick: () => onEdit(plant.id),
      }),
      createButton({
        label: 'Eliminar',
        ariaLabel: `Eliminar ${plant.name}`,
        className: 'btn btn-danger',
        testId: `delete-button-${plant.id}`,
        onClick: () => onDelete(plant.id),
      })
    );
    row.append(actions);
    return row;
  }

  return {
    render({ status, plants, visiblePlants, editing }) {
      const isReady = status === 'ready';

      byTestId('plants-count').textContent = isReady ? plants.length : '–';

      const rowsSignature = JSON.stringify([visiblePlants, editing?.id]);
      if (rowsSignature !== renderedRows) {
        renderedRows = rowsSignature;
        byTestId('plants-body').replaceChildren(
          ...visiblePlants.map((plant) => buildRow(plant, plant.id === editing?.id))
        );
      }

      elements.loading.hidden = status !== 'loading';
      elements.loadError.hidden = status !== 'error';
      table.hidden = !isReady || visiblePlants.length === 0;
      elements.empty.hidden = !isReady || plants.length > 0;
      elements.noResults.hidden = !isReady || plants.length === 0 || visiblePlants.length > 0;
    },
  };
}
