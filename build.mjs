/* Gera, a partir de componentes/:
   - dashboard/kit-exemplo.json  → importar no Grafana (Dashboards > New > Import)
   - index.html                  → demonstração no navegador (GitHub Pages)
   Uso: node build.mjs */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = dirname(fileURLToPath(import.meta.url));
const ler = (p) => readFileSync(join(RAIZ, 'componentes', p), 'utf8');

/* layout no grid do Grafana: 24 colunas, cada unidade de altura = 30px + 8px de margem */
const PAINEIS = [
  { nome: 'header', titulo: 'HEADER', base: false, x: 0, y: 0, w: 24, h: 3 },
  { nome: 'subheader', titulo: 'SUBHEADER', base: false, x: 0, y: 3, w: 24, h: 2 },
  { nome: 'card-kpi', titulo: 'CARDS DE NÚMERO', base: true, x: 0, y: 5, w: 24, h: 5 },
  { nome: 'card-mini-cards', titulo: 'HOSTS', base: true, x: 0, y: 10, w: 12, h: 10 },
  { nome: 'card-tabela', titulo: 'ÚLTIMOS ALERTAS', base: true, x: 12, y: 10, w: 12, h: 10 }
];

const ON_INIT = `/* carrega a fonte Inter uma vez para a dashboard toda */
if (!document.getElementById('fx-inter')) {
  var l = document.createElement('link');
  l.id = 'fx-inter';
  l.rel = 'stylesheet';
  l.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@500;600;700;800;900&display=swap';
  document.head.appendChild(l);
}`;

const paineis = PAINEIS.map((p) => ({
  ...p,
  css: (p.base ? ler('base.css') + '\n' : '') + ler(`${p.nome}/style.css`),
  html: ler(`${p.nome}/html.html`),
  onRender: (p.base ? ler('base.js') + '\n' : '') + ler(`${p.nome}/onRender.js`)
}));

/* ---------- dashboard JSON ---------- */
const dash = {
  title: 'KIT HTML GRAPHICS - EXEMPLO',
  uid: 'fx-kit-exemplo',
  tags: ['html-graphics', 'kit'],
  timezone: 'browser',
  refresh: '1m',
  time: { from: 'now-6h', to: 'now' },
  schemaVersion: 39,
  editable: true,
  graphTooltip: 0,
  panels: paineis.map((p, i) => ({
    id: i + 1,
    type: 'gapit-htmlgraphics-panel',
    title: '',
    description: p.titulo,
    transparent: true,
    gridPos: { x: p.x, y: p.y, w: p.w, h: p.h },
    datasource: { type: 'grafana-testdata-datasource', uid: 'testdata' },
    /* troque pela sua query; sem dados, o componente usa a demonstração */
    targets: [{ refId: 'A', datasource: { type: 'grafana-testdata-datasource', uid: 'testdata' }, scenarioId: 'no_data_points' }],
    pluginVersion: '2.2.3',
    options: {
      add100Percentage: true,
      calcsMutation: 'standard',
      centerAlignContent: false,
      overflow: 'hidden',
      useGrafanaScrollbar: false,
      SVGBaseFix: true,
      codeData: '{}',
      rootCSS: '',
      css: p.css,
      html: p.html,
      renderOnMount: true,
      onRender: p.onRender,
      onInit: i === 0 ? ON_INIT : '',
      onInitOnResize: false,
      dynamicHtmlGraphics: false,
      dynamicData: false,
      dynamicFieldDisplayValues: false,
      dynamicProps: false,
      panelupdateOnMount: true
    }
  }))
};
mkdirSync(join(RAIZ, 'dashboard'), { recursive: true });
writeFileSync(join(RAIZ, 'dashboard', 'kit-exemplo.json'), JSON.stringify(dash, null, 2) + '\n');

/* ---------- demonstração (index.html) ---------- */
const dados = JSON.stringify(paineis.map(({ nome, x, y, w, h, css, html, onRender }) => ({ nome, x, y, w, h, css, html, onRender })))
  .replace(/</g, '\\u003c');

