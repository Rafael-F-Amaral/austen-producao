const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

function createSolidPng(width, height, r, g, b) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(width, 0);
  ihdrData.writeUInt32BE(height, 4);
  ihdrData.writeUInt8(8, 8);
  ihdrData.writeUInt8(2, 9);
  ihdrData.writeUInt8(0, 10);
  ihdrData.writeUInt8(0, 11);
  ihdrData.writeUInt8(0, 12);
  const ihdr = makeChunk('IHDR', ihdrData);

  const rowSize = 1 + width * 3;
  const rawData = Buffer.alloc(height * rowSize);
  for (let y = 0; y < height; y++) {
    const rowOffset = y * rowSize;
    rawData[rowOffset] = 0;
    for (let x = 0; x < width; x++) {
      const pxOffset = rowOffset + 1 + x * 3;
      const border = Math.max(1, Math.floor(width * 0.04));
      const borderY = Math.max(1, Math.floor(height * 0.04));
      const isBorder = x < border || x >= width - border || y < borderY || y >= height - borderY;
      if (isBorder) {
        rawData[pxOffset] = 0;
        rawData[pxOffset + 1] = 223;
        rawData[pxOffset + 2] = 130;
      } else {
        rawData[pxOffset] = r;
        rawData[pxOffset + 1] = g;
        rawData[pxOffset + 2] = b;
      }
    }
  }

  const compressed = zlib.deflateSync(rawData);
  const idat = makeChunk('IDAT', compressed);
  const iend = makeChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([signature, ihdr, idat, iend]);
}

function makeChunk(type, data) {
  const len = data.length;
  const buf = Buffer.alloc(12 + len);
  buf.writeUInt32BE(len, 0);
  buf.write(type, 4, 4, 'ascii');
  data.copy(buf, 8);
  const crc = crc32(buf.subarray(4, 8 + len));
  buf.writeInt32BE(crc, 8 + len);
  return buf;
}

let crcTable = null;
function getCrcTable() {
  if (crcTable) return crcTable;
  crcTable = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      if (c & 1) c = 0xedb88320 ^ (c >>> 1);
      else c = c >>> 1;
    }
    crcTable[n] = c;
  }
  return crcTable;
}

function crc32(buf) {
  const table = getCrcTable();
  let crc = -1;
  for (let i = 0; i < buf.length; i++) {
    crc = table[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return crc ^ -1;
}

const projectRoot = path.resolve(__dirname, '..');
const iconsDir = path.join(projectRoot, 'src-tauri', 'icons');
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}

fs.writeFileSync(path.join(iconsDir, '32x32.png'), createSolidPng(32, 32, 0, 98, 76));
fs.writeFileSync(path.join(iconsDir, '128x128.png'), createSolidPng(128, 128, 0, 98, 76));
fs.writeFileSync(path.join(iconsDir, '128x128@2x.png'), createSolidPng(256, 256, 0, 98, 76));
fs.writeFileSync(path.join(iconsDir, 'icon.png'), createSolidPng(512, 512, 0, 98, 76));
fs.writeFileSync(path.join(iconsDir, 'Square30x30Logo.png'), createSolidPng(30, 30, 0, 98, 76));
fs.writeFileSync(path.join(iconsDir, 'Square44x44Logo.png'), createSolidPng(44, 44, 0, 98, 76));
fs.writeFileSync(path.join(iconsDir, 'Square71x71Logo.png'), createSolidPng(71, 71, 0, 98, 76));
fs.writeFileSync(path.join(iconsDir, 'Square89x89Logo.png'), createSolidPng(89, 89, 0, 98, 76));
fs.writeFileSync(path.join(iconsDir, 'Square107x107Logo.png'), createSolidPng(107, 107, 0, 98, 76));
fs.writeFileSync(path.join(iconsDir, 'Square142x142Logo.png'), createSolidPng(142, 142, 0, 98, 76));
fs.writeFileSync(path.join(iconsDir, 'Square150x150Logo.png'), createSolidPng(150, 150, 0, 98, 76));
fs.writeFileSync(path.join(iconsDir, 'Square284x284Logo.png'), createSolidPng(284, 284, 0, 98, 76));
fs.writeFileSync(path.join(iconsDir, 'Square310x310Logo.png'), createSolidPng(310, 310, 0, 98, 76));
fs.writeFileSync(path.join(iconsDir, 'StoreLogo.png'), createSolidPng(50, 50, 0, 98, 76));
fs.writeFileSync(path.join(iconsDir, 'icon.icns'), createSolidPng(128, 128, 0, 98, 76));
fs.writeFileSync(path.join(iconsDir, 'icon.ico'), createSolidPng(32, 32, 0, 98, 76));

const publicDir = path.join(projectRoot, 'public');
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}
fs.writeFileSync(path.join(publicDir, 'icon-192.png'), createSolidPng(192, 192, 0, 98, 76));
fs.writeFileSync(path.join(publicDir, 'icon-512.png'), createSolidPng(512, 512, 0, 98, 76));

console.log('All icons generated successfully');
