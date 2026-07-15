// Extracts an approximate dominant color from an image element using a downscaled canvas.
// Returns { r, g, b } or null if extraction fails (e.g. cross-origin image without CORS headers).
export function extractDominantColor(imgEl) {
  try {
    const canvas = document.createElement('canvas');
    const size = 32; // downscale for speed; we only need an approximate average
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(imgEl, 0, 0, size, size);
    const { data } = ctx.getImageData(0, 0, size, size);

    let r = 0, g = 0, b = 0, count = 0;
    for (let i = 0; i < data.length; i += 4) {
      const alpha = data[i + 3];
      if (alpha < 128) continue; // skip transparent pixels
      r += data[i];
      g += data[i + 1];
      b += data[i + 2];
      count++;
    }
    if (count === 0) return null;
    return { r: Math.round(r / count), g: Math.round(g / count), b: Math.round(b / count) };
  } catch (e) {
    // Cross-origin images without CORS headers will throw a SecurityError on getImageData.
    return null;
  }
}

// Darkens an {r,g,b} color toward a deep, near-black shade for use as a gradient base,
// keeping a faint hue tint rather than going pure gray/black.
export function darkenColor({ r, g, b }, amount = 0.85) {
  return {
    r: Math.round(r * (1 - amount)),
    g: Math.round(g * (1 - amount)),
    b: Math.round(b * (1 - amount)),
  };
}

export function rgbToCss({ r, g, b }, alpha = 1) {
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
