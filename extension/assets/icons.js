/**
 * SafeSphere Guardian - Icon Generator
 * Generates canvas-based shield icons for the extension.
 * Run this in a browser console or Node canvas to generate PNGs.
 */

const SafeSphereIcons = (() => {
  /**
   * Draw a shield icon on a canvas context.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} size - Icon size in pixels.
   */
  function drawShieldIcon(ctx, size) {
    const s = size;
    const cx = s / 2;

    // Clear
    ctx.clearRect(0, 0, s, s);

    // Shield body
    ctx.beginPath();
    ctx.moveTo(cx, s * 0.05);
    ctx.quadraticCurveTo(s * 0.85, s * 0.08, s * 0.88, s * 0.2);
    ctx.lineTo(s * 0.88, s * 0.5);
    ctx.quadraticCurveTo(s * 0.85, s * 0.78, cx, s * 0.95);
    ctx.quadraticCurveTo(s * 0.15, s * 0.78, s * 0.12, s * 0.5);
    ctx.lineTo(s * 0.12, s * 0.2);
    ctx.quadraticCurveTo(s * 0.15, s * 0.08, cx, s * 0.05);
    ctx.closePath();

    // Gradient fill
    const grad = ctx.createLinearGradient(0, 0, 0, s);
    grad.addColorStop(0, '#00d4ff');
    grad.addColorStop(0.5, '#0088cc');
    grad.addColorStop(1, '#004466');
    ctx.fillStyle = grad;
    ctx.fill();

    // Shield border
    ctx.strokeStyle = '#00eeff';
    ctx.lineWidth = Math.max(1, s * 0.03);
    ctx.stroke();

    // Inner shield highlight
    ctx.beginPath();
    ctx.moveTo(cx, s * 0.14);
    ctx.quadraticCurveTo(s * 0.76, s * 0.16, s * 0.78, s * 0.25);
    ctx.lineTo(s * 0.78, s * 0.48);
    ctx.quadraticCurveTo(s * 0.75, s * 0.7, cx, s * 0.85);
    ctx.quadraticCurveTo(s * 0.25, s * 0.7, s * 0.22, s * 0.48);
    ctx.lineTo(s * 0.22, s * 0.25);
    ctx.quadraticCurveTo(s * 0.24, s * 0.16, cx, s * 0.14);
    ctx.closePath();

    const innerGrad = ctx.createLinearGradient(0, 0, 0, s);
    innerGrad.addColorStop(0, 'rgba(0, 212, 255, 0.3)');
    innerGrad.addColorStop(1, 'rgba(0, 50, 80, 0.5)');
    ctx.fillStyle = innerGrad;
    ctx.fill();

    // Checkmark
    ctx.beginPath();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(2, s * 0.07);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.moveTo(s * 0.3, s * 0.5);
    ctx.lineTo(s * 0.44, s * 0.65);
    ctx.lineTo(s * 0.7, s * 0.35);
    ctx.stroke();
  }

  /**
   * Generate a PNG data URI for the icon at a given size.
   * @param {number} size - Icon size.
   * @returns {string} Data URI.
   */
  function generateDataURI(size) {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    drawShieldIcon(ctx, size);
    return canvas.toDataURL('image/png');
  }

  /**
   * Generate and download all icon sizes.
   */
  function downloadAll() {
    [16, 48, 128].forEach(size => {
      const dataUri = generateDataURI(size);
      const link = document.createElement('a');
      link.download = `icon-${size}.png`;
      link.href = dataUri;
      link.click();
    });
  }

  /**
   * Generate icons and set them directly in the extension.
   * Call from background service worker.
   */
  async function setExtensionIcons() {
    try {
      const sizes = [16, 48, 128];
      const imageData = {};

      for (const size of sizes) {
        const canvas = new OffscreenCanvas(size, size);
        const ctx = canvas.getContext('2d');
        drawShieldIcon(ctx, size);
        imageData[size] = ctx.getImageData(0, 0, size, size);
      }

      await chrome.action.setIcon({ imageData });
    } catch (err) {
      console.warn('[SafeSphere Icons] Could not set dynamic icons:', err.message);
    }
  }

  return {
    drawShieldIcon,
    generateDataURI,
    downloadAll,
    setExtensionIcons
  };
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = SafeSphereIcons;
}
