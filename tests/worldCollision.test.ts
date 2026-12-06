import test from 'node:test';
import assert from 'node:assert/strict';
import { HUNT_ZONES } from '../src/data/worldData';
import {
  GROUND_POOL_STAMPS,
  STAMP_SPRITE_BASE_SIZE,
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
