// WCAG 1.4.4: notebook de 1280 × 800 com o zoom do navegador em 200% = 640 × 400 px CSS a 2x.
import { chromium } from 'playwright';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const s = JSON.parse(readFileSync('.expo/av3/seed.json', 'utf8'));
const base = 'http://127.0.0.1:4173', out = '.expo/av3/zoom200'; mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ executablePath: '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser' });
const ctx = await browser.newContext({ viewport: { width: 640, height: 400 }, deviceScaleFactor: 2, locale: 'pt-BR', timezoneId: 'America/Sao_Paulo', colorScheme: 'dark' });
const page = await ctx.newPage();
const res = [];
const check = async (nome, rota) => {
  await page.goto(base + rota); await page.waitForTimeout(2000);
  const r = await page.evaluate(() => {
    const doc = document.documentElement;
    const cortados = [...document.querySelectorAll('h1,h2,h3,button,a,[role=button],label,p,span,div')]
      .filter((e) => e.children.length === 0 && e.textContent.trim() && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== 'visible')
      .map((e) => e.textContent.trim().slice(0, 40)).slice(0, 5);
    return { rolagemHorizontal: doc.scrollWidth > doc.clientWidth, cortados };
  });
  await page.screenshot({ path: `${out}/${nome}.png`, fullPage: true });
  res.push({ tela: nome, ...r });
};
await check('entrar', '/entrar');
await check('criar-conta', '/criar-conta');
await check('404', '/link-quebrado');
await page.goto(base + '/entrar');
await page.getByTestId('login-email').fill(s.owner);
await page.getByTestId('login-password').fill(s.password);
await page.getByRole('button', { name: 'Entrar', exact: true }).click();
await page.getByRole('heading', { name: 'Grupos', level: 1 }).waitFor();
for (const [n, p] of [['grupos', '/grupos'], ['agenda', '/rachas'], ['racha', `/rachas/${s.m1}`], ['grupo', `/grupos/${s.groupId}`], ['criar-racha', '/criar-racha'], ['perfil', '/perfil']]) await check(n, p);
await browser.close();
writeFileSync(`${out}/resumo.json`, JSON.stringify(res, null, 2));
console.table(res.map((r) => ({ ...r, cortados: r.cortados.join(' | ') })));
