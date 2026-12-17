/* SUBHEADER · onRender (HTML Graphics)
   Mostra o status da seção a partir da query (refId A = quantidade de alertas).
   Sem query, usa CONFIG.alertasDemo. */
var CONFIG = {
  titulo: 'SERVIDORES',
  descricao: 'CPU, MEMÓRIA E DISCO DOS HOSTS MONITORADOS',
  cor: '#38a5f0',
  icone: 'servidor',          /* servidor | rede | banco | nuvem | alerta */
  alertasDemo: 1
};

var ICONES = {
  servidor: '<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01"/>',
  rede: '<circle cx="12" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/><path d="M12 7v4M12 11l-6 6M12 11l6 6"/>',
  banco: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
  nuvem: '<path d="M7 18a5 5 0 1 1 .9-9.9A6 6 0 0 1 19 10a4 4 0 0 1-1 8z"/>',
  alerta: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/>'
};

var raiz = htmlNode.querySelector('#fx-sub');
if (raiz) {
  var troca = function (sel, txt) {
    var el = htmlNode.querySelector(sel);
    if (el && el.textContent !== txt) el.textContent = txt;
  };
  raiz.style.setProperty('--fx-c', CONFIG.cor);
  troca('#fx-sub-titulo', CONFIG.titulo.toUpperCase());
  troca('#fx-sub-desc', CONFIG.descricao.toUpperCase());

  var ico = htmlNode.querySelector('#fx-sub-ico');
  var svg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + (ICONES[CONFIG.icone] || ICONES.servidor) + '</svg>';
  if (ico.__h !== svg) { ico.innerHTML = svg; ico.__h = svg; }

  /* último valor da query A (Vector ou array, conforme a versão do Grafana) */
  var ultimo = function (refId) {
    var s = (data && data.series || []).filter(function (x) { return x.refId === refId; })[0];
    if (!s) return null;
    var campo = (s.fields || []).filter(function (f) { return f.type === 'number'; })[0];
    if (!campo) return null;
    var v = campo.values.toArray ? campo.values.toArray() : campo.values;
    return v.length ? Number(v[v.length - 1]) : null;
  };

  var alertas = ultimo('A');
  if (alertas === null || isNaN(alertas)) alertas = CONFIG.alertasDemo;
  alertas = Math.round(alertas);

  var nivel = alertas === 0 ? 'ok' : alertas < 3 ? 'atencao' : 'critico';
  var txt = alertas === 0 ? 'TUDO OK' : alertas + (alertas === 1 ? ' ALERTA ATIVO' : ' ALERTAS ATIVOS');
  var st = htmlNode.querySelector('#fx-sub-status');
  if (st.getAttribute('data-nivel') !== nivel) st.setAttribute('data-nivel', nivel);
  troca('#fx-sub-status-txt', txt);
  st.title = 'ALERTAS ATIVOS NESTA SEÇÃO: ' + alertas;
}