const pagina = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Kit HTML Graphics para Grafana · demonstração</title>
<meta name="description" content="Header, subheader e cards prontos para o plugin HTML Graphics do Grafana, rodando com dados de demonstração.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@500;600;700;800;900&display=swap">
<!-- Gerado por build.mjs: edite os arquivos de componentes/ e rode "node build.mjs". -->
<style>
  html, body { margin: 0; background: #111217; color: #fff; font-family: Inter, Helvetica, Arial, sans-serif; }
  .grade {
    display: grid;
    grid-template-columns: repeat(24, minmax(0, 1fr));
    grid-auto-rows: 30px;
    gap: 8px;
    padding: 8px;
    box-sizing: border-box;
    height: 100vh;
  }
  .painel { position: relative; min-width: 0; }
  .painel > div { position: absolute; inset: 0; }
  .aviso {
    margin: 0; display: flex; gap: .5rem; justify-content: center; align-items: center;
    padding: .9rem 1rem 1.2rem;
    font: 700 .68rem/1.2 Inter, Helvetica, Arial, sans-serif; text-transform: uppercase; letter-spacing: .05em;
    color: rgba(255,255,255,.6);
  }
  .aviso a { color: #fff; }
  /* celular/tablet em pé: painéis empilhados (no Grafana isso é feito pelo próprio grid) */
  @media (max-width: 900px) {
    .grade { grid-template-columns: 1fr; grid-auto-rows: auto; height: auto; }
    .painel { grid-column: 1 / -1 !important; grid-row: auto !important; height: var(--alt-cel); }
  }
</style>
</head>
<body>
<main class="grade" id="grade" aria-label="Dashboard de exemplo"></main>
<p class="aviso">Dados de demonstração · <a href="https://github.com/JoaoPmattos/grafana-html-graphics">código no GitHub</a></p>
<script>
/* Roda cada painel como o HTML Graphics roda: CSS + HTML dentro de um shadow root,
   onRender(htmlNode, data) a cada refresh (1 min). Sem query: data.series vazio → dados de demonstração. */
(function () {
  var PAINEIS = ${dados};
  var ALT_CEL = { 'header': 110, 'subheader': 90, 'card-kpi': 1000, 'card-mini-cards': 560, 'card-tabela': 520 };
  var grade = document.getElementById('grade'), lista = [];

  PAINEIS.forEach(function (p) {
    var el = document.createElement('section');
    el.className = 'painel';
    el.setAttribute('aria-label', p.nome);
    el.style.gridColumn = (p.x + 1) + ' / span ' + p.w;
    el.style.gridRow = (p.y + 1) + ' / span ' + p.h;
    el.style.setProperty('--alt-cel', ALT_CEL[p.nome] + 'px');
    var host = document.createElement('div');
    el.appendChild(host);
    grade.appendChild(el);
    var raiz = host.attachShadow({ mode: 'open' });
    raiz.innerHTML = '<style>:host{display:block;width:100%;height:100%}' + p.css + '</style>' + p.html;
    lista.push({ raiz: raiz, fn: new Function('htmlNode', 'data', p.onRender), nome: p.nome });
  });

  function desenha() {
    var t = Date.now(), data = { series: [], timeRange: { from: t - 6 * 3600e3, to: t } };
    lista.forEach(function (p) { try { p.fn(p.raiz, data); } catch (e) { console.error(p.nome, e); } });
  }
  desenha();
  setInterval(desenha, 60000);
  var esp; addEventListener('resize', function () { clearTimeout(esp); esp = setTimeout(desenha, 150); });
})();
</script>
</body>
</html>
`;
writeFileSync(join(RAIZ, 'index.html'), pagina);
writeFileSync(join(RAIZ, '.nojekyll'), '');
console.log('ok: dashboard/kit-exemplo.json + index.html');
