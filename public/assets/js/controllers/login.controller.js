import { createLoginView } from '../views/login.view.js';

export function createLoginController({ session }) {
  const view = createLoginView({ onSubmit: handleSubmit });

  async function handleSubmit({ email, password }) {
    view.clearErrors();
    view.setBusy(true);

    const result = await session.login(email, password);
    if (result.ok) {
      // El botón sigue bloqueado hasta que cargue la otra página
      window.location.assign('/plantas');
      return;
    }

    view.setBusy(false);
    view.showErrors(result.errors, result.fields);
  }
}
