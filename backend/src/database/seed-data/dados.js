/**
 * Dados de demonstração usados pelos seeders.
 * Os IDs são fixos para que os relacionamentos (e os testes) sejam previsíveis.
 */

// Contas de demonstração: administrador, editor e usuário inativo.
export const USUARIOS = [
  { id: 1, nome: 'Administrador Senac', email: 'admin@senac.br', senha: 'Admin@123', papel: 'admin' },
  { id: 2, nome: 'Editora da Mostra', email: 'editor@senac.br', senha: 'Editor@123', papel: 'editor' },
  { id: 3, nome: 'Usuário Inativo', email: 'inativo@senac.br', senha: 'Inativo@123', papel: 'editor', ativo: false },
];

// Três edições da mostra.
export const EDICOES = [
  {
    id: 1,
    nome: '1ª Mostra de Projetos Acadêmicos',
    slug: 'mostra-2024',
    ano: 2024,
    tema: 'Inovação que transforma a comunidade',
    descricao: 'Primeira edição da mostra, reunindo projetos integradores dos cursos de graduação e técnicos.',
    data_inicio: '2024-11-18',
    data_fim: '2024-11-22',
    local: 'Faculdade Senac Joinville - Auditório principal',
    ativa: false,
  },
  {
    id: 2,
    nome: '2ª Mostra de Projetos Acadêmicos',
    slug: 'mostra-2025',
    ano: 2025,
    tema: 'Tecnologia, gestão e sustentabilidade',
    descricao: 'Segunda edição, com participação das unidades de Blumenau e Florianópolis.',
    data_inicio: '2025-11-17',
    data_fim: '2025-11-21',
    local: 'Faculdade Senac Joinville - Espaço de Convivência',
    ativa: false,
  },
  {
    id: 3,
    nome: '3ª Mostra de Projetos Acadêmicos',
    slug: 'mostra-2026',
    ano: 2026,
    tema: 'Conhecimento aplicado ao futuro',
    descricao:
      'A terceira edição celebra projetos que conectam sala de aula, mercado e sociedade, com trabalhos de todas as áreas do conhecimento.',
    data_inicio: '2026-11-16',
    data_fim: '2026-11-20',
    local: 'Faculdade Senac Joinville - Rua Visconde de Taunay, 427, Centro',
    ativa: true,
  },
];

// Áreas do conhecimento com cor, ícone e subáreas.
export const AREAS = [
  {
    id: 1,
    nome: 'Tecnologia da Informação',
    slug: 'tecnologia-da-informacao',
    descricao: 'Desenvolvimento de software, inteligência artificial, redes e segurança da informação.',
    cor: '#004A8D',
    icone: 'Cpu',
    subareas: ['Desenvolvimento de Software', 'Inteligência Artificial', 'Redes e Infraestrutura', 'Segurança da Informação'],
  },
  {
    id: 2,
    nome: 'Gestão e Negócios',
    slug: 'gestao-e-negocios',
    descricao: 'Empreendedorismo, recursos humanos, logística e finanças.',
    cor: '#F7941D',
    icone: 'Briefcase',
    subareas: ['Empreendedorismo', 'Recursos Humanos', 'Logística', 'Finanças'],
  },
  {
    id: 3,
    nome: 'Design e Comunicação',
    slug: 'design-e-comunicacao',
    descricao: 'Design gráfico, marketing digital, fotografia e experiência do usuário.',
    cor: '#9333EA',
    icone: 'Palette',
    subareas: ['Design Gráfico', 'Marketing Digital', 'Fotografia', 'UX/UI'],
  },
  {
    id: 4,
    nome: 'Saúde e Bem-estar',
    slug: 'saude-e-bem-estar',
    descricao: 'Enfermagem, estética, nutrição e qualidade de vida.',
    cor: '#DC2626',
    icone: 'HeartPulse',
    subareas: ['Enfermagem', 'Estética', 'Nutrição'],
  },
  {
    id: 5,
    nome: 'Gastronomia e Hospitalidade',
    slug: 'gastronomia-e-hospitalidade',
    descricao: 'Gastronomia, turismo, eventos e hotelaria.',
    cor: '#16A34A',
    icone: 'ChefHat',
    subareas: ['Gastronomia', 'Turismo', 'Eventos'],
  },
  {
    id: 6,
    nome: 'Meio Ambiente e Sustentabilidade',
    slug: 'meio-ambiente-e-sustentabilidade',
    descricao: 'Gestão ambiental, energias renováveis e economia circular.',
    cor: '#0891B2',
    icone: 'Leaf',
    subareas: ['Gestão Ambiental', 'Energias Renováveis', 'Economia Circular'],
  },
];

