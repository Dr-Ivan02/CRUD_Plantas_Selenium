// data-testid es el selector que usan las pruebas Selenium
export const byTestId = (testId) => document.querySelector(`[data-testid="${testId}"]`);

export function showMessages(box, messages) {
  box.replaceChildren(
    ...messages.map((message) => Object.assign(document.createElement('div'), { textContent: message }))
  );
  box.hidden = false;
}

export function markInvalidFields(inputs, invalidFields) {
  Object.entries(inputs).forEach(([name, input]) => {
    input.setAttribute('aria-invalid', String(invalidFields.includes(name)));
  });
  inputs[invalidFields[0]]?.focus();
}
