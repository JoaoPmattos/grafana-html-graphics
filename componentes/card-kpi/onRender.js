/* CARDS DE NÚMERO (KPI) · onRender — cole depois do base.js
   Cada KPI lê a query do refId indicado. Sem query, usa dados de demonstração. */
var KPIS = [
  { refId: 'A', titulo: 'CPU MÉDIA', sub: 'TODOS OS HOSTS', unidade: '%', cor: '#38a5f0', icone: 'cpu', limite: true, demo: [22, 78] },
  { refId: 'B', titulo: 'MEMÓRIA', sub: 'USO MÉDIO', unidade: '%', cor: '#22c55e', icone: 'memoria', limite: true, demo: [48, 72] },
  { refId: 'C', titulo: 'DISCO', sub: 'MAIOR OCUPAÇÃO', unidade: '%', cor: '#9b5cff', icone: 'disco', limite: true, demo: [61, 68] },
  { refId: 'D', titulo: 'LATÊNCIA', sub: 'MÉDIA DOS LINKS', unidade: 'ms', cor: '#facc15', icone: 'latencia', demo: [9, 24] },
  { refId: 'E', titulo: 'HOSTS ONLINE', sub: 'DE 24 MONITORADOS', unidade: '', cor: '#fb923c', icone: 'servidor', inteiro: true, demo: [22, 24] }
];

var raiz = FX.R.querySelector('#fx');
var box = FX.R.querySelector('#fx-kpis');
if (raiz && box) {
  FX.primeira(raiz);
  FX.tips(raiz);

  /* estrutura fixa: monta uma vez */
  FX.set(box, KPIS.map(function (k, i) {
    return '<article class="fx-card fx-kpi" style="--c:' + k.cor + ';--i:' + i + '" data-k="' + i + '">' +
      '<div class="fx-topo"><span class="fx-ico">' + FX.ico(k.icone) + '</span>' +
      '<span><b>' + FX.esc(k.titulo) + '</b><em>' + FX.esc(k.sub) + '</em></span></div>' +
      '<div class="fx-valor"><strong>--</strong><span class="fx-delta"></span></div>' +
      '<div class="fx-grafico"></div></article>';
  }).join(''));

  KPIS.forEach(function (k, i) {
    var vals = FX.serie(k.refId) || FX.demo(i + 1, 36, k.demo[0], k.demo[1]);
    var atual = vals[vals.length - 1], antes = vals[0];
    var card = box.querySelector('[data-k="' + i + '"]');

    var casas = k.inteiro ? 0 : (atual < 10 ? 1 : 0);
    var txt = FX.num(atual, casas) + (k.unidade ? '<small>' + k.unidade + '</small>' : '');
    FX.set(card.querySelector('strong'), txt);

    var dif = antes ? (atual - antes) / antes * 100 : 0;
    var delta = card.querySelector('.fx-delta');
    delta.className = 'fx-delta ' + (dif >= 0 ? 'sobe' : 'desce');
    FX.set(delta, (dif >= 0 ? '▲ ' : '▼ ') + FX.num(Math.abs(dif), 1) + '% NO PERÍODO');

    FX.set(card.querySelector('.fx-grafico'), FX.spark(vals, k.cor));

    var nivel = k.limite ? (atual >= 95 ? 'critico' : atual >= 85 ? 'alto' : '') : '';
    if ((card.getAttribute('data-nivel') || '') !== nivel) card.setAttribute('data-nivel', nivel);

    var mn = Math.min.apply(null, vals), mx = Math.max.apply(null, vals);
    var med = vals.reduce(function (a, b) { return a + b; }, 0) / vals.length;
    card.setAttribute('data-tip', FX.esc(k.titulo) + '<br>ATUAL: ' + FX.num(atual, 1) + ' ' + k.unidade +
      '<br>MÍN: ' + FX.num(mn, 1) + ' · MÉD: ' + FX.num(med, 1) + ' · MÁX: ' + FX.num(mx, 1));
  });
}
