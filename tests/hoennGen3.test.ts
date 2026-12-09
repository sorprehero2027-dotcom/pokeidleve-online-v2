import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  HUNT_ZONES,
  LEGENDARY_IDS,
  POKEMON_BY_SLUG,
  POKEMON_LIST,
  WORLD_BOSS_ROTATION_SLUGS,
} from '../src/data/worldData';
import { EVOLUTION_CHAINS } from '../src/data/evolutionData';
import {
  getShopTms,
  selectHuntTmDrop,
  TM_CATALOG,
} from '../src/data/itemsCatalog';
import { computeCollectionBonuses } from '../src/data/missionsCatalog';

const ROOT_DIR = path.resolve(import.meta.dirname, '..');

test('POKEMON_LIST contains all 386 species across Gen 1, Gen 2, and Gen 3', () => {
  assert.equal(POKEMON_LIST.length, 386);
  const gen1 = POKEMON_LIST.filter((p) => p.gen === 1);
  const gen2 = POKEMON_LIST.filter((p) => p.gen === 2);
  const gen3 = POKEMON_LIST.filter((p) => p.gen === 3);
  assert.equal(gen1.length, 151);
  assert.equal(gen2.length, 100);
  assert.equal(gen3.length, 135);
  assert.equal(gen3[0]?.id, 252);
  assert.equal(gen3[0]?.slug, 'treecko');
  assert.equal(gen3[gen3.length - 1]?.id, 386);
  assert.equal(gen3[gen3.length - 1]?.slug, 'deoxys');
});

test('all 386 species have animated normal and shiny Gen 5 sprites on disk', () => {
  for (const sp of POKEMON_LIST) {
    const normPath = path.join(ROOT_DIR, 'public', 'sprites', 'bw-anim', `${sp.slug}.gif`);
    const shinyPath = path.join(ROOT_DIR, 'public', 'sprites', 'bw-shiny', `${sp.slug}.gif`);
    assert.equal(fs.existsSync(normPath), true, `Missing normal sprite for ${sp.slug}`);
    assert.equal(fs.existsSync(shinyPath), true, `Missing shiny sprite for ${sp.slug}`);
  }
});

test('all 125 regular Hoenn species map cleanly to H1-H19 and all 10 legendaries to Sanctuaries', () => {
  const hoennZones = HUNT_ZONES.filter((z) => z.region === 'Hoenn');
  assert.equal(hoennZones.length, 19);

  const seenInHoenn = new Map<string, string>();
  for (const zone of hoennZones) {
    assert.equal(zone.requiredPlayerLevel, 180, `${zone.id} should unlock at Nv. 180`);
    const slugs = zone.curatedSlugs ?? [];
    assert.ok(slugs.length > 0, `${zone.id} must have curatedSlugs`);
    for (const slug of slugs) {
      const sp = POKEMON_BY_SLUG[slug];
      assert.ok(sp, `${zone.id} references unknown slug ${slug}`);
      assert.equal(sp.gen, 3, `${zone.id} should only hold Gen 3 species, found ${slug}`);
      assert.equal(LEGENDARY_IDS.has(sp.id), false, `${zone.id} should not hold legendary ${slug}`);
      assert.equal(
        seenInHoenn.has(slug),
        false,
        `Duplicate Hoenn slug ${slug} in ${zone.id} and ${seenInHoenn.get(slug)}`
      );
      seenInHoenn.set(slug, zone.id);
    }
  }

  const regularGen3 = POKEMON_LIST.filter((p) => p.gen === 3 && !LEGENDARY_IDS.has(p.id));
  assert.equal(regularGen3.length, 125);
  for (const sp of regularGen3) {
    assert.equal(
      seenInHoenn.has(sp.slug),
      true,
      `Gen 3 species #${sp.id} ${sp.slug} is missing from Hoenn zones`
    );
  }

  const legendaryGen3 = POKEMON_LIST.filter((p) => p.gen === 3 && LEGENDARY_IDS.has(p.id));
  assert.equal(legendaryGen3.length, 10);
  for (const sp of legendaryGen3) {
    const sanctuary = HUNT_ZONES.find(
      (z) => z.region === 'Legendarios' && z.legendarySlug === sp.slug
    );
    assert.ok(sanctuary, `Missing Legendary Sanctuary for ${sp.slug}`);
    assert.equal(sanctuary.requiredPlayerLevel, 180, `${sanctuary.id} should require Nv. 180`);
    assert.equal(sanctuary.requiresMasterKey, true);
    assert.equal(
      WORLD_BOSS_ROTATION_SLUGS.includes(sp.slug),
      true,
      `${sp.slug} missing from WORLD_BOSS_ROTATION_SLUGS`
    );
  }
});

