import {
  parseVersion,
  compareVersions,
  bump,
  prodTag,
  testTag,
  versionFromProdTag,
  buildFromTestTag,
} from '../src/version';

describe('lecture des numéros de version', () => {
  it('comprend X.Y.Z et rejette le reste', () => {
    expect(parseVersion('1.2.3')).toEqual({ major: 1, minor: 2, patch: 3 });
    expect(parseVersion('1.2')).toBeNull();
    expect(parseVersion('v1.2.3')).toBeNull();
  });
});

describe('comparaison de versions', () => {
  it('compare nombre par nombre, pas alphabétiquement', () => {
    expect(compareVersions('1.0.0', '1.0.0')).toBe(0);
    expect(compareVersions('1.0.0', '1.0.1')).toBe(-1);
    expect(compareVersions('1.10.0', '1.9.0')).toBe(1);
    expect(compareVersions('2.0.0', '1.99.99')).toBe(1);
  });

  it('ne propose pas une mise à jour vers la version déjà installée', () => {
    expect(compareVersions('1.2.0', '1.2.0') > 0).toBe(false);
  });
});

describe('incrément de version', () => {
  it('applique correctif, nouveautés et grosse version', () => {
    expect(bump('1.2.3', 'patch')).toBe('1.2.4');
    expect(bump('1.2.3', 'minor')).toBe('1.3.0');
    expect(bump('1.2.3', 'major')).toBe('2.0.0');
  });
});

describe('tags de release', () => {
  it('fabrique les tags attendus', () => {
    expect(prodTag('the-five-crowns', '1.2.0')).toBe('the-five-crowns-v1.2.0');
    expect(testTag('the-five-crowns', 42)).toBe('the-five-crowns-test-42');
  });

  it("ignore les releases d'une autre app ou d'une autre variante", () => {
    expect(versionFromProdTag('the-five-crowns', 'the-five-crowns-v1.2.0')).toBe('1.2.0');
    expect(versionFromProdTag('the-five-crowns', 'skyjo-v1.2.0')).toBeNull();
    expect(versionFromProdTag('the-five-crowns', 'the-five-crowns-test-42')).toBeNull();
    expect(buildFromTestTag('the-five-crowns', 'the-five-crowns-test-42')).toBe(42);
    expect(buildFromTestTag('the-five-crowns', 'the-five-crowns-v1.2.0')).toBeNull();
    expect(buildFromTestTag('the-five-crowns', 'the-five-crowns-test-abc')).toBeNull();
  });
});
