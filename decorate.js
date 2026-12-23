/**
 * Cảnh 4: Trang trí cây thông Noel (hỗ trợ cả chạm-chọn-rồi-chạm lẫn kéo-thả mượt
 * trên mọi điện thoại Android/iOS & PC) + mã hoá/giải mã link lời chúc gửi ngược lại.
 */

const SVG_NS = 'http://www.w3.org/2000/svg';

// Các vị trí đẹp trên tán cây để treo thẻ lời chúc của bạn bè
const WISH_TAG_SLOTS = [
  [162, 162, -6],
  [238, 174, 5],
  [140, 224, -8],
  [254, 232, 7],
  [198, 250, -3],
  [118, 286, -6],
  [274, 290, 6],
  [166, 316, 4],
  [232, 326, -5],
  [200, 356, 3],
];

const ORNAMENT_COLORS = {
  'bauble-red': '#dc2626',
  'bauble-gold': '#f5c156',
  'bauble-ice': '#67e8f9',
  bell: '#fbbf24',
  candy: '#ef4444',
};

function sanitizeControlChars(str) {
  return str.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '');
}

/**
 * Kiểm tra toạ độ chuẩn hoá (nx, ny ∈ [0, 1]) có nằm trong tán cây thông hay không.
 */
export function isPointInsideTree(nx, ny) {
  if (!Number.isFinite(nx) || !Number.isFinite(ny)) return false;
  if (ny < 0.16 || ny > 0.84) return false;
  const progress = (ny - 0.16) / (0.84 - 0.16);
  const halfWidth = 0.065 + progress * 0.34;
  return Math.abs(nx - 0.5) <= halfWidth;
}

/**
 * Mã hoá lời chúc tiếng Việt thành chuỗi base64url an toàn để gắn vào `#wish=...`.
 */
export function encodeWishPayload({ name, message }) {
  const cleanName = sanitizeControlChars(String(name ?? '').trim());
  const cleanMsg = sanitizeControlChars(String(message ?? '').trim());

  if (!cleanName) {
    return { ok: false, error: 'Hãy nhập tên của bạn nhé.' };
  }
  if (cleanName.length > 40) {
    return { ok: false, error: 'Tên tối đa 40 ký tự.' };
  }
  if (!cleanMsg) {
    return { ok: false, error: 'Hãy viết vài dòng lời chúc Giáng sinh nhé.' };
  }
  if (cleanMsg.length > 240) {
    return { ok: false, error: 'Lời chúc tối đa 240 ký tự.' };
  }

  const json = JSON.stringify({ n: cleanName, m: cleanMsg });
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const base64url = btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
  return { ok: true, token: base64url, name: cleanName, message: cleanMsg };
}

/**
 * Giải mã an toàn chuỗi `#wish=...` do bạn bè gửi lại.
 */
export function decodeWishPayload(rawToken) {
  const token = typeof rawToken === 'string' ? rawToken.trim() : '';
  if (!token || token.length > 1000 || !/^[A-Za-z0-9_-]+$/.test(token)) {
    return { ok: false };
  }
  try {
    const padded = token.replace(/-/g, '+').replace(/_/g, '/');
    const padLen = (4 - (padded.length % 4)) % 4;
    const binary = atob(padded + '='.repeat(padLen));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const parsed = JSON.parse(new TextDecoder().decode(bytes));
    if (!parsed || typeof parsed.n !== 'string' || typeof parsed.m !== 'string') {
      return { ok: false };
    }
    const name = sanitizeControlChars(parsed.n.trim()).slice(0, 40);
    const message = sanitizeControlChars(parsed.m.trim()).slice(0, 240);
    if (!name || !message) return { ok: false };
    return { ok: true, name, message };
  } catch {
    return { ok: false };
  }
}

function createSvgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, String(v));
  }
  return el;
}

