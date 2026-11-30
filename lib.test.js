import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parseNeedle, pickLatestTag} from './lib.js';

test('parseNeedle', () => {
  assert.deepEqual(parseNeedle('["go","nodejs"]'), ['go', 'nodejs']);
  assert.deepEqual(parseNeedle('organization, dummy-web'), ['organization', 'dummy-web']);
  assert.deepEqual(parseNeedle('"go"'), ['go']);
  // Old substring bug: '["organization-v2"]'.includes('organization') was true.
  assert.ok(!parseNeedle('["organization-v2"]').includes('organization'));
});

test('pickLatestTag', () => {
  const tags = ['dummy-web-v1.9.0', 'dummy-web-v1.10.0', 'dummy-web-admin-v9.0.0', 'other-v5'];
  assert.equal(pickLatestTag(tags, 'dummy-web'), 'dummy-web-v1.10.0');
  assert.equal(pickLatestTag(tags, 'dummy'), null);
  assert.equal(pickLatestTag(['svc/v2', 'svc/v10'], 'svc'), 'svc/v10');
  assert.equal(pickLatestTag([], 'svc'), null);
});
