const $ = (sel, root = document) => root.querySelector(sel)
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)]

const MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']
const formatDate = (iso) => {
  if (!iso) return 'No canal Let’s Go with me'
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number)
  return `${d} de ${MONTHS[m - 1]} de ${y}`
}
const escapeHtml = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

/* ---------------- Header / nav ---------------- */
const header = $('.site-header')
const waFab = $('#waFab')
const onScroll = () => {
  header.classList.toggle('is-solid', window.scrollY > 40)
  waFab?.classList.toggle('is-visible', window.scrollY > 500)
}
onScroll()
window.addEventListener('scroll', onScroll, { passive: true })

const navToggle = $('#navToggle')
const nav = $('#nav')
navToggle.addEventListener('click', () => {
  const open = navToggle.getAttribute('aria-expanded') === 'true'
  navToggle.setAttribute('aria-expanded', String(!open))
  navToggle.setAttribute('aria-label', open ? 'Abrir menu' : 'Fechar menu')
  header.classList.toggle('nav-open', !open)
})
$$('a', nav).forEach((a) =>
  a.addEventListener('click', () => {
    navToggle.setAttribute('aria-expanded', 'false')
    header.classList.remove('nav-open')
  }),
)

/* ---------------- Âncoras (#secao) ----------------
   Fotos com carregamento atrasado e os posts do Instagram mudam de altura durante a rolagem e
   empurram a seção de destino para baixo. Por isso a posição é recalculada a cada quadro por
   ~2,5s e a rolagem é corrigida se o destino mudar; qualquer gesto do usuário cancela a correção. */
const headerHeight = () => header.offsetHeight || 80
const setHeaderVar = () => document.documentElement.style.setProperty('--header-h', headerHeight() + 'px')
setHeaderVar()
window.addEventListener('resize', setHeaderVar)

let anchorFix = null
const userScrollEvents = ['wheel', 'touchstart', 'keydown', 'mousedown']
function cancelAnchorFix() {
  if (!anchorFix) return
  cancelAnimationFrame(anchorFix.raf)
  userScrollEvents.forEach((ev) => window.removeEventListener(ev, cancelAnchorFix))
  anchorFix = null
}

function scrollToSection(el) {
  cancelAnchorFix()
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const want = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight
    if (el === header) return 0 // #topo: o cabeçalho é fixo
    return Math.min(max, Math.max(0, el.getBoundingClientRect().top + window.scrollY - headerHeight()))
  }
  let last = want()
  window.scrollTo({ top: last, behavior: reduce ? 'instant' : 'smooth' })
  const started = performance.now()
  const tick = () => {
    const elapsed = performance.now() - started
    const target = want()
    if (Math.abs(target - last) > 2) {
      last = target
      window.scrollTo({ top: target, behavior: reduce || elapsed > 900 ? 'instant' : 'smooth' })
    } else if (elapsed > 1200 && Math.abs(window.scrollY - target) > 2) {
      window.scrollTo({ top: target, behavior: 'instant' })
    }
    if (elapsed < 2500) anchorFix.raf = requestAnimationFrame(tick)
    else cancelAnchorFix()
  }
  anchorFix = { raf: requestAnimationFrame(tick) }
  userScrollEvents.forEach((ev) => window.addEventListener(ev, cancelAnchorFix, { passive: true }))
}

// Fase de bolha: handlers específicos (filtros, player) que chamam preventDefault têm prioridade
document.addEventListener('click', (e) => {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
  const a = e.target.closest('a[href^="#"]')
  if (!a || a.classList.contains('skip')) return
  const id = a.getAttribute('href').slice(1)
  if (!id || id.includes('/')) return
  const el = document.getElementById(id)
  if (!el) return
  e.preventDefault()
  if (location.hash !== '#' + id) history.pushState(null, '', '#' + id)
  scrollToSection(el)
})

/* ---------------- Reveal on scroll ---------------- */
const io = new IntersectionObserver(
  (entries) =>
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('is-in')
        io.unobserve(e.target)
      }
    }),
  { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
)
$$('.reveal').forEach((el, i) => {
  el.style.setProperty('--d', `${(i % 4) * 70}ms`)
  io.observe(el)
})

/* ---------------- YouTube ---------------- */
let videos = [...VIDEOS]
let activeFilter = 'todos'
let current = videos[0]

const player = $('#player')
const playerTitle = $('#playerTitle')
const playerDate = $('#playerDate')
const playerPlace = $('#playerPlace')
const playerSummary = $('#playerSummary')
const playerLike = $('#playerLike')
const playerShare = $('#playerShare')
const playlist = $('#playlist')
const chips = $('#chips')
const sync = $('#ytSync')

const thumb = (id, q = 'mqdefault') => `https://i.ytimg.com/vi/${id}/${q}.jpg`

function renderFacade(video) {
  player.innerHTML = `
    <button class="player-facade" aria-label="Reproduzir: ${escapeHtml(video.title)}">
      <img src="${thumb(video.id, 'maxresdefault')}" alt="" onerror="this.onerror=null;this.src='${thumb(video.id, 'hqdefault')}'" />
      <span class="play-btn" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor"/></svg></span>
    </button>`
  $('.player-facade', player).addEventListener('click', () => playInline(video))
}

