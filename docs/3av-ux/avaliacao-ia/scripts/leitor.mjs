// Percorre a tarefa do roteiro do VoiceOver só pelo teclado e registra, a cada parada, o papel e o
// nome acessível que o navegador entrega ao leitor de tela, mais os anúncios das regiões ao vivo.
// Não é o VoiceOver: é a árvore de acessibilidade que ele lê. Uso: node .expo/av3/leitor.mjs
import { chromium } from 'playwright';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const s = JSON.parse(readFileSync('.expo/av3/seed.json', 'utf8'));
const out = '.expo/av3/leitor';
mkdirSync(out, { recursive: true });
const base = 'http://127.0.0.1:4173';
const browser = await chromium.launch({ executablePath: '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser' });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-BR', timezoneId: 'America/Sao_Paulo', colorScheme: 'dark' });
await ctx.addInitScript(() => {
  window.__anuncios = [];
  const seen = new WeakMap();
  const grab = () => {
    for (const el of document.querySelectorAll('[role=alert],[role=status],[aria-live]:not([aria-live=off])')) {
      const t = (el.innerText || el.textContent || '').trim().replace(/\s+/g, ' ');
      if (t && seen.get(el) !== t) { seen.set(el, t); window.__anuncios.push({ papel: el.getAttribute('role') || 'aria-live=' + el.getAttribute('aria-live'), texto: t }); }
    }
  };
  new MutationObserver(grab).observe(document, { subtree: true, childList: true, characterData: true });
});
const page = await ctx.newPage();
const log = [];
const t0 = Date.now();
let passo = '';
const foco = async () => {
  const snap = await page.locator(':focus').ariaSnapshot({ timeout: 2000 }).catch(() => '(nada em foco)');
  return snap.split('\n')[0].replace(/^- /, '').replace(/:$/, '');
};
const anuncios = async () => page.evaluate(() => window.__anuncios.splice(0));
const titulos = async () => (await page.locator('body').ariaSnapshot()).split('\n').filter((l) => /- heading /.test(l)).map((l) => l.trim().replace(/^- /, ''));
const registra = (o) => { log.push({ passo, s: ((Date.now() - t0) / 1000).toFixed(1), ...o }); console.log(passo, JSON.stringify(o)); };
async function tabAte(teste, max = 40) {
  const paradas = [];
  for (let i = 1; i <= max; i++) {
    await page.keyboard.press('Tab');
    const f = await foco();
    paradas.push(f);
    if (teste(f)) { registra({ tabs: i, chegou: f, paradas }); return f; }
  }
  registra({ erro: 'não achou em ' + max + ' tabs', paradas });
  throw new Error('parou em ' + passo);
}
const espera = (ms) => page.waitForTimeout(ms);

try {
  passo = '0 Entrar: abrir'; await page.goto(base + '/entrar'); await espera(2500); await anuncios();
  registra({ titulos: await titulos(), titulo_pagina: await page.title() });
  passo = '1 E-mail'; await tabAte((f) => /textbox "E-?mail/i.test(f)); await page.keyboard.type(s.viewer);
  passo = '2 Senha'; await tabAte((f) => /textbox "Senha/i.test(f)); await page.keyboard.type('senha-errada-123');
  passo = '2b Mostrar senha'; await tabAte((f) => /button/.test(f), 3);
  passo = '3a Entrar com senha errada'; await tabAte((f) => /button "Entrar"/.test(f), 6); await page.keyboard.press('Enter'); await espera(3500);
  registra({ anuncios: await anuncios(), foco_depois: await foco() });
  await page.screenshot({ path: `${out}/3a-erro.png` });
  passo = '3b Corrigir a senha'; await page.getByTestId('login-password').focus(); await page.keyboard.press('ControlOrMeta+a'); await page.keyboard.type(s.password);
  await tabAte((f) => /button "Entrar"/.test(f), 6); await page.keyboard.press('Enter');
  await page.getByRole('heading', { name: 'Grupos', level: 1 }).waitFor({ timeout: 15000 }); await espera(1500);
  registra({ titulos: await titulos(), titulo_pagina: await page.title(), anuncios: await anuncios(), foco_depois: await foco() });
  passo = '4 Aba Agenda'; await tabAte((f) => /"Agenda/.test(f) && /(tab|link|button)/.test(f)); await page.keyboard.press('Enter'); await espera(2500);
  registra({ url: page.url().replace(base, ''), titulos: await titulos(), titulo_pagina: await page.title(), foco_depois: await foco() });
  passo = '5 Achar o racha de quinta'; await tabAte((f) => /(link|button) ".*(Arena|Racha de Quinta)/.test(f) && !/Atualizar/.test(f));
  passo = '6 Abrir o racha'; await page.keyboard.press('Enter'); await espera(3000);
  registra({ url: page.url().replace(base, ''), titulos: await titulos(), titulo_pagina: await page.title(), foco_depois: await foco() });
  await page.screenshot({ path: `${out}/6-racha.png` });
  passo = '7 Vou jogar'; await tabAte((f) => /button "Vou jogar"/.test(f)); await anuncios(); await page.keyboard.press('Enter'); await espera(3500);
  registra({ anuncios: await anuncios(), foco_depois: await foco() });
  await page.screenshot({ path: `${out}/7-confirmado.png` });
  passo = '8 Conferir'; const arvore = await page.locator('main').first().ariaSnapshot().catch(async () => page.locator('body').ariaSnapshot());
  registra({ trechos: arvore.split('\n').filter((l) => /(\d+\s*\/\s*10|\d+ de 10|confirmad|Você)/i.test(l)).map((l) => l.trim()).slice(0, 12) });
  writeFileSync(`${out}/arvore-racha.txt`, arvore);
  passo = '9 Desfazer (volta o seed ao estado inicial)';
  const sair = page.getByRole('button', { name: /(Não vou|Desistir|Sair d)/ }).first();
  if (await sair.count()) { await sair.click(); await espera(1500); const conf = page.getByRole('button', { name: /(Sim|Confirmar|Desistir|Sair)/ }).last(); if (await conf.count()) await conf.click().catch(() => {}); await espera(2000); }
  registra({ anuncios: await anuncios(), vou_jogar_de_volta: await page.getByRole('button', { name: 'Vou jogar' }).count() });
} catch (e) {
  console.log('ERRO', passo, e.message.split('\n')[0]);
  await page.screenshot({ path: `${out}/erro.png` }).catch(() => {});
} finally {
  writeFileSync(`${out}/registro.json`, JSON.stringify(log, null, 2));
  await browser.close();
}
