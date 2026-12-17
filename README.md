# Kit HTML Graphics para Grafana

Header, subheader e cards prontos para o plugin **[HTML Graphics](https://grafana.com/grafana/plugins/gapit-htmlgraphics-panel/)** do Grafana, no padrão visual que uso nas dashboards de monitoramento: cards escuros semitransparentes, fonte Inter em negrito e maiúsculas, hover e tooltip em tudo e animação só na primeira carga.

**[Ver a demonstração ao vivo](https://joaopmattos.github.io/grafana-html-graphics/)** (dados simulados, atualiza a cada minuto)

![Dashboard de exemplo em 1366x768](docs/preview.png)

## Componentes

| Pasta | O que é | Lê da query |
|---|---|---|
| `componentes/header` | LOGO · TÍTULO · RELÓGIO (painel com altura 3) | não lê query: o título vem do `CONFIG` ou da própria dashboard |
| `componentes/subheader` | Título de seção com ícone e status pulsante (ok, atenção, crítico) | refId A = número de alertas |
| `componentes/card-kpi` | Cards de número com variação no período, sparkline e limites (85% laranja, 95% vermelho piscando) | refId A a E (uma série por card) |
| `componentes/card-mini-cards` | Card de grupo com mini-cards de hosts (estado, CPU e memória) que ocupam toda a altura | refId A em tabela: `host`, `status`, `cpu`, `memoria` |
| `componentes/card-tabela` | Tabela centralizada e ordenável, com linhas de 3rem e paginação de botões redondos | refId A em tabela: `hora`, `host`, `problema`, `severidade`, `duracao` |

Os cards usam `componentes/base.css` e `componentes/base.js`, que têm o visual do card, o tooltip, o popup de ajuda (`?`) e as funções de leitura das queries. Sem query, todo componente mostra dados de demonstração. Assim ele funciona logo depois de colado.

## Como usar

**Importar a dashboard pronta:** no Grafana, vá em *Dashboards → New → Import* e envie `dashboard/kit-exemplo.json` (precisa do plugin HTML Graphics instalado).

**Colar um componente num painel seu:**

1. Crie um painel do tipo *HTML Graphics*.
2. **CSS:** cole `base.css` e, logo abaixo, o `style.css` do componente (o header e o subheader não usam a base).
3. **HTML:** cole o `html.html` do componente.
4. **onRender:** cole `base.js` e, logo abaixo, o `onRender.js` do componente.
5. **onInit** (uma vez por dashboard): carregue a fonte Inter no `<head>`, como faz o primeiro painel de `kit-exemplo.json`. Um link dentro do shadow DOM não registra a fonte.
6. Ajuste o bloco `CONFIG` / `KPIS` / `COLUNAS` no topo do `onRender.js`.

## Regras que o kit segue

- Nada de estilo em `html`, `body`, `:root` ou `*`: tudo fica escopado no componente, dentro do shadow DOM do painel.
- O `onRender` roda várias vezes a cada refresh. O HTML só é trocado quando muda (`FX.set`), por isso nada pisca, e os eventos são ligados uma vez só.
- A animação de entrada roda só na primeira carga e usa `animation-fill-mode: backwards`, nunca `both`, que travaria o hover.
- O hover usa `translate3d`, com o brilho num `::after` e sem `backdrop-filter`.
- O tooltip e o popup ficam em `position: absolute` dentro do painel. O popup é opaco (`#0b0e15`) e fecha com Esc ou com um clique fora.
- O `keydown` não sobe para o Grafana: a tecla "e" abre a edição do painel.
- A scrollbar é branca e funciona no Firefox e no Chrome.
- O layout se adapta com container queries, que respondem à largura do painel e não à da tela.
- Os ícones são SVG inline, sem biblioteca externa.
- Testado em 1366×768, 1536×864, 1920×1080 e no celular.

## Editar e gerar de novo

Os arquivos de `componentes/` são a fonte. Depois de editar, rode:

```bash
node build.mjs
```

Ele gera `dashboard/kit-exemplo.json` e a demonstração `index.html`, que roda cada painel num shadow root, do mesmo jeito que o plugin.

---

Feito por [João Pedro Mattos](https://joaopmattos.github.io/Portfolio-V2/), dev front-end com foco em dashboards Grafana.
