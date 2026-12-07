// Conteúdo editável do site — vídeos em destaque, filtros e perfis do Instagram.
// A lista abaixo é o acervo base; api/videos.json (gerado 1x por dia pela GitHub Action update-videos)
// acrescenta os lançamentos mais recentes do canal, e o player abre sempre no vídeo mais novo.

const CHANNEL = {
  youtube: 'https://www.youtube.com/@letsgowithme',
  subscribe: 'https://www.youtube.com/@letsgowithme?sub_confirmation=1',
  instagram: 'https://www.instagram.com/letsgowithmebr/',
  email: 'letsgowithmebr@outlook.com',
}

const FILTERS = [
  { id: 'todos', label: 'Todos' },
  { id: 'trilhas', label: 'MTB & trilhas' },
  { id: 'viagens', label: 'Cicloviagens' },
  { id: 'cangalha', label: 'Caminho dos Anjos' },
  { id: 'grandevolta', label: 'A Grande Volta' },
  { id: 'eventos', label: 'Eventos & parks' },
]

const VIDEOS = [
  { id: 'B6KpmEbeV0o', title: 'Sufoco na trilha! A trilha do Jacaré está insana', date: '2026-11-17', tags: ['trilhas', 'grandevolta'] },
  { id: 'Uhhc4iy-irc', title: 'Nas trilhas com a galera', date: '2026-11-10', tags: ['trilhas', 'grandevolta'] },
  { id: 't-TNM5OWCUE', title: 'Treino de aniversário do Gabriel', date: '2026-11-06', tags: ['trilhas'] },
  { id: 'dWxtc4IpmKQ', title: 'Tour de Pobre 2026 — de gravel', date: '2026-11-02', tags: ['viagens', 'eventos'] },
  { id: '8blx8nYtXoc', title: 'As aventuras do rolê em Pedro Teixeira', date: '2026-10-16', tags: ['trilhas'] },
  { id: 'kIRMVdjJqB4', title: 'Caminho dos Anjos, dia 3: pela terra do queijo e da cachaça até o Cangalha', date: '2026-10-07', tags: ['viagens', 'cangalha'] },
  { id: 'MCIXJLdxOAw', title: 'De volta às origens', date: '2026-09-29', tags: ['trilhas'] },
  { id: 'z6lcSW1-MkA', title: 'Caminho dos Anjos, dia 2: dos búfalos aos carcarás', date: '2026-09-23', tags: ['viagens', 'cangalha'] },
  { id: 'F8FOE1FHRM0', title: 'WTR Rota Vulcânica em Poços de Caldas', date: '2026-09-18', tags: ['eventos'] },
  { id: 't4qd5DA6BXc', title: 'Caminho dos Anjos, dia 1: desbravando a Serra do Papagaio', date: '2026-09-16', tags: ['viagens', 'cangalha'] },
  { id: 'SFD7bvB2oYI', title: 'Planejando o Caminho dos Anjos', date: '2026-09-09', tags: ['viagens', 'cangalha'] },
  { id: '6-z55eGdcd4', title: 'e-Grande Volta', tags: ['grandevolta', 'trilhas'] },
  { id: 'faoVd2OlTe4', title: 'Caminho da Fé 2026: a emoção de concluir a jornada', tags: ['viagens'] },
  { id: 'UQS6mAnuUa0', title: 'Caminho da Fé 2026: a jornada está chegando ao fim', tags: ['viagens'] },
  { id: 'rZ7XILIxkl0', title: 'Zoom Bike Park 11 anos', tags: ['eventos'] },
  { id: 'qfE4AnfuQnA', title: 'Caminho da Fé 2026: o caminho para o sonho continua', tags: ['viagens'] },
  { id: '3yvJnHW-Afk', title: 'Dia dos pais na Grande Volta', tags: ['grandevolta', 'trilhas'] },
  { id: 'Y0LIdDLFtEY', title: 'Caminho da Fé 2026: a jornada para a realização de um sonho', tags: ['viagens'] },
  { id: 'JeCGJS90j58', title: 'Caminho da Fé 2026: a realização de um sonho', tags: ['viagens'] },
  { id: 'ykG3QyFa9Ks', title: 'Mais um feliz na Grande Volta', tags: ['grandevolta', 'trilhas'] },
  { id: 'cl2r_yCBaLM', title: 'Topo do Mundo em Nova Lima e suas vistas fantásticas', tags: ['trilhas'] },
  { id: 'SrM0VTvvD50', title: 'WTR Agulhas Negras', tags: ['eventos'] },
  { id: '5_brTgUV43I', title: 'De volta à Grande Volta', tags: ['grandevolta', 'trilhas'] },
  { id: 'vCEB3ViJo7U', title: 'Jump line na Montanha Azul MTB Park', tags: ['eventos'] },
  { id: 'ySkUAuQZhFs', title: 'Pra quem achava que iria chover — A Grande Volta', tags: ['grandevolta', 'trilhas'] },
  { id: '-ICyqzvt_HA', title: 'Projeto Trilhas em Nova Lima', tags: ['trilhas'] },
]

