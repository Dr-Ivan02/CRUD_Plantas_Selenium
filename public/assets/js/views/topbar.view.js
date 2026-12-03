import { byTestId } from '../shared/dom.js';

export function createTopbarView({ onLogout }) {
  byTestId('logout-button').addEventListener('click', onLogout);

  return {
    showUser(email) {
      byTestId('user-email').textContent = email;
    },
  };
}
