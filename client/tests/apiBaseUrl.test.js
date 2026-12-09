import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveApiBaseUrl } from '../src/services/api.js';

test('resolveApiBaseUrl appends /api when omitted from deployed Render URL', () => {
  assert.equal(
    resolveApiBaseUrl('https://fitzone-api.onrender.com', false),
    'https://fitzone-api.onrender.com/api'
  );
  assert.equal(
    resolveApiBaseUrl('https://fitzone-api.onrender.com/', false),
    'https://fitzone-api.onrender.com/api'
  );
});

test('resolveApiBaseUrl preserves existing /api suffix and falls back cleanly', () => {
  assert.equal(
    resolveApiBaseUrl('https://fitzone-api.onrender.com/api', false),
    'https://fitzone-api.onrender.com/api'
  );
  assert.equal(
    resolveApiBaseUrl('https://fitzone-api.onrender.com/api/', false),
    'https://fitzone-api.onrender.com/api'
  );
  assert.equal(resolveApiBaseUrl('', true), 'http://localhost:5000/api');
  assert.equal(resolveApiBaseUrl('', false), '/api');
});
