import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

describe('index.html contract', () => {
  it('title', () => {
    expect(html).toContain('<title>はたらくATS｜HRモンスター</title>');
  });
  it('canonical and og:url point to top', () => {
    expect(html).toContain('<link rel="canonical" href="https://hr-monster.io/"');
    expect(html).toContain('property="og:url" content="https://hr-monster.io/"');
  });
  it('noscript has CTA', () => {
    expect(html).toMatch(/<noscript>[\s\S]*href="\/create_client"[\s\S]*<\/noscript>/);
  });
  it('has no /working-ats/ path', () => {
    expect(html).not.toContain('/working-ats/');
  });
});
