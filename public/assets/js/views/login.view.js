import { byTestId, markInvalidFields, showMessages } from '../shared/dom.js';

export function createLoginView({ onSubmit }) {
  const form = document.getElementById('login-form');
  // Las claves son los nombres que usa la API de autenticación
  const inputs = {
    email: byTestId('login-email'),
    password: byTestId('login-password'),
  };
  const errorBox = byTestId('login-error');
  const submitButton = byTestId('login-submit');

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    onSubmit({ email: inputs.email.value, password: inputs.password.value });
  });

  return {
    clearErrors() {
      errorBox.hidden = true;
      Object.values(inputs).forEach((input) => input.removeAttribute('aria-invalid'));
    },

    setBusy(isBusy) {
      submitButton.disabled = isBusy;
      submitButton.textContent = isBusy ? 'Entrando…' : 'Entrar';
    },

    showErrors(messages, invalidFields) {
      showMessages(errorBox, messages);
      markInvalidFields(inputs, invalidFields);
      // Sin campos señalados (credenciales incorrectas) se reintenta la contraseña
      if (invalidFields.length === 0) inputs.password.focus();
    },
  };
}