// Instituições participantes.
export const INSTITUICOES = [
  { id: 1, nome: 'Faculdade Senac Joinville', sigla: 'Senac Joinville', cidade: 'Joinville', estado: 'SC', site: 'https://portal.sc.senac.br' },
  { id: 2, nome: 'Faculdade Senac Blumenau', sigla: 'Senac Blumenau', cidade: 'Blumenau', estado: 'SC', site: 'https://portal.sc.senac.br' },
  { id: 3, nome: 'Faculdade Senac Florianópolis', sigla: 'Senac Florianópolis', cidade: 'Florianópolis', estado: 'SC', site: 'https://portal.sc.senac.br' },
  { id: 4, nome: 'Escola Técnica Senac Joinville', sigla: 'ETS Joinville', cidade: 'Joinville', estado: 'SC', site: null },
];

// Cursos de cada instituição.
export const CURSOS = [
  { id: 1, instituicao_id: 1, nome: 'Análise e Desenvolvimento de Sistemas', nivel: 'graduacao' },
  { id: 2, instituicao_id: 1, nome: 'Gestão de Recursos Humanos', nivel: 'graduacao' },
  { id: 3, instituicao_id: 1, nome: 'Processos Gerenciais', nivel: 'graduacao' },
  { id: 4, instituicao_id: 1, nome: 'Design Gráfico', nivel: 'graduacao' },
  { id: 5, instituicao_id: 1, nome: 'Marketing', nivel: 'graduacao' },
  { id: 6, instituicao_id: 2, nome: 'Logística', nivel: 'graduacao' },
  { id: 7, instituicao_id: 2, nome: 'Estética e Cosmética', nivel: 'graduacao' },
  { id: 8, instituicao_id: 3, nome: 'Gastronomia', nivel: 'graduacao' },
  { id: 9, instituicao_id: 3, nome: 'Gestão Ambiental', nivel: 'graduacao' },
  { id: 10, instituicao_id: 3, nome: 'Fotografia', nivel: 'graduacao' },
  { id: 11, instituicao_id: 4, nome: 'Técnico em Enfermagem', nivel: 'tecnico' },
  { id: 12, instituicao_id: 4, nome: 'Técnico em Informática', nivel: 'tecnico' },
];

// Nomes fictícios dos autores.
const NOMES = [
  'Ana Clara Martins', 'Bruno Henrique Costa', 'Camila Ferreira Lopes', 'Diego Almeida Santos', 'Eduarda Ribeiro',
  'Felipe Augusto Moreira', 'Gabriela Nunes Rocha', 'Henrique Lima Barbosa', 'Isabela Cristina Souza', 'João Pedro Carvalho',
  'Larissa Gomes Pereira', 'Lucas Fernandes Dias', 'Mariana Oliveira Teixeira', 'Matheus Rodrigues Pinto', 'Natália Castro Mendes',
  'Otávio Cardoso Ramos', 'Paula Regina Vieira', 'Rafael Monteiro Araújo', 'Sabrina Duarte Freitas', 'Thiago Correia Batista',
  'Vanessa Moura Campos', 'Vinícius Azevedo Melo', 'Yasmin Farias Cunha', 'Leonardo Machado Reis', 'Beatriz Siqueira Prado',
  'Caio Vasconcelos', 'Júlia Andrade Fonseca', 'Gustavo Peixoto Lacerda', 'Letícia Brandão', 'Pedro Henrique Schmitt',
  'Amanda Kreutzfeld', 'Rodrigo Hoffmann', 'Fernanda Weber', 'Marcelo Krüger', 'Aline Zimmermann',
  'Eduardo Becker', 'Bianca Schneider', 'Renan Müller', 'Carolina Wagner', 'Samuel Fischer',
];

