# Progress

**What works**

- Player com playlist filtrável, acervo em `js/data.js`, vídeos novos via `api/videos.json`.
- Clique em vídeo da Cicloviagem toca no player principal e rola até ele.
- Player mostra local (`placeOf()` + `PLACES` em `js/data.js`), data, resumo da descrição (`summarize()`) e botões Inscrever-se / Compartilhar + bloco de destaque `.player-like` com botão "Curtir no YouTube" (amarelo, pulsando) e texto de incentivo; clique na playlist rola até o player (`scrollToPlayer()`).
- Cicloviagem em abas: uma rota visível por vez; setas ← → navegam; `showRota()` em `js/app.js`.
- Grupo do WhatsApp "Let's Go Expedition": botão flutuante `.wa-fab` (aparece após rolar 500px, `onScroll` em `js/app.js`) + card `.socials-wa` no Contato (só contorno verde).
- Contato: e-mail como botão de linha inteira (`.contato-mail`); linktr.ee removido. Seção `#apoie` (Apoia.se + membros do YouTube) no fim da página.
- Links do menu (#secao) usam `scrollToSection()` em `js/app.js`, que corrige a rolagem por ~2,5s se o layout mudar (fotos lazy/Instagram). `--header-h` define o `scroll-padding-top`. Toda `<img loading="lazy">` deve ter `width`/`height`.

- Experiências com 8 cards (`.xp-card--a…h`) na ordem do menu e das seções; cards "Viagens de bike" e "Gravel" removidos. Seção `#viagens` (07) entre Manual e Contato, com estado vazio "agenda em montagem" + CTA pelo formulário.

- `#viagens` › Já realizadas: abas + painéis iguais à Cicloviagem (`.rota-tabs[data-hash="viagens"]` + `.anjos.feita`), 11 viagens SP → RJ → MG → SC, link `#viagens/<slug>`. Cada painel: tag UF · tipo, descrição, ficha `.feita-ficha` (Dificuldade / Dias de viagem / Distância — vários "a confirmar") e botão `[data-interesse]`. Abas genéricas: `rotaGroups` em `js/app.js` (um grupo por `.rota-tabs[data-hash]`).
- Formulário de interesse: `<dialog id="interesse">` (nome, telefone, e-mail, nascimento, cidade/UF, sexo opcional, consentimento LGPD obrigatório, honeypot `_honey`, comentário opcional) → POST FormData (sem preflight CORS) para `formsubmit.co/ajax/contato@letsgoexpedition.com.br`, aviso após 4s, timeout 25s; falha → link mailto com os dados. FormSubmit é lento (resposta de 0,4–4s medida em 2026-12-06). 1º envio exige ativação no e-mail. Qualquer elemento `[data-interesse="Assunto"]` (opcional `data-lead`) abre o formulário; todos os CTAs de venda usam ele, exceto "Quero divulgar" (parceria, mailto) e o e-mail do Contato.
- (histórico) A lista anterior `.feitas` usava botões numerados `[data-play][data-title]` que tocam no player principal (`data-title` é usado como título quando o vídeo não está em `js/data.js`).
- Fotos grandes reduzidas para no máx. 1600px, JPEG q75 (~140–570 KB). Padrão para fotos novas. `img/estrada.jpg` é HEIC com extensão .jpg (não usada; converter antes de usar).

**Not started / backlog**

- Liberar "Read and write permissions" em Settings → Actions se o commit da Action falhar.

**Known issues**

- Atraso de até ~24h entre publicar no YouTube e aparecer no site (Action diária; rodar manualmente via workflow_dispatch se precisar antes).
- Abrindo `index.html` direto (file://) o fetch falha e o site usa o acervo fixo.
- Local é heurístico (rota "sai de X, com destino a Y" ou lista `PLACES`); vídeos antigos sem descrição no feed só mostram local/resumo se tiverem `place`/`summary` manual. Like não é possível no embed — botão abre o vídeo no YouTube.

_Keep bullets factual and small; link issues or PRs when useful._
- Faixa de venda `.cta-band` (amarela, abre o formulário com assunto por serviço) no fim de Experiências, Mídia, Grande Volta e Manual; Cicloviagem (`.ciclo-cta`) e Cangalha (`.cangalha-cta`, mailto corrigido) com textos de venda.
