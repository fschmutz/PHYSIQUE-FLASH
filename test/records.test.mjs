import { test } from 'node:test';
import assert from 'node:assert/strict';
import { migrateRecords } from '../js/records.js';

test('les records d’avant le choix de la classe restent ceux de la 6ème', () => {
  const before = { Léa: { 'traj:moyen': 42, 'mix:expert': 17, '6e:traj:moyen': 30, '4e:c4-elec:facile': 9 } };
  assert.deepEqual(migrateRecords(before), { '6e:traj:moyen': 42, '6e:mix:expert': 17, '4e:c4-elec:facile': 9 });
});

test('un stockage abîmé ne casse pas le chargement', () => {
  assert.deepEqual(migrateRecords(null), {});
  assert.deepEqual(migrateRecords([1, 2]), {});
  assert.deepEqual(migrateRecords({ A: 'x', B: { 'traj:moyen': 'NaN', 'conv:facile': 5 } }), { '6e:conv:facile': 5 });
  assert.deepEqual(migrateRecords({ 'pas une clé': 3 }), {});
});