// Regras para classificar vídeos novos que chegam pelo feed do canal.
const TAG_RULES = [
  { tag: 'grandevolta', re: /grande volta|jacar[eé]/i },
  { tag: 'cangalha', re: /caminho dos anjos|cangalha/i },
  { tag: 'viagens', re: /caminho|viagem|rota|serra|gravel|tour/i },
  { tag: 'eventos', re: /wtr|park|evento|desafio/i },
]

// Local exibido no player: o primeiro padrão que bater no título/descrição do vídeo.
// Para corrigir um vídeo específico, adicione `place: '...'` (e/ou `summary: '...'`) no item de VIDEOS.
const PLACES = [
  { re: /vale das videiras/i, label: 'Vale das Videiras, Petrópolis (RJ)' },
  { re: /petr[oó]polis/i, label: 'Petrópolis (RJ)' },
  { re: /po[cç]os de caldas|rota vulc[aâ]nica/i, label: 'Poços de Caldas (MG)' },
  { re: /pedro teixeira/i, label: 'Pedro Teixeira (MG)' },
  { re: /tr[eê]s ilhas/i, label: 'São José das Três Ilhas (MG)' },
  { re: /serra do papagaio/i, label: 'Serra do Papagaio (MG)' },
  { re: /aiuruoca|cangalha/i, label: 'Aiuruoca (MG)' },
  { re: /caminho dos anjos/i, label: 'Caminho dos Anjos (MG)' },
  { re: /caminho da f[eé]/i, label: 'Caminho da Fé' },
  { re: /grande volta|jacar[eé]/i, label: 'Trilhas da Grande Volta' },
]

const INSTAGRAM_PROFILES = [
  {
    handle: 'letsgowithmebr',
    name: "Let's Go with me",
    bio: 'Bike, viagem, tecnologia e vídeos. Bastidores dos pedais, stories das rotas e o que rola entre um vídeo e outro.',
  },
  {
    handle: 'letsgoexpedition',
    name: "Let's Expedition",
    bio: 'Expedições, cicloviagens, 4x4 e viagens pelo Brasil.',
  },
  {
    handle: 'ciclocangalha',
    name: 'Ciclo Cangalha',
    bio: 'Cicloturismo, natureza, cultura local e impacto social no Cangalha, em Aiuruoca (MG).',
  },
  {
    handle: 'agrandevolta',
    name: 'A Grande Volta',
    bio: 'Trilhas abertas e mantidas pela comunidade. Nossas trilhas, nossa casa.',
  },
]

// Para fixar posts específicos abaixo do perfil, cole aqui os links dos posts/reels.
// Ex.: 'https://www.instagram.com/p/XXXXXXXXXXX/'
const INSTAGRAM_POSTS = {
  letsgowithmebr: [],
  letsgoexpedition: [],
  ciclocangalha: [],
  agrandevolta: [],
}

