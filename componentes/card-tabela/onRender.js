/* CARD COM TABELA · onRender — cole depois do base.js
   Query A em formato tabela. As colunas exibidas ficam em COLUNAS (campo = nome do campo na query).
   Sem query, usa alertas de demonstração. */
var COLUNAS = [
  { campo: 'hora', titulo: 'HORA' },
  { campo: 'host', titulo: 'HOST' },
  { campo: 'problema', titulo: 'PROBLEMA', opcional: true },
  { campo: 'severidade', titulo: 'SEVERIDADE' },
  { campo: 'duracao', titulo: 'DURAÇÃO', opcional: true }
];
var POR_PAGINA = 0;            /* 0 = quantas linhas de 3rem couberem na altura do painel */
var PESO_SEV = { 'INFO': 1, 'ATENÇÃO': 2, 'ALTA': 3, 'CRÍTICA': 4 };

function demoAlertas() {
  var hosts = ['SRV-WEB-01', 'SRV-WEB-02', 'SRV-APP-01', 'SRV-APP-02', 'SRV-DB-01', 'SRV-DB-02', 'SRV-CACHE-01', 'SRV-BACKUP-01'];
  var probs = [['CPU ACIMA DE 85%', 'ALTA'], ['MEMÓRIA ACIMA DE 90%', 'ALTA'], ['DISCO /VAR ACIMA DE 80%', 'ATENÇÃO'],
    ['HOST SEM RESPOSTA', 'CRÍTICA'], ['LATÊNCIA ELEVADA', 'ATENÇÃO'], ['SERVIÇO REINICIADO', 'INFO'], ['BACKUP ATRASADO', 'ATENÇÃO']];
  var agora = Math.floor(Date.now() / 60000), out = [];
  for (var i = 0; i < 14; i++) {
    var m = agora - Math.floor(i * 23 + FX.hash(i + 3) * 15);
    var p = probs[Math.floor(FX.hash(i * 2.3) * probs.length)];
    var d = new Date(m * 60000), dur = Math.floor(2 + FX.hash(i * 4.1) * 180);
    out.push({
      hora: ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2),
      ts: m,
      host: hosts[Math.floor(FX.hash(i * 1.7) * hosts.length)],
      problema: p[0],
      severidade: p[1],
      duracao: dur >= 60 ? Math.floor(dur / 60) + 'H ' + (dur % 60) + 'MIN' : dur + 'MIN',
      dur: dur
    });
  }
  return out;
}

var raiz = FX.R.querySelector('#fx');
if (raiz) {
  FX.primeira(raiz);
  FX.ajuda(raiz);
  FX.set(FX.R.querySelector('#fx-ico'), FX.ico('alerta'));

  /* estado (ordem e página) guardado no próprio nó: sobrevive aos refreshes */
  var st = raiz.__tab || (raiz.__tab = { campo: 'hora', dir: -1, pag: 0 });
  raiz.__linhas = FX.tabela('A') || demoAlertas();

  var chave = function (l, c) {
    if (c === 'hora' && l.ts != null) return l.ts;
    if (c === 'duracao' && l.dur != null) return l.dur;
    if (c === 'severidade') return PESO_SEV[l.severidade] || 0;
    return l[c];
  };

  var desenhar = function () {
    var linhas = raiz.__linhas.slice().sort(function (a, b) {
      var x = chave(a, st.campo), y = chave(b, st.campo);
      return (x > y ? 1 : x < y ? -1 : 0) * st.dir;
    });
    var porPag = POR_PAGINA;
    if (!porPag) {
      var wrap = FX.R.querySelector('.fx-tabela-wrap'), th = FX.R.querySelector('.fx-tabela th');
      var linhaPx = parseFloat(getComputedStyle(wrap).fontSize) * 3 || 48;
      porPag = Math.max(3, Math.floor((wrap.clientHeight - (th ? th.offsetHeight : 38)) / linhaPx) || 5);
    }
    var total = Math.max(1, Math.ceil(linhas.length / porPag));
    st.pag = Math.min(st.pag, total - 1);
    var pagina = linhas.slice(st.pag * porPag, st.pag * porPag + porPag);

    FX.set(FX.R.querySelector('#fx-thead'), '<tr>' + COLUNAS.map(function (c) {
      var on = c.campo === st.campo;
      return '<th data-campo="' + c.campo + '" class="' + (on ? 'on ' : '') + (c.opcional ? 'fx-opc' : '') + '">' +
        c.titulo + ' <i>' + (on ? (st.dir > 0 ? '▲' : '▼') : '') + '</i></th>';
    }).join('') + '</tr>');

    FX.set(FX.R.querySelector('#fx-tbody'), pagina.map(function (l) {
      return '<tr>' + COLUNAS.map(function (c) {
        var v = FX.esc(l[c.campo] == null ? '-' : l[c.campo]);
        if (c.campo === 'severidade') v = '<span class="fx-sev" data-s="' + v + '">' + v + '</span>';
        return '<td' + (c.opcional ? ' class="fx-opc"' : '') + '>' + v + '</td>';
      }).join('') + '</tr>';
    }).join(''));

    var b = '<button type="button" data-p="' + (st.pag - 1) + '"' + (st.pag === 0 ? ' disabled' : '') + ' aria-label="Anterior">‹</button>';
    for (var i = 0; i < total; i++) b += '<button type="button" data-p="' + i + '"' + (i === st.pag ? ' class="on"' : '') + '>' + (i + 1) + '</button>';
    b += '<button type="button" data-p="' + (st.pag + 1) + '"' + (st.pag === total - 1 ? ' disabled' : '') + ' aria-label="Próxima">›</button>';
    FX.set(FX.R.querySelector('#fx-pags'), b);
  };
  raiz.__desenhar = desenhar;

  /* eventos ligados uma vez só */
  if (!raiz.__eventos) {
    raiz.__eventos = true;
    raiz.addEventListener('click', function (e) {
      var th = e.target.closest('th[data-campo]');
      if (th) {
        var c = th.getAttribute('data-campo');
        if (raiz.__tab.campo === c) raiz.__tab.dir *= -1; else { raiz.__tab.campo = c; raiz.__tab.dir = 1; }
        raiz.__tab.pag = 0;
        raiz.__desenhar();
        return;
      }
      var bt = e.target.closest('.fx-pags button[data-p]');
      if (bt && !bt.disabled) { raiz.__tab.pag = +bt.getAttribute('data-p'); raiz.__desenhar(); }
    });
  }
  desenhar();
}
