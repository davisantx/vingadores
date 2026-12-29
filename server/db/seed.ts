import type { DatabaseSync } from 'node:sqlite';
import type { BannerPresetAction, EmergencyPreset } from '../../shared/types.ts';

export const EMERGENCY_PRESETS: EmergencyPreset[] = [
  {
    id: 'chitauri_5th',
    title: 'Invasão Chitauri na 5ª Avenida',
    description: 'Três Leviatãs estacionaram em fila dupla atrapalhando a saída da Ponte do Brooklyn.',
    threatType: 'COSMICA',
    location: '5ª Avenida, Midtown',
    neighborhoodType: 'MANHATTAN',
    startMin: 880, // 14:40
    endMin: 935,   // 15:35
    severity: 'OMEGA',
    primaryHeroId: 'bruce',
  },
  {
    id: 'ultron_metro',
    title: 'Drones do Ultron Parando a Linha 7 do Metrô',
    description: 'Enxame de drones hackeou as catracas e está cobrando passagem em vibranium.',
    threatType: 'TECH',
    location: 'Estação Grand Central — Linha 7',
    neighborhoodType: 'METRO',
    startMin: 915, // 15:15
    endMin: 965,   // 16:05
    severity: 'ALTA',
    primaryHeroId: 'scott',
  },
  {
    id: 'loki_coffee',
    title: 'Loki Fazendo Reféns numa Cafeteria Artesanal',
    description: 'O Deus da Trapaça exigiu que todos se ajoelhem porque erraram o nome dele no copo ("Luky").',
    threatType: 'MAGICA',
    location: 'Soho Coffee Lab, Manhattan',
    neighborhoodType: 'MANHATTAN',
    startMin: 985, // 16:25
    endMin: 1035,  // 17:15
    severity: 'ALTA',
    primaryHeroId: 'steve',
  },
  {
    id: 'portal_brooklyn',
    title: 'Fenda Interdimensional na Ponte do Brooklyn',
    description: 'Tentáculos roxos estão cobrando pedágio dos motoristas no horário de pico.',
    threatType: 'MAGICA',
    location: 'Ponte do Brooklyn — Faixa Reversível',
    neighborhoodType: 'PONTE',
    startMin: 1030, // 17:10
    endMin: 1080,   // 18:00
    severity: 'OMEGA',
    primaryHeroId: 'bruce',
  },
  {
    id: 'shocker_queens',
    title: 'Shocker Assaltando a Bodega Favorita do Peter',
    description: 'Sr. Delmar ligou em pânico: ameaçaram o sanduíche #5 amassado!',
    threatType: 'URBANA',
    location: 'Queens Blvd, Subúrbio',
    neighborhoodType: 'SUBURBIO',
    startMin: 1135, // 18:55
    endMin: 1190,   // 19:50
    severity: 'MEDIA',
    primaryHeroId: 'peter',
  },
  {
    id: 'mysterio_wallstreet',
    title: 'Hologramas do Mysterio Sabotando Wall Street',
    description: 'Elemental gigante de fogo projetado em 8K causando queda nas ações da Stark Industries.',
    threatType: 'TECH',
    location: 'Wall Street, Lower Manhattan',
    neighborhoodType: 'MANHATTAN',
    startMin: 790, // 13:10
    endMin: 845,   // 14:05
    severity: 'ALTA',
    primaryHeroId: 'tony',
  },
];