test('Hoenn hunt zones never mix pre-evolutions and evolutions in the same zone', () => {
  const descendantsOf = (startSlug: string): Set<string> => {
    const out = new Set<string>();
    const queue = [startSlug];
    while (queue.length > 0) {
      const cur = queue.shift()!;
      for (const rule of EVOLUTION_CHAINS[cur] ?? []) {
        if (!out.has(rule.targetSlug)) {
          out.add(rule.targetSlug);
          queue.push(rule.targetSlug);
        }
      }
    }
    return out;
  };

  for (const zone of HUNT_ZONES) {
    if (zone.region !== 'Hoenn') continue;
    const slugs = zone.curatedSlugs ?? [];
    for (const s of slugs) {
      const desc = descendantsOf(s);
      for (const other of slugs) {
        if (other === s) continue;
        assert.equal(
          desc.has(other),
          false,
          `${zone.id} mixes evolutionary stages ${s} and ${other}`
        );
      }
    }
  }
});

test('all hunt zones have unique IDs and unique prop IDs and Hoenn collection bonuses compute properly', () => {
  const zoneIds = new Set<string>();
  const propIds = new Set<string>();
  for (const z of HUNT_ZONES) {
    assert.equal(zoneIds.has(z.id), false, `Duplicate zone id ${z.id}`);
    zoneIds.add(z.id);
    for (const p of z.props) {
      assert.equal(propIds.has(p.id), false, `Duplicate prop id ${p.id} in ${z.id}`);
      propIds.add(p.id);
    }
  }

  const allGen3Slugs = POKEMON_LIST.filter((p) => p.gen === 3).map((p) => p.slug);
  const bonuses = computeCollectionBonuses(allGen3Slugs, []);
  assert.equal(bonuses.hoennCount, 135);
  assert.equal(bonuses.hoennTotal, 135);
  assert.equal(bonuses.damageBonusPct, 4);
  assert.equal(bonuses.expBonusPct, 2);
});

test('Hoenn TMs MT69-MT78 exist, stay out of the shop, and drop exclusively in Hoenn contexts', () => {
  const hoennTms = TM_CATALOG.filter((t) => t.hoennExclusive);
  assert.equal(hoennTms.length, 10);
  const expectedIds = [
    'tm69',
    'tm70',
    'tm71',
    'tm72',
    'tm73',
    'tm74',
    'tm75',
    'tm76',
    'tm77',
    'tm78',
  ];
  for (const id of expectedIds) {
    assert.ok(
      hoennTms.some((t) => t.id === id),
      `Missing Hoenn TM ${id}`
    );
  }

  const shopIds = new Set(getShopTms().map((t) => t.id));
  for (const tm of TM_CATALOG) {
    if (tm.hoennExclusive || tm.rarity === 'LEGENDARIO') {
      assert.equal(shopIds.has(tm.id), false, `${tm.id} must not be sold in shop`);
    }
  }

  for (let i = 0; i < 40; i++) {
    const kantoDrop = selectHuntTmDrop(['AGUA', 'TIERRA', 'ACERO', 'DRAGÓN'], i % 2 === 0 ? 'ÉPICO' : 'LEGENDARIO', false, () => (i * 0.023) % 1);
    assert.ok(kantoDrop);
    assert.notEqual(kantoDrop.hoennExclusive, true, 'Non-Hoenn zones must never drop Hoenn exclusive TMs');
  }

  const hoennTargetedDrop = selectHuntTmDrop(['ACERO'], 'LEGENDARIO', true, () => 0.1);
  assert.ok(hoennTargetedDrop);
  assert.equal(hoennTargetedDrop.id, 'tm72');
});

test('all species include 4th-tier elemental moves and key Hoenn species include signature moves', () => {
  for (const sp of POKEMON_LIST) {
    assert.ok(sp.skills.length >= 4, `${sp.slug} should have at least 4 skills`);
    assert.ok(
      sp.skills.some((s) => s.unlockLevel >= 94),
      `${sp.slug} missing 4th-tier high-level skill`
    );
  }

  const signatureExpectations: Record<string, string> = {
    sceptile: 'Planta Feroz',
    blaziken: 'Anillo Ígneo',
    swampert: 'Hidrocañón',
    gardevoir: 'Agujero Astral',
    slaking: 'Giga Colapso',
    aggron: 'Impacto Férreo',
    flygon: 'Tornado Arena',
    milotic: 'Oleaje Espejo',
    salamence: 'Furia Estratos',
    metagross: 'Cometa Estelar',
    latias: 'Bola Neblina',
    latios: 'Resplandor',
    kyogre: 'Pulso Primigenio',
    groudon: 'Filo del Abismo',
    rayquaza: 'Ascenso Draco',
    jirachi: 'Deseo Oculto',
    deoxys: 'Psicoataque',
  };

  for (const [slug, moveName] of Object.entries(signatureExpectations)) {
    const sp = POKEMON_BY_SLUG[slug];
    assert.ok(sp, `Missing species ${slug}`);
    assert.ok(
      sp.skills.some((s) => s.name === moveName),
      `${slug} missing signature move ${moveName}`
    );
  }
});