function playInline(video) {
  player.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0&modestbranding=1"
    title="${escapeHtml(video.title)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
    referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`
}

const watchUrl = (id) => `https://www.youtube.com/watch?v=${id}`

// Resumo = parágrafos da descrição antes do texto padrão do canal (apoio, links, parceiros)
const BOILERPLATE = /^\s*(seja membro|quer ajudar|d[eê] seu apoio|acesse|voc[eê] pode tamb[eé]m|parceiros|obrigado!|https?:\/\/)/i
function summarize(desc = '') {
  const keep = []
  for (const p of desc.split(/\n\s*\n/)) {
    if (BOILERPLATE.test(p)) break
    keep.push(p)
  }
  let s = keep.join(' ').replace(/https?:\/\/\S+/g, '').replace(/\s+/g, ' ').trim()
  if (s.length > 320) s = s.slice(0, 320).replace(/[\s,.;:!]+\S*$/, '') + '…'
  return s
}

// Local = rota "sai de X, com destino a Y" ou o primeiro lugar conhecido (PLACES) no título/descrição
const tidyPlace = (s) => s.replace(/\s+em\s+/i, ', ').trim()
function placeOf(v) {
  if (v.place) return v.place
  const text = `${v.title} ${v.description || ''}`
  const route = text.match(/\bsa[ií]u? (?:do bairro |da cidade )?(?:de|da|do) (.+?),? com destino (?:a|ao|à) (.+?)(?=,|\.|\n| passando)/i)
  if (route) return `${tidyPlace(route[1])} → ${tidyPlace(route[2])}`
  return PLACES.find((p) => p.re.test(text))?.label || ''
}

function renderMeta(video) {
  const place = placeOf(video)
  playerPlace.hidden = !place
  playerPlace.lastElementChild.textContent = place
  const summary = video.summary || summarize(video.description)
  playerSummary.hidden = !summary
  playerSummary.innerHTML = summary
    ? `${escapeHtml(summary)} <a href="${watchUrl(video.id)}" target="_blank" rel="noopener">Ler mais no YouTube →</a>`
    : ''
  playerLike.href = watchUrl(video.id)
}

// Rola até o player (descontando o header fixo) quando ele não estiver visível
function scrollToPlayer() {
  const headerH = $('.site-header')?.offsetHeight || 80
  const rect = player.getBoundingClientRect()
  if (rect.top >= headerH && rect.bottom <= window.innerHeight) return
  const label = $('#midia .yt .panel-label')
  window.scrollTo({ top: label.getBoundingClientRect().top + window.scrollY - headerH - 12, behavior: 'smooth' })
}

playerShare.addEventListener('click', async () => {
  const data = { title: current.title, url: watchUrl(current.id) }
  const label = $('span', playerShare)
  try {
    if (navigator.share) return await navigator.share(data)
    await navigator.clipboard.writeText(data.url)
    label.textContent = 'Link copiado!'
  } catch (e) {
    if (e?.name === 'AbortError') return
    window.open(data.url, '_blank', 'noopener')
  }
  setTimeout(() => (label.textContent = 'Compartilhar'), 2000)
})

function selectVideo(video, { autoplay = false } = {}) {
  current = video
  playerTitle.textContent = video.title
  playerDate.textContent = formatDate(video.date)
  renderMeta(video)
  autoplay ? playInline(video) : renderFacade(video)
  $$('.playlist button').forEach((b) => b.setAttribute('aria-current', String(b.dataset.id === video.id)))
}

function renderChips() {
  chips.innerHTML = FILTERS.map(
    (f) => `<button role="tab" data-filter="${f.id}" aria-selected="${f.id === activeFilter}">${f.label}</button>`,
  ).join('')
}

function renderPlaylist() {
  const list = activeFilter === 'todos' ? videos : videos.filter((v) => v.tags.includes(activeFilter))
  if (!list.length) {
    playlist.innerHTML = `<li class="playlist-empty">Nenhum vídeo nesta categoria ainda. <a href="https://www.youtube.com/@letsgowithme/videos" target="_blank" rel="noopener">Veja o canal completo →</a></li>`
    return
  }
  playlist.innerHTML = list
    .map(
      (v) => `<li><button data-id="${v.id}" aria-current="${v.id === current.id}">
        <span class="pl-thumb"><img src="${thumb(v.id)}" alt="" loading="lazy" width="320" height="180" />${v.isNew ? '<em>novo</em>' : ''}</span>
        <span class="pl-text"><strong>${escapeHtml(v.title)}</strong><small>${formatDate(v.date)}</small></span>
      </button></li>`,
    )
    .join('')
}

function setFilter(id) {
  activeFilter = id
  renderChips()
  renderPlaylist()
  playlist.scrollTo({ top: 0, left: 0, behavior: 'smooth' })
}

chips.addEventListener('click', (e) => {
  const b = e.target.closest('button[data-filter]')
  if (b) setFilter(b.dataset.filter)
})
playlist.addEventListener('click', (e) => {
  const b = e.target.closest('button[data-id]')
  if (!b) return
  const v = videos.find((x) => x.id === b.dataset.id)
  if (!v) return
  selectVideo(v, { autoplay: true })
  scrollToPlayer()
})

// Experience cards -> filter the playlist
$$('.xp-card[data-filter]').forEach((card) =>
  card.addEventListener('click', () => {
    setFilter(card.dataset.filter)
    scrollToSection($('#midia'))
  }),
)

// Any [data-play] button elsewhere on the page plays in the main player
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-play]')
  if (!b) return
  const v = videos.find((x) => x.id === b.dataset.play) || { id: b.dataset.play, title: b.dataset.title || b.textContent.trim(), tags: [] }
  selectVideo(v, { autoplay: true })
  scrollToPlayer()
})

