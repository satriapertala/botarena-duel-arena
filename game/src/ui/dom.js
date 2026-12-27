// Tiny DOM helpers shared by every screen.
export function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') node.className = v;
    else if (k === 'text') node.textContent = v;
    else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
    else node.setAttribute(k, v);
  }
  for (const child of children) {
    if (child == null) continue;
    node.append(child.nodeType ? child : document.createTextNode(String(child)));
  }
  return node;
}

export function clear(node) {
  while (node.firstChild) node.removeChild(node.firstChild);
  return node;
}

export function select(options, value, onChange) {
  const s = el('select', { onchange: (e) => onChange(e.target.value) },
    ...options.map((o) => el('option', { value: o, ...(o === value ? { selected: '' } : {}) }, o)));
  return s;
}
