const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');
const output = process.argv[2];

if (!output) {
  throw new Error('Usage: node scripts/build-standalone.cjs /absolute/path/Guitar-Lab.html');
}

const readAsset = relative => fs.readFileSync(path.join(dist, relative), 'utf8');
let html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');

html = html.replace(
  /<link rel="icon" href="([^"]+)" type="image\/svg\+xml">/,
  (_, source) => {
    const svg = readAsset(source);
    const data = encodeURIComponent(svg)
      .replace(/%20/g, ' ')
      .replace(/%3D/g, '=')
      .replace(/%3A/g, ':')
      .replace(/%2F/g, '/');
    return `<link rel="icon" href="data:image/svg+xml,${data}" type="image/svg+xml">`;
  },
);

html = html.replace(/<link rel="stylesheet" href="([^"]+)">/g, (_, source) => {
  return `<style data-source="${source}">${readAsset(source)}</style>`;
});

html = html.replace(/<script src="([^"]+)"><\/script>/g, (_, source) => {
  const javascript = readAsset(source).replace(/<\/script/gi, '<\\/script');
  return `<script data-source="${source}">${javascript}</script>`;
});

fs.mkdirSync(path.dirname(path.resolve(output)), {recursive: true});
fs.writeFileSync(path.resolve(output), html);
console.log(`Built ${path.resolve(output)} (${Buffer.byteLength(html).toLocaleString()} bytes)`);
