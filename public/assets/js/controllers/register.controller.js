import { createRegisterView } from '../views/register.view.js';

export function createRegisterController({ session }) {
  const view = createRegisterView({ onSubmit: handleSubmit });

  async function handleSubmit(values) {
    view.clearErrors();
    view.setBusy(true);

    const result = await session.register(values.email, values.password, values.confirmPassword);
    if (result.ok) {
      // El servidor ya abrió la sesión: se entra directo al inventario
      window.location.assign('/plantas');
      return;
    }

    view.setBusy(false);
    view.showErrors(result.errors, result.fields);
  }
}
