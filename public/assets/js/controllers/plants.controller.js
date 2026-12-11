import { createDeleteDialogView } from '../views/delete-dialog.view.js';
import { createPlantFormView } from '../views/plant-form.view.js';
import { createPlantTableView } from '../views/plant-table.view.js';
import { createToastView } from '../views/toast.view.js';
import { createTopbarView } from '../views/topbar.view.js';

export function createPlantsController({ model, session }) {
  const topbar = createTopbarView({ onLogout: handleLogout });
  const form = createPlantFormView({ onSubmit: handleSubmit, onCancel: model.cancelEdit });
  const table = createPlantTableView({
    onSearch: model.setSearch,
    onLocationChange: model.setLocationFilter,
    onToggleDueOnly: model.toggleDueOnly,
    onWater: handleWater,
    onEdit: model.startEdit,
    onDelete: model.askDelete,
    onRetry: model.load,
  });
  const dialog = createDeleteDialogView({ onConfirm: handleDelete, onCancel: model.cancelDelete });
  const toast = createToastView();

  async function handleSubmit(values) {
    const wasEditing = model.getState().editing !== null;
    form.clearErrors();
    form.setBusy(true);

    const result = await model.save(values);
    form.setBusy(false);

    if (!result.ok) {
      form.showErrors(result.errors, result.fields);
      return;
    }
    form.clear();
    toast.show(wasEditing ? 'Planta actualizada correctamente' : 'Planta registrada correctamente');
  }

  async function handleDelete() {
    const result = await model.confirmDelete();
    if (result.ok) toast.show('Planta eliminada correctamente');
    else toast.show(result.errors[0], { isError: true });
  }

  async function handleWater(id) {
    const result = await model.waterPlant(id);
    if (result.ok) toast.show('Riego registrado para hoy');
    else toast.show(result.errors[0], { isError: true });
  }

  async function handleLogout() {
    await session.logout();
    window.location.assign('/login');
  }

  function render(state) {
    form.render(state);
    table.render(state);
    dialog.render(state);
  }

  return {
    start() {
      model.subscribe(render);
      // El correo es informativo: si falla, el inventario muestra su propio error
      session.getCurrentUser().then((user) => topbar.showUser(user.email), () => {});
      return model.load();
    },
  };
}