/* ---------------- Abas de rotas (Cicloviagem e Viagens realizadas) ---------------- */
// Cada .rota-tabs[data-hash] é um grupo independente; link direto: #<data-hash>/<slug>
const rotaSlug = (tab) => tab.dataset.slug || tab.id.replace('tab-', '')
const rotaGroups = $$('.rota-tabs[data-hash]').map((list) => {
  const tabs = [...list.querySelectorAll('[role="tab"]')]
  const hash = list.dataset.hash
  const show = (tab, { focus = false, updateHash = false } = {}) => {
    tabs.forEach((t) => {
      const on = t === tab
      t.setAttribute('aria-selected', String(on))
      t.tabIndex = on ? 0 : -1
      $('#' + t.getAttribute('aria-controls')).hidden = !on
    })
    if (focus) tab.focus()
    tab.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    if (updateHash) history.replaceState(null, '', `#${hash}/${rotaSlug(tab)}`)
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => show(tab, { updateHash: true }))
    tab.addEventListener('keydown', (e) => {
      const k = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key]
      if (k === undefined) return
      e.preventDefault()
      show(tabs[(k + tabs.length) % tabs.length], { focus: true, updateHash: true })
    })
  })
  return { hash, tabs, show }
})
const rotaFromHash = () => {
  const m = location.hash.match(/^#([\w-]+)\/([\w-]+)/)
  if (!m) return
  const g = rotaGroups.find((x) => x.hash === m[1])
  const tab = g && g.tabs.find((t) => rotaSlug(t) === m[2])
  if (!tab) return
  g.show(tab)
  scrollToSection($('#' + g.hash))
}
rotaFromHash()
window.addEventListener('hashchange', rotaFromHash)

const cleanTitle = (t) =>
  t
    .replace(/#[\p{L}\p{N}_]+/gu, '')
    .replace(/[\p{Extended_Pictographic}\u{FE0F}\u{1F3FB}-\u{1F3FF}]/gu, '')
    .replace(/\s{2,}/g, ' ')
    .trim()

async function syncLatest() {
  try {
    const res = await fetch('api/videos.json', { cache: 'no-cache', headers: { accept: 'application/json' } })
    if (!res.ok) throw new Error(String(res.status))
    const data = await res.json()
    const feed = data.videos || []
    const byId = new Map(videos.map((v) => [v.id, v]))
    // Vídeos do acervo ganham a data (se faltar) e a descrição do feed
    feed.forEach((f) => {
      const v = byId.get(f.id)
      if (!v) return
      if (!v.date) v.date = f.published
      if (!v.description) v.description = f.description
    })
    const fresh = feed
      .filter((v) => !byId.has(v.id))
      .map((v) => ({
        id: v.id,
        title: cleanTitle(v.title),
        date: v.published,
        description: v.description,
        isNew: true,
        tags: (() => {
          const tags = TAG_RULES.filter((r) => r.re.test(v.title + ' ' + v.description)).map((r) => r.tag)
          return tags.length ? tags : ['trilhas']
        })(),
      }))
    // Mais recente primeiro; vídeos sem data (acervo antigo) ficam no fim, na ordem original
    videos = [...fresh, ...videos].sort((a, b) => (b.date || '').localeCompare(a.date || ''))
    const playing = !!$('iframe', player)
    if (!playing) selectVideo(videos[0])
    else renderMeta(current)
    renderPlaylist()
    sync.dataset.state = 'ok'
    sync.querySelector('b').textContent = fresh.length ? `${fresh.length} novo${fresh.length > 1 ? 's' : ''}` : 'atualizado'
  } catch {
    sync.dataset.state = 'off'
    sync.querySelector('b').textContent = 'acervo'
  }
}

renderChips()
renderPlaylist()
selectVideo(current)
syncLatest()

/* ---------------- Instagram ---------------- */
const igTabs = $('#igTabs')
const igCard = $('#igCard')
const igEmbed = $('#igEmbed')
let igActive = INSTAGRAM_PROFILES[0].handle
let igScript = null
let igRender = 0

function loadInstagramScript() {
  if (igScript) return igScript
  igScript = new Promise((resolve, reject) => {
    const s = document.createElement('script')
    s.src = 'https://www.instagram.com/embed.js'
    s.async = true
    s.onload = () => resolve(window.instgrm)
    s.onerror = reject
    document.body.appendChild(s)
  })
  return igScript
}

const blockquote = (url) => `
  <blockquote class="instagram-media" data-instgrm-permalink="${url}?utm_source=ig_embed" data-instgrm-version="14">
    <a href="${url}" target="_blank" rel="noopener">Ver no Instagram</a>
  </blockquote>`

function renderInstagram() {
  const token = ++igRender
  const p = INSTAGRAM_PROFILES.find((x) => x.handle === igActive)
  const url = `https://www.instagram.com/${p.handle}/`

  igTabs.innerHTML = INSTAGRAM_PROFILES.map(
    (x) => `<button role="tab" data-handle="${x.handle}" aria-selected="${x.handle === igActive}">@${x.handle}</button>`,
  ).join('')

  igCard.innerHTML = `
    <div class="ig-avatar" aria-hidden="true">${p.name.replace(/[^A-Za-z]/g, '').slice(0, 2).toUpperCase()}</div>
    <div class="ig-card-text"><strong>${escapeHtml(p.name)}</strong><span>${escapeHtml(p.bio)}</span></div>
    <a class="btn btn-sun btn-sm" href="${url}" target="_blank" rel="noopener">Seguir</a>`

  const posts = INSTAGRAM_POSTS[p.handle] || []
  igEmbed.innerHTML = `
    <div class="ig-skeleton" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>
    ${blockquote(url)}
    ${posts.map(blockquote).join('')}`

  const fallback = () => {
    if (token !== igRender || igEmbed.querySelector('iframe')) return
    igEmbed.innerHTML = `
      <div class="ig-fallback">
        <p>O Instagram não carregou aqui — pode ser um bloqueador de conteúdo do navegador.</p>
        <a class="link-arrow" href="${url}" target="_blank" rel="noopener">Abrir @${p.handle} no Instagram <span aria-hidden="true">→</span></a>
      </div>`
  }

  loadInstagramScript()
    .then((ig) => {
      ig?.Embeds?.process()
      setTimeout(fallback, 9000)
    })
    .catch(fallback)

  // Hide the skeleton once Instagram swaps the blockquote for an iframe
  const mo = new MutationObserver(() => {
    if (igEmbed.querySelector('iframe')) {
      igEmbed.classList.add('is-loaded')
      mo.disconnect()
    }
  })
  igEmbed.classList.remove('is-loaded')
  mo.observe(igEmbed, { childList: true, subtree: true })
}

igTabs.addEventListener('click', (e) => {
  const b = e.target.closest('button[data-handle]')
  if (!b || b.dataset.handle === igActive) return
  igActive = b.dataset.handle
  renderInstagram()
})

// Load Instagram only when the media section approaches the viewport
const igIo = new IntersectionObserver(
  (entries) => {
    if (entries.some((e) => e.isIntersecting)) {
      renderInstagram()
      igIo.disconnect()
    }
  },
  { rootMargin: '400px 0px' },
)
igIo.observe($('.ig'))
igTabs.innerHTML = INSTAGRAM_PROFILES.map(
  (x, i) => `<button role="tab" data-handle="${x.handle}" aria-selected="${i === 0}">@${x.handle}</button>`,
).join('')

// Botões [data-ig] (Cangalha, Grande Volta) sobem até o Instagram do site já com o perfil escolhido.
// Ctrl/Cmd/Shift-clique e clique do meio continuam abrindo o Instagram normalmente.
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[data-ig]')
  if (!a || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
  if (!INSTAGRAM_PROFILES.some((x) => x.handle === a.dataset.ig)) return
  e.preventDefault()
  igIo.disconnect()
  igActive = a.dataset.ig
  renderInstagram()
  scrollToSection($('.ig'))
})

/* ---------------- Manual tabs ---------------- */
const tabs = $$('.manual-tabs [role="tab"]')
function activateTab(tab) {
  tabs.forEach((t) => {
    const on = t === tab
    t.setAttribute('aria-selected', String(on))
    t.tabIndex = on ? 0 : -1
    $('#' + t.getAttribute('aria-controls')).hidden = !on
  })
}
tabs.forEach((t, i) => {
  t.addEventListener('click', () => activateTab(t))
  t.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length]
    next.focus()
    activateTab(next)
  })
})