// ---------------------------------------------------------------------------
// LOJA — catálogo. Para adicionar um produto, copie um bloco de PRODUTOS.
//   disponivel: false  → produto aparece como "Indisponível" com botão "Avise-me"
//   modelos[].disponivel: false → só aquele modelo fica indisponível
//   modelos[].esgotados: ['GG'] → tamanhos esgotados (aparecem riscados)
//   modelos[].prazo: texto do prazo de produção (vazio = "informado na confirmação")
//   link: { href, texto } (opcional) → link abaixo da descrição
//   medidas: tabela de medidas em cm (opcional) · medidasObs: observação abaixo da tabela
//   estampas: [{ id, nome, imagem }] (opcional) → o cliente escolhe a estampa e a foto troca
//   modelos[].cores: [{ nome, hex, imagem? }] (opcional) → o cliente escolhe a cor (com imagem, a foto troca)
// ---------------------------------------------------------------------------
// Modelos de camisa de ciclismo (Raglan e Race), usados pela Camisa @letsgowithme e pela do Ciclo Cangalha.
// Cada camisa recebe a sua cópia: dá para mudar preço, prazo ou esgotados de uma sem afetar a outra,
// ex.: modelosCamisa({ race: { prazo: '20 dias úteis', esgotados: ['6G'] } })
const modelosCamisa = ({ raglan = {}, race = {} } = {}) => [
  {
    id: 'raglan',
    nome: 'Raglan',
    preco: 150,
    prazo: '',
    disponivel: true,
    esgotados: [],
    tamanhos: ['P', 'M', 'G', 'GG', '3G', '4G', '5G'],
    medidas: [
      ['A — Comprimento frontal', [51, 52, 54, 57, 58, 60, 61]],
      ['B — Comprimento posterior', [66, 67, 68, 70, 74, 75, 77]],
      ['C — Largura do tórax', [47, 48, 50, 52, 53, 58, 60]],
    ],
    ...raglan,
  },
  {
    id: 'race',
    nome: 'Race',
    preco: 180,
    prazo: '',
    disponivel: true,
    esgotados: [],
    tamanhos: ['PP', 'P', 'M', 'G', 'GG', '3G', '4G', '5G', '6G'],
    medidas: [
      ['A — Comprimento frontal', [45, 45, 47, 48, 51, 51, 52, 53, 54]],
      ['B — Largura do tórax', [43, 44, 46, 47, 51, 52, 53, 54, 55]],
      ['C — Comprimento posterior', [54, 56, 57, 59, 60, 61, 62, 63, 64]],
    ],
    ...race,
  },
]

