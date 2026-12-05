# Active context

**Current focus**: Reordenação de Experiências/menu/seções + nova seção `#viagens` (Viagens & Passeios).

**In progress**:

- [ ] Merge de `cursor/cicloviagem-e48a` no `main` para a Action agendada começar a rodar
- [ ] Preencher `#viagens`: agenda das próximas viagens (ainda não definida) e viagens já realizadas (usuário envia depois). Modelo de card `.viagem-card` está comentado no HTML.

**Ordem fixa (cards = menu = seções)**: 01 MTB & trilhas (#midia, filtro) · 02 Cicloviagem · 03 Ciclo Cangalha · 04 A Grande Volta · 05 Eventos & bike parks (#midia, filtro) · 06 Manual da trilha · 07 Viagens & Passeios · 08 Contato (· 09 Apoie). Menu: item "Experiências & Eventos" → `#midia`. Inscrição em viagens é por e-mail (mailto com assunto).

**Decisions (recent)**:

- GitHub Pages não roda backend → `scripts/update-videos.mjs` + `.github/workflows/update-videos.yml` (1x/dia, 10:17 UTC) gravam no `main`; GitHub Pages publica do `main` gravam `api/videos.json` a partir do feed RSS do canal (ID `UC3x5NZW-Wk-VoOEIWvzr7oQ`, sem chave de API).
- `syncLatest()` em `js/app.js` junta feed + acervo (`js/data.js`), ordena por data e seleciona o mais novo se nada estiver tocando.
- Botões `[data-play]` rolam até o rótulo "youtube.com/@letsgowithme" (descontando o header fixo).
- `netlify.toml` removido (hospedagem é GitHub Pages).

**Open questions**:

- Shorts entram no feed e podem virar o vídeo em destaque (sem filtro confiável sem API key).

_Update when the task or branch focus changes._
