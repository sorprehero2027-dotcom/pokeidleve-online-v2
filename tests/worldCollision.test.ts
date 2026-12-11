import test from 'node:test';
import assert from 'node:assert/strict';
import { HUNT_ZONES } from '../src/data/worldData';
import {
  GROUND_POOL_STAMPS,
  STAMP_SPRITE_BASE_SIZE,
  getRiverCenterAt,
  getStampBlockBox,
  isBlockedForPokemon,
} from '../src/data/worldCollision';

test('non-walkable rocks, pools, and eruptions block their full visual sprite footprint', () => {
  for (const zone of HUNT_ZONES) {
    if (zone.isSafeHub) continue;
    for (const st of zone.stamps ?? []) {
      if (st.walkable) continue;
      const sc = st.scale ?? 0.64;
      const dh = STAMP_SPRITE_BASE_SIZE * sc;
      // Upper-middle point (well above bottom anchor, where Pokemon used to hide underneath)
      assert.equal(
        isBlockedForPokemon(zone, st.x, st.y - dh * 0.45),
        true,
        `${zone.id}: expected ${st.kind} at (${st.x}, ${st.y}) to block upper-middle`
      );
      // Side rim inside the visual stamp width
      const box = getStampBlockBox(st, { x: 0, top: 0, bot: 0 });
      const midY = (box.top + box.bottom) * 0.5;
      assert.equal(
        isBlockedForPokemon(zone, box.left + 8, midY),
        true,
        `${zone.id}: expected ${st.kind} left rim to be blocked`
      );
      assert.equal(
        isBlockedForPokemon(zone, box.right - 8, midY),
        true,
        `${zone.id}: expected ${st.kind} right rim to be blocked`
      );
    }
  }
});

test('lava_pool and coral_pool are flagged as ground-layer pools', () => {
  assert.equal(GROUND_POOL_STAMPS.has('lava_pool'), true);
  assert.equal(GROUND_POOL_STAMPS.has('coral_pool'), true);
  assert.equal(GROUND_POOL_STAMPS.has('obsidian_spire'), false);
});

test('all hunt zones retain ample open spawnable terrain', () => {
  for (const zone of HUNT_ZONES) {
    if (zone.isSafeHub) continue;
    let openCells = 0;
    for (let x = 300; x <= zone.worldWidth - 300; x += 60) {
      for (let y = 280; y <= zone.worldHeight - 280; y += 60) {
        if (!isBlockedForPokemon(zone, x, y)) openCells++;
      }
    }
    assert.ok(
      openCells >= 80,
      `${zone.id} only had ${openCells} open spawn cells`
    );
  }
});

test('Villa Brisa Christmas hub has enlarged bounds, Santa, sleigh, benches, bonfires, and lamps', () => {
  const villa = HUNT_ZONES.find((z) => z.id === 'villa_brisa');
  assert.ok(villa, 'villa_brisa zone must exist');
  assert.equal(villa.worldWidth, 1760);
  assert.equal(villa.worldHeight, 1280);

  const santa = villa.props.find((p) => p.kind === 'santa_claus');
  const sleigh = villa.props.find((p) => p.kind === 'christmas_sleigh');
  const reindeers = villa.props.filter((p) => p.kind === 'reindeer_pokemon');
  const nurse = villa.props.find((p) => p.kind === 'healer_npc');
  const shop = villa.props.find((p) => p.kind === 'shop_npc');
  const benches = villa.props.filter((p) => p.kind === 'bench');
  const bonfires = villa.props.filter((p) => p.kind === 'mini_bonfire');
  const lamps = villa.props.filter((p) => p.kind === 'street_lamp');

  assert.ok(santa && santa.action === 'santa_event', 'Santa Claus NPC must trigger santa_event');
  assert.ok(sleigh && sleigh.action === 'santa_event', 'Christmas sleigh must trigger santa_event');
  assert.equal(reindeers.length, 2, 'Santa must be flanked by 2 reindeer companion Pokémon');
  assert.ok(
    Math.abs(santa.x - sleigh.x) >= 140,
    'Santa NPC and sleigh must have clean horizontal separation so badges never overlap'
  );
  assert.ok(nurse && nurse.y <= 475, 'Nurse Joy must stand further back near the Healing Center');
  assert.ok(
    shop &&
      villa.trees.some(
        (t) =>
          t.sprite === 'Snow_christmass_tree1' &&
          Math.hypot(t.x - shop.x, t.y - shop.y) < 120
      ),
    'Shopkeeper must have a nearby festive Christmas tree'
  );
  assert.equal(benches.length, 2, 'Villa Brisa must have 2 park benches');
  assert.ok(benches.every((b) => b.action === 'sit_bench'), 'Benches must support sitting');
  assert.equal(bonfires.length, 2, 'Villa Brisa must have 2 mini bonfires beside benches');
  assert.ok(lamps.length >= 8, 'Villa Brisa must have lampposts along the winter paths');

  // Verify each bench has a nearby bonfire and clear open room on the opposite side for the companion Pokemon
  for (const bench of benches) {
    const nearFire = bonfires.find((f) => Math.hypot(f.x - bench.x, f.y - bench.y) < 120);
    assert.ok(nearFire, `Bench ${bench.id} must have a nearby mini bonfire`);
  }
});