/* ---------------- Formulário de interesse (FormSubmit → e-mail) ---------------- */
// Site estático: o FormSubmit recebe o formulário e envia para o e-mail abaixo.
// No 1º envio o FormSubmit manda um link de ativação para esse e-mail (clicar uma vez).
const INTERESSE_EMAIL = 'contato@letsgoexpedition.com.br'
const interesse = $('#interesse')
const interesseForm = $('#interesseForm')
const interesseStatus = $('#interesseStatus')

const setStatus = (html, kind = '') => {
  interesseStatus.innerHTML = html
  interesseStatus.dataset.kind = kind
}

document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-interesse]')
  if (!b) return
  e.preventDefault()
  const assunto = b.dataset.interesse
  const lead =
    b.dataset.lead ||
    (b.closest('.feita')
      ? 'Deixe seus dados e eu te aviso das próximas datas e detalhes dessa viagem.'
      : 'Deixe seus dados e eu entro em contato para conversarmos.')
  interesseForm.reset()
  interesseForm.elements.assunto.value = assunto
  $('#interesseTitulo').textContent = assunto
  $('#interesseLead').textContent = lead
  setStatus('')
  interesse.showModal()
})
interesse.addEventListener('click', (e) => {
  // Fecha no botão "×"/Cancelar ou clicando fora da caixa
  if (e.target.closest('[data-fechar]') || e.target === interesse) interesse.close()
})

