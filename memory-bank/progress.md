# Progress

**What works**

- Player com playlist filtrável, acervo em `js/data.js`, vídeos novos via `api/videos.json`.
- Clique em vídeo da Cicloviagem toca no player principal e rola até ele.
- Player mostra local (`placeOf()` + `PLACES` em `js/data.js`), data, resumo da descrição (`summarize()`) e botões Inscrever-se / Compartilhar + bloco de destaque `.player-like` com botão "Curtir no YouTube" (amarelo, pulsando) e texto de incentivo; clique na playlist rola até o player (`scrollToPlayer()`).
- Cicloviagem em abas: uma rota visível por vez; setas ← → navegam; `showRota()` em `js/app.js`.
- Grupo do WhatsApp "Let's Go Expedition": botão flutuante `.wa-fab` (aparece após rolar 500px, `onScroll` em `js/app.js`) + card `.socials-wa` no Contato (só contorno verde).
- Contato: e-mail como botão de linha inteira (`.contato-mail`); linktr.ee removido. Seção `#apoie` (Apoia.se + membros do YouTube) no fim da página.
- Links do menu (#secao) usam `scrollToSection()` em `js/app.js`, que corrige a rolagem por ~2,5s se o layout mudar (fotos lazy/Instagram). `--header-h` define o `scroll-padding-top`. Toda `<img loading="lazy">` deve ter `width`/`height`.

**Not started / backlog**

- Liberar "Read and write permissions" em Settings → Actions se o commit da Action falhar.

**Known issues**

- Atraso de até ~24h entre publicar no YouTube e aparecer no site (Action diária; rodar manualmente via workflow_dispatch se precisar antes).
- Abrindo `index.html` direto (file://) o fetch falha e o site usa o acervo fixo.
- Local é heurístico (rota "sai de X, com destino a Y" ou lista `PLACES`); vídeos antigos sem descrição no feed só mostram local/resumo se tiverem `place`/`summary` manual. Like não é possível no embed — botão abre o vídeo no YouTube.

_Keep bullets factual and small; link issues or PRs when useful._
- Faixa de venda `.cta-band` (amarela, mailto com assunto por serviço) no fim de Experiências, Mídia, Grande Volta e Manual; Cicloviagem (`.ciclo-cta`) e Cangalha (`.cangalha-cta`, mailto corrigido) com textos de venda.
