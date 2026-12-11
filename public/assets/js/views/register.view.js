import { byTestId, markInvalidFields, showMessages } from '../shared/dom.js';

export function createRegisterView({ onSubmit }) {
  const form = document.getElementById('register-form');
  // Las claves son los nombres que usa la API de registro
  const inputs = {
    email: byTestId('register-email'),
    password: byTestId('register-password'),
    confirmPassword: byTestId('register-confirm-password'),
  };
  const errorBox = byTestId('register-error');
  const submitButton = byTestId('register-submit');

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    onSubmit({
      email: inputs.email.value,
      password: inputs.password.value,
      confirmPassword: inputs.confirmPassword.value,
    });
  });

  return {
    clearErrors() {
      errorBox.hidden = true;
      Object.values(inputs).forEach((input) => input.removeAttribute('aria-invalid'));
    },

    setBusy(isBusy) {
      submitButton.disabled = isBusy;
      submitButton.textContent = isBusy ? 'Creando…' : 'Crear cuenta';
    },

    showErrors(messages, invalidFields) {
      showMessages(errorBox, messages);
      markInvalidFields(inputs, invalidFields);
    },
  };
}