interesseForm.addEventListener('submit', async (e) => {
  e.preventDefault()
  const f = interesseForm
  if (!f.checkValidity()) {
    f.reportValidity()
    return
  }
  const d = Object.fromEntries(new FormData(f))
  if (d._honey) return // robô
  const nascimento = d.nascimento ? d.nascimento.split('-').reverse().join('/') : ''
  const payload = {
    _subject: `Interesse: ${d.assunto} — ${d.nome}`,
    _template: 'table',
    _captcha: 'false',
    _replyto: d.email,
    Assunto: d.assunto,
    'Nome completo': d.nome,
    Telefone: d.telefone,
    'E-mail': d.email,
    'Data de nascimento': nascimento,
    'Cidade / Estado': d.cidade,
    Sexo: d.sexo || 'Não informado',
    'Consentimento LGPD': 'Sim — autorizou o contato sobre este assunto',
  }
  const comentario = (d.comentario || '').trim()
  if (comentario) payload['Comentário'] = comentario
  const btn = f.querySelector('[type="submit"]')
  btn.disabled = true
  try {
    await enviarFormSubmit(payload, setStatus)
    setStatus(`<strong>Recebido, ${escapeHtml(d.nome.split(' ')[0])}!</strong> Em breve entro em contato sobre ${escapeHtml(d.assunto)}. 🤙`, 'ok')
    f.reset()
  } catch {
    setStatus(`Não consegui enviar agora. <a href="${mailtoDe(payload)}">Enviar pelo seu e-mail →</a>`, 'erro')
  } finally {
    btn.disabled = false
  }
})

// Envia um payload ao FormSubmit (lança erro se falhar). Usado pelo interesse e pela loja.
async function enviarFormSubmit(payload, status) {
  status('Enviando…')
  // FormSubmit às vezes demora: avisa após 4s e desiste após 25s (cai no mailto)
  const aviso = setTimeout(() => status('Enviando… o servidor está um pouco lento, só mais alguns segundos.'), 4000)
  const ctrl = new AbortController()
  const limite = setTimeout(() => ctrl.abort(), 25000)
  try {
    // FormData (multipart) é "simple request": evita o preflight CORS (OPTIONS), que custa ~1–2s
    const fd = new FormData()
    for (const [k, v] of Object.entries(payload)) fd.append(k, v)
    const res = await fetch(`https://formsubmit.co/ajax/${INTERESSE_EMAIL}`, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: fd,
      signal: ctrl.signal,
    })
    const out = await res.json().catch(() => ({}))
    if (!res.ok || String(out.success) !== 'true') throw new Error(out.message || res.status)
  } finally {
    clearTimeout(aviso)
    clearTimeout(limite)
  }
}
// Plano B quando o FormSubmit falha: abre o e-mail do visitante já preenchido
function mailtoDe(payload) {
  const body = Object.entries(payload)
    .filter(([k]) => !k.startsWith('_'))
    .map(([k, v]) => `${k}: ${v}`)
    .join('\n')
  return `mailto:${INTERESSE_EMAIL}?subject=${encodeURIComponent(payload._subject)}&body=${encodeURIComponent(body)}`
}

/* ---------------- Loja (catálogo em js/data.js → PRODUTOS; pedido por e-mail) ---------------- */
// Sem pagamento no site: o pedido vai por e-mail (FormSubmit) com cópia ao comprador (_autoresponse);
// depois a Let's Go revisa, combina o frete e envia os dados do PIX.
const BRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
const SACOLA_KEY = 'letsgo-sacola'
const MAX_QTD = 20
const lojaGrid = $('#lojaGrid')
const sacolaDlg = $('#sacola')
const pedidoForm = $('#pedidoForm')
const pedidoStatus = $('#pedidoStatus')
const setPedidoStatus = (html, kind = '') => {
  pedidoStatus.innerHTML = html
  pedidoStatus.dataset.kind = kind
}
const limitaQtd = (n) => Math.min(MAX_QTD, Math.max(1, Math.round(Number(n)) || 1))
const acharItem = (pid, mid) => {
  const p = PRODUTOS.find((x) => x.id === pid)
  const m = p?.modelos.find((x) => x.id === mid)
  return p && m ? { p, m } : null
}
const modeloAtivo = (p, m) => p.disponivel !== false && m.disponivel !== false
const vendavel = (p, m, t, e, c) =>
  modeloAtivo(p, m) &&
  m.tamanhos.includes(t) &&
  !(m.esgotados || []).includes(t) &&
  (!p.estampas || p.estampas.some((x) => x.id === e)) &&
  (!m.cores || m.cores.some((x) => x.nome === c))
const estampaDe = (p, e) => p.estampas?.find((x) => x.id === e)
const fotoDe = (p, e, m, c) => m?.cores?.find((x) => x.nome === c)?.imagem || estampaDe(p, e)?.imagem || p.imagem
// "Masculina · Estampa 2 · Preto · Tam. M"
const descreveItem = (p, m, i) =>
  [p.modelos.length > 1 && m.nome, estampaDe(p, i.e) && `Estampa ${estampaDe(p, i.e).nome}`, i.c, `Tam. ${i.t}`].filter(Boolean).join(' · ')

// Sacola salva no navegador; descarta itens que saíram do catálogo ou ficaram indisponíveis
let sacola = []
try {
  sacola = JSON.parse(localStorage.getItem(SACOLA_KEY)) || []
} catch {}
sacola = Array.isArray(sacola)
  ? sacola.filter((i) => {
      const r = acharItem(i.p, i.m)
      return r && vendavel(r.p, r.m, i.t, i.e, i.c) && i.q > 0
    })
  : []
const qtdSacola = () => sacola.reduce((s, i) => s + i.q, 0)
function atualizarContador() {
  const n = qtdSacola()
  $$('[data-sacola-qtd]').forEach((el) => (el.textContent = n))
  $('#sacolaFab').hidden = n === 0
}
function salvarSacola() {
  try {
    localStorage.setItem(SACOLA_KEY, JSON.stringify(sacola))
  } catch {}
  atualizarContador()
}

