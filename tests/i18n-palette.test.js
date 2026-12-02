import test from 'node:test';
import assert from 'node:assert/strict';

import {
  createI18n,
  resources
} from '../src/i18n/index.js';

import {
  localizePalette
} from '../src/i18n/localize-palette.js';

import {
  candidateProfile
} from '../src/profiles/candidate-profile.js';

import {
  createMetamodelRegistry
} from '../src/modeling/metamodel-registry.js';

import {
  createPaletteDefinition,
  groupPaletteTools
} from '../src/modeling/palette-definition.js';

const registry =
  createMetamodelRegistry(candidateProfile);

const definition =
  createPaletteDefinition(candidateProfile, registry);

async function localized(language) {
  const instance = createI18n();

  await instance.init({
    lng: language,
    fallbackLng: false,
    resources
  });

  return localizePalette(
    definition,
    candidateProfile.id,
    instance.t.bind(instance)
  );
}

function identifiers(groups) {
  return groups.map(group => ({
    id: group.id,
    tools: group.tools.map(tool => ({
      id: tool.id,
      type: tool.type,
      kind: tool.kind,
      symbolId: tool.symbolId
    }))
  }));
}

test('I18N palette: invariant semantic identifiers', async () => {
  const fr = await localized('fr');
  const en = await localized('en');

  assert.deepEqual(
    identifiers(fr),
    identifiers(definition)
  );

  assert.deepEqual(
    identifiers(en),
    identifiers(definition)
  );
});

test('I18N palette: original profile is not mutated', async () => {
  const before = JSON.stringify(candidateProfile);
  const original = JSON.stringify(definition);

  await localized('fr');
  await localized('en');

  assert.equal(JSON.stringify(candidateProfile), before);
  assert.equal(JSON.stringify(definition), original);
});

test('I18N palette: localized labels and filtering', async () => {
  const fr = await localized('fr');
  const en = await localized('en');

  const french = groupPaletteTools(fr, 'exigence');
  const english = groupPaletteTools(en, 'requirement');

  assert.ok(
    french.flatMap(group => group.tools)
      .some(tool => tool.type === 'Requirement')
  );

  assert.ok(
    english.flatMap(group => group.tools)
      .some(tool => tool.type === 'Requirement')
  );

  assert.equal(
    en[0].label,
    'Architecture elements'
  );

  assert.equal(
    fr[0].label,
    'Éléments d’architecture'
  );

  assert.ok(
    en.flatMap(group => group.tools)
      .some(tool =>
        tool.type === 'Requirement' &&
        tool.label === 'Requirement (candidate)'
      )
  );
});

test('I18N palette: fallback for an untranslated profile', async () => {
  const instance = createI18n();

  await instance.init({
    lng: 'en',
    fallbackLng: false,
    resources
  });

  const other = localizePalette(
    definition,
    'unknown-profile',
    instance.t.bind(instance)
  );

  for (let i = 0; i < definition.length; i++) {
    assert.equal(other[i].label, definition[i].label);

    for (let j = 0; j < definition[i].tools.length; j++) {
      assert.equal(
        other[i].tools[j].label,
        definition[i].tools[j].label
      );
    }
  }
});
