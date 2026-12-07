# Active context

**Current focus**: Loja (`#loja`, 08) — catálogo em `js/data.js` (`PRODUTOS`), sacola + pedido por e-mail (2026-12-07).

**In progress**:

- [x] Merge de `cursor/cicloviagem-e48a` no `main` (PR #13, 2026-12-05)
- [ ] Preencher `#viagens`: agenda das próximas viagens (ainda não definida) e viagens já realizadas (usuário envia depois). Modelo de card `.viagem-card` está comentado no HTML.

**Ordem fixa (cards = menu = seções)**: 01 MTB & trilhas (#midia, filtro) · 02 Cicloviagem · 03 Viagens & Passeios · 04 Ciclo Cangalha · 05 A Grande Volta · 06 Eventos & bike parks (#midia, filtro) · 07 Manual da trilha · 08 Contato. Seções: 01 Experiências, 02 Mídia, 03 Cicloviagem, 04 Viagens, 05 Cangalha, 06 Grande Volta, 07 Manual, 08 Contato, 09 Apoie. Menu: item "Experiências & Eventos" → `#midia`. Inscrição/interesse é pelo formulário `#interesse` (`[data-interesse]`); mailto só em "Quero divulgar" e no Contato.

**Decisions (recent)**:

- GitHub Pages não roda backend → `scripts/update-videos.mjs` + `.github/workflows/update-videos.yml` (1x/dia, 10:17 UTC) gravam no `main`; GitHub Pages publica do `main` gravam `api/videos.json` a partir do feed RSS do canal (ID `UC3x5NZW-Wk-VoOEIWvzr7oQ`, sem chave de API).
- `syncLatest()` em `js/app.js` junta feed + acervo (`js/data.js`), ordena por data e seleciona o mais novo se nada estiver tocando.
- Botões `[data-play]` rolam até o rótulo "youtube.com/@letsgowithme" (descontando o header fixo).
- `netlify.toml` removido (hospedagem é GitHub Pages).

**Open questions**:

- Shorts entram no feed e podem virar o vídeo em destaque (sem filtro confiável sem API key).

_Update when the task or branch focus changes._