function cardProduto(p) {
  const on = p.disponivel !== false
  const modelos = p.modelos
    .map(
      (m, i) => `<label class="chip"><input type="radio" name="${p.id}-modelo" value="${m.id}"${i === 0 ? ' checked' : ''}${on ? '' : ' disabled'} />
        <span>${escapeHtml(m.nome)} · ${BRL.format(m.preco)}${m.disponivel === false ? ' <small>(indisponível)</small>' : ''}</span></label>`,
    )
    .join('')
  const estampas = p.estampas
    ? `<fieldset class="produto-op"><legend>Estampa</legend><div class="chips">${p.estampas
        .map((x, i) => `<label class="chip"><input type="radio" name="${p.id}-estampa" value="${x.id}"${i === 0 ? ' checked' : ''}${on ? '' : ' disabled'} /><span>${escapeHtml(x.nome)}</span></label>`)
        .join('')}</div></fieldset>`
    : ''
  const tags = [p.categoria && `<span>${escapeHtml(p.categoria)}</span>`, p.sobEncomenda && '<span>Sob encomenda</span>', !on && '<span class="off">Indisponível</span>']
    .filter(Boolean)
    .join('')
  return `<article class="produto${on ? '' : ' is-off'}" id="produto-${p.id}" data-produto="${p.id}">
    <a class="produto-foto" href="${p.imagem.src}" target="_blank" rel="noopener" aria-label="Ver foto ampliada: ${escapeHtml(p.nome)}">
      <img src="${p.imagem.src}" alt="${escapeHtml(p.imagem.alt)}" width="${p.imagem.w}" height="${p.imagem.h}" loading="lazy" data-foto />
    </a>
    <div class="produto-info">
      <p class="produto-tags">${tags}</p>
      <h3>${escapeHtml(p.nome)}</h3>
      <p class="produto-preco" data-preco></p>
      <p class="produto-desc">${escapeHtml(p.descricao).replace(/&lt;(\/?)strong&gt;/g, '<$1strong>')}</p>
      ${p.link ? `<p><a class="produto-link" href="${p.link.href}">${escapeHtml(p.link.texto)}</a></p>` : ''}
      ${p.aviso ? `<p class="produto-aviso">${escapeHtml(p.aviso)}</p>` : ''}
      ${estampas}
      <fieldset class="produto-op"><legend>Modelo</legend><div class="chips">${modelos}</div></fieldset>
      <fieldset class="produto-op" data-cores-wrap hidden><legend>Cor: <span data-cor-nome>escolha</span></legend><div class="chips chips-cor" data-cores></div></fieldset>
      <fieldset class="produto-op"><legend>Tamanho</legend><div class="chips" data-tamanhos></div></fieldset>
      <div class="produto-op">
        <span class="produto-op-rotulo">Quantidade</span>
        <div class="stepper">
          <button type="button" data-passo="-1" aria-label="Diminuir quantidade">−</button>
          <input type="number" min="1" max="${MAX_QTD}" value="1" inputmode="numeric" aria-label="Quantidade" data-qtd />
          <button type="button" data-passo="1" aria-label="Aumentar quantidade">+</button>
        </div>
      </div>
      <p class="produto-prazo" data-prazo></p>
      <div class="produto-acao" data-acao></div>
      <p class="produto-msg" data-msg role="status" aria-live="polite"></p>
      <details class="produto-medidas" data-medidas></details>
    </div>
  </article>`
}

