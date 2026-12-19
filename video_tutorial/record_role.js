const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');

const BASE = 'http://localhost:3000';
const ROLE = process.argv[2];
if (!ROLE) { console.error('uso: node record_role.js <coordenacao|professor|aluno|responsavel>'); process.exit(1); }

const FRAMES_DIR = path.join(__dirname, `frames_${ROLE}`);
fs.mkdirSync(FRAMES_DIR, { recursive: true });

const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const frames = [];       // {file, t}
const holds = {};        // holds[i] = duração explícita (s) para o frame i
let startTs = null;

function slideHtml(title, lines) {
  const lis = (lines || []).map(l => `<p>${l}</p>`).join('');
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    html,body{margin:0;height:100%;background:#0f2540;color:#fff;font-family:Arial,Helvetica,sans-serif;display:flex;align-items:center;justify-content:center}
    .card{text-align:center;max-width:1100px}
    h1{font-size:64px;margin:0 0 10px;letter-spacing:1px}
    .bar{width:120px;height:6px;background:#f2b134;margin:18px auto;border-radius:3px}
    p{font-size:26px;color:#cfe0f0;margin:10px 0}
    small{font-size:18px;color:#8fb3d9}
  </style></head><body><div class="card">
    <h1>${title}</h1><div class="bar"></div>${lis}
  </div></body></html>`;
}

// ===== configurações por perfil =====
const CFG = {
  coordenacao: {
    title: 'SIAA-SEDUC · Tutorial de uso — Perfil Coordenação',
    loginRoute: '/coordenacao/login',
    homeRoute: '/coordenacao',
    credenciais: 'Nome completo + senha da coordenação',
    async login(page) {
      await page.waitForSelector('#nome_completo', { timeout: 30000 });
      await page.type('#nome_completo', 'JOSE IRAILDES CIPRIANO RIBEIRO FILHO', { delay: 40 });
      await sleep(300);
      await page.type('#senha', 'JOSE123', { delay: 80 });
      await sleep(400);
      await page.click('button[type="submit"]');
      await page.waitForFunction(() => location.pathname === '/coordenacao', { timeout: 40000 });
    },
    modules: [
      ['/coordenacao/professores', 'Professores', 'Cadastro e gestão dos docentes'],
      ['/coordenacao/alunos', 'Alunos', 'Cadastro, turmas e dados dos estudantes'],
      ['/coordenacao/disciplinas', 'Disciplinas', 'Disciplinas ofertadas pela escola'],
      ['/coordenacao/notas', 'Notas', 'Acompanhamento das notas lançadas'],
      ['/coordenacao/frequencias', 'Frequências', 'Monitoramento da frequência'],
      ['/coordenacao/horarios', 'Horários', 'Grade horária das turmas'],
      ['/coordenacao/calendario', 'Calendário', 'Calendário escolar unificado'],
      ['/coordenacao/comunicados', 'Comunicados', 'Avisos para a comunidade'],
      ['/coordenacao/avaliacoes', 'Avaliações', 'Avaliações e correções'],
      ['/coordenacao/advertencias', 'Advertências', 'Advertências disciplinares'],
      ['/coordenacao/mensagem', 'Mensagens', 'Comunicação com responsáveis'],
      ['/coordenacao/solicitacoes', 'Solicitações', 'Solicitações pendentes'],
    ],
  },

  professor: {
    title: 'SIAA-SEDUC · Tutorial de uso — Perfil Professor',
    loginRoute: '/professor/login',
    homeRoute: '/professor',
    credenciais: 'FRED PAIXÃO E SILVA · senha FRED123',
    async login(page) {
      await page.waitForSelector('input[name="nome_completo"]', { timeout: 30000 });
      await page.type('input[name="nome_completo"]', 'FRED PAIXÃO E SILVA', { delay: 40 });
      await sleep(300);
      await page.type('input[type="password"]', 'FRED123', { delay: 80 });
      await sleep(400);
      await page.evaluate(() => {
        const btn = [...document.querySelectorAll('button')].find(b => /entrar/i.test(b.innerText));
        btn?.click();
      });
      await page.waitForFunction(() => location.pathname === '/professor', { timeout: 40000 });
    },
    modules: [
      ['/professor/turmas', 'Minhas turmas', 'Suas turmas e alunos vinculados'],
      ['/professor/calendario', 'Calendário Escolar', 'Eventos e datas letivas'],
      ['/professor/frequencia', 'Frequência', 'Registro de presença por turma'],
      ['/professor/conteudos', 'Conteúdos', 'Materiais e conteúdos de aula'],
      ['/professor/comunicados', 'Comunicados', 'Avisos para alunos e responsáveis'],
      ['/professor/atividades', 'Atividades', 'Criação e correção de atividades'],
      ['/professor/avaliacoes', 'Avaliações', 'Avaliações e correções'],
      ['/professor/notas', 'Lançar notas', 'Lançamento de notas por turma'],
      ['/professor/horarios', 'Horários', 'Grade horária das suas turmas'],
      ['/professor/mensagem', 'Mensagens', 'Comunicação com alunos e responsáveis'],
    ],
  },

  aluno: {
    title: 'SIAA-SEDUC · Tutorial de uso — Perfil Aluno',
    loginRoute: '/aluno/login',
    homeRoute: '/aluno',
    credenciais: 'Nome completo + senha individual',
    async login(page) {
      await page.waitForSelector('input[name="full_name"]', { timeout: 30000 });
      await page.type('input[name="full_name"]', 'AGLEIDSON DOS SANTOS LIMA', { delay: 35 });
      await sleep(300);
      await page.evaluate(() => {
        const btn = [...document.querySelectorAll('button')].find(b => /verificar/i.test(b.innerText));
        btn?.click();
      });
      // aguarda o campo de senha ser liberado
      await page.waitForFunction(() => {
        const p = document.querySelector('input[type="password"]');
        return p && !p.readOnly;
      }, { timeout: 30000 });
      await page.type('input[type="password"]', '12345678', { delay: 80 });
      await sleep(400);
      await page.evaluate(() => {
        const btn = [...document.querySelectorAll('button')].find(b => /entrar/i.test(b.innerText));
        btn?.click();
      });
      await page.waitForFunction(() => location.pathname === '/aluno', { timeout: 40000 });
    },
    modules: [
      ['/aluno/conteudos', 'Conteúdos', 'Materiais publicados pelos professores'],
      ['/aluno/atividades', 'Atividades', 'Atividades para fazer e enviar'],
      ['/aluno/frequencia', 'Frequência', 'Seu histórico de presença'],
      ['/aluno/boletim', 'Boletim', 'Suas notas e desempenho'],
      ['/aluno/cronograma', 'Cronograma', 'Calendário de avaliações e prazos'],
      ['/aluno/horarios', 'Horários', 'Sua grade horária semanal'],
      ['/aluno/solicitacoes', 'Responsáveis', 'Gerencie seus responsáveis vinculados'],
    ],
  },

  responsavel: {
    title: 'SIAA-SEDUC · Tutorial de uso — Perfil Responsável',
    loginRoute: '/responsavel/login',
    homeRoute: '/responsavel',
    credenciais: 'Nome completo + senha individual',
    async login(page) {
      await page.waitForSelector('input[type="text"]', { timeout: 30000 });
      await page.type('input[type="text"]', 'MARIA DAS GRAÇAS SOUZA', { delay: 40 });
      await sleep(300);
      await page.type('input[type="password"]', 'MARIA123', { delay: 80 });
      await sleep(400);
      await page.click('button[type="submit"]');
      await page.waitForFunction(() => location.pathname === '/responsavel', { timeout: 40000 });
    },
    // módulos resolvidos em runtime (precisam do id do aluno vinculado)
    responsavelModules: [
      ['boletim', 'Boletim', 'Notas e desempenho do estudante'],
      ['frequencia', 'Frequência', 'Histórico de presença'],
      ['avaliacoes', 'Avaliações', 'Avaliações e resultados'],
      ['comunicados', 'Comunicados', 'Avisos da escola'],
      ['horario', 'Horário', 'Grade horária do estudante'],
      ['calendario', 'Calendário', 'Calendário escolar'],
      ['advertencias', 'Advertências', 'Registros disciplinares'],
      ['mensagem', 'Mensagens', 'Comunicação com a escola'],
    ],
  },
};

const cfg = CFG[ROLE];
if (!cfg) { console.error('perfil desconhecido'); process.exit(1); }

// ===== controle de requests em voo (para detectar fim do carregamento) =====
let inFlight = 0;

async function waitContent(page, timeout = 60000) {
  const t0 = Date.now();
  let quietSince = null;
  let textQuietSince = null;
  while (Date.now() - t0 < timeout) {
    const state = await page.evaluate(() => {
      const txt = document.body ? document.body.innerText : '';
      return {
        ready: document.readyState === 'complete',
        loadingText: /carregando|verificando credenciais|aguarde|loading/i.test(txt),
      };
    }).catch(() => ({ ready: false, loadingText: true }));
    const netQuiet = inFlight === 0 && state.ready;
    if (netQuiet && !state.loadingText) {
      if (quietSince === null) quietSince = Date.now();
      if (Date.now() - quietSince > 800) return true;
    } else {
      quietSince = null;
    }
    // fallback: se a rede está quieta ha muito tempo, o texto de "carregando"
    // provavelmente é residual — não vale travar a gravação por causa dele
    if (netQuiet) {
      if (textQuietSince === null) textQuietSince = Date.now();
      if (Date.now() - textQuietSince > 8000) return true;
    } else {
      textQuietSince = null;
    }
    await sleep(250);
  }
  console.warn('waitContent: timeout atingido');
  return false;
}

// Navega e espera o conteúdo carregar; depois exibe o topo da página por `dwell` ms.
async function gotoSettled(page, route, dwell = 2600) {
  await page.goto(`${BASE}${route}`, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await waitContent(page);
  await sleep(dwell);
}

async function slide(page, title, lines, secs = 2.0, holdSecs = null) {
  await page.setContent(slideHtml(title, lines));
  await sleep(secs * 1000);
  const idx = frames.length - 1;
  if (idx >= 0) holds[idx] = (holdSecs ?? secs) + 0.3;
}

async function main() {
  const browser = await puppeteer.launch({
    executablePath: '/usr/bin/google-chrome',
    headless: true,
    args: ['--no-sandbox', '--hide-scrollbars', '--force-device-scale-factor=1', '--window-size=1600,900'],
    defaultViewport: { width: 1600, height: 900 },
  });
  const page = await browser.newPage();
  page.on('request', () => inFlight++);
  page.on('requestfinished', () => inFlight--);
  page.on('requestfailed', () => inFlight--);

  const client = await page.createCDPSession();
  await client.send('Page.startScreencast', { format: 'jpeg', quality: 85, everyNthFrame: 1 });
  client.on('Page.screencastFrame', (ev) => {
    if (startTs === null) startTs = ev.metadata.timestamp;
    const name = `f_${String(frames.length).padStart(5, '0')}.jpg`;
    fs.writeFileSync(path.join(FRAMES_DIR, name), Buffer.from(ev.data, 'base64'));
    frames.push({ file: name, t: ev.metadata.timestamp - startTs });
    client.send('Page.screencastFrameAck', { sessionId: ev.sessionId }).catch(() => {});
  });

  // ---- Introdução ----
  await page.setContent(slideHtml(cfg.title, [cfg.credenciais, '<small>FAPEPI · SEDUC-PI</small>']));
  await sleep(5000);
  holds[frames.length - 1] = 5.3;

  // ---- Login ----
  await slide(page, '1 · Acesso ao sistema', ['Login do perfil'], 2.0);
  await gotoSettled(page, cfg.loginRoute, 800);
  await cfg.login(page);
  await page.waitForFunction(
    (home) => location.pathname === home || location.pathname.startsWith(home + '/'),
    { timeout: 60000 },
    cfg.homeRoute
  );
  await waitContent(page);
  await sleep(2000);

  // ---- Painel inicial (detalhe) ----
  await slide(page, '2 · Painel inicial', ['Visão geral e atalhos'], 1.8);
  await gotoSettled(page, cfg.homeRoute);

  // ---- Módulos ----
  let modules = cfg.modules || [];
  if (cfg.responsavelModules) {
    // descobre o id do aluno vinculado na página do responsável
    const alunoId = await page.evaluate(() => {
      const a = [...document.querySelectorAll('a[href*="/responsavel/"]')]
        .map(x => x.getAttribute('href'))
        .find(h => /\/responsavel\/\d+/.test(h));
      const m = a && a.match(/\/responsavel\/(\d+)/);
      return m ? m[1] : null;
    });
    if (!alunoId) throw new Error('Não foi possível identificar o aluno vinculado ao responsável.');
    console.log('alunoId =', alunoId);
    modules = cfg.responsavelModules.map(([sub, t, d]) => [`/responsavel/${alunoId}/${sub}`, t, d]);
  }

  let n = 3;
  for (const [route, title, desc] of modules) {
    await slide(page, `${n} · ${title}`, [desc], 1.8);
    await gotoSettled(page, route);
    n++;
  }

  // ---- Encerramento ----
  await slide(page, 'Obrigado!', [
    'Dúvidas? Consulte a documentação em /documentacao',
    '<small>SIAA-SEDUC · Equipe Seduc Tec</small>',
  ], 4.2, 4.5);

  await browser.close();

  // ---- Gera lista para o ffmpeg (tempo real; holds só para slides estáticos) ----
  const list = path.join(__dirname, `frames_${ROLE}.txt`);
  let out = '';
  frames.forEach((f, i) => {
    let dur;
    if (holds[i] != null) {
      dur = holds[i];
    } else if (i + 1 < frames.length) {
      dur = Math.max(frames[i + 1].t - f.t, 0.04);
    } else {
      dur = 1.0;
    }
    out += `file '${path.join(FRAMES_DIR, f.file)}'\nduration ${dur.toFixed(3)}\n`;
  });
  if (frames.length) out += `file '${path.join(FRAMES_DIR, frames[frames.length - 1].file)}'\n`;
  fs.writeFileSync(list, out);
  console.log(`${ROLE}: frames=${frames.length}`);
}

main().catch(e => { console.error(e); process.exit(1); });
