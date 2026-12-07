import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  parseVersion, compareVersions, bump,
  prodTag, testTag, versionFromProdTag, buildFromTestTag,
} from '../src/version.ts';

test('parseVersion', () => {
  assert.deepEqual(parseVersion('1.2.3'), { major: 1, minor: 2, patch: 3 });
  assert.equal(parseVersion('1.2'), null);
  assert.equal(parseVersion('v1.2.3'), null);
});

test('compareVersions', () => {
  assert.equal(compareVersions('1.0.0', '1.0.0'), 0);
  assert.equal(compareVersions('1.0.0', '1.0.1'), -1);
  assert.equal(compareVersions('1.10.0', '1.9.0'), 1);
  assert.equal(compareVersions('2.0.0', '1.99.99'), 1);
});

test('bump', () => {
  assert.equal(bump('1.2.3', 'patch'), '1.2.4');
  assert.equal(bump('1.2.3', 'minor'), '1.3.0');
  assert.equal(bump('1.2.3', 'major'), '2.0.0');
});

test('tags', () => {
  assert.equal(prodTag('the-five-crowns', '1.2.0'), 'the-five-crowns-v1.2.0');
  assert.equal(testTag('the-five-crowns', 42), 'the-five-crowns-test-42');
});

test("un tag d'une autre app est ignoré", () => {
  assert.equal(versionFromProdTag('the-five-crowns', 'the-five-crowns-v1.2.0'), '1.2.0');
  assert.equal(versionFromProdTag('the-five-crowns', 'skyjo-v1.2.0'), null);
  assert.equal(versionFromProdTag('the-five-crowns', 'the-five-crowns-test-42'), null);
  assert.equal(buildFromTestTag('the-five-crowns', 'the-five-crowns-test-42'), 42);
  assert.equal(buildFromTestTag('the-five-crowns', 'the-five-crowns-v1.2.0'), null);
});
