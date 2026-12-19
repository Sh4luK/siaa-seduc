const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');

const BASE = 'http://localhost:3000';
const FRAMES_DIR = path.join(__dirname, 'frames');
fs.mkdirSync(FRAMES_DIR, { recursive: true });

const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const frames = [];
let startTs = null;
let endTs = null;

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

async function smoothScroll(page, totalSteps = 14) {
  for (let i = 0; i < totalSteps; i++) {
    await page.evaluate(() => window.scrollBy({ top: 160, behavior: 'smooth' }));
    await sleep(260);
  }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
  await sleep(600);
}

async function main() {
  const browser = await puppeteer.launch({
    executablePath: '/usr/bin/google-chrome',
    headless: true,
    args: ['--no-sandbox', '--hide-scrollbars', '--force-device-scale-factor=1', '--window-size=1600,900'],
    defaultViewport: { width: 1600, height: 900 },
  });
  const page = await browser.newPage();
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
  await page.setContent(slideHtml('SIAA-SEDUC', [
    'Sistema Integrado de Acompanhamento Acadêmico',
    'Tutorial de uso — Perfil Coordenador',
    '<small>FAPEPI · SEDUC-PI · CETI Calisto Lobo</small>',
  ]));
  await sleep(5000);

  // ---- Login ----
  await page.setContent(slideHtml('1 · Acesso ao sistema', ['Login da coordenação']));
  await sleep(2200);
  await page.goto(`${BASE}/coordenacao/login`, { waitUntil: 'networkidle2', timeout: 60000 });
  await sleep(1500);
  await page.click('#nome_completo');
  await page.type('#nome_completo', 'JOSE IRAILDES CIPRIANO RIBEIRO FILHO', { delay: 45 });
  await sleep(400);
  await page.click('#senha');
  await page.type('#senha', 'JOSE123', { delay: 90 });
  await sleep(500);
  await page.click('button[type="submit"]');
  await page.waitForFunction(() => location.pathname === '/coordenacao', { timeout: 30000 });
  await sleep(2500);
  await smoothScroll(page);

  // ---- Tour pelos módulos ----
  const modules = [
    ['/coordenacao/professores', '2 · Professores', ['Cadastro e gestão dos docentes da escola']],
    ['/coordenacao/alunos', '3 · Alunos', ['Cadastro, turmas e dados dos estudantes']],
    ['/coordenacao/disciplinas', '4 · Disciplinas', ['Disciplinas ofertadas pela escola']],
    ['/coordenacao/notas', '5 · Notas', ['Acompanhamento das notas lançadas']],
    ['/coordenacao/frequencias', '6 · Frequências', ['Monitoramento da frequência escolar']],
    ['/coordenacao/horarios', '7 · Horários', ['Grade horária das turmas']],
    ['/coordenacao/calendario', '8 · Calendário', ['Calendário escolar unificado']],
    ['/coordenacao/comunicados', '9 · Comunicados', ['Avisos e comunicados para a comunidade']],
    ['/coordenacao/avaliacoes', '10 · Avaliações', ['Avaliações e correções']],
    ['/coordenacao/advertencias', '11 · Advertências', ['Registro de advertências disciplinares']],
    ['/coordenacao/mensagem', '12 · Mensagens', ['Comunicação com responsáveis']],
    ['/coordenacao/solicitacoes', '13 · Solicitações', ['Solicitações pendentes de alunos e responsáveis']],
  ];

  for (const [route, title, lines] of modules) {
    await page.setContent(slideHtml(title, lines));
    await sleep(2000);
    await page.goto(`${BASE}${route}`, { waitUntil: 'networkidle2', timeout: 60000 });
    await sleep(2500);
    await smoothScroll(page, 12);
  }

  // ---- Encerramento ----
  await page.setContent(slideHtml('Obrigado!', [
    'Dúvidas sobre a plataforma? Consulte a documentação em /documentacao',
    '<small>SIAA-SEDUC · Equipe Seduc Tec</small>',
  ]));
  await sleep(4500);

  endTs = frames.length ? frames[frames.length - 1].t + 4.5 : 0;
  await browser.close();

  // ---- Gera lista para o ffmpeg ----
  const list = path.join(__dirname, 'frames.txt');
  let out = '';
  frames.forEach((f, i) => {
    const dur = i + 1 < frames.length ? Math.max(frames[i + 1].t - f.t, 0.04) : 4.5;
    out += `file '${path.join(FRAMES_DIR, f.file)}'\nduration ${dur.toFixed(3)}\n`;
  });
  // concat exige repetir o último arquivo
  if (frames.length) out += `file '${path.join(FRAMES_DIR, frames[frames.length - 1].file)}'\n`;
  fs.writeFileSync(list, out);
  console.log(`frames: ${frames.length}`);
}

main().catch(e => { console.error(e); process.exit(1); });
