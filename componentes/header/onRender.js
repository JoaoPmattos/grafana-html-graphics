/* HEADER · onRender (HTML Graphics)
   O onRender roda várias vezes a cada refresh: o relógio liga uma vez só
   (flag no elemento raiz) e o texto só é trocado quando muda (nada pisca). */
var CONFIG = {
  titulo: 'MONITORAMENTO DE SERVIDORES',   /* '' = usa o título da dashboard */
  subtitulo: 'VISÃO GERAL · ATUALIZAÇÃO A CADA 1 MINUTO',
  fuso: undefined        /* ex.: 'America/Sao_Paulo'; undefined = fuso do navegador */
};

var raiz = htmlNode.querySelector('#fx-header');
if (raiz) {
  var troca = function (id, txt) {
    var el = htmlNode.querySelector(id);
    if (el && el.textContent !== txt) el.textContent = txt;
  };

  var titulo = CONFIG.titulo;
  if (!titulo) {
    /* título da dashboard: "NOME - Dashboards - Grafana" → "NOME" */
    titulo = (document.title || '').split(' - ')[0] || 'MINHA DASHBOARD';
  }
  troca('#fx-titulo', titulo.toUpperCase());
  troca('#fx-sub', CONFIG.subtitulo.toUpperCase());

  if (!raiz.__fxRelogio) {
    raiz.__fxRelogio = true;
    raiz.classList.add('fx-anim');
    setTimeout(function () { raiz.classList.remove('fx-anim'); }, 1200);

    var opHora = { hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: CONFIG.fuso };
    var opData = { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric', timeZone: CONFIG.fuso };
    var tick = function () {
      if (!raiz.isConnected) { clearInterval(raiz.__fxTimer); return; }
      var d = new Date();
      troca('#fx-hora', d.toLocaleTimeString('pt-BR', opHora));
      troca('#fx-data', d.toLocaleDateString('pt-BR', opData).replace(/\./g, '').toUpperCase());
    };
    tick();
    raiz.__fxTimer = setInterval(tick, 1000);
  }
}
