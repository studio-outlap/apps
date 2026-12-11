/**
 * @jest-environment node
 */
// Pages publiques de studio-outlap.com (politique de confidentialité exigée par Google Play).
import worker, { PAGES } from '../worker.js';

const get = (path: string, method = 'GET') =>
  worker.fetch(new Request(`https://studio-outlap.com${path}`, { method }));

describe('studio-outlap.com', () => {
  it('sert la politique en français et en anglais, avec ou sans « / » final', async () => {
    for (const [path, lang] of [
      ['/the-five-crowns/confidentialite', 'fr'],
      ['/the-five-crowns/confidentialite/', 'fr'],
      ['/the-five-crowns/privacy', 'en'],
    ]) {
      const r = await get(path!);
      expect(r.status).toBe(200);
      expect(r.headers.get('content-type')).toContain('text/html');
      const html = await r.text();
      expect(html).toContain(`<html lang="${lang}">`);
      expect(html).toContain('mailto:contact@studio-outlap.com');
    }
  });

  it('dit ce qui est vrai : rien de collecté, tout reste sur le téléphone', () => {
    const fr = PAGES['/the-five-crowns/confidentialite'];
    expect(fr).toContain('ne collecte aucune donnée personnelle');
    expect(fr).toContain('uniquement sur votre');
    expect(fr).toMatch(/aucune publicité/);
    const en = PAGES['/the-five-crowns/privacy'];
    expect(en).toContain('does not collect any personal data');
    expect(en).toContain('only on your phone');
  });

  it('pages sans script, protégées, et 404 ailleurs', async () => {
    for (const html of Object.values(PAGES)) expect(html).not.toMatch(/<script/i);
    const r = await get('/the-five-crowns/confidentialite');
    expect(r.headers.get('content-security-policy')).toContain("default-src 'none'");
    expect((await get('/')).status).toBe(404);
    expect((await get('/the-five-crowns/confidentialite', 'POST')).status).toBe(405);
    expect(await (await get('/the-five-crowns/privacy', 'HEAD')).text()).toBe('');
    const redir = await get('/the-five-crowns');
    expect(redir.status).toBe(302);
    expect(redir.headers.get('location')).toBe(
      'https://studio-outlap.com/the-five-crowns/confidentialite',
    );
  });
});