// Cada autor é associado a um curso de forma cíclica.
export const AUTORES = NOMES.map((nome, index) => ({
  id: index + 1,
  nome,
  email: `${nome.split(' ')[0].normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()}.${index + 1}@aluno.senac.br`,
  curso_id: (index % CURSOS.length) + 1,
}));

// Professores orientadores fictícios.
export const ORIENTADORES = [
  { id: 1, nome: 'Prof. Dr. Ricardo Albuquerque', titulacao: 'doutor', instituicao_id: 1 },
  { id: 2, nome: 'Profa. Ma. Juliana Kowalski', titulacao: 'mestre', instituicao_id: 1 },
  { id: 3, nome: 'Prof. Me. André Luiz Tavares', titulacao: 'mestre', instituicao_id: 1 },
  { id: 4, nome: 'Profa. Dra. Helena Sartori', titulacao: 'doutor', instituicao_id: 1 },
  { id: 5, nome: 'Prof. Esp. Carlos Eduardo Bittencourt', titulacao: 'especialista', instituicao_id: 1 },
  { id: 6, nome: 'Profa. Ma. Patrícia Lemos', titulacao: 'mestre', instituicao_id: 2 },
  { id: 7, nome: 'Prof. Dr. Fábio Nascimento', titulacao: 'doutor', instituicao_id: 2 },
  { id: 8, nome: 'Profa. Esp. Renata Guimarães', titulacao: 'especialista', instituicao_id: 3 },
  { id: 9, nome: 'Prof. Me. Gilberto Antunes', titulacao: 'mestre', instituicao_id: 3 },
  { id: 10, nome: 'Profa. Dra. Mônica Stein', titulacao: 'pos_doutor', instituicao_id: 3 },
  { id: 11, nome: 'Prof. Esp. Daniel Freitas', titulacao: 'especialista', instituicao_id: 4 },
  { id: 12, nome: 'Profa. Ma. Luciana Prates', titulacao: 'mestre', instituicao_id: 4 },
].map((o) => ({
  ...o,
  email: `${o.nome.split(' ').slice(-1)[0].toLowerCase()}@professor.senac.br`,
}));

/*
 * Trabalhos: [titulo, areaId, subarea (nome), cursoId, unidade curricular, edicaoId,
 *             situacao, destaque, palavras-chave, resumo, video]
 */
// Vídeo público usado como exemplo.
const VIDEO_IA = 'https://www.youtube.com/watch?v=aircAruvnKk';

