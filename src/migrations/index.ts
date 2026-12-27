import * as migration_20261227_010044_initial from './20261227_010044_initial';

export const migrations = [
  {
    up: migration_20261227_010044_initial.up,
    down: migration_20261227_010044_initial.down,
    name: '20261227_010044_initial'
  },
];
