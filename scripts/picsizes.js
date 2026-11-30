/* Writes src/brain/picsizes.js: the width and height of every picture in public/proof, read from the WebP files
   themselves (no packages needed). Pages use them to hold each picture's space before it loads, so the page does
   not jump as pictures arrive (it matters most in Just the work, where a jump to a project lands in the right
   place only if everything above it already has its height).

   Run it after adding or changing pictures:   node scripts/picsizes.js */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const pub = path.join(root, 'public');

/* the size inside a WebP file: lossy (VP8), lossless (VP8L) or extended (VP8X) */
function webpSize(buf){
  if (buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WEBP') return null;
  const kind = buf.toString('ascii', 12, 16);
  if (kind === 'VP8 ') return [buf.readUInt16LE(26) & 0x3fff, buf.readUInt16LE(28) & 0x3fff];
  if (kind === 'VP8L'){
    const b = buf.readUInt32LE(21);
    return [(b & 0x3fff) + 1, ((b >> 14) & 0x3fff) + 1];
  }
  if (kind === 'VP8X') return [1 + buf.readUIntLE(24, 3), 1 + buf.readUIntLE(27, 3)];
  return null;
}

const out = {};
(function walk(dir){
  fs.readdirSync(dir, { withFileTypes:true }).forEach(function(e){
    const full = path.join(dir, e.name);
    if (e.isDirectory()) return walk(full);
    if (!/\.webp$/.test(e.name) || /\.thumb\.webp$/.test(e.name)) return;
    const size = webpSize(fs.readFileSync(full));
    if (size) out['/' + path.relative(pub, full).split(path.sep).join('/')] = size;
  });
})(path.join(pub, 'proof'));

const keys = Object.keys(out).sort();
const body = keys.map(function(k){ return '  ' + JSON.stringify(k) + ':[' + out[k][0] + ',' + out[k][1] + ']'; }).join(',\n');
fs.writeFileSync(path.join(root, 'src/brain/picsizes.js'),
  '/* The width and height of every picture in public/proof. Made by scripts/picsizes.js: run it again after adding\n' +
  '   or changing pictures (node scripts/picsizes.js). Do not edit by hand. */\n' +
  'export const PIC_SIZES = {\n' + body + '\n};\n');
console.log(keys.length + ' pictures');
