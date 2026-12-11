import { SessionExpiredError, asResult, requestWithSession } from '../shared/http.js';

// Un riego vacío no se envía para que el servidor aplique su valor por defecto;
// un texto no numérico se envía tal cual para que el servidor lo rechace con su mensaje.
// Lo mismo ocurre con una ubicación vacía.
function toPayload({ name, species, water_every_days: water, location = '' }) {
  const payload = { name, species };

  const raw = water.trim();
  if (raw !== '') {
    const parsed = Number(raw);
    payload.water_every_days = Number.isNaN(parsed) ? raw : parsed;
  }
  if (location.trim() !== '') payload.location = location;

  return payload;
}

function matchesSearch(plant, term) {
  return plant.name.toLowerCase().includes(term) || plant.species.toLowerCase().includes(term);
}

// El estado guarda ids, no plantas: si una planta desaparece al recargar la lista,
// deja de estar "en edición" o "por eliminar" sin trabajo extra
export function createPlantsModel() {
  const listeners = new Set();
  const state = {
    status: 'loading',
    plants: [],
    search: '',
    locationFilter: '',
    dueOnly: false,
    editingId: null,
    deletingId: null,
  };

  function getState() {
    const term = state.search.trim().toLowerCase();
    const findPlant = (id) => state.plants.find((plant) => plant.id === id) ?? null;
    const locations = [...new Set(state.plants.map((plant) => plant.location))].sort((a, b) =>
      a.localeCompare(b, 'es')
    );

    return {
      status: state.status,
      plants: state.plants,
      search: state.search,
      locationFilter: state.locationFilter,
      dueOnly: state.dueOnly,
      locations,
      dueTodayCount: state.plants.filter((plant) => plant.needs_water_today).length,
      visiblePlants: state.plants.filter(
        (plant) =>
          matchesSearch(plant, term) &&
          (state.locationFilter === '' || plant.location === state.locationFilter) &&
          (!state.dueOnly || plant.needs_water_today)
      ),
      editing: findPlant(state.editingId),
      deleting: findPlant(state.deletingId),
    };
  }

  function notify() {
    const snapshot = getState();
    listeners.forEach((listener) => listener(snapshot));
  }

  function update(changes) {
    Object.assign(state, changes);
    notify();
  }

  async function fetchPlants() {
    try {
      const response = await requestWithSession('/api/plants');
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const plants = await response.json();
      // Si la ubicación filtrada ya no existe, el filtro se limpia para no ocultar todo
      const stillExists = plants.some((plant) => plant.location === state.locationFilter);
      update({ plants, status: 'ready', locationFilter: stillExists ? state.locationFilter : '' });
    } catch (error) {
      if (!(error instanceof SessionExpiredError)) update({ status: 'error' });
    }
  }

  return {
    getState,

    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },

    async load() {
      update({ status: 'loading' });
      await fetchPlants();
    },

    setSearch: (search) => update({ search }),
    setLocationFilter: (locationFilter) => update({ locationFilter }),
    toggleDueOnly: () => update({ dueOnly: !state.dueOnly }),
    startEdit: (id) => update({ editingId: id }),
    cancelEdit: () => update({ editingId: null }),
    askDelete: (id) => update({ deletingId: id }),
    cancelDelete: () => update({ deletingId: null }),

    async save(values) {
      const { editingId } = state;
      const isEditing = editingId !== null;

      const result = await asResult(() =>
        requestWithSession(isEditing ? `/api/plants/${editingId}` : '/api/plants', {
          method: isEditing ? 'PUT' : 'POST',
          body: toPayload(values),
        })
      );

      if (result.ok) {
        update({ editingId: null });
        await fetchPlants();
      }
      return result;
    },

    async waterPlant(id) {
      const result = await asResult(() => requestWithSession(`/api/plants/${id}/water`, { method: 'POST' }));
      await fetchPlants();
      return result;
    },

    async confirmDelete() {
      const id = state.deletingId;
      // El formulario no debe seguir mostrando una planta que ya no existe
      update({ deletingId: null, editingId: state.editingId === id ? null : state.editingId });

      const result = await asResult(() => requestWithSession(`/api/plants/${id}`, { method: 'DELETE' }));
      await fetchPlants();
      return result;
    },
  };
}