export const BANNER_PRESETS: BannerPresetAction[] = [
  {
    id: 'stressor_traffic',
    label: 'Engarrafamento na Ponte do Brooklyn',
    description: '35 minutos parado atrás de um carro buzinando sem parar.',
    bpmDelta: 24,
    category: 'STRESSOR',
    icon: '🚗',
  },
  {
    id: 'stressor_captcha',
    label: 'CAPTCHA infinito de semáforos',
    description: '"Selecione todos os quadrados com bicicletas" — falhou 4 vezes seguidas.',
    bpmDelta: 19,
    category: 'STRESSOR',
    icon: '🤖',
  },
  {
    id: 'stressor_tony_msg',
    label: 'Tony mandou "Precisamos conversar"',
    description: 'Enviou sem contexto, visualizou a resposta e ficou 20 min digitando.',
    bpmDelta: 28,
    category: 'STRESSOR',
    icon: '📱',
  },
  {
    id: 'stressor_hold_music',
    label: 'Música de espera do plano de saúde (42 min)',
    description: '"Sua ligação é muito importante para nós" tocando em loop estourado.',
    bpmDelta: 32,
    category: 'STRESSOR',
    icon: '☎️',
  },
  {
    id: 'stressor_coffee',
    label: 'Deixaram 1 dedinho de café frio na garrafa',
    description: 'Alguém (provavelmente o Thor) não lavou nem fez outro café.',
    bpmDelta: 22,
    category: 'STRESSOR',
    icon: '☕',
  },
  {
    id: 'stressor_meeting',
    label: 'Reunião de 1h que podia ser um e-mail',
    description: 'Com 18 slides de "sinergia operacional" e sem pauta definida.',
    bpmDelta: 26,
    category: 'STRESSOR',
    icon: '📊',
  },
  {
    id: 'calm_natasha',
    label: 'Áudio da Natasha: "O sol já vai se pôr..."',
    description: 'Protocolo clássico de desaceleração emocional certificado pela S.H.I.E.L.D.',
    bpmDelta: -46,
    category: 'CALM',
    icon: '🌅',
  },
  {
    id: 'calm_tea',
    label: 'Chá de Erva-Cidreira de Wakanda',
    description: 'Infusão premium enviada pessoalmente pela Shuri (sem cafeína).',
    bpmDelta: -26,
    category: 'CALM',
    icon: '🍵',
  },
  {
    id: 'calm_vision_call',
    label: 'Delegar telemarketing para o Visão',
    description: 'Visão debate planos de telefonia com cortesia infinita por 3 horas.',
    bpmDelta: -22,
    category: 'CALM',
    icon: '💎',
  },
  {
    id: 'calm_lofi',
    label: 'Respiração 4-7-8 + Lofi Asgardiano',
    description: 'Chuva suave na Ponte Bifrost em 60 BPM.',
    bpmDelta: -18,
    category: 'CALM',
    icon: '🎧',
  },
];

