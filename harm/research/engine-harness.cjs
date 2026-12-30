/* Runs only actual built module declarations in an isolated VM.
   Requires Acorn. Not a browser, DOM, data-safety or listening check. */
const fs = require('node:fs'), vm = require('node:vm'), path = require('node:path');
const acorn = require('acorn');
const {execFileSync} = require('node:child_process');
module.exports = function engineHarness(options = {}) {
const root = options.root || path.resolve(__dirname, '../..');
const html = fs.readFileSync(path.join(root, 'current.html'), 'utf8');
function script(name) {
  const start = html.indexOf('<script data-source="' + name + '">');
  if (start < 0) throw new Error('Missing built script: ' + name);
  return html.slice(html.indexOf('>', start) + 1, html.indexOf('</script>', start));
}
function body(source) {
  const ast = acorn.parse(source, {ecmaVersion: 'latest'});
  return ast.body[0].expression.callee.body.body;
}
const core = script('assets/legacy-3.js');
const names = new Set(['ROOTS', 'PITCHES', 'TUNING', 'STRINGS', 'DEG', 'CHORDS', 'LABELS', 'SYM', 'DEGN', 'mod', 'degreeName']);
const coreCode = body(core).flatMap(n => n.type === 'FunctionDeclaration' ? [core.slice(n.start, n.end)] :
  n.type === 'VariableDeclaration' ? n.declarations.filter(d => names.has(d.id.name)).map(d => n.kind + ' ' + core.slice(d.start, d.end) + ';') : []);
const harmony = script('assets/legacy-6.js');
const declarations = body(harmony).filter(n => n.type === 'FunctionDeclaration' || n.type === 'VariableDeclaration').map(n => harmony.slice(n.start, n.end));
// Optional baseline uses the exact earlier hzSegments declaration, not a copied reimplementation.
const baselineRef = options.gridBefore;
if (baselineRef) {
  const earlier = execFileSync('git', ['show', baselineRef + ':harm/legacy-patch.js'], {cwd:root, encoding:'utf8'});
  const node = acorn.parse(earlier, {ecmaVersion:'latest'}).body.find(n => n.type === 'FunctionDeclaration' && n.id.name === 'hzSegments');
  if (!node) throw new Error('No earlier hzSegments in ' + baselineRef);
  declarations.push(earlier.slice(node.start, node.end));
}
const fields = new Map();
const document = {getElementById(id) { if (!fields.has(id)) fields.set(id, {value: '', checked: false}); return fields.get(id); }};
const context = vm.createContext({document, console, window: {}, localStorage: {getItem() {return null;}}});
vm.runInContext('(function(){' + coreCode.join('\n') + '\nwindow.GuitarLabCore={ROOTS,PITCHES,TUNING,STRINGS,DEG,CHORDS,LABELS,mod,degreeName,noteName,chordName};})();', context);
vm.runInContext(script('assets/harmonic-grid.js'), context);
vm.runInContext(script('assets/melody-arrange.js'), context);
if (html.includes('data-source="assets/melody-context.js"')) vm.runInContext(script('assets/melody-context.js'), context);
if (html.includes('data-source="assets/ending-policy.js"')) vm.runInContext(script('assets/ending-policy.js'), context);
vm.runInContext('(function(){' + declarations.join('\n') + '\nwindow.audit={hz,hzSourceNotes,hzArrange,hzSegments,kbest,hzStyleOptions:typeof hzStyleOptions===\'function\'?hzStyleOptions:kbest,pedalOpts,hzTiming,segWeight,hzFit,hzAppo,hzPos,hzCreation,hzPhraseEnds,hzKP,parseLine,hzFindSequence,hzEndingTier,hzAnticipations:typeof hzAnticipations===\'function\'?hzAnticipations:undefined,hzShapeDescription:typeof hzShapeDescription===\'function\'?hzShapeDescription:undefined};})();', context);

context.window.GuitarLabHzScale=context.window.audit.hzKP;
return {api:context.window.audit, C:context.window.GuitarLabCore, context, fields, document};
};
