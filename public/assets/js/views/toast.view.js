import { byTestId } from '../shared/dom.js';

const VISIBLE_MS = 4000;

export function createToastView() {
  const toast = byTestId('toast');
  let hideTimer;

  return {
    show(message, { isError = false } = {}) {
      toast.textContent = message;
      toast.classList.toggle('toast-error', isError);
      toast.hidden = false;
      clearTimeout(hideTimer);
      hideTimer = setTimeout(() => (toast.hidden = true), VISIBLE_MS);
    },
  };
}
