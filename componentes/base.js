/* =========================================================
   BASE DOS CARDS · cole no início do onRender de cada card
   Utilidades: troca de HTML sem piscar, leitura das queries,
   tooltip por data-tip, popup de ajuda e entrada na 1ª carga.
   ========================================================= */
var FX = (function () {
  var R = htmlNode;

  /* só troca o HTML quando mudou: o onRender roda 2 a 3 vezes por refresh */
  function set(el, html) { if (el && el.__h !== html) { el.innerHTML = html; el.__h = html; } }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function num(v, d) { return Number(v).toLocaleString('pt-BR', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); }

  /* valores numéricos de uma query (Vector no Grafana antigo, array no novo) */
  function serie(refId) {
    var s = (data && data.series || []).filter(function (x) { return x.refId === refId; })[0];
    if (!s) return null;
    var f = (s.fields || []).filter(function (x) { return x.type === 'number'; })[0];
    if (!f) return null;
    var v = f.values.toArray ? f.values.toArray() : f.values;
    return v && v.length ? Array.prototype.slice.call(v).map(Number) : null;   /* sem pontos = usa demonstração */
  }
  function ultimo(refId) { var v = serie(refId); return v && v.length ? v[v.length - 1] : null; }

  /* linhas de uma query em formato tabela: [{campo: valor}] */
  function tabela(refId) {
    var s = (data && data.series || []).filter(function (x) { return x.refId === refId; })[0];
    if (!s || !s.fields || !s.fields.length) return null;
    var cols = s.fields.map(function (f) { return { nome: f.name, v: f.values.toArray ? f.values.toArray() : f.values }; });
    var linhas = [];
    for (var i = 0; i < cols[0].v.length; i++) {
      var o = {};
      cols.forEach(function (c) { o[c.nome] = c.v[i]; });
      linhas.push(o);
    }
    return linhas.length ? linhas : null;
  }

  /* dados de demonstração determinísticos (o mesmo minuto gera o mesmo valor) */
  function hash(x) { x = Math.sin(x * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); }
  function demo(seed, pts, min, max) {
    var agora = Math.floor(Date.now() / 60000), out = [];
    for (var i = pts - 1; i >= 0; i--) {
      var m = agora - i * 5;
      var onda = (Math.sin(m / 37 + seed) + Math.sin(m / 11 + seed * 2) * .4 + 1.4) / 2.8;
      out.push(min + (max - min) * Math.min(1, Math.max(0, onda * .85 + hash(seed * 7 + m) * .15)));
    }
    return out;
  }

  /* tooltip: qualquer elemento com data-tip */
  function tips(raiz) {
    if (raiz.__tips) return;
    raiz.__tips = true;
    var t = document.createElement('div');
    t.className = 'fx-tip';
    raiz.appendChild(t);
    raiz.addEventListener('mousemove', function (e) {
      var alvo = e.target.closest && e.target.closest('[data-tip]');
      if (!alvo) { t.classList.remove('on'); return; }
      t.innerHTML = alvo.getAttribute('data-tip');
      var r = raiz.getBoundingClientRect();
      var x = e.clientX - r.left + 14, y = e.clientY - r.top + 14;
      x = Math.min(x, r.width - t.offsetWidth - 8);
      y = Math.min(y, r.height - t.offsetHeight - 8);
      t.style.left = x + 'px';
      t.style.top = y + 'px';
      t.classList.add('on');
    });
    raiz.addEventListener('mouseleave', function () { t.classList.remove('on'); });
  }

  /* botão (?) abre um popup opaco dentro do card; Esc ou clique fora fecha */
  function ajuda(raiz) {
    if (raiz.__ajuda) return;
    raiz.__ajuda = true;
    raiz.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('.fx-ajuda');
      var aberto = raiz.querySelector('.fx-pop');
      if (aberto && (!b || e.target.closest('.fx-pop button') || !e.target.closest('.fx-pop'))) aberto.remove();
      if (!b) return;
      var card = b.closest('.fx-card');
      var p = document.createElement('div');
      p.className = 'fx-pop';
      p.innerHTML = '<button type="button" aria-label="Fechar">×</button><b>' + esc(b.getAttribute('data-titulo') || 'AJUDA') + '</b>' + esc(b.getAttribute('data-ajuda') || '');
      card.appendChild(p);
    });
    raiz.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { var p = raiz.querySelector('.fx-pop'); if (p) p.remove(); }
      e.stopPropagation();                  /* teclas como "e" abrem a edição do painel */
    });
  }

  /* entrada animada só na primeira carga */
  function primeira(raiz) {
    if (raiz.__anim) return;
    raiz.__anim = true;
    raiz.classList.add('fx-anim');
    setTimeout(function () { raiz.classList.remove('fx-anim'); }, 1600);
  }

  /* mini-gráfico (sparkline) em SVG, escala 0..100 */
  function spark(vals, cor) {
    if (!vals || vals.length < 2) return '';
    var mn = Math.min.apply(null, vals), mx = Math.max.apply(null, vals), d = (mx - mn) || 1;
    var pts = vals.map(function (v, i) { return (i / (vals.length - 1) * 100).toFixed(2) + ',' + (34 - (v - mn) / d * 30).toFixed(2); });
    return '<svg viewBox="0 0 100 36" preserveAspectRatio="none" class="fx-spark">' +
      '<polygon points="0,36 ' + pts.join(' ') + ' 100,36" fill="' + cor + '" opacity=".14"/>' +
      '<polyline points="' + pts.join(' ') + '" fill="none" stroke="' + cor + '" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>';
  }

  var ICONES = {
    cpu: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/>',
    memoria: '<rect x="3" y="7" width="18" height="10" rx="2"/><path d="M7 7v10M11 7v10M15 7v10M3 20h18"/>',
    disco: '<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6"/>',
    servidor: '<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01"/>',
    latencia: '<path d="M3 12h4l3-7 4 14 3-7h4"/>',
    alerta: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/>',
    lista: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>'
  };
  function ico(nome) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">' + (ICONES[nome] || ICONES.servidor) + '</svg>'; }

  return { R: R, set: set, esc: esc, num: num, serie: serie, ultimo: ultimo, tabela: tabela, demo: demo, hash: hash, tips: tips, ajuda: ajuda, primeira: primeira, spark: spark, ico: ico };
})();