function buildOrnamentNode(type, x, y) {
  const g = createSvgEl('g', {
    class: 'placed-ornament',
    transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})`,
  });

  if (type === 'bauble-red' || type === 'bauble-gold' || type === 'bauble-ice') {
    const color = ORNAMENT_COLORS[type];
    const shine = type === 'bauble-gold' ? '#fef9c3' : type === 'bauble-ice' ? '#ecfeff' : '#fecaca';
    g.appendChild(createSvgEl('line', { x1: 0, y1: -15, x2: 0, y2: -9, stroke: '#f5c156', 'stroke-width': 1.6 }));
    g.appendChild(createSvgEl('rect', { x: -3.5, y: -11, width: 7, height: 4, rx: 1, fill: '#f5c156' }));
    g.appendChild(createSvgEl('circle', { cx: 0, cy: 1, r: 10.5, fill: color, stroke: 'rgba(15,23,42,0.28)', 'stroke-width': 1 }));
    g.appendChild(createSvgEl('circle', { cx: -3.5, cy: -2.5, r: 3, fill: shine, opacity: 0.78 }));
    return g;
  }

  if (type === 'bell') {
    g.appendChild(createSvgEl('line', { x1: 0, y1: -15, x2: 0, y2: -9, stroke: '#fde68a', 'stroke-width': 1.5 }));
    g.appendChild(createSvgEl('path', {
      d: 'M-9 7 C-8 -5 -5 -10 0 -10 C5 -10 8 -5 9 7 Z',
      fill: '#fbbf24',
      stroke: '#b45309',
      'stroke-width': 1.1,
    }));
    g.appendChild(createSvgEl('ellipse', { cx: 0, cy: 7, rx: 9.5, ry: 2.8, fill: '#d97706' }));
    g.appendChild(createSvgEl('circle', { cx: 0, cy: 9.5, r: 2.6, fill: '#fef08a' }));
    g.appendChild(createSvgEl('path', { d: 'M-5 -7 Q0 -11 5 -7', fill: 'none', stroke: '#dc2626', 'stroke-width': 2.6, 'stroke-linecap': 'round' }));
    return g;
  }

  // Candy cane
  g.appendChild(createSvgEl('path', {
    d: 'M-4 -8 C-4 -14 5 -14 5 -7 L5 10',
    fill: 'none',
    stroke: '#ffffff',
    'stroke-width': 5.2,
    'stroke-linecap': 'round',
  }));
  g.appendChild(createSvgEl('path', {
    d: 'M-4 -8 C-4 -14 5 -14 5 -7 L5 10',
    fill: 'none',
    stroke: '#dc2626',
    'stroke-width': 5.2,
    'stroke-dasharray': '4 4',
    'stroke-linecap': 'round',
  }));
  return g;
}

export function createTreeDecorator({
  treeSvg,
  ornamentLayer,
  wishTagLayer,
  lightsLayer,
  starTopper,
  trayButtons,
  undoBtn,
  resetBtn,
  countBadge,
  hintText,
  onPlaceSound,
  onSparkle,
  onReadWish,
}) {
  let selectedTool = 'bauble-red';
  let lightsOn = false;
  let starOn = false;
  const placed = [];
  const wishes = [];
  let dragState = null;

  function setHint(text) {
    if (hintText) hintText.textContent = text;
  }

  function updateControls() {
    for (const btn of trayButtons) {
      const tool = btn.dataset.tool;
      const isToggleActive =
        (tool === 'lights' && lightsOn) || (tool === 'star' && starOn);
      btn.classList.toggle('is-selected', tool === selectedTool && tool !== 'lights' && tool !== 'star');
      btn.classList.toggle('is-on', isToggleActive);
      btn.setAttribute(
        'aria-pressed',
        String(tool === 'lights' ? lightsOn : tool === 'star' ? starOn : tool === selectedTool),
      );
    }
    if (countBadge) {
      const total = placed.length + (lightsOn ? 1 : 0) + (starOn ? 1 : 0);
      countBadge.textContent = String(total);
    }
    if (undoBtn) undoBtn.disabled = placed.length === 0;
  }

  function clientToSvg(clientX, clientY) {
    const rect = treeSvg.getBoundingClientRect();
    const nx = (clientX - rect.left) / Math.max(1, rect.width);
    const ny = (clientY - rect.top) / Math.max(1, rect.height);
    return {
      nx,
      ny,
      x: nx * 400,
      y: ny * 460,
    };
  }

  function placeOrnamentAt(tool, clientX, clientY) {
    const { nx, ny, x, y } = clientToSvg(clientX, clientY);
    if (!isPointInsideTree(nx, ny)) {
      setHint('Hãy thả món trang trí vào trong tán cây thông nhé!');
      return false;
    }
    const node = buildOrnamentNode(tool, x, y);
    ornamentLayer.appendChild(node);
    placed.push({ tool, node });
    onPlaceSound?.(false);
    onSparkle?.(clientX, clientY, ORNAMENT_COLORS[tool] || '#fde68a');
    setHint('Đẹp quá! Tiếp tục gắn thêm quả châu hoặc bật đèn nháy nhé.');
    updateControls();
    return true;
  }

  function toggleLights() {
    lightsOn = !lightsOn;
    lightsLayer.classList.toggle('is-on', lightsOn);
    treeSvg.classList.toggle('has-lights', lightsOn);
    if (lightsOn) {
      const rect = treeSvg.getBoundingClientRect();
      onPlaceSound?.(false);
      onSparkle?.(rect.left + rect.width * 0.5, rect.top + rect.height * 0.52, '#fde047');
      setHint('Dây đèn lung linh đã bật sáng!');
    } else {
      setHint('Đã tắt dây đèn nháy.');
    }
    updateControls();
  }

  function toggleStar() {
    starOn = !starOn;
    starTopper.classList.toggle('is-on', starOn);
    treeSvg.classList.toggle('has-star', starOn);
    if (starOn) {
      const rect = starTopper.getBoundingClientRect();
      onPlaceSound?.(true);
      onSparkle?.(rect.left + rect.width / 2, rect.top + rect.height / 2, '#fde047', 22);
      setHint('Ngôi sao đỉnh đã toả sáng rực rỡ trên cây thông!');
    } else {
      setHint('Đã cất ngôi sao đỉnh.');
    }
    updateControls();
  }

  function removeDragGhost() {
    if (dragState?.ghost) {
      dragState.ghost.remove();
    }
    dragState = null;
  }

  function createDragGhost(btn, x, y) {
    const ghost = document.createElement('div');
    ghost.className = 'drag-ghost';
    const svg = btn.querySelector('svg');
    if (svg) {
      ghost.appendChild(svg.cloneNode(true));
    }
    ghost.style.transform = `translate3d(${x - 24}px, ${y - 24}px, 0)`;
    document.body.appendChild(ghost);
    return ghost;
  }

  // Click / Tap & Drag from tray buttons
  for (const btn of trayButtons) {
    const tool = btn.dataset.tool;

    btn.addEventListener('click', () => {
      if (tool === 'lights') {
        toggleLights();
        return;
      }
      if (tool === 'star') {
        toggleStar();
        return;
      }
      selectedTool = tool;
      setHint('Chạm hoặc kéo vào tán cây thông để gắn món đã chọn.');
      updateControls();
    });

    if (tool !== 'lights' && tool !== 'star') {
      btn.addEventListener('pointerdown', (e) => {
        if (e.button !== undefined && e.button !== 0) return;
        dragState = {
          tool,
          btn,
          pointerId: e.pointerId,
          startX: e.clientX,
          startY: e.clientY,
          dragging: false,
          ghost: null,
        };
      });
    }
  }

  function onGlobalMove(e) {
    if (!dragState || e.pointerId !== dragState.pointerId) return;
    const dist = Math.hypot(e.clientX - dragState.startX, e.clientY - dragState.startY);
    if (!dragState.dragging && dist > 10) {
      dragState.dragging = true;
      selectedTool = dragState.tool;
      dragState.ghost = createDragGhost(dragState.btn, e.clientX, e.clientY);
      updateControls();
    }
    if (dragState.dragging && dragState.ghost) {
      dragState.ghost.style.transform = `translate3d(${e.clientX - 24}px, ${e.clientY - 24}px, 0)`;
    }
  }

  function onGlobalUp(e) {
    if (!dragState || e.pointerId !== dragState.pointerId) return;
    const { tool, dragging } = dragState;
    removeDragGhost();
    if (dragging) {
      placeOrnamentAt(tool, e.clientX, e.clientY);
    }
  }

  window.addEventListener('pointermove', onGlobalMove);
  window.addEventListener('pointerup', onGlobalUp);
  window.addEventListener('pointercancel', removeDragGhost);

  // Tap directly on the SVG tree canopy to place selected ornament
  treeSvg.addEventListener('click', (e) => {
    if (e.target.closest?.('.wish-tag')) return;
    if (selectedTool === 'lights' || selectedTool === 'star') return;
    placeOrnamentAt(selectedTool, e.clientX, e.clientY);
  });

  // Undo & Reset
  undoBtn?.addEventListener('click', () => {
    const last = placed.pop();
    if (!last) return;
    last.node.remove();
    setHint('Đã gỡ món trang trí vừa gắn.');
    updateControls();
  });

  resetBtn?.addEventListener('click', () => {
    while (placed.length) {
      placed.pop().node.remove();
    }
    lightsOn = false;
    starOn = false;
    lightsLayer.classList.remove('is-on');
    starTopper.classList.remove('is-on');
    treeSvg.classList.remove('has-lights', 'has-star');
    setHint('Cây thông đã sẵn sàng để bạn trang trí lại!');
    updateControls();
  });

  // Hang friend wish tag on the tree
  function addWishTag({ name, message }) {
    const slot = WISH_TAG_SLOTS[wishes.length % WISH_TAG_SLOTS.length];
    const [tx, ty, rot] = slot;
    const g = createSvgEl('g', {
      class: 'wish-tag',
      transform: `translate(${tx} ${ty}) rotate(${rot})`,
      tabindex: '0',
      role: 'button',
      'aria-label': `Đọc lời chúc của ${name}`,
    });
    // Ribbon string
    g.appendChild(createSvgEl('line', { x1: 0, y1: -10, x2: 0, y2: -2, stroke: '#f5c156', 'stroke-width': 1.5 }));
    // Cream parchment tag
    g.appendChild(createSvgEl('rect', {
      x: -28,
      y: -2,
      width: 56,
      height: 20,
      rx: 4,
      fill: '#fdf5e6',
      stroke: '#b91c1c',
      'stroke-width': 1.6,
    }));
    const label = createSvgEl('text', {
      x: 0,
      y: 11.5,
      'text-anchor': 'middle',
      fill: '#2d1b12',
      'font-size': '9.5',
      'font-weight': '700',
    });
    const shortName = name.length > 9 ? `${name.slice(0, 8)}…` : name;
    label.textContent = shortName;
    g.appendChild(label);

    const open = (e) => {
      e.stopPropagation();
      onReadWish?.({ name, message });
    };
    g.addEventListener('click', open);
    g.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open(e);
      }
    });

    wishTagLayer.appendChild(g);
    wishes.push({ name, message, node: g });
    if (!lightsOn) {
      // Bật đèn nhẹ khi có lời chúc đầu tiên để cây thêm ấm áp
      toggleLights();
    }
    return g;
  }

  updateControls();

  return {
    addWishTag,
    toggleLights,
    toggleStar,
    getState: () => ({
      placedCount: placed.length,
      lightsOn,
      starOn,
      wishCount: wishes.length,
    }),
    destroy() {
      removeDragGhost();
      window.removeEventListener('pointermove', onGlobalMove);
      window.removeEventListener('pointerup', onGlobalUp);
      window.removeEventListener('pointercancel', removeDragGhost);
    },
  };
}
