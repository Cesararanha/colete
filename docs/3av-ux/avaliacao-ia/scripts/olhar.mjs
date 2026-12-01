// Abre uma tela do Colete local como uma pessoa no celular e devolve o print e o texto.
// Uso: node .expo/av3/olhar.mjs <dono|jogador|anonimo> <rota> <saida.png> [--clicar "texto"] [--preencher "rótulo=valor"] ...
// Rotas com :grupo, :racha1 e :racha2 viram os ids do seed.
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';

const s = JSON.parse(readFileSync('.expo/av3/seed.json', 'utf8'));
const [conta, rotaBruta, saida, ...resto] = process.argv.slice(2);
if (!conta || !rotaBruta || !saida) {
  console.error('Uso: node .expo/av3/olhar.mjs <dono|jogador|anonimo> <rota> <saida.png> [--clicar "texto"] [--preencher "rótulo=valor"]');
  process.exit(2);
}
const rota = rotaBruta.replace(':grupo', s.groupId).replace(':racha1', s.m1).replace(':racha2', s.m2);
const base = 'http://127.0.0.1:4173';
const browser = await chromium.launch({ executablePath: '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser' });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, locale: 'pt-BR', timezoneId: 'America/Sao_Paulo', colorScheme: 'dark', isMobile: true, hasTouch: true });
const page = await ctx.newPage();
try {
  if (conta !== 'anonimo') {
    await page.goto(base + '/entrar');
    await page.getByTestId('login-email').fill(conta === 'dono' ? s.owner : s.viewer);
    await page.getByTestId('login-password').fill(s.password);
    await page.getByRole('button', { name: 'Entrar', exact: true }).click();
    await page.getByRole('heading', { name: 'Grupos', level: 1 }).waitFor({ timeout: 15000 });
  }
  await page.goto(base + rota);
  await page.waitForTimeout(2000);
  for (let i = 0; i < resto.length; i += 2) {
    const [acao, valor] = [resto[i], resto[i + 1]];
    if (acao === '--clicar') {
      await page.getByText(valor, { exact: false }).first().click({ timeout: 8000 });
      console.log(`> cliquei em "${valor}"`);
    } else if (acao === '--preencher') {
      const [rotulo, v] = valor.split('=');
      await page.getByLabel(rotulo, { exact: false }).first().fill(v ?? '', { timeout: 8000 });
      console.log(`> preenchi "${rotulo}"`);
    }
    await page.waitForTimeout(1500);
  }
  await page.screenshot({ path: saida, fullPage: true });
  const texto = (await page.evaluate(() => document.body.innerText)).replace(/\n{3,}/g, '\n\n').slice(0, 4000);
  const controles = await page.evaluate(() =>
    [...document.querySelectorAll('button,a,[role=button],[role=link],[role=tab],input,textarea,select')]
      .filter((e) => e.getBoundingClientRect().width > 0)
      .map((e) => {
        const r = e.getBoundingClientRect();
        const nome = (e.getAttribute('aria-label') || e.innerText || e.getAttribute('placeholder') || '').trim().replace(/\s+/g, ' ').slice(0, 80);
        return `${e.getAttribute('role') || e.tagName.toLowerCase()} "${nome}" ${Math.round(r.width)}x${Math.round(r.height)}${e.getAttribute('aria-disabled') === 'true' || e.disabled ? ' (desabilitado)' : ''}`;
      }));
  console.log(`URL: ${page.url().replace(base, '')}\nPRINT: ${saida}\n\n--- TEXTO NA TELA ---\n${texto}\n\n--- CONTROLES (nome acessível, largura x altura em px) ---\n${controles.join('\n')}`);
} catch (e) {
  await page.screenshot({ path: saida, fullPage: true }).catch(() => {});
  console.log(`ERRO: ${e.message.split('\n')[0]}\nPRINT do estado atual: ${saida}`);
} finally {
  await browser.close();
}
