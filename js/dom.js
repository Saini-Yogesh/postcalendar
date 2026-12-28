export function createEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

export function setStatusMessage(el, message, isError = false, link = null) {
  if (!el) return;
  el.textContent = message;
  if (link && link.href && link.text) {
    el.append(' ');
    const anchor = createEl('a', null, link.text);
    anchor.href = link.href;
    el.appendChild(anchor);
  }
  el.classList.toggle('is-error', isError);
}

export function setButtonsDisabled(buttons, disabled) {
  for (const btn of buttons) {
    if (btn) btn.disabled = disabled;
  }
}