// Descrição resumida de cada trabalho; os vínculos são calculados abaixo.
const BRUTOS = [
  ['Assistente virtual para atendimento acadêmico com IA', 1, 'Inteligência Artificial', 1, 'Projeto Integrador IV', 3, 'publicado', true,
    ['inteligência artificial', 'chatbot', 'atendimento'],
    'Chatbot baseado em processamento de linguagem natural que responde dúvidas frequentes de estudantes sobre matrícula, calendário e serviços da secretaria. O protótipo reduziu em 40% o volume de atendimentos repetitivos durante os testes piloto.', VIDEO_IA],
  ['Vitrine digital de projetos acadêmicos', 1, 'Desenvolvimento de Software', 1, 'Projeto Integrador V', 3, 'publicado', true,
    ['react', 'node.js', 'web'],
    'Plataforma web responsiva para divulgar, organizar e pesquisar projetos acadêmicos por área, edição, autor e instituição, com área administrativa protegida por autenticação.', null],
  ['Monitoramento de qualidade do ar com IoT', 6, 'Gestão Ambiental', 12, 'Projeto Integrador', 3, 'publicado', true,
    ['iot', 'sensores', 'sustentabilidade'],
    'Rede de sensores de baixo custo que mede partículas, temperatura e umidade em pontos de Joinville, enviando os dados para um painel público em tempo real.', null],
  ['Aplicativo de gestão de estoque para pequenos restaurantes', 2, 'Logística', 6, 'Gestão da Cadeia de Suprimentos', 3, 'publicado', false,
    ['estoque', 'aplicativo', 'restaurantes'],
    'Aplicativo móvel que controla entradas, saídas e validade de insumos, gerando alertas de reposição e relatórios de desperdício para pequenos estabelecimentos.', null],
  ['Identidade visual para cooperativa de artesãs', 3, 'Design Gráfico', 4, 'Projeto de Identidade Visual', 3, 'publicado', true,
    ['branding', 'identidade visual', 'economia solidária'],
    'Criação de marca, embalagens e manual de identidade para uma cooperativa de artesãs da região norte de Santa Catarina, valorizando a cultura local.', null],
  ['Protocolo de higienização de mãos com gamificação', 4, 'Enfermagem', 11, 'Biossegurança', 3, 'publicado', false,
    ['biossegurança', 'gamificação', 'saúde'],
    'Intervenção educativa com placar e desafios semanais que aumentou a adesão à higienização das mãos em unidade de saúde parceira.', null],
  ['Cardápio sustentável com aproveitamento integral de alimentos', 5, 'Gastronomia', 8, 'Cozinha Contemporânea', 3, 'publicado', false,
    ['gastronomia', 'aproveitamento integral', 'sustentabilidade'],
    'Desenvolvimento de um cardápio completo utilizando cascas, talos e sementes, com fichas técnicas, custos e análise sensorial com 60 provadores.', null],
  ['Plano de endomarketing para retenção de talentos', 2, 'Recursos Humanos', 2, 'Gestão de Pessoas', 3, 'publicado', false,
    ['endomarketing', 'retenção', 'clima organizacional'],
    'Diagnóstico de clima organizacional e proposta de ações de endomarketing para uma indústria metalúrgica, com indicadores de acompanhamento de turnover.', null],
  ['Campanha digital de doação de sangue', 3, 'Marketing Digital', 5, 'Marketing Digital', 3, 'publicado', false,
    ['marketing digital', 'redes sociais', 'campanha'],
    'Campanha em redes sociais em parceria com o hemocentro regional, com peças, calendário editorial e métricas de engajamento e conversão.', null],
  ['Detecção de phishing em e-mails com aprendizado de máquina', 1, 'Segurança da Informação', 1, 'Segurança da Informação', 3, 'publicado', false,
    ['segurança', 'machine learning', 'phishing'],
    'Modelo de classificação treinado com milhares de e-mails rotulados que identifica tentativas de phishing com 96% de acurácia, integrado a um plugin de navegador.', VIDEO_IA],
  ['Ensaio fotográfico: trabalhadores do centro histórico', 3, 'Fotografia', 10, 'Fotografia Documental', 3, 'publicado', false,
    ['fotografia', 'documental', 'patrimônio'],
    'Série documental que retrata ofícios tradicionais do centro histórico de Florianópolis, acompanhada de entrevistas e exposição itinerante.', null],
  ['Protocolo de cuidados com a pele para pacientes oncológicos', 4, 'Estética', 7, 'Estética Clínica', 3, 'publicado', false,
    ['estética', 'oncologia', 'cuidados'],
    'Guia de cuidados estéticos seguros para pacientes em tratamento oncológico, construído com equipe multiprofissional e validado por especialistas.', null],
  ['Roteiro turístico gastronômico do Vale Europeu', 5, 'Turismo', 8, 'Planejamento Turístico', 3, 'publicado', false,
    ['turismo', 'gastronomia', 'roteiro'],
    'Roteiro de três dias integrando cervejarias artesanais, cafés coloniais e produtores rurais, com mapa interativo e estimativa de custos.', null],
  ['Painel de indicadores financeiros para MEIs', 2, 'Finanças', 3, 'Gestão Financeira', 3, 'rascunho', false,
    ['finanças', 'mei', 'dashboard'],
    'Planilha inteligente e painel que ajudam microempreendedores a acompanhar fluxo de caixa, margem de contribuição e ponto de equilíbrio.', null],
  ['Compostagem comunitária em condomínios', 6, 'Economia Circular', 9, 'Gestão de Resíduos', 3, 'rascunho', false,
    ['compostagem', 'resíduos', 'comunidade'],
    'Projeto piloto de compostagem em condomínios residenciais com capacitação de moradores e medição do volume de resíduos desviados do aterro.', null],
  ['Sistema legado de chamados (versão descontinuada)', 1, 'Desenvolvimento de Software', 12, 'Programação Web', 3, 'arquivado', false,
    ['help desk', 'php'],
    'Primeira versão do sistema de chamados do laboratório de informática, substituída por uma solução mais moderna e mantida apenas para histórico.', null],

  ['Rede mesh para escolas rurais', 1, 'Redes e Infraestrutura', 12, 'Redes de Computadores', 2, 'publicado', true,
    ['redes', 'inclusão digital', 'wi-fi'],
    'Implantação de rede mesh de baixo custo que levou internet a três escolas rurais, com treinamento de professores e documentação técnica aberta.', null],
  ['Otimização de rotas de entrega com algoritmos genéticos', 2, 'Logística', 6, 'Logística de Distribuição', 2, 'publicado', false,
    ['logística', 'algoritmos', 'roteirização'],
    'Ferramenta que sugere rotas de entrega otimizadas para distribuidora local, reduzindo em 18% a quilometragem rodada mensalmente.', null],
  ['Redesign de aplicativo de transporte público', 3, 'UX/UI', 4, 'Design de Interfaces', 2, 'publicado', false,
    ['ux', 'ui', 'mobilidade urbana'],
    'Pesquisa com usuários, protótipos de alta fidelidade e testes de usabilidade para tornar mais acessível o aplicativo de horários de ônibus da cidade.', null],
  ['Pães de fermentação natural com farinhas regionais', 5, 'Gastronomia', 8, 'Panificação', 2, 'publicado', false,
    ['panificação', 'fermentação natural', 'ingredientes locais'],
    'Estudo de fermentação natural com farinhas de moinhos catarinenses, avaliando textura, sabor e vida de prateleira dos pães produzidos.', null],
  ['Programa de ergonomia para trabalho remoto', 4, 'Enfermagem', 11, 'Saúde do Trabalhador', 2, 'publicado', false,
    ['ergonomia', 'home office', 'saúde ocupacional'],
    'Cartilha e oficinas sobre ergonomia e pausas ativas para trabalhadores em home office, com avaliação de dores musculoesqueléticas antes e depois.', null],
  ['Startup de aluguel de equipamentos fotográficos', 2, 'Empreendedorismo', 3, 'Empreendedorismo e Inovação', 2, 'publicado', false,
    ['startup', 'economia compartilhada', 'modelo de negócio'],
    'Plano de negócio e validação de mercado para uma plataforma de aluguel de câmeras e lentes entre fotógrafos da região.', null],
  ['Energia solar em comunidades isoladas', 6, 'Energias Renováveis', 9, 'Energias Renováveis', 2, 'publicado', true,
    ['energia solar', 'sustentabilidade', 'comunidade'],
    'Dimensionamento e análise de viabilidade de sistemas fotovoltaicos para uma comunidade de pescadores sem acesso estável à rede elétrica.', null],
  ['Branding para festival de música independente', 3, 'Design Gráfico', 4, 'Projeto Gráfico', 2, 'arquivado', false,
    ['branding', 'eventos', 'música'],
    'Identidade visual, cartazes e materiais digitais para festival de música independente. Projeto arquivado após o cancelamento do evento.', null],
  ['Controle de presença com reconhecimento facial', 1, 'Inteligência Artificial', 1, 'Projeto Integrador III', 2, 'publicado', false,
    ['visão computacional', 'reconhecimento facial', 'lgpd'],
    'Protótipo de registro de presença por reconhecimento facial com consentimento explícito e anonimização de dados, discutindo os requisitos da LGPD.', VIDEO_IA],

  ['Horta vertical automatizada', 6, 'Gestão Ambiental', 12, 'Projeto Integrador', 1, 'publicado', false,
    ['automação', 'arduino', 'agricultura urbana'],
    'Horta vertical com irrigação automatizada por Arduino e sensores de umidade, instalada no pátio da escola e utilizada em aulas práticas.', null],
  ['Pesquisa de satisfação de clientes no varejo local', 2, 'Empreendedorismo', 5, 'Pesquisa de Mercado', 1, 'publicado', false,
    ['pesquisa de mercado', 'varejo', 'satisfação'],
    'Pesquisa quantitativa com 400 consumidores do comércio central de Joinville, com recomendações práticas para lojistas.', null],
  ['Site institucional para ONG de proteção animal', 1, 'Desenvolvimento de Software', 1, 'Desenvolvimento Web', 1, 'publicado', false,
    ['web', 'terceiro setor', 'acessibilidade'],
    'Site acessível com sistema de adoção e doações para uma ONG de proteção animal, desenvolvido com foco em desempenho e SEO.', null],
  ['Semana da gastronomia açoriana', 5, 'Eventos', 8, 'Organização de Eventos', 1, 'publicado', false,
    ['eventos', 'cultura açoriana', 'gastronomia'],
    'Planejamento e execução de evento gastronômico celebrando a cultura açoriana, com oficinas, degustações e público de 800 pessoas.', null],
  ['Guia de autocuidado para cuidadores de idosos', 4, 'Nutrição', 11, 'Promoção da Saúde', 1, 'publicado', false,
    ['autocuidado', 'idosos', 'cuidadores'],
    'Material educativo sobre alimentação, sono e saúde mental para cuidadores informais de idosos, distribuído em unidades básicas de saúde.', null],
];