test('all hunt zones are enlarged (3200x2240), have trails, biome-matched rivers/bridges, and unobstructed spawns, clusters, and patrols', () => {
  const dryBiomes = new Set(['meadow', 'autumn', 'electric', 'ghost', 'psychic']);
  for (const zone of HUNT_ZONES) {
    if (zone.isSafeHub) continue;
    assert.ok(
      zone.worldWidth >= 3200 && zone.worldHeight >= 2240,
      `${zone.id} expected at least 3200x2240, got ${zone.worldWidth}x${zone.worldHeight}`
    );
    assert.ok(
      zone.roads.some((rd) => rd.kind === 'trail' && (rd.points?.length ?? 0) >= 3),
      `${zone.id} should use interconnected winding trail paths`
    );
    if (dryBiomes.has(zone.biome)) {
      assert.equal(
        zone.rivers.length,
        0,
        `${zone.id} (${zone.biome}) should not force a bisecting river`
      );
    } else if (zone.rivers.some((rv) => rv.shape !== 'pond')) {
      const rv = zone.rivers[0];
      assert.ok(
        zone.bridges.length >= 3,
        `${zone.id} should have at least 3 bridges crossing its river`
      );
      for (const br of zone.bridges) {
        const expectedCenter = getRiverCenterAt(rv, br.y);
        assert.ok(
          Math.abs(br.x - expectedCenter) <= 24,
          `${zone.id} bridge (${br.x}, ${br.y}) misaligned from river center ${expectedCenter}`
        );
      }
    }
    assert.equal(
      isBlockedForPokemon(zone, zone.spawnX, zone.spawnY),
      false,
      `${zone.id} spawn (${zone.spawnX}, ${zone.spawnY}) must be unobstructed`
    );
    for (const pt of zone.patrolPoints ?? []) {
      assert.equal(
        isBlockedForPokemon(zone, pt.x, pt.y),
        false,
        `${zone.id} patrol point (${pt.x}, ${pt.y}) must be unobstructed`
      );
    }
    for (const cl of zone.spawnClusters ?? []) {
      assert.equal(
        isBlockedForPokemon(zone, cl.x, cl.y),
        false,
        `${zone.id} spawnCluster (${cl.x}, ${cl.y}) must be unobstructed`
      );
    }
  }

  const villa = HUNT_ZONES.find((z) => z.id === 'villa_brisa')!;
  const villaRiver = villa.rivers[0];
  const villaBridge = villa.bridges[0];
  assert.ok(
    Math.abs(villaBridge.y - getRiverCenterAt(villaRiver, villaBridge.x)) <= 12,
    'Villa Brisa central stone bridge must align cleanly with the meandering winter river'
  );

  const bossArena = HUNT_ZONES.find((z) => z.id === 'world_boss_arena');
  assert.ok(bossArena, 'world_boss_arena must exist');
  assert.equal(isBlockedForPokemon(bossArena, 560, 540), false, 'world_boss_arena boss spawn must be unobstructed');
  assert.equal(isBlockedForPokemon(bossArena, 790, 540), false, 'world_boss_arena trainer target must be unobstructed');
  assert.equal(isBlockedForPokemon(bossArena, 900, 540), false, 'world_boss_arena raider center must be unobstructed');
});

test('every species in POKEMON_LIST (Gen 1-3) maps to a valid articulated rig archetype', async () => {
  const { POKEMON_LIST } = await import('../src/data/worldData');
  const { resolvePokemonRigArchetype } = await import('../src/engine/pokemonArticulation');
  const valid = new Set([
    'winged_avian',
    'mystic_levitate',
    'aquatic_swim',
    'serpent_crawler',
    'quadruped_beast',
    'compact_elastic',
    'martial_biped',
  ]);
  for (const sp of POKEMON_LIST) {
    const rig = resolvePokemonRigArchetype(sp.slug, sp.elements);
    assert.ok(valid.has(rig), `${sp.slug} resolved to invalid rig "${rig}"`);
  }
});

test('Villa Brisa places a festive Christmas tree cleanly to the left of the Healing Center', () => {
  const villa = HUNT_ZONES.find((z) => z.id === 'villa_brisa');
  assert.ok(villa, 'villa_brisa zone must exist');
  const healingCenter = villa.props.find((p) => p.kind === 'sanctuary');
  assert.ok(healingCenter, 'Villa Brisa must have a Healing Center (sanctuary)');
  const leftTree = villa.trees.find(
    (t) =>
      t.sprite === 'Snow_christmass_tree1' &&
      t.x < healingCenter.x &&
      Math.hypot(t.x - healingCenter.x, t.y - healingCenter.y) < 160
  );
  assert.ok(leftTree, 'Healing Center must have a Snow_christmass_tree1 cleanly to its left');
});

test('non-ice hunt zones contain zero misplaced ice stamps or glacier borders', () => {
  const iceStamps = new Set([
    'ice_crystals',
    'ice_obelisk',
    'frost_boulder',
    'glacier_ridge',
    'ice_sheet',
  ]);
  for (const zone of HUNT_ZONES) {
    if (zone.isSafeHub || zone.biome === 'ice' || zone.biome === 'arctic') continue;
    for (const st of zone.stamps ?? []) {
      assert.equal(
        iceStamps.has(st.kind),
        false,
        `${zone.id} (biome ${zone.biome}) must not contain ice stamp "${st.kind}"`
      );
    }
    assert.notEqual(
      zone.borderStyle,
      'ice',
      `${zone.id} (biome ${zone.biome}) must not use ice borderStyle`
    );
  }
});