function initProduto(card) {
  const p = PRODUTOS.find((x) => x.id === card.dataset.produto)
  const el = (sel) => card.querySelector(sel)
  const modelo = () => p.modelos.find((m) => m.id === el(`input[name="${p.id}-modelo"]:checked`)?.value) || p.modelos[0]
  const tamanho = () => el(`input[name="${p.id}-tam"]:checked`)?.value
  const estampa = () => el(`input[name="${p.id}-estampa"]:checked`)?.value
  const cor = () => el(`input[name="${p.id}-cor"]:checked`)?.value
  function trocaFoto() {
    const f = fotoDe(p, estampa(), modelo(), cor())
    const img = el('[data-foto]')
    Object.assign(img, { src: f.src, alt: f.alt, width: f.w, height: f.h })
    el('.produto-foto').href = f.src
  }
  const msg = (html = '', kind = '') => {
    el('[data-msg]').innerHTML = html
    el('[data-msg]').dataset.kind = kind
  }

  function atualizar() {
    const m = modelo()
    const on = modeloAtivo(p, m)
    const esg = m.esgotados || []
    const atual = tamanho()
    el('[data-preco]').textContent = BRL.format(m.preco)
    const corAtual = cor()
    const coresWrap = el('[data-cores-wrap]')
    coresWrap.hidden = !m.cores
    if (m.cores) {
      el('[data-cores]').innerHTML = m.cores
        .map(
          (c) => `<label class="swatch" title="${escapeHtml(c.nome)}"><input type="radio" name="${p.id}-cor" value="${escapeHtml(c.nome)}"${c.nome === corAtual ? ' checked' : ''}${on ? '' : ' disabled'} />
            <span style="--cor:${c.hex}"><span class="sr-only">${escapeHtml(c.nome)}</span></span></label>`,
        )
        .join('')
      el('[data-cor-nome]').textContent = m.cores.some((c) => c.nome === corAtual) ? corAtual : 'escolha'
    }
    el('[data-tamanhos]').innerHTML = m.tamanhos
      .map((t) => {
        const fora = esg.includes(t)
        return `<label class="chip chip-tam${fora ? ' is-esgotado' : ''}"><input type="radio" name="${p.id}-tam" value="${t}"${fora || !on ? ' disabled' : ''}${t === atual && !fora ? ' checked' : ''} />
          <span>${t}${fora ? '<small class="sr-only"> (esgotado)</small>' : ''}</span></label>`
      })
      .join('')
    $$('[data-passo], [data-qtd]', card).forEach((c) => (c.disabled = !on))
    el('[data-prazo]').textContent = p.sobEncomenda ? `Sob encomenda · prazo de produção: ${m.prazo || 'informado na confirmação do pedido'}` : m.prazo ? `Prazo: ${m.prazo}` : ''
    const assunto = escapeHtml(`Loja: ${p.nome}${p.modelos.length > 1 ? ` (${m.nome})` : ''}`)
    el('[data-acao]').innerHTML = on
      ? '<button class="btn btn-terra" type="button" data-adicionar>Adicionar à sacola</button>'
      : `<button class="btn btn-outline-ink" type="button" data-interesse="${assunto}" data-lead="Este item está indisponível no momento. Deixe seus dados e eu te aviso quando chegar.">Avise-me quando chegar →</button>`
    const tabela = el('[data-medidas]')
    tabela.hidden = !m.medidas
    if (m.medidas)
      tabela.innerHTML = `<summary>Tabela de medidas · ${escapeHtml(m.nome)}</summary>
        <div class="tabela-wrap"><table>
          <thead><tr><th scope="col">Medida (cm)</th>${m.tamanhos.map((t) => `<th scope="col">${t}</th>`).join('')}</tr></thead>
          <tbody>${m.medidas.map(([nome, vals]) => `<tr><th scope="row">${escapeHtml(nome)}</th>${vals.map((v) => `<td>${v}</td>`).join('')}</tr>`).join('')}</tbody>
        </table></div>
        <p class="tabela-obs">${escapeHtml(p.medidasObs || 'As medidas podem variar até 0,5 cm, para mais ou para menos, por causa do fechamento manual das peças.')}</p>`
  }

  function adicionar() {
    const m = modelo()
    const t = tamanho()
    if (!t) {
      msg('Escolha o tamanho.', 'erro')
      el(`input[name="${p.id}-tam"]:not(:disabled)`)?.focus()
      return
    }
    const c = cor()
    if (m.cores && !c) {
      msg('Escolha a cor.', 'erro')
      el(`input[name="${p.id}-cor"]:not(:disabled)`)?.focus()
      return
    }
    const e = estampa()
    const qtd = el('[data-qtd]')
    const q = limitaQtd(qtd.value)
    const item = sacola.find((i) => i.p === p.id && i.m === m.id && i.t === t && i.e === e && i.c === c)
    if (item) item.q = limitaQtd(item.q + q)
    else sacola.push({ p: p.id, m: m.id, t, q, e, c })
    salvarSacola()
    qtd.value = 1
    msg(`Adicionado: ${q} × ${escapeHtml(descreveItem(p, m, { t, e, c }))}. <button type="button" class="link" data-abrir-sacola>Ver sacola →</button>`, 'ok')
  }

  card.addEventListener('change', (e) => {
    if (e.target.name === `${p.id}-modelo` || e.target.name === `${p.id}-estampa`) msg()
    if (e.target.name === `${p.id}-modelo`) {
      atualizar()
      trocaFoto()
    }
    if (e.target.name === `${p.id}-estampa`) trocaFoto()
    if (e.target.name === `${p.id}-cor`) {
      el('[data-cor-nome]').textContent = e.target.value
      trocaFoto()
      msg()
    }
    if (e.target.matches('[data-qtd]')) e.target.value = limitaQtd(e.target.value)
    if (e.target.name === `${p.id}-tam`) msg()
  })
  card.addEventListener('click', (e) => {
    const passo = e.target.closest('[data-passo]')
    if (passo) {
      const qtd = el('[data-qtd]')
      qtd.value = limitaQtd(Number(qtd.value) + Number(passo.dataset.passo))
    }
    if (e.target.closest('[data-adicionar]')) adicionar()
  })
  atualizar()
  if (p.estampas) trocaFoto()
}

function renderSacola() {
  const box = $('#sacolaItens')
  const vazia = sacola.length === 0
  $('#sacolaCheckout').hidden = vazia
  $('#pedidoEnviar').hidden = vazia
  if (vazia) {
    box.innerHTML = '<p class="sacola-vazia">Sua sacola está vazia.</p>'
    return
  }
  let total = 0
  const itens = sacola
    .map((i, idx) => {
      const { p, m } = acharItem(i.p, i.m)
      const sub = m.preco * i.q
      total += sub
      return `<li>
        <img src="${fotoDe(p, i.e).src}" alt="" width="${fotoDe(p, i.e).w}" height="${fotoDe(p, i.e).h}" loading="lazy" />
        <div class="sacola-item-info"><b>${escapeHtml(p.nome)}</b><span>${escapeHtml(descreveItem(p, m, i))} · ${BRL.format(m.preco)}</span></div>
        <div class="stepper stepper-sm">
          <button type="button" data-item="${idx}" data-item-passo="-1" aria-label="Diminuir quantidade">−</button>
          <output aria-label="Quantidade">${i.q}</output>
          <button type="button" data-item="${idx}" data-item-passo="1" aria-label="Aumentar quantidade">+</button>
        </div>
        <b class="sacola-item-sub">${BRL.format(sub)}</b>
        <button type="button" class="sacola-remover" data-item="${idx}" data-item-remover aria-label="Remover ${escapeHtml(p.nome)}, ${escapeHtml(descreveItem(p, m, i))}">×</button>
      </li>`
    })
    .join('')
  box.innerHTML = `<ul class="sacola-lista">${itens}</ul>
    <p class="sacola-total"><span>Total dos produtos</span><b>${BRL.format(total)}</b></p>
    <p class="sacola-frete">+ frete a combinar por e-mail · pagamento via PIX após a confirmação do pedido.</p>`
}

