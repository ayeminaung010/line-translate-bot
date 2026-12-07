// Run: npm test (needs Node 23+ to import .ts directly)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { geminiText } from '../src/lib/gemini.ts';

test('joins text split across several parts', () => {
  const result = { candidates: [{ content: { parts: [{ text: 'Hello, ' }, { text: 'how are you?' }] } }] };
  assert.equal(geminiText(result), 'Hello, how are you?');
});

test('skips thought parts and signature-only parts', () => {
  const result = { candidates: [{ content: { parts: [{ thoughtSignature: 'abc' }, { text: 'plan', thought: true }, { text: ' Hi ' }] } }] };
  assert.equal(geminiText(result), 'Hi');
});

test('returns empty string when there is no candidate', () => {
  assert.equal(geminiText({}), '');
});
