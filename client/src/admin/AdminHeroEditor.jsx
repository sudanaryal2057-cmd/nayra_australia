import { useEffect, useMemo, useRef, useState } from 'react';
import { api } from '../lib/api';
import { useSettings } from '../context/SettingsContext';

const DEVICE_VIEWS = ['desktop', 'tablet', 'mobile'];
const GRID_SIZE = 12;

function uniqueId(prefix = 'item') {
  return `${prefix}-${Math.round(Math.random() * 1e8)}-${Date.now()}`;
}

function snap(value) {
  return Math.round(value / GRID_SIZE) * GRID_SIZE;
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function createTextItem(props = {}) {
  return {
    id: uniqueId('text'),
    type: 'text',
    x: props.x ?? 28,
    y: props.y ?? 42,
    width: props.width ?? 420,
    height: props.height ?? 120,
    rotation: 0,
    scale: 1,
    opacity: 1,
    zIndex: props.zIndex ?? 10,
    hidden: false,
    content: props.content ?? 'Edit this headline',
    textSettings: {
      fontFamily: props.fontFamily ?? 'Inter, sans-serif',
      fontSize: props.fontSize ?? 52,
      fontWeight: props.fontWeight ?? 800,
      letterSpacing: props.letterSpacing ?? 0,
      lineHeight: props.lineHeight ?? 1.02,
      textTransform: props.textTransform ?? 'none',
      textAlign: props.textAlign ?? 'left',
      color: props.color ?? '#13294B',
      backgroundColor: props.backgroundColor ?? 'transparent',
      textShadow: props.textShadow ?? 'none',
    },
  };
}

function createButtonItem(props = {}) {
  return {
    id: uniqueId('button'),
    type: 'button',
    x: props.x ?? 28,
    y: props.y ?? 220,
    width: props.width ?? 220,
    height: props.height ?? 56,
    rotation: 0,
    scale: 1,
    opacity: 1,
    zIndex: props.zIndex ?? 12,
    hidden: false,
    content: props.content ?? 'Shop Now',
    buttonSettings: {
      fontSize: props.fontSize ?? 15,
      fontWeight: props.fontWeight ?? 700,
      color: props.color ?? '#FFFCF6',
      backgroundColor: props.backgroundColor ?? '#C7A159',
      borderRadius: props.borderRadius ?? 999,
      padding: props.padding ?? '16px 28px',
      textShadow: props.textShadow ?? 'none',
      boxShadow: props.boxShadow ?? '0 18px 42px rgba(20,24,42,0.14)',
    },
  };
}

function createImageItem(props = {}) {
  return {
    id: uniqueId('image'),
    type: 'image',
    x: props.x ?? 640,
    y: props.y ?? 32,
    width: props.width ?? 520,
    height: props.height ?? 540,
    rotation: 0,
    scale: 1,
    opacity: 1,
    zIndex: props.zIndex ?? 8,
    hidden: false,
    imageUrl: props.imageUrl ?? '',
    imageSettings: {
      objectFit: props.objectFit ?? 'cover',
      borderRadius: props.borderRadius ?? 30,
      opacity: props.opacity ?? 1,
      brightness: props.brightness ?? 1,
      contrast: props.contrast ?? 1,
      blur: props.blur ?? 0,
      flipX: props.flipX ?? false,
      flipY: props.flipY ?? false,
      boxShadow: props.boxShadow ?? '0 24px 68px rgba(20,24,42,0.14)',
    },
  };
}

function createCardItem(props = {}) {
  return {
    id: uniqueId('card'),
    type: 'card',
    x: props.x ?? 32,
    y: props.y ?? 328,
    width: props.width ?? 320,
    height: props.height ?? 142,
    rotation: 0,
    scale: 1,
    opacity: 1,
    zIndex: props.zIndex ?? 9,
    hidden: false,
    cardTitle: props.cardTitle ?? 'UV400',
    cardSubtitle: props.cardSubtitle ?? 'Protection',
    cardSettings: {
      backgroundColor: props.backgroundColor ?? 'rgba(255,255,255,0.92)',
      borderRadius: props.borderRadius ?? 26,
      padding: props.padding ?? 20,
      boxShadow: props.boxShadow ?? '0 24px 54px rgba(20,24,42,0.08)',
      blur: props.blur ?? 0,
      opacity: props.opacity ?? 1,
      color: props.color ?? '#13294B',
    },
  };
}

function defaultHeroLayout(settings = {}) {
  const backgroundImage = settings.heroImageUrl || '';
  return {
    desktop: {
      width: 1280,
      height: 760,
      items: [
        createTextItem({ id: 'logo', x: 32, y: 28, width: 220, height: 30, content: settings.storeName || 'Nayra Nepal', fontSize: 22, fontWeight: 700, color: '#13294B' }),
        createTextItem({ id: 'nav', x: 860, y: 28, width: 360, height: 32, content: 'Shop  About  Track  Contact', fontSize: 14, fontWeight: 600, color: '#4B5563' }),
        createTextItem({ x: 32, y: 108, width: 520, height: 240, content: 'See Clearer\nLive Bolder', fontSize: 64, fontWeight: 900, lineHeight: 1, color: '#111827' }),
        createTextItem({ x: 32, y: 286, width: 460, height: 120, content: settings.heroSubtitle || 'Premium eyewear crafted for everyday confidence. Handpicked frames, delivered across Nepal.', fontSize: 16, fontWeight: 500, lineHeight: 1.75, color: '#4B5563' }),
        createButtonItem({ x: 32, y: 420, content: 'Shop the collection' }),
        createButtonItem({ x: 276, y: 420, content: 'Track order', backgroundColor: 'rgba(199,161,89,0.12)', color: '#13294B', boxShadow: 'none' }),
        createCardItem({ x: 32, y: 492, width: 280, height: 128, cardTitle: settings.heroFeature1Title || 'UV400', cardSubtitle: settings.heroFeature1Subtitle || 'Protection' }),
        createCardItem({ x: 340, y: 492, width: 280, height: 128, cardTitle: settings.heroFeature2Title || 'Polarized Lens', cardSubtitle: settings.heroFeature2Subtitle || 'Clear glare control' }),
        createCardItem({ id: 'trust-card', x: 32, y: 638, width: 620, height: 96, cardTitle: settings.trustItems?.[0]?.title || 'Free Delivery', cardSubtitle: settings.trustItems?.[0]?.subtitle || 'Across Nepal', backgroundColor: 'rgba(255,255,255,0.96)' }),
        createImageItem({ x: 680, y: 72, width: 520, height: 620, imageUrl: backgroundImage, borderRadius: 36 }),
      ],
    },
    tablet: {
      width: 900,
      height: 760,
      items: [
        createTextItem({ x: 24, y: 20, width: 260, height: 26, content: settings.storeName || 'Nayra Nepal', fontSize: 20, fontWeight: 700 }),
        createTextItem({ x: 24, y: 72, width: 520, height: 200, content: 'See Clearer\nLive Bolder', fontSize: 48, fontWeight: 900 }),
        createTextItem({ x: 24, y: 290, width: 540, height: 110, content: settings.heroSubtitle || 'Premium eyewear crafted for everyday confidence. Handpicked frames, delivered across Nepal.', fontSize: 15, fontWeight: 500 }),
        createButtonItem({ x: 24, y: 420, content: 'Shop the collection', width: 210 }),
        createButtonItem({ x: 252, y: 420, content: 'Track order', width: 170, backgroundColor: 'rgba(199,161,89,0.12)', color: '#13294B', boxShadow: 'none' }),
        createCardItem({ x: 24, y: 512, width: 260, height: 112, cardTitle: settings.heroFeature1Title || 'UV400', cardSubtitle: settings.heroFeature1Subtitle || 'Protection' }),
        createCardItem({ x: 302, y: 512, width: 260, height: 112, cardTitle: settings.heroFeature2Title || 'Polarized Lens', cardSubtitle: settings.heroFeature2Subtitle || 'Clear glare control' }),
        createImageItem({ x: 560, y: 44, width: 320, height: 600, imageUrl: backgroundImage, borderRadius: 28 }),
      ],
    },
    mobile: {
      width: 420,
      height: 920,
      items: [
        createTextItem({ x: 16, y: 16, width: 220, height: 24, content: settings.storeName || 'Nayra Nepal', fontSize: 18, fontWeight: 700 }),
        createTextItem({ x: 16, y: 62, width: 380, height: 180, content: 'See Clearer\nLive Bolder', fontSize: 36, fontWeight: 900 }),
        createTextItem({ x: 16, y: 270, width: 380, height: 110, content: settings.heroSubtitle || 'Premium eyewear crafted for everyday confidence. Handpicked frames, delivered across Nepal.', fontSize: 14, fontWeight: 500 }),
        createButtonItem({ x: 16, y: 400, content: 'Shop the collection', width: 180, height: 52 }),
        createButtonItem({ x: 208, y: 400, content: 'Track order', width: 180, height: 52, backgroundColor: 'rgba(199,161,89,0.12)', color: '#13294B', boxShadow: 'none' }),
        createImageItem({ x: 16, y: 472, width: 388, height: 360, imageUrl: backgroundImage, borderRadius: 30 }),
      ],
    },
  };
}

function formatItemLabel(item) {
  if (!item) return 'Item';
  if (item.type === 'text') return item.content.split('\n')[0] || 'Text';
  if (item.type === 'button') return item.content || 'Button';
  if (item.type === 'image') return item.imageUrl ? 'Image' : 'Image placeholder';
  if (item.type === 'card') return item.cardTitle || 'Card';
  return item.type;
}

function getItemStyles(item, isSelected) {
  const base = {
    position: 'absolute',
    left: item.x,
    top: item.y,
    width: item.width,
    height: item.height,
    transform: `rotate(${item.rotation}deg) scale(${item.scale})`,
    transformOrigin: 'center center',
    zIndex: item.zIndex,
    opacity: item.hidden ? 0.24 : item.opacity,
    cursor: 'move',
    userSelect: 'none',
    boxSizing: 'border-box',
    padding: 0,
  };
  if (isSelected) {
    base.outline = '2px solid rgba(59,130,246,0.85)';
    base.outlineOffset = '-4px';
  }
  return base;
}

function renderItemContent(item) {
  if (item.type === 'text') {
    return (
      <div style={{
        width: '100%',
        height: '100%',
        color: item.textSettings.color,
        fontFamily: item.textSettings.fontFamily,
        fontSize: item.textSettings.fontSize,
        fontWeight: item.textSettings.fontWeight,
        letterSpacing: `${item.textSettings.letterSpacing}em`,
        lineHeight: item.textSettings.lineHeight,
        whiteSpace: 'pre-wrap',
        textTransform: item.textSettings.textTransform,
        textAlign: item.textSettings.textAlign,
        backgroundColor: item.textSettings.backgroundColor,
        textShadow: item.textSettings.textShadow,
      }}>
        {item.content}
      </div>
    );
  }

  if (item.type === 'button') {
    return (
      <button style={{
        width: '100%',
        height: '100%',
        border: 'none',
        borderRadius: item.buttonSettings.borderRadius,
        backgroundColor: item.buttonSettings.backgroundColor,
        color: item.buttonSettings.color,
        fontSize: item.buttonSettings.fontSize,
        fontWeight: item.buttonSettings.fontWeight,
        padding: item.buttonSettings.padding,
        boxShadow: item.buttonSettings.boxShadow,
        cursor: 'pointer',
        fontFamily: 'Inter, sans-serif',
        textTransform: 'none',
      }}>
        {item.content}
      </button>
    );
  }

  if (item.type === 'image') {
    const { imageSettings } = item;
    return (
      <img
        draggable={false}
        src={item.imageUrl || 'https://via.placeholder.com/400x320?text=Image'}
        alt="Hero asset"
        style={{
          width: '100%',
          height: '100%',
          objectFit: item.imageSettings.objectFit,
          borderRadius: item.imageSettings.borderRadius,
          filter: `blur(${item.imageSettings.blur}px) brightness(${item.imageSettings.brightness}) contrast(${item.imageSettings.contrast})`,
          opacity: item.imageSettings.opacity,
          transform: `scaleX(${item.imageSettings.flipX ? -1 : 1}) scaleY(${item.imageSettings.flipY ? -1 : 1})`,
          boxShadow: item.imageSettings.boxShadow,
        }}
      />
    );
  }

  if (item.type === 'card') {
    return (
      <div style={{
        width: '100%',
        height: '100%',
        borderRadius: item.cardSettings.borderRadius,
        padding: item.cardSettings.padding,
        backgroundColor: item.cardSettings.backgroundColor,
        boxShadow: item.cardSettings.boxShadow,
        backdropFilter: item.cardSettings.blur ? `blur(${item.cardSettings.blur}px)` : 'none',
        color: item.cardSettings.color,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
      }}>
        <strong style={{ fontSize: 18, marginBottom: 6 }}>{item.cardTitle}</strong>
        <span style={{ fontSize: 14, color: '#475569' }}>{item.cardSubtitle}</span>
      </div>
    );
  }

  return null;
}

export default function AdminHeroEditor() {
  const { settings, refresh } = useSettings();
  const [layout, setLayout] = useState(null);
  const [activeDevice, setActiveDevice] = useState('desktop');
  const [selectedId, setSelectedId] = useState(null);
  const [history, setHistory] = useState({ past: [], present: null, future: [] });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);
  const clipboardRef = useRef(null);
  const dragRef = useRef(null);

  useEffect(() => {
    const initial = settings.heroLayout && typeof settings.heroLayout === 'object'
      ? settings.heroLayout
      : settings.heroLayout && typeof settings.heroLayout === 'string'
        ? (() => { try { return JSON.parse(settings.heroLayout); } catch { return null; } })()
        : null;
    const next = initial || defaultHeroLayout(settings);
    setLayout(next);
    setHistory({ past: [], present: next, future: [] });
    setSelectedId(null);
  }, [settings.heroLayout, settings.storeName, settings.heroSubtitle, settings.heroFeature1Title, settings.heroFeature1Subtitle, settings.heroFeature2Title, settings.heroFeature2Subtitle, settings.trustItems, settings.heroImageUrl]);

  const currentLayout = history.present || layout || defaultHeroLayout(settings);
  const deviceLayout = currentLayout[activeDevice] || { width: 1280, height: 720, items: [] };
  const selectedItem = deviceLayout.items.find(item => item.id === selectedId);

  const setCurrentLayout = (nextLayout) => {
    setHistory(prev => ({
      past: [...prev.past, prev.present || currentLayout],
      present: nextLayout,
      future: [],
    }));
    setLayout(nextLayout);
  };

  const updateDeviceLayout = (updater) => {
    const next = { ...currentLayout, [activeDevice]: updater(currentLayout[activeDevice]) };
    setCurrentLayout(next);
  };

  const updateItem = (itemId, patch) => {
    updateDeviceLayout((next) => ({
      ...next,
      items: next.items.map(item => item.id === itemId ? { ...item, ...patch } : item),
    }));
  };

  const pushHistory = (nextLayout) => {
    setHistory(prev => ({ past: [...prev.past, prev.present || currentLayout], present: nextLayout, future: [] }));
    setLayout(nextLayout);
  };

  const undo = () => {
    setHistory(prev => {
      if (prev.past.length === 0) return prev;
      const previous = prev.past[prev.past.length - 1];
      const nextPast = prev.past.slice(0, -1);
      return { past: nextPast, present: previous, future: [prev.present, ...prev.future] };
    });
  };

  const redo = () => {
    setHistory(prev => {
      if (prev.future.length === 0) return prev;
      const nextPresent = prev.future[0];
      return { past: [...prev.past, prev.present], present: nextPresent, future: prev.future.slice(1) };
    });
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage(null);
    try {
      await api.put('/settings', { heroLayout: JSON.stringify(currentLayout) }, 'staff');
      await refresh();
      setMessage({ type: 'success', text: 'Hero layout saved successfully.' });
    } catch (error) {
      setMessage({ type: 'error', text: error.message });
    } finally {
      setSaving(false);
    }
  };

  const addElement = (type) => {
    const newItem = type === 'text' ? createTextItem({ x: 40, y: 64, width: 320, height: 92, content: 'New text block' })
      : type === 'button' ? createButtonItem({ x: 40, y: 180, width: 180, height: 56, content: 'New button' })
      : type === 'image' ? createImageItem({ x: 40, y: 260, width: 340, height: 340 })
      : createCardItem({ x: 40, y: 340 });
    updateDeviceLayout((next) => ({ ...next, items: [...next.items, newItem] }));
    setSelectedId(newItem.id);
  };

  const deleteSelected = () => {
    if (!selectedId) return;
    updateDeviceLayout((next) => ({ ...next, items: next.items.filter(item => item.id !== selectedId) }));
    setSelectedId(null);
  };

  const duplicateSelected = () => {
    if (!selectedItem) return;
    const copy = { ...selectedItem, id: uniqueId(selectedItem.type), x: selectedItem.x + 24, y: selectedItem.y + 24, zIndex: selectedItem.zIndex + 1 };
    updateDeviceLayout((next) => ({ ...next, items: [...next.items, copy] }));
    setSelectedId(copy.id);
  };

  const changeActiveDevice = (device) => {
    setActiveDevice(device);
    setSelectedId(null);
  };

  const moveLayer = (direction) => {
    if (!selectedItem) return;
    updateDeviceLayout((next) => {
      const items = [...next.items];
      const index = items.findIndex(item => item.id === selectedId);
      if (index === -1) return next;
      const target = direction === 'forward' ? index + 1 : index - 1;
      if (target < 0 || target >= items.length) return next;
      [items[index], items[target]] = [items[target], items[index]];
      return { ...next, items };
    });
  };

  useEffect(() => {
    const handleKeyDown = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key === 'z' && !event.shiftKey) {
        event.preventDefault();
        undo();
      }
      if (((event.ctrlKey || event.metaKey) && event.key === 'y') || ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key === 'Z')) {
        event.preventDefault();
        redo();
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'c' && selectedItem) {
        clipboardRef.current = selectedItem;
        event.preventDefault();
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'v' && clipboardRef.current) {
        event.preventDefault();
        const copy = { ...clipboardRef.current, id: uniqueId(clipboardRef.current.type), x: clipboardRef.current.x + 24, y: clipboardRef.current.y + 24, zIndex: clipboardRef.current.zIndex + 1 };
        updateDeviceLayout((next) => ({ ...next, items: [...next.items, copy] }));
        setSelectedId(copy.id);
      }
      if (event.key === 'Delete' || event.key === 'Backspace') {
        if (selectedItem) {
          event.preventDefault();
          deleteSelected();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedItem, selectedId]);

  useEffect(() => {
    const handlePointerMove = (event) => {
      const action = dragRef.current;
      if (!action || !action.itemId) return;
      const item = deviceLayout.items.find(i => i.id === action.itemId);
      if (!item) return;
      const deltaX = event.clientX - action.startX;
      const deltaY = event.clientY - action.startY;

      if (action.type === 'move') {
        updateItem(action.itemId, {
          x: snap(clamp(action.baseX + deltaX, 0, deviceLayout.width - item.width)),
          y: snap(clamp(action.baseY + deltaY, 0, deviceLayout.height - item.height)),
        });
      }

      if (action.type === 'resize') {
        const next = { ...item };
        if (action.handle.includes('right')) {
          next.width = snap(clamp(action.baseWidth + deltaX, 60, deviceLayout.width - item.x));
        }
        if (action.handle.includes('bottom')) {
          next.height = snap(clamp(action.baseHeight + deltaY, 40, deviceLayout.height - item.y));
        }
        if (action.handle.includes('left')) {
          next.width = snap(clamp(action.baseWidth - deltaX, 60, deviceLayout.width));
          next.x = snap(clamp(action.baseX + deltaX, 0, deviceLayout.width - next.width));
        }
        if (action.handle.includes('top')) {
          next.height = snap(clamp(action.baseHeight - deltaY, 40, deviceLayout.height));
          next.y = snap(clamp(action.baseY + deltaY, 0, deviceLayout.height - next.height));
        }
        updateItem(action.itemId, next);
      }

      if (action.type === 'rotate') {
        const centerX = action.centerX;
        const centerY = action.centerY;
        const currentAngle = Math.atan2(event.clientY - centerY, event.clientX - centerX);
        const deltaAngle = currentAngle - action.startAngle;
        updateItem(action.itemId, { rotation: Math.round((action.baseRotation + deltaAngle * (180 / Math.PI)) % 360) });
      }
    };

    const handlePointerUp = () => {
      if (dragRef.current) {
        pushHistory(currentLayout);
      }
      dragRef.current = null;
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [deviceLayout, currentLayout]);

  const startAction = (event, item, type, handle) => {
    event.stopPropagation();
    event.preventDefault();
    setSelectedId(item.id);
    const rect = event.currentTarget.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    dragRef.current = {
      type,
      itemId: item.id,
      startX: event.clientX,
      startY: event.clientY,
      baseX: item.x,
      baseY: item.y,
      baseWidth: item.width,
      baseHeight: item.height,
      baseRotation: item.rotation,
      handle,
      centerX,
      centerY,
      startAngle: Math.atan2(event.clientY - centerY, event.clientX - centerX),
    };
  };

  const handleUploadImage = async (event) => {
    const file = event.target.files?.[0];
    if (!file || !selectedItem || selectedItem.type !== 'image') return;
    const fd = new FormData();
    fd.append('image', file);
    try {
      const result = await api.postForm('/settings/upload-image', fd, 'staff');
      updateItem(selectedItem.id, { imageUrl: result.url });
    } catch (error) {
      setMessage({ type: 'error', text: error.message });
    }
  };

  const layers = [...deviceLayout.items].sort((a, b) => a.zIndex - b.zIndex);

  return (
    <div style={styles.page}>
      <div style={styles.toolbarBar}>
        <div>
          <h1 style={styles.pageTitle}>Hero Visual Editor</h1>
          <p style={styles.pageSubtitle}>Design the homepage hero visually and save the layout for the live site.</p>
        </div>
        <div style={styles.toolbarActions}>
          <button onClick={undo} disabled={history.past.length === 0} style={styles.smallBtn}>Undo</button>
          <button onClick={redo} disabled={history.future.length === 0} style={styles.smallBtn}>Redo</button>
          <button onClick={handleSave} disabled={saving} style={{ ...styles.primaryBtn, opacity: saving ? 0.6 : 1 }}>{saving ? 'Saving…' : 'Save layout'}</button>
        </div>
      </div>

      {message && (
        <div style={message.type === 'success' ? styles.messageSuccess : styles.messageError}>{message.text}</div>
      )}

      <div style={styles.editorGrid}>
        <aside style={styles.sidePanel}>
          <section style={styles.panelCard}>
            <h2 style={styles.panelTitle}>Device view</h2>
            <div style={styles.deviceSwitcher}>
              {DEVICE_VIEWS.map(view => (
                <button
                  key={view}
                  onClick={() => changeActiveDevice(view)}
                  style={activeDevice === view ? styles.deviceButtonActive : styles.deviceButton}
                >
                  {view}
                </button>
              ))}
            </div>
          </section>

          <section style={styles.panelCard}>
            <h2 style={styles.panelTitle}>Add elements</h2>
            <div style={styles.buttonGroup}>
              <button onClick={() => addElement('text')} style={styles.smallBtn}>Text</button>
              <button onClick={() => addElement('button')} style={styles.smallBtn}>Button</button>
              <button onClick={() => addElement('image')} style={styles.smallBtn}>Image</button>
              <button onClick={() => addElement('card')} style={styles.smallBtn}>Card</button>
            </div>
          </section>

          <section style={styles.panelCard}>
            <h2 style={styles.panelTitle}>Layers</h2>
            <div style={styles.layerList}>
              {layers.map(item => (
                <button
                  key={item.id}
                  onClick={() => setSelectedId(item.id)}
                  style={item.id === selectedId ? styles.layerItemActive : styles.layerItem}
                >
                  <span>{formatItemLabel(item)}</span>
                  <span style={styles.layerMeta}>{item.type}</span>
                </button>
              ))}
            </div>
            <div style={styles.layerActions}>
              <button onClick={() => moveLayer('forward')} disabled={!selectedItem} style={styles.smallBtn}>Bring forward</button>
              <button onClick={() => moveLayer('backward')} disabled={!selectedItem} style={styles.smallBtn}>Send back</button>
              <button onClick={duplicateSelected} disabled={!selectedItem} style={styles.smallBtn}>Duplicate</button>
              <button onClick={deleteSelected} disabled={!selectedItem} style={{ ...styles.smallBtn, backgroundColor: '#F8D7DA', color: '#842029' }}>Delete</button>
            </div>
          </section>

          <section style={styles.panelCard}>
            <h2 style={styles.panelTitle}>Layout info</h2>
            <div style={styles.fieldRow}>
              <label style={styles.label}>Width
                <input type="number" value={deviceLayout.width} readOnly style={styles.inputField} />
              </label>
              <label style={styles.label}>Height
                <input type="number" value={deviceLayout.height} readOnly style={styles.inputField} />
              </label>
            </div>
            <p style={styles.helpText}>Use layout-specific positioning for each responsive view.</p>
          </section>
        </aside>

        <main style={styles.canvasPanel}>
          <div style={styles.canvasTopBar}>
            <span style={styles.canvasInfo}>Editing: {activeDevice} view — {deviceLayout.items.length} elements</span>
            <span style={styles.canvasInfo}>Grid snap {GRID_SIZE}px</span>
          </div>
          <div style={styles.canvasWrapper} onPointerDown={() => setSelectedId(null)}>
            <div style={{ ...styles.canvas, width: deviceLayout.width, height: deviceLayout.height }}>
              {deviceLayout.items.map(item => (
                <div
                  key={item.id}
                  style={getItemStyles(item, item.id === selectedId)}
                  onPointerDown={(event) => startAction(event, item, 'move')}
                >
                  {renderItemContent(item)}
                  {item.id === selectedId && (
                    <>
                      <div
                        style={{ ...styles.handle, ...styles.handleTopLeft }}
                        onPointerDown={(event) => startAction(event, item, 'resize', 'top-left')}
                      />
                      <div
                        style={{ ...styles.handle, ...styles.handleTopRight }}
                        onPointerDown={(event) => startAction(event, item, 'resize', 'top-right')}
                      />
                      <div
                        style={{ ...styles.handle, ...styles.handleBottomLeft }}
                        onPointerDown={(event) => startAction(event, item, 'resize', 'bottom-left')}
                      />
                      <div
                        style={{ ...styles.handle, ...styles.handleBottomRight }}
                        onPointerDown={(event) => startAction(event, item, 'resize', 'bottom-right')}
                      />
                      <div
                        style={{ ...styles.handle, ...styles.handleRotate }}
                        onPointerDown={(event) => startAction(event, item, 'rotate')}
                      />
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        </main>

        <aside style={styles.sidePanel}>
          <section style={styles.panelCard}>
            <h2 style={styles.panelTitle}>Properties</h2>
            {!selectedItem && <p style={styles.helpText}>Select an item on the canvas to change its style and content.</p>}
            {selectedItem && (
              <div style={styles.propertiesPanel}>
                <div style={styles.fieldRow}>
                  <label style={styles.label}>X
                    <input type="number" value={selectedItem.x} onChange={e => updateItem(selectedItem.id, { x: snap(Number(e.target.value)) })} style={styles.inputField} />
                  </label>
                  <label style={styles.label}>Y
                    <input type="number" value={selectedItem.y} onChange={e => updateItem(selectedItem.id, { y: snap(Number(e.target.value)) })} style={styles.inputField} />
                  </label>
                </div>
                <div style={styles.fieldRow}>
                  <label style={styles.label}>W
                    <input type="number" value={selectedItem.width} onChange={e => updateItem(selectedItem.id, { width: snap(Number(e.target.value)) })} style={styles.inputField} />
                  </label>
                  <label style={styles.label}>H
                    <input type="number" value={selectedItem.height} onChange={e => updateItem(selectedItem.id, { height: snap(Number(e.target.value)) })} style={styles.inputField} />
                  </label>
                </div>
                <div style={styles.fieldRow}>
                  <label style={styles.label}>Rotate
                    <input type="number" value={selectedItem.rotation} onChange={e => updateItem(selectedItem.id, { rotation: Number(e.target.value) })} style={styles.inputField} />
                  </label>
                  <label style={styles.label}>Opacity
                    <input type="number" step="0.05" min="0.1" max="1" value={selectedItem.opacity} onChange={e => updateItem(selectedItem.id, { opacity: Number(e.target.value) })} style={styles.inputField} />
                  </label>
                </div>
                <div style={styles.fieldRow}>
                  <label style={styles.label}>Layer
                    <input type="number" value={selectedItem.zIndex} onChange={e => updateItem(selectedItem.id, { zIndex: Number(e.target.value) })} style={styles.inputField} />
                  </label>
                  <label style={styles.label}>Hidden
                    <input type="checkbox" checked={selectedItem.hidden} onChange={e => updateItem(selectedItem.id, { hidden: e.target.checked })} style={{ marginLeft: 8 }} />
                  </label>
                </div>

                {(selectedItem.type === 'text' || selectedItem.type === 'button' || selectedItem.type === 'card') && (
                  <label style={styles.label}>Text
                    <textarea
                      value={selectedItem.type === 'card' ? `${selectedItem.cardTitle}\n${selectedItem.cardSubtitle}` : selectedItem.content}
                      onChange={e => {
                        const value = e.target.value;
                        if (selectedItem.type === 'card') {
                          const [title, subtitle] = value.split('\n');
                          updateItem(selectedItem.id, { cardTitle: title || '', cardSubtitle: subtitle || '' });
                        } else {
                          updateItem(selectedItem.id, { content: value });
                        }
                      }}
                      rows={selectedItem.type === 'card' ? 2 : 4}
                      style={{ ...styles.inputField, minHeight: 80, resize: 'vertical' }}
                    />
                  </label>
                )}

                {selectedItem.type === 'text' && (
                  <>
                    <div style={styles.fieldRow}>
                      <label style={styles.label}>Font size
                        <input type="number" value={selectedItem.textSettings.fontSize} onChange={e => updateItem(selectedItem.id, { textSettings: { ...selectedItem.textSettings, fontSize: Number(e.target.value) } })} style={styles.inputField} />
                      </label>
                    </div>
                    <div style={styles.fieldRow}>
                      <label style={styles.label}>Color
                        <input type="color" value={selectedItem.textSettings.color} onChange={e => updateItem(selectedItem.id, { textSettings: { ...selectedItem.textSettings, color: e.target.value } })} style={styles.inputField} />
                      </label>
                    </div>
                  </>
                )}

                {selectedItem.type === 'button' && (
                  <>
                    <div style={styles.fieldRow}>
                      <label style={styles.label}>BG color
                        <input type="color" value={selectedItem.buttonSettings.backgroundColor} onChange={e => updateItem(selectedItem.id, { buttonSettings: { ...selectedItem.buttonSettings, backgroundColor: e.target.value } })} style={styles.inputField} />
                      </label>
                    </div>
                    <div style={styles.fieldRow}>
                      <label style={styles.label}>Text color
                        <input type="color" value={selectedItem.buttonSettings.color} onChange={e => updateItem(selectedItem.id, { buttonSettings: { ...selectedItem.buttonSettings, color: e.target.value } })} style={styles.inputField} />
                      </label>
                    </div>
                  </>
                )}

                {selectedItem.type === 'image' && (
                  <>
                    <label style={styles.label}>Image URL
                      <input type="text" value={selectedItem.imageUrl} onChange={e => updateItem(selectedItem.id, { imageUrl: e.target.value })} style={styles.inputField} />
                    </label>
                    <label style={styles.label}>Replace image
                      <input type="file" accept="image/*" onChange={handleUploadImage} style={styles.inputField} />
                    </label>
                    <div style={styles.fieldRow}>
                      <label style={styles.label}>Brightness
                        <input type="range" min="0.4" max="1.8" step="0.05" value={selectedItem.imageSettings.brightness} onChange={e => updateItem(selectedItem.id, { imageSettings: { ...selectedItem.imageSettings, brightness: Number(e.target.value) } })} style={styles.rangeInput} />
                      </label>
                    </div>
                    <div style={styles.fieldRow}>
                      <label style={styles.label}>Contrast
                        <input type="range" min="0.4" max="1.8" step="0.05" value={selectedItem.imageSettings.contrast} onChange={e => updateItem(selectedItem.id, { imageSettings: { ...selectedItem.imageSettings, contrast: Number(e.target.value) } })} style={styles.rangeInput} />
                      </label>
                    </div>
                    <div style={styles.fieldRow}>
                      <label style={styles.label}>Blur
                        <input type="range" min="0" max="10" step="1" value={selectedItem.imageSettings.blur} onChange={e => updateItem(selectedItem.id, { imageSettings: { ...selectedItem.imageSettings, blur: Number(e.target.value) } })} style={styles.rangeInput} />
                      </label>
                    </div>
                    <div style={styles.fieldRow}>
                      <label style={styles.label}>Flip X
                        <input type="checkbox" checked={selectedItem.imageSettings.flipX} onChange={e => updateItem(selectedItem.id, { imageSettings: { ...selectedItem.imageSettings, flipX: e.target.checked } })} style={{ marginLeft: 8 }} />
                      </label>
                      <label style={styles.label}>Flip Y
                        <input type="checkbox" checked={selectedItem.imageSettings.flipY} onChange={e => updateItem(selectedItem.id, { imageSettings: { ...selectedItem.imageSettings, flipY: e.target.checked } })} style={{ marginLeft: 8 }} />
                      </label>
                    </div>
                  </>
                )}

                {selectedItem.type === 'card' && (
                  <>
                    <label style={styles.label}>Background color
                      <input type="color" value={selectedItem.cardSettings.backgroundColor} onChange={e => updateItem(selectedItem.id, { cardSettings: { ...selectedItem.cardSettings, backgroundColor: e.target.value } })} style={styles.inputField} />
                    </label>
                    <label style={styles.label}>Radius
                      <input type="number" value={selectedItem.cardSettings.borderRadius} onChange={e => updateItem(selectedItem.id, { cardSettings: { ...selectedItem.cardSettings, borderRadius: Number(e.target.value) } })} style={styles.inputField} />
                    </label>
                  </>
                )}
              </div>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}

const styles = {
  page: { display: 'flex', flexDirection: 'column', gap: 20 },
  toolbarBar: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 14, flexWrap: 'wrap' },
  pageTitle: { margin: 0, fontSize: '1.75rem', fontWeight: 800 },
  pageSubtitle: { margin: '8px 0 0', color: '#475569', maxWidth: 640 },
  toolbarActions: { display: 'flex', gap: 10, flexWrap: 'wrap' },
  primaryBtn: { backgroundColor: '#2563EB', color: 'white', border: 'none', borderRadius: 12, padding: '12px 20px', cursor: 'pointer', fontWeight: 700 },
  smallBtn: { backgroundColor: 'white', color: '#0F172A', border: '1px solid rgba(15,23,42,0.12)', borderRadius: 10, padding: '10px 14px', cursor: 'pointer', fontWeight: 600 },
  messageSuccess: { padding: 14, borderRadius: 14, backgroundColor: '#ECFDF5', color: '#166534', border: '1px solid #A7F3D0' },
  messageError: { padding: 14, borderRadius: 14, backgroundColor: '#FEF2F2', color: '#B91C1C', border: '1px solid #FCA5A5' },
  editorGrid: { display: 'grid', gridTemplateColumns: '320px minmax(0, 1fr) 320px', gap: 20, alignItems: 'start' },
  sidePanel: { display: 'flex', flexDirection: 'column', gap: 20 },
  panelCard: { background: 'rgba(255,255,255,0.95)', border: '1px solid rgba(148,163,184,0.16)', borderRadius: 24, padding: 20, boxShadow: '0 18px 40px rgba(15,23,42,0.06)' },
  panelTitle: { margin: '0 0 12px', fontSize: '1rem', fontWeight: 700 },
  deviceSwitcher: { display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10 },
  deviceButton: { backgroundColor: 'white', color: '#0F172A', border: '1px solid rgba(15,23,42,0.12)', borderRadius: 10, padding: '10px 14px', cursor: 'pointer', fontWeight: 600, width: '100%' },
  deviceButtonActive: { backgroundColor: '#2563EB', color: 'white', border: 'none', borderRadius: 10, padding: '10px 14px', fontWeight: 700, width: '100%' },
  buttonGroup: { display: 'grid', gap: 10 },
  layerList: { display: 'grid', gap: 8 },
  layerItem: { background: '#F8FAFC', border: '1px solid rgba(148,163,184,0.2)', borderRadius: 12, padding: '12px 14px', textAlign: 'left', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' },
  layerItemActive: { background: 'rgba(59,130,246,0.12)', border: '1px solid rgba(59,130,246,0.35)', borderRadius: 12, padding: '12px 14px', textAlign: 'left', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' },
  layerMeta: { fontSize: '0.8rem', color: '#64748B' },
  layerActions: { display: 'grid', gap: 10, marginTop: 14 },
  fieldRow: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 },
  label: { display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.85rem', fontWeight: 600, color: '#0F172A' },
  inputField: { width: '100%', border: '1px solid rgba(148,163,184,0.35)', borderRadius: 10, padding: '10px 12px', fontSize: '0.95rem', color: '#0F172A' },
  rangeInput: { width: '100%' },
  helpText: { margin: 0, color: '#64748B', fontSize: '0.9rem' },
  propertiesPanel: { display: 'grid', gap: 14 },
  canvasPanel: { display: 'flex', flexDirection: 'column', gap: 12 },
  canvasTopBar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  canvasInfo: { color: '#475569', fontSize: '0.95rem' },
  canvasWrapper: { overflow: 'auto', borderRadius: 24, padding: 16, background: 'linear-gradient(180deg, #F8FAFC 0%, #EFF6FF 100%)', border: '1px solid rgba(148,163,184,0.2)' },
  canvas: { position: 'relative', background: 'linear-gradient(180deg, rgba(255,255,255,0.96), rgba(248,250,252,0.9))', border: '1px solid rgba(148,163,184,0.24)', borderRadius: 24, boxShadow: '0 20px 50px rgba(15,23,42,0.08)', overflow: 'hidden', backgroundImage: 'linear-gradient(90deg, rgba(15,23,42,0.04) 1px, transparent 1px), linear-gradient(rgba(15,23,42,0.04) 1px, transparent 1px)', backgroundSize: '48px 48px' },
  handle: { position: 'absolute', width: 12, height: 12, borderRadius: 4, background: 'white', border: '2px solid rgba(59,130,246,0.9)', boxShadow: '0 2px 8px rgba(15,23,42,0.12)', cursor: 'pointer' },
  handleTopLeft: { top: -8, left: -8, cursor: 'nwse-resize' },
  handleTopRight: { top: -8, right: -8, cursor: 'nesw-resize' },
  handleBottomLeft: { bottom: -8, left: -8, cursor: 'nesw-resize' },
  handleBottomRight: { bottom: -8, right: -8, cursor: 'nwse-resize' },
  handleRotate: { top: -28, left: '50%', transform: 'translateX(-50%)', width: 14, height: 14, borderRadius: 999, background: '#2563EB', border: '2px solid white', cursor: 'grab' },
};
