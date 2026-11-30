import test from 'node:test';
import assert from 'node:assert/strict';
import { mergeInstallerOptions } from './projectInstallerOptions.js';

test('mergeInstallerOptions merges fetched installers with populated project installers without duplicates', () => {
  const fetched = [
    { _id: '6a85a3e6b0e0c8777a8c0b46', name: 'Md. Miraj', email: 'meraj@example.com' },
  ];
  const project = {
    assignedInstallers: [
      { _id: '6a85a3e6b0e0c8777a8c0b46', name: 'Md. Miraj', email: 'meraj@example.com' },
      { _id: '6a85a23ab87cd2dcbf475bbc', name: 'KULWANT SINGH', email: 'kulwant@example.com' },
    ],
  };

  const options = mergeInstallerOptions(fetched, project);
  assert.equal(options.length, 2);
  assert.deepEqual(options[0], { value: '6a85a3e6b0e0c8777a8c0b46', label: 'Md. Miraj · meraj@example.com' });
  assert.deepEqual(options[1], { value: '6a85a23ab87cd2dcbf475bbc', label: 'KULWANT SINGH · kulwant@example.com' });
});
