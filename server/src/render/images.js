import { HttpError } from "../utils/http-error.js";

// New local uploads are normalized to JPEG by the browser. No SVG/HTML or arbitrary data URLs.
export function imageSource(value, field = "Image", allowRemote = false) {
  if (value == null || value === "") return "";
  if (typeof value !== "string") throw new HttpError(400, `${field} is invalid`);
  const s = value.trim();
  if (allowRemote && s.length <= 500 && /^https?:\/\//i.test(s)) return s;
  const prefix = "data:image/jpeg;base64,";
  if (!s.startsWith(prefix) || s.length > 136559) throw new HttpError(400, `${field}: use the image picker (up to 100 KB after compression)`);
  const encoded = s.slice(prefix.length);
  if (!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(encoded)) throw new HttpError(400, `${field} has invalid image data`);
  const b = Buffer.from(encoded, "base64");
  if (b.length > 102400 || b.length < 20 || b[0] !== 0xff || b[1] !== 0xd8 || b[b.length - 2] !== 0xff || b[b.length - 1] !== 0xd9) throw new HttpError(400, `${field} is not a valid JPEG`);
  let pos = 2, width = 0, height = 0;
  while (pos + 3 < b.length) {
    if (b[pos++] !== 0xff) break;
    while (b[pos] === 0xff) pos++;
    const marker = b[pos++];
    if (marker === 0xda || marker === 0xd9) break;
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) continue;
    if (pos + 2 > b.length) break;
    const len = b.readUInt16BE(pos);
    if (len < 2 || pos + len > b.length) break;
    if ([0xc0, 0xc1, 0xc2].includes(marker) && len >= 8) {
      height = b.readUInt16BE(pos + 3); width = b.readUInt16BE(pos + 5); break;
    }
    pos += len;
  }
  if (!width || !height || width > 1200 || height > 1200) throw new HttpError(400, `${field} dimensions are invalid (maximum 1200px)`);
  return s;
}

export function safeImageSource(value, allowRemote = false) {
  try { return imageSource(value, "Image", allowRemote); } catch { return ""; }
}