/** Gerador pseudoaleatório determinístico (mesmos dados a cada execução). */
function criarRandom(semente) {
  let s = semente;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}

// Gera o identificador usado nas URLs.
const slugify = (t) =>
  t
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

/** Mapa { "areaId:nome" -> subareaId } calculado a partir de AREAS. */
export const SUBAREAS = AREAS.flatMap((a) => a.subareas.map((nome) => ({ area_id: a.id, nome, slug: slugify(nome) }))).map(
  (s, index) => ({ id: index + 1, ...s }),
);

// Atalho para localizar o id de uma subárea.
const subareaId = (areaId, nome) => SUBAREAS.find((s) => s.area_id === areaId && s.nome === nome)?.id ?? null;

// Semente fixa: os dados gerados são sempre iguais.
const rand = criarRandom(2026);

// Completa cada trabalho com ids, slug, datas e visualizações.
export const TRABALHOS = BRUTOS.map(
  ([titulo, areaId, subarea, cursoId, uc, edicaoId, situacao, destaque, palavras, resumo, video], index) => {
    const edicao = EDICOES.find((e) => e.id === edicaoId);
    const curso = CURSOS.find((c) => c.id === cursoId);
    const publicado = situacao !== 'rascunho';
    return {
      id: index + 1,
      titulo,
      slug: slugify(titulo),
      resumo,
      unidade_curricular: uc,
      ano: edicao.ano,
      situacao,
      destaque,
      video_url: video,
      visualizacoes: publicado ? Math.floor(rand() * 900) + 20 : 0,
      publicado_em: publicado ? new Date(`${edicao.data_inicio}T10:00:00-03:00`).getTime() + index * 3600_000 : null,
      edicao_id: edicaoId,
      area_id: areaId,
      subarea_id: subareaId(areaId, subarea),
      curso_id: cursoId,
      instituicao_id: curso.instituicao_id,
      palavras,
    };
  },
);

