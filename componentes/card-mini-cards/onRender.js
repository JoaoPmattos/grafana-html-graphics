/* CARD COM MINI-CARDS · onRender — cole depois do base.js
   Query A em formato tabela com as colunas: host, status (0 ok, 1 atenção, 2 queda), cpu, memoria.
   Sem query, usa hosts de demonstração. */
var HOSTS_DEMO = ['SRV-WEB-01', 'SRV-WEB-02', 'SRV-APP-01', 'SRV-APP-02', 'SRV-DB-01', 'SRV-DB-02', 'SRV-CACHE-01', 'SRV-BACKUP-01'];

var raiz = FX.R.querySelector('#fx');
if (raiz) {
  FX.primeira(raiz);
  FX.tips(raiz);
  FX.ajuda(raiz);
  FX.set(FX.R.querySelector('#fx-ico'), FX.ico('servidor'));

  var minuto = Math.floor(Date.now() / 60000);
  var linhas = FX.tabela('A') || HOSTS_DEMO.map(function (h, i) {
    var cpu = 18 + FX.hash(i * 3.1 + minuto) * 70;
    var mem = 35 + FX.hash(i * 5.7 + minuto * .5) * 55;
    var st = i === 6 ? 2 : (cpu > 85 || mem > 85 ? 1 : 0);
    return { host: h, status: st, cpu: st === 2 ? 0 : cpu, memoria: st === 2 ? 0 : mem };
  });

  var NOME_ST = ['ok', 'atencao', 'queda'];
  var ROT_ST = ['OK', 'ATENÇÃO', 'FORA DO AR'];
  var barra = function (rot, v) {
    var cls = v >= 95 ? 'critico' : v >= 85 ? 'alto' : '';
    return '<div class="fx-barra ' + cls + '"><span>' + rot + '</span><i style="--p:' + Math.round(v) + '%"></i><b>' + FX.num(v, 0) + '%</b></div>';
  };

  /* grade que preenche a altura: colunas pela largura, linhas pela quantidade */
  var box = FX.R.querySelector('#fx-minis');
  var n = linhas.length, larg = box.clientWidth || 600;
  var cols = Math.max(1, Math.min(n, Math.floor(larg / 150)));
  var rows = Math.ceil(n / cols);
  box.style.gridTemplateColumns = 'repeat(' + cols + ', minmax(0, 1fr))';
  box.style.gridTemplateRows = 'repeat(' + rows + ', minmax(0, 1fr))';

  FX.set(box, linhas.map(function (l, i) {
    var st = NOME_ST[l.status] || 'ok';
    /* último item estica para não sobrar buraco na última linha */
    var resto = n % cols, span = (resto && i === n - 1) ? ' style="grid-column: span ' + (cols - resto + 1) + ';--i:' + i + '"' : ' style="--i:' + i + '"';
    var tip = FX.esc(l.host) + '<br>ESTADO: ' + ROT_ST[l.status] +
      (l.status === 2 ? '' : '<br>CPU: ' + FX.num(l.cpu, 1) + '% · MEMÓRIA: ' + FX.num(l.memoria, 1) + '%');
    return '<div class="fx-card fx-mini" data-st="' + st + '" data-tip="' + tip + '"' + span + '>' +
      '<div class="fx-mini-nome"><span class="fx-ponto"></span>' + FX.esc(l.host) + '</div>' +
      (l.status === 2 ? '<div class="fx-sem">SEM COLETA</div>' : barra('CPU', l.cpu) + barra('MEM', l.memoria)) +
      '</div>';
  }).join(''));

  var ok = linhas.filter(function (l) { return l.status === 0; }).length;
  FX.set(FX.R.querySelector('#fx-resumo'), ok + ' DE ' + n + ' OK');
}
