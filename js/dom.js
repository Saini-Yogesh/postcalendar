export function createEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

export function setStatusMessage(el, message, isError = false) {
  if (!el) return;
  el.textContent = message;
  el.classList.toggle('is-error', isError);
}

export function setButtonsDisabled(buttons, disabled) {
  for (const btn of buttons) {
    if (btn) btn.disabled = disabled;
  }
}