document.addEventListener('click', (e) => {
  if (!e.target.closest('[data-abrir-sacola]')) return
  setPedidoStatus('')
  renderSacola()
  if (!sacolaDlg.open) sacolaDlg.showModal()
})
sacolaDlg.addEventListener('click', (e) => {
  if (e.target.closest('[data-fechar]') || e.target === sacolaDlg) return sacolaDlg.close()
  const b = e.target.closest('[data-item]')
  if (!b) return
  const item = sacola[Number(b.dataset.item)]
  if (!item) return
  if (b.hasAttribute('data-item-remover')) sacola.splice(Number(b.dataset.item), 1)
  else {
    item.q += Number(b.dataset.itemPasso)
    if (item.q < 1) sacola.splice(Number(b.dataset.item), 1)
    else item.q = limitaQtd(item.q)
  }
  salvarSacola()
  renderSacola()
})

pedidoForm.addEventListener('submit', async (e) => {
  e.preventDefault()
  const f = pedidoForm
  if (!sacola.length) return
  if (!f.checkValidity()) {
    f.reportValidity()
    return
  }
  const d = Object.fromEntries(new FormData(f))
  if (d._honey) return // robô
  const hoje = new Date()
  const num = `LG-${hoje.getFullYear()}${String(hoje.getMonth() + 1).padStart(2, '0')}${String(hoje.getDate()).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`
  let total = 0
  const linhas = sacola.map((i) => {
    const { p, m } = acharItem(i.p, i.m)
    total += m.preco * i.q
    return `${p.nome} — ${descreveItem(p, m, i).replaceAll(' · ', ' — ')} — ${i.q} × ${BRL.format(m.preco)} = ${BRL.format(m.preco * i.q)}`
  })
  const primeiroNome = d.nome.trim().split(' ')[0]
  const payload = {
    _subject: `Pedido ${num} — ${d.nome} — ${BRL.format(total)}`,
    _template: 'table',
    _captcha: 'false',
    _replyto: d.email,
    // Cópia ao comprador (FormSubmit envia para o campo "email")
    _autoresponse: [
      `Olá, ${primeiroNome}! Recebi seu pedido ${num} na Loja Let's Go.`,
      '',
      ...linhas.map((l) => `• ${l}`),
      '',
      `Total dos produtos: ${BRL.format(total)}`,
      'Frete: a combinar por e-mail',
      '',
      'Vou revisar o pedido, confirmar o prazo de produção e o frete e te enviar por e-mail os dados para pagamento via PIX. Qualquer dúvida, é só responder este e-mail.',
      '',
      "Let's Go! 🤙",
    ].join('\n'),
    Pedido: num,
  }
  linhas.forEach((l, i) => (payload[`Item ${i + 1}`] = l))
  Object.assign(payload, {
    'Total dos produtos': BRL.format(total),
    Frete: 'A combinar por e-mail',
    Pagamento: 'PIX — enviar os dados após revisar o pedido',
    'Nome completo': d.nome,
    email: d.email,
    Telefone: d.telefone,
    CEP: d.cep,
    Endereço: d.endereco,
    Bairro: d.bairro,
    'Cidade / Estado': d.cidade,
  })
  const obs = (d.observacao || '').trim()
  if (obs) payload['Observação'] = obs
  payload['Consentimento LGPD'] = 'Sim — autorizou o uso dos dados para processar o pedido'

  const btn = $('#pedidoEnviar')
  btn.disabled = true
  try {
    await enviarFormSubmit(payload, setPedidoStatus)
    sacola = []
    salvarSacola()
    f.reset()
    renderSacola()
    setPedidoStatus(
      `<strong>Pedido ${num} enviado, ${escapeHtml(primeiroNome)}!</strong> Mandei uma cópia para ${escapeHtml(d.email)}. Vou revisar e te envio por e-mail o frete e os dados do PIX. 🤙`,
      'ok',
    )
  } catch {
    setPedidoStatus(`Não consegui enviar agora. <a href="${mailtoDe(payload)}">Enviar o pedido pelo seu e-mail →</a>`, 'erro')
  } finally {
    btn.disabled = false
  }
})

if (lojaGrid) {
  lojaGrid.innerHTML = PRODUTOS.map(cardProduto).join('')
  $$('.produto', lojaGrid).forEach(initProduto)
  // Link direto para um produto (ex.: #produto-camisa-cangalha): o card só existe depois do render
  const alvo = location.hash.startsWith('#produto-') && document.getElementById(location.hash.slice(1))
  if (alvo) scrollToSection(alvo)
}
atualizarContador()

$('#ano').textContent = new Date().getFullYear()
