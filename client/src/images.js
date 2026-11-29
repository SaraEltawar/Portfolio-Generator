// Check encoded dimensions before decoding to avoid allocating very large canvases/images.
async function sourceDimensions(file) {
  const b = new Uint8Array(await file.arrayBuffer());
  const view = new DataView(b.buffer);
  const text = (at, n) => String.fromCharCode(...b.slice(at, at + n));
  if (file.type === "image/png" && b.length >= 24 && b[0] === 137 && text(1, 3) === "PNG" && text(12, 4) === "IHDR") return [view.getUint32(16), view.getUint32(20)];
  if (file.type === "image/webp" && b.length >= 30 && text(0, 4) === "RIFF" && text(8, 4) === "WEBP") {
    const code = text(12, 4);
    if (code === "VP8X") return [1 + b[24] + (b[25] << 8) + (b[26] << 16), 1 + b[27] + (b[28] << 8) + (b[29] << 16)];
    if (code === "VP8 " && b[23] === 157 && b[24] === 1 && b[25] === 42) return [view.getUint16(26, true) & 16383, view.getUint16(28, true) & 16383];
    if (code === "VP8L" && b[20] === 47) return [1 + b[21] + ((b[22] & 63) << 8), 1 + (b[22] >> 6) + (b[23] << 2) + ((b[24] & 15) << 10)];
  }
  if (file.type === "image/jpeg" && b[0] === 255 && b[1] === 216) {
    let p = 2;
    while (p + 3 < b.length) {
      if (b[p++] !== 255) break;
      while (b[p] === 255) p++;
      const marker = b[p++];
      if (marker === 218 || marker === 217) break;
      if (marker === 1 || (marker >= 208 && marker <= 215)) continue;
      if (p + 2 > b.length) break;
      const len = view.getUint16(p);
      if (len < 2 || p + len > b.length) break;
      if ([192, 193, 194].includes(marker) && len >= 8) return [view.getUint16(p + 5), view.getUint16(p + 3)];
      p += len;
    }
  }
  throw new Error("This image could not be opened. Try another JPG, PNG or WebP.");
}

// Local files are decoded and re-encoded, never embedded as supplied markup.
export async function prepareImage(file, kind = "project") {
  if (!file || !["image/jpeg", "image/png", "image/webp"].includes(file.type)) throw new Error("Choose a JPG, PNG or WebP image.");
  if (file.size > 5 * 1024 * 1024) throw new Error("Choose an image smaller than 5 MB.");
  const [width, height] = await sourceDimensions(file);
  if (!width || !height || width > 12000 || height > 12000 || width * height > 24000000) throw new Error("Choose an image up to 24 megapixels and 12000px per side.");
  const local = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = local;
    try { await image.decode(); } catch { throw new Error("This image could not be opened. Try another JPG, PNG or WebP."); }
    if (!image.naturalWidth || !image.naturalHeight || image.naturalWidth * image.naturalHeight > 24000000) throw new Error("Choose an image up to 24 megapixels.");
    const max = kind === "avatar" ? 512 : 1200;
    let scale = Math.min(1, max / Math.max(image.naturalWidth, image.naturalHeight));
    for (let step = 0; step < 5; step++) {
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Image editing is not supported in this browser.");
      ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      for (const quality of [.85, .72, .58, .44]) {
        const data = canvas.toDataURL("image/jpeg", quality);
        if (data.length <= 136559) return data; // <=100 KiB decoded JPEG
      }
      scale *= .75;
    }
    throw new Error("This image is too detailed. Try a smaller image.");
  } finally { URL.revokeObjectURL(local); }
}