/** Autores: 1 a 5 por trabalho (RN04), priorizando alunos do mesmo curso. */
export const TRABALHO_AUTORES = TRABALHOS.flatMap((t) => {
  const quantidade = 1 + Math.floor(rand() * 5);
  const doCurso = AUTORES.filter((a) => a.curso_id === t.curso_id);
  const outros = AUTORES.filter((a) => a.curso_id !== t.curso_id);
  const escolhidos = [...doCurso, ...outros.sort(() => rand() - 0.5)].slice(0, quantidade);
  return escolhidos.map((a, i) => ({ trabalho_id: t.id, autor_id: a.id, ordem: i + 1 }));
});

/** Orientadores: 1 responsável + 0 a 2 colaboradores (RN14). */
export const TRABALHO_ORIENTADORES = TRABALHOS.flatMap((t) => {
  const daInstituicao = ORIENTADORES.filter((o) => o.instituicao_id === t.instituicao_id);
  const responsavel = daInstituicao[t.id % daInstituicao.length];
  const colaboradores = ORIENTADORES.filter((o) => o.id !== responsavel.id)
    .sort(() => rand() - 0.5)
    .slice(0, Math.floor(rand() * 3));
  return [
    { trabalho_id: t.id, orientador_id: responsavel.id, tipo: 'responsavel' },
    ...colaboradores.map((o) => ({ trabalho_id: t.id, orientador_id: o.id, tipo: 'colaborador' })),
  ];
});