export function seedDatabase(db: DatabaseSync, forceReset = false): void {
  const existing = db.prepare('SELECT COUNT(*) as cnt FROM heroes').get() as { cnt: number };
  if (!forceReset && existing.cnt > 0) {
    return;
  }

  db.exec('PRAGMA foreign_keys = OFF;');
  db.exec(`
    DELETE FROM activity_feed;
    DELETE FROM steve_notebook;
    DELETE FROM banner_events;
    DELETE FROM banner_state;
    DELETE FROM bugle_editions;
    DELETE FROM alibi_logs;
    DELETE FROM alibi_templates;
    DELETE FROM emergencies;
    DELETE FROM civil_commitments;
    DELETE FROM contacts;
    DELETE FROM heroes;
    DELETE FROM sqlite_sequence;
  `);
  db.exec('PRAGMA foreign_keys = ON;');

  const now = new Date().toISOString();

  const insertHero = db.prepare(`
    INSERT INTO heroes (id, name, alias, role, avatar_emoji, color_hex, exposure_level, ankle_monitor, signature_modal, specialty, motto)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const heroes = [
    ['peter', 'Peter Parker', 'Homem-Aranha', 'Estudante & Estagiário (suposto)', '🕷️', '#EF4444', 42, 0, 'WEB_SWING', 'URBANA', 'Com grandes provas vêm grandes atrasos.'],
    ['bruce', 'Bruce Banner', 'Hulk', 'Cientista Gama em Terapia', '💚', '#22C55E', 18, 0, 'NYC_SUBWAY', 'COSMICA', 'Meu segredo é que estou sempre preso no trânsito.'],
    ['scott', 'Scott Lang', 'Homem-Formiga', 'Pai em Prisão Domiciliar', '🐜', '#F97316', 35, 1, 'LUIS_VAN', 'TECH', 'Se o Agente Woo perguntar, estou fazendo mágica na sala.'],
    ['tony', 'Tony Stark', 'Homem de Ferro', 'Bilionário (Zero Sigilo)', '🦾', '#F59E0B', 12, 0, 'IRON_SUIT', 'TECH', 'Identidade secreta é coisa de quem não tem assessoria de imprensa.'],
    ['steve', 'Steve Rogers', 'Capitão América', 'Síndico Honorário de 1943', '🛡️', '#3B82F6', 14, 0, 'QUINJET', 'URBANA', 'Eu entendi a referência (mentira, anotei no caderninho).'],
    ['thor', 'Thor Odinson', 'Deus do Trovão', 'Hóspede Sem Boleto de Luz', '⚡', '#38BDF8', 22, 0, 'QUINJET', 'COSMICA', 'Alguém viu minha marmita e um carregador USB-C?'],
    ['natasha', 'Natasha Romanoff', 'Viúva Negra', 'Mestre em Cobertura & Álibis', '🕶️', '#A855F7', 8, 0, 'QUINJET', 'URBANA', 'Três identidades falsas antes do café da manhã.'],
    ['strange', 'Stephen Strange', 'Doutor Estranho', 'Mago Supremo (Uber de Portais)', '🌀', '#14B8A6', 15, 0, 'STRANGE_PORTAL', 'MAGICA', 'Não sou motorista particular, mas o Wong está de folga.'],
  ];

  for (const h of heroes) {
    insertHero.run(...h);
  }

  const insertContact = db.prepare(`
    INSERT INTO contacts (id, name, relation, hero_id, social_circle, suspicion_threshold, avatar_emoji)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const contacts = [
    ['tia_may', 'Tia May', 'Tia (Grupo da Família)', 'peter', 'QUEENS_WHATSAPP', 60, '👩‍🦳'],
    ['mj', 'Michelle "MJ" Jones', 'Namorada & Observadora Profissional', 'peter', 'QUEENS_WHATSAPP', 45, '📚'],
    ['jameson', 'J. Jonah Jameson', 'Editor-Chefe do Clarim Diário', 'peter', 'MIDIA_NY', 35, '🗞️'],
    ['agente_woo', 'Agente Jimmy Woo', 'Fiscal da Condicional (FBI)', 'scott', 'FBI_FEDERAL', 40, '🕵️'],
    ['cassie', 'Cassie Lang', 'Filha (Fã #1)', 'scott', 'FAMILIA_LANG', 55, '👧'],
    ['rh_stark', 'Carla do RH', 'Gente & Gestão — Torre Stark', 'bruce', 'TORRE_STARK', 65, '📋'],
    ['pepper', 'Pepper Potts', 'CEO Stark Industries', 'tony', 'TORRE_STARK', 50, '💼'],
    ['sindico_ny', 'Sr. Ditkovich', 'Síndico do Condomínio', 'steve', 'CONDOMINIO_NY', 50, '🔑'],
  ];

  for (const c of contacts) {
    insertContact.run(...c);
  }

  const insertCommitment = db.prepare(`
    INSERT INTO civil_commitments (hero_id, title, category, location, start_min, end_min, importance, contact_id, status, resolution_note)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const commitments = [
    ['tony', 'Coletiva com Acionistas da Stark Industries', 'CORPORATIVO', 'Auditório Stark, Manhattan', 780, 855, 'ALTA', 'pepper', 'AGENDADO', null],
    ['bruce', 'Reunião de Alinhamento do RH (Pós-Trânsito)', 'CORPORATIVO', 'Torre Stark — Sala 4B', 870, 930, 'ALTA', 'rh_stark', 'AGENDADO', null],
    ['peter', 'Prova de Física Quântica (Prof. Harrington)', 'PROVA_ESCOLAR', 'Midtown High, Queens', 900, 960, 'CRITICA', 'mj', 'EM_CONFLITO', null],
    ['scott', 'Vistoria Surpresa da Tornozeleira Eletrônica', 'FBI_JURIDICO', 'Residência Lang (Perímetro 50m)', 910, 970, 'CRITICA', 'agente_woo', 'AGENDADO', null],
    ['steve', 'Assembleia de Condomínio (Pauta: Barulho do Mjolnir)', 'CONDOMINIO', 'Salão de Festas da Torre', 990, 1050, 'ALTA', 'sindico_ny', 'AGENDADO', null],
    ['bruce', 'Desbloquear Cartão na Fila do Banco', 'BANCO_BUROCRACIA', 'Agência Central, Manhattan', 1020, 1080, 'MEDIA', 'rh_stark', 'AGENDADO', null],
    ['peter', 'Jantar de Aniversário da Tia May', 'FAMILIA', 'Apartamento no Queens', 1140, 1230, 'CRITICA', 'tia_may', 'AGENDADO', null],
  ];

  for (const cm of commitments) {
    insertCommitment.run(...cm);
  }

  db.prepare(`
    INSERT INTO emergencies (title, description, threat_type, location, neighborhood_type, start_min, end_min, severity, status, primary_hero_id, assigned_hero_id, resolution_type, resolution_summary, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    'Assalto do Abutre ao Caminhão da Controle de Danos',
    'Adrian Toomes está recortando o teto do caminhão de tecnologia Chitauri em plena Queens Blvd — bem na hora da prova do Peter!',
    'URBANA',
    'Queens Blvd, Altura da 45th St',
    'SUBURBIO',
    890, // 14:50
    940, // 15:40
    'ALTA',
    'ATIVA',
    'peter',
    null,
    null,
    null,
    now,
  );

  const insertTemplate = db.prepare(`
    INSERT INTO alibi_templates (id, title, category, claimed_location, base_credibility, flavor_text, requires_travel)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const templates = [
    ['estagio_stark', 'Plantão Extra no "Estágio Stark"', 'ESTAGIO', 'Torre Stark (Manhattan)', 74, 'O Sr. Stark precisou que eu recalibrasse a cafeteira quântica com urgência.', 0],
    ['metro_quebrado', 'Preso na Linha 7 do Metrô', 'TRANSITO', 'Metrô de Nova York (Linha 7)', 82, 'O trem parou no túnel por causa de um guaxinim falante nos trilhos.', 0],
    ['dentista_emergencia', 'Dor de Dente de Emergência no Queens', 'SAUDE', 'Clínica Odonto Queens', 78, 'Abriu uma cárie súbita comendo churros. Não posso falar, estou anestesiado.', 0],
    ['congresso_paris', 'Viagem Relâmpago de Negócios para Paris', 'TRABALHO', 'Paris (França)', 65, 'Conferência internacional de tecnologia quântica com tudo pago.', 1],
    ['clube_xadrez', 'Campeonato Surpresa de Decatlo Acadêmico', 'ESTAGIO', 'Midtown High (Laboratório)', 85, 'O Ned esqueceu a calculadora científica e tive que montar outra do zero.', 0],
    ['gato_arvore', 'Ajudando a Vizinha a Tirar um Gato da Árvore', 'FAMILIA', 'Parque do Queens', 72, 'Era um gato muito teimoso e alto. Tive que improvisar uma escada.', 0],
    ['curso_magica', 'Praticando Truques de Baralho na Sala', 'FAMILIA', 'Residência Lang (Sala)', 88, 'Estava no porão treinando desaparecimento de moedas sem sinal de celular.', 0],
    ['gripe_gama', 'Viroses Sazonais / Atestado Médico', 'SAUDE', 'Em Casa (Repouso)', 80, 'Médico mandou evitar estresse, luz forte e qualquer coisa cor verde.', 0],
    ['reuniao_secretissima', 'Reunião Confidencial de Compliance', 'TRABALHO', 'Torre Stark (Subsolo)', 76, 'Assinei um NDA tão rígido que nem posso dizer em que andar eu estava.', 0],
    ['fila_correios', 'Preso na Fila Infinita dos Correios', 'TRANSITO', 'Agência Postal Central', 84, 'O sistema caiu bem na minha vez de postar uma encomenda registrada.', 0],
  ];

  for (const t of templates) {
    insertTemplate.run(...t);
  }

  // Pré-semeia 2 registros do Peter usando "estagio_stark" com Tia May para tornar
  // a detecção de Saturação (3ª vez) e Colisão de Fofoca (com MJ no mesmo grupo QUEENS_WHATSAPP)
  // demonstráveis imediatamente durante a apresentação!
  const insertLog = db.prepare(`
    INSERT INTO alibi_logs (hero_id, contact_id, template_id, proof_type, custom_note, credibility_score, exposure_delta, contradictions_json, verdict, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertLog.run(
    'peter',
    'tia_may',
    'estagio_stark',
    'EMAIL_JARVIS',
    'Primeira desculpa do mês — passou batido.',
    88,
    0,
    JSON.stringify([]),
    'APROVADO',
    new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
  );

  insertLog.run(
    'peter',
    'tia_may',
    'estagio_stark',
    'NENHUM',
    'Segunda vez na mesma semana — Tia May já levantou a sobrancelha.',
    64,
    12,
    JSON.stringify([
      {
        code: 'SATURACAO',
        severity: 'ALERTA',
        message: '2ª vez usando "Plantão Extra no Estágio Stark" com Tia May. Ela começou a desconfiar.',
        exposurePenalty: 12,
      },
    ]),
    'SUSPEITO',
    new Date(Date.now() - 1000 * 60 * 45).toISOString(),
  );

  db.prepare(`
    INSERT INTO banner_state (id, bpm, is_code_green, walls_broken, damage_cost_brl, wong_patience, updated_at)
    VALUES (1, 118, 0, 0, 0, 75, ?)
  `).run(now);

  db.prepare(`
    INSERT INTO banner_events (type, label, bpm_delta, resulting_bpm, note, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(
    'SYSTEM',
    'Monitor Biométrico Calibrado',
    0,
    118,
    'Bruce saiu de casa tranquilo, mas a previsão indica trânsito pesado na Ponte do Brooklyn.',
    now,
  );

  const insertNotebook = db.prepare(`
    INSERT INTO steve_notebook (title, category, completed, steve_comment, created_at)
    VALUES (?, ?, ?, ?, ?)
  `);

  const notebookItems = [
    ['Star Wars / Star Trek', 'CULTURA', 1, 'Gostei do sabre de luz, mas o escudo ainda é mais confiável na trincheira.', now],
    ['Entender o que é PIX e QR Code', 'TECNOLOGIA', 0, 'Por que apontamos uma câmera para um labirinto preto e branco para pagar o pão?', now],
    ['Explicar por que o Visão reprova no CAPTCHA', 'TECNOLOGIA', 0, 'Ele ficou sinceramente chateado com o botão "Não sou um robô".', now],
    ['Ayrton Senna (Fórmula 1)', 'CULTURA', 1, 'Bravura pura na chuva. Merecia uma medalha de honra.', now],
    ['Chaves (Vila do 8)', 'CULTURA', 0, 'O Sam jurou que esse tal de "Seu Madruga" também nunca paga o aluguel.', now],
    ['Não responder "OK." com ponto final no WhatsApp', 'SOBREVIVENCIA', 0, 'A Natasha disse que ponto final parece que estou bravo com o esquadrão.', now],
    ['Ouvir Nirvana e Rock dos anos 90', 'CULTURA', 1, 'Um pouco barulhento, mas ótimo ritmo para correr 20 km às 05h da manhã.', now],
    ['Descobrir o que significa "Deploy na sexta às 18h"', 'SOBREVIVENCIA', 0, 'O Tony riu quando eu perguntei se envolvia paraquedas.', now],
  ];

  for (const item of notebookItems) {
    insertNotebook.run(...item);
  }

  const insertFeed = db.prepare(`
    INSERT INTO activity_feed (module, severity, message, created_at)
    VALUES (?, ?, ?, ?)
  `);

  insertFeed.run('SISTEMA', 'INFO', 'VIDA DUPLA OS inicializado. 8 Vingadores sincronizados com agendas civis.', now);
  insertFeed.run('ALIBI', 'WARN', 'Peter Parker já usou "Estágio Stark" 2x com a Tia May. Próxima repetição ativará alerta de contradição!', now);
  insertFeed.run('LOGISTICA', 'CRITICAL', 'COLISÃO ATIVA: Assalto do Abutre (14:50) bate direto com a Prova de Física do Peter (15:00)!', now);
}
