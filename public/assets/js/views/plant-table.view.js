import { byTestId } from '../shared/dom.js';

const CELL_TEST_IDS = [
  'plant-id',
  'plant-name-cell',
  'plant-species-cell',
  'plant-location-cell',
  'plant-water-cell',
  'plant-next-water-cell',
];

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

// Resume cuándo toca regar: pendiente hoy o fecha futura con los días que faltan
function createNextWaterBadge(plant) {
  const badge = document.createElement('span');
  const isDue = plant.needs_water_today;
  badge.className = `badge ${isDue ? 'badge-warn' : 'badge-ok'}`;

  if (isDue) {
    badge.textContent = plant.last_watered_at ? 'Hoy · pendiente' : 'Sin riego · hoy';
  } else {
    badge.textContent = `${plant.next_water_date} (en ${plant.days_until_water} d)`;
  }
  return badge;
}

export function createPlantTableView({
  onSearch,
  onLocationChange,
  onToggleDueOnly,
  onWater,
  onEdit,
  onDelete,
  onRetry,
}) {
  const searchInput = byTestId('search-input');
  const locationSelect = byTestId('location-filter');
  const dueButton = byTestId('due-today-filter');
  const table = byTestId('plants-table');
  const elements = {
    loading: byTestId('loading-state'),
    loadError: byTestId('load-error'),
    empty: byTestId('empty-state'),
    noResults: byTestId('no-results'),
    noDue: byTestId('no-due-plants'),
  };

  // Las filas solo se dibujan de nuevo si cambian sus datos: así abrir o cerrar un diálogo
  // no destruye el botón que tiene el foco ni el que debe recuperarlo
  let renderedRows = null;
  let renderedLocations = null;

  searchInput.addEventListener('input', () => onSearch(searchInput.value));
  locationSelect.addEventListener('change', () => onLocationChange(locationSelect.value));
  dueButton.addEventListener('click', onToggleDueOnly);
  byTestId('retry-button').addEventListener('click', onRetry);

  function buildRow(plant, isEditing) {
    const row = document.createElement('tr');
    row.dataset.testid = `plant-row-${plant.id}`;
    row.classList.toggle('is-editing', isEditing);

    [plant.id, plant.name, plant.species, plant.location, plant.water_every_days].forEach((value, index) => {
      const cell = document.createElement('td');
      cell.textContent = value;
      cell.dataset.testid = CELL_TEST_IDS[index];
      row.append(cell);
    });

    const nextWaterCell = document.createElement('td');
    nextWaterCell.dataset.testid = CELL_TEST_IDS[5];
    nextWaterCell.append(createNextWaterBadge(plant));
    row.append(nextWaterCell);

    const actions = document.createElement('td');
    actions.className = 'actions';
    actions.append(
      createButton({
        label: 'Regar hoy',
        ariaLabel: `Marcar ${plant.name} como regada hoy`,
        className: 'btn btn-primary btn-sm',
        testId: `water-button-${plant.id}`,
        onClick: () => onWater(plant.id),
      }),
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

  function renderLocationOptions(locations, selected) {
    const signature = JSON.stringify(locations);
    if (signature !== renderedLocations) {
      renderedLocations = signature;
      const options = locations.map((location) => new Option(location, location));
      locationSelect.replaceChildren(new Option('Todas las ubicaciones', ''), ...options);
    }
    locationSelect.value = selected;
  }

  return {
    render({
      status,
      plants,
      visiblePlants,
      editing,
      search,
      locations,
      locationFilter,
      dueOnly,
      dueTodayCount,
    }) {
      const isReady = status === 'ready';

      byTestId('plants-count').textContent = isReady ? plants.length : '–';
      byTestId('due-today-count').textContent = isReady ? dueTodayCount : '0';
      dueButton.setAttribute('aria-pressed', String(dueOnly));
      dueButton.classList.toggle('is-active', dueOnly);
      renderLocationOptions(locations, locationFilter);

      const rowsSignature = JSON.stringify([visiblePlants, editing?.id]);
      if (rowsSignature !== renderedRows) {
        renderedRows = rowsSignature;
        byTestId('plants-body').replaceChildren(
          ...visiblePlants.map((plant) => buildRow(plant, plant.id === editing?.id))
        );
      }

      // Si lo único activo es el filtro de riego, se avisa que todo está al día;
      // con búsqueda o ubicación el aviso correcto es "sin coincidencias"
      const noMatches = isReady && plants.length > 0 && visiblePlants.length === 0;
      const onlyDueFilter = dueOnly && search.trim() === '' && locationFilter === '';

      elements.loading.hidden = status !== 'loading';
      elements.loadError.hidden = status !== 'error';
      table.hidden = !isReady || visiblePlants.length === 0;
      elements.empty.hidden = !isReady || plants.length > 0;
      elements.noDue.hidden = !(noMatches && onlyDueFilter);
      elements.noResults.hidden = !(noMatches && !onlyDueFilter);
    },
  };
}