const PRODUTOS = [
  {
    id: 'camisa-letsgo',
    nome: 'Camisa @letsgowithme',
    categoria: "Let's Go",
    descricao: 'Camisa de ciclismo laranja com estampa de curvas de nível, zíper frontal e “Let’s Go” nas mangas e nas costas.',
    aviso: '* Vai com os patrocinadores atualizados.',
    imagem: { src: 'img/loja/camisa-letsgo.jpg', w: 1181, h: 575, alt: 'Camisa laranja Let’s Go vista de lado, de frente e de costas' },
    sobEncomenda: true,
    disponivel: true,
    modelos: modelosCamisa(),
  },
  {
    id: 'camisa-cangalha',
    nome: 'Camisa Ciclo Cangalha',
    categoria: 'Ciclo Cangalha',
    descricao: 'Camisa de ciclismo do Ciclo Cangalha (Aiuruoca – MG): araucária nas costas, patches da fauna e da casinha do Cangalha na frente, zíper frontal e bolsos traseiros.',
    link: { href: '#ciclo-cangalha', texto: 'Conheça o Ciclo Cangalha →' },
    imagem: { src: 'img/loja/camisa-cangalha.jpg', w: 1200, h: 840, alt: 'Camisa do Ciclo Cangalha em lilás, vermelho e bege, vista de frente e de costas com a araucária' },
    sobEncomenda: true,
    disponivel: true,
    modelos: modelosCamisa(),
  },
  {
    id: 'camisa-grande-volta',
    nome: 'Camisa Grande Volta',
    categoria: 'A Grande Volta',
    descricao: 'Camiseta manga curta da Grande Volta (Niterói – RJ): mapa das trilhas com curvas de nível nas costas, logo na frente e “Let’s Go” na barra. Tecido dry com proteção UV. Todo o lucro vai para a manutenção das trilhas da Grande Volta.',
    link: { href: '#grande-volta', texto: 'Conheça A Grande Volta →' },
    imagem: { src: 'img/loja/camisa-grande-volta.jpg', w: 730, h: 1095, alt: 'Camisa da Grande Volta laranja em destaque, de frente e de costas com o mapa das trilhas; abaixo, as versões azul e preta' },
    medidasObs: 'A = largura do tórax · B = comprimento. Na dúvida entre dois tamanhos, escolha o maior.',
    sobEncomenda: true,
    disponivel: true,
    modelos: [
      {
        id: 'manga-curta',
        nome: 'Manga curta',
        preco: 150,
        prazo: '',
        disponivel: true,
        esgotados: [],
        tamanhos: ['P', 'M', 'G', '2G', '3G', '4G', '5G'],
        medidas: [
          ['A — Largura do tórax', [53.5, 57, 60, 63, 67, 70, 74]],
          ['B — Comprimento', [74.5, 76.5, 77.5, 79.5, 81, 82, 84.5]],
        ],
        cores: [
          { nome: 'Laranja', hex: '#f4511e', imagem: { src: 'img/loja/camisa-grande-volta-laranja.jpg', w: 730, h: 730, alt: 'Camisa Grande Volta laranja, frente e costas com o mapa das trilhas em preto' } },
          { nome: 'Preta', hex: '#1b1b1b', imagem: { src: 'img/loja/camisa-grande-volta-preta.jpg', w: 730, h: 730, alt: 'Camisa Grande Volta preta, frente e costas com o mapa das trilhas em branco' } },
          { nome: 'Azul', hex: '#1fb3cf', imagem: { src: 'img/loja/camisa-grande-volta-azul.jpg', w: 730, h: 730, alt: 'Camisa Grande Volta azul, frente e costas com o mapa das trilhas em branco' } },
          { nome: 'Branca', hex: '#ffffff' },
        ],
      },
    ],
  },
  {
    id: 'camiseta-letsgo',
    nome: "Camiseta Let's Go",
    categoria: "Let's Go",
    descricao: 'Camiseta de malha premium, manga curta, com estampa Let’s Go. Escolha a estampa, o modelo (masculina ou feminina), a cor e o tamanho.',
    aviso: '* Fotos ilustrativas: a estampa vai na cor de camiseta que você escolher. Desconto progressivo: o valor pode baixar dependendo do total do pedido.',
    imagem: { src: 'img/loja/camiseta-estampa-1.jpg', w: 600, h: 600, alt: 'Camiseta preta com a estampa Let’s Go' },
    estampas: [
      { id: 'e1', nome: '1 · Código de barras', imagem: { src: 'img/loja/camiseta-estampa-1.jpg', w: 600, h: 600, alt: 'Estampa 1: Let’s Go em código de barras, “Solta o freio e confia na bike”' } },
      { id: 'e2', nome: '2 · Solta o freio', imagem: { src: 'img/loja/camiseta-estampa-2.jpg', w: 600, h: 600, alt: 'Estampa 2: Let’s Go com bicicleta no T, “Solta o freio e confia na bike”' } },
      { id: 'e3', nome: '3 · Terapia', imagem: { src: 'img/loja/camiseta-estampa-3.jpg', w: 600, h: 600, alt: 'Estampa 3: “O ciclismo é a terapia, a bicicleta é a psicóloga, o percurso é a cura”' } },
      { id: 'e4', nome: '4 · Mountain + Bike', imagem: { src: 'img/loja/camiseta-estampa-4.jpg', w: 600, h: 600, alt: 'Estampa 4: Let’s Go Mountain + Bike, com QR code' } },
    ],
    medidasObs: 'Pode haver variação de até 3 cm nas medidas. Compare com uma camiseta que você já tem e, na dúvida entre dois tamanhos, escolha o maior.',
    sobEncomenda: true,
    disponivel: true,
    modelos: [
      {
        id: 'masculina',
        nome: 'Masculina',
        preco: 150,
        prazo: '',
        disponivel: true,
        esgotados: [],
        tamanhos: ['P', 'M', 'G', 'GG', 'XGG'],
        medidas: [
          ['Largura', [50, 52, 54, 57, 60]],
          ['Comprimento', [70, 72, 74, 77, 80]],
        ],
        cores: [
          { nome: 'Preto', hex: '#1b1b1b' }, { nome: 'Branco', hex: '#ffffff' }, { nome: 'Azul Marinho', hex: '#1f2a44' },
          { nome: 'Cinza Chumbo', hex: '#4a4d50' }, { nome: 'Cinza Mescla', hex: '#a7a9ac' }, { nome: 'Rosa Bebê', hex: '#f4cfe0' },
          { nome: 'Verde Musgo', hex: '#24432f' }, { nome: 'Bordô', hex: '#7d1424' }, { nome: 'Vermelho', hex: '#d11f2f' },
          { nome: 'Azul Royal', hex: '#1f6fd1' }, { nome: 'Rosa Pink', hex: '#e0287f' }, { nome: 'Laranja', hex: '#f26a2e' },
          { nome: 'Verde Bandeira', hex: '#138a3a' }, { nome: 'Amarelo Bebê', hex: '#f3eec1' }, { nome: 'Amarelo Canário', hex: '#f2dd1f' },
          { nome: 'Roxo', hex: '#5b2a86' }, { nome: 'Off White', hex: '#f1efe6' }, { nome: 'Verde Oliva', hex: '#8a8a45' },
          { nome: 'Caramelo', hex: '#c39363' },
        ],
      },
      {
        id: 'feminina',
        nome: 'Feminina',
        preco: 150,
        prazo: '',
        disponivel: true,
        esgotados: [],
        tamanhos: ['P', 'M', 'G', 'GG'],
        medidas: [
          ['Largura', [40, 42, 44, 46]],
          ['Comprimento', [66, 67, 69, 70]],
        ],
        cores: [
          { nome: 'Preto', hex: '#1b1b1b' }, { nome: 'Branco', hex: '#ffffff' }, { nome: 'Azul Marinho', hex: '#1f2a44' },
          { nome: 'Rosa Bebê', hex: '#f4cfe0' }, { nome: 'Cinza Chumbo', hex: '#4a4d50' }, { nome: 'Cinza Mescla', hex: '#a7a9ac' },
          { nome: 'Bordô', hex: '#7d1424' }, { nome: 'Rosa Pink', hex: '#e0287f' }, { nome: 'Laranja', hex: '#f26a2e' },
          { nome: 'Verde Musgo', hex: '#24432f' }, { nome: 'Roxo', hex: '#5b2a86' }, { nome: 'Caramelo', hex: '#c39363' },
          { nome: 'Verde Oliva', hex: '#8a8a45' }, { nome: 'Off White', hex: '#f1efe6' }, { nome: 'Amarelo Bebê', hex: '#f3eec1' },
          { nome: 'Amarelo Canário', hex: '#f2dd1f' }, { nome: 'Azul Royal', hex: '#1f6fd1' }, { nome: 'Verde Bandeira', hex: '#138a3a' },
          { nome: 'Vermelho', hex: '#d11f2f' },
        ],
      },
    ],
  },
]