// Lista sem repetição de todas as palavras-chave.
export const PALAVRAS_CHAVE = [...new Set(TRABALHOS.flatMap((t) => t.palavras))]
  .sort()
  .map((termo, index) => ({ id: index + 1, termo }));

// Vínculos entre trabalhos e palavras-chave.
export const TRABALHO_PALAVRAS = TRABALHOS.flatMap((t) =>
  t.palavras.map((termo) => ({
    trabalho_id: t.id,
    palavra_chave_id: PALAVRAS_CHAVE.find((p) => p.termo === termo).id,
  })),
);

/** Links externos (páginas reais de tópicos do GitHub e referências). */
export const LINKS = TRABALHOS.flatMap((t) => {
  const tema = slugify(t.palavras[0]);
  const links = [{ trabalho_id: t.id, tipo: 'repositorio', titulo: 'Repositórios relacionados', url: `https://github.com/topics/${tema}` }];
  if (t.video_url) links.push({ trabalho_id: t.id, tipo: 'video', titulo: 'Vídeo de apresentação', url: t.video_url });
  if (t.id % 3 === 0) {
    links.push({ trabalho_id: t.id, tipo: 'artigo', titulo: 'Leitura complementar', url: `https://pt.wikipedia.org/wiki/${encodeURIComponent(t.palavras[0])}` });
  }
  return links.map((l, i) => ({ id: t.id * 10 + i, ...l }));
});

// Mensagens de contato de exemplo.
export const CONTATOS = [
  {
    id: 1,
    nome: 'Rosana Lima',
    email: 'rosana.lima@example.com',
    assunto: 'Participação na próxima edição',
    mensagem: 'Olá! Sou professora de uma escola parceira e gostaria de saber como inscrever projetos dos meus alunos na próxima mostra.',
    consentimento_lgpd: true,
    lida: false,
  },
  {
    id: 2,
    nome: 'Empresa Inova Tech',
    email: 'contato@inovatech.example.com',
    assunto: 'Interesse em projeto de IA',
    mensagem: 'Vimos o projeto do assistente virtual acadêmico e gostaríamos de conversar com os autores sobre uma possível parceria.',
    consentimento_lgpd: true,
    lida: false,
  },
  {
    id: 3,
    nome: 'Marcos Paulo',
    email: 'marcos.paulo@example.com',
    assunto: 'Parabéns pela organização',
    mensagem: 'Visitei a mostra presencialmente e achei os trabalhos excelentes. Parabéns a todos os estudantes e professores!',
    consentimento_lgpd: true,
    lida: true,
  },
];
