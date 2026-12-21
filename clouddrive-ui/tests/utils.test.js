import assert from 'node:assert/strict'
import test from 'node:test'
import { formatBytes, formatTime } from '../src/utils.js'

test('trims timestamps before keeping seconds and handles missing values', () => {
  assert.equal(formatTime('  2026-01-02T03:04:05.123  '), '2026-01-02 03:04:05')
  for (const value of ['  ', null, undefined, {}]) assert.equal(formatTime(value), '-')
})

test('formats byte counts across supported units', () => {
  const cases = [
    [0, '0 B'],
    [1, '1 B'],
    [1023, '1023 B'],
    [1024, '1.0 KB'],
    [1536, '1.5 KB'],
    [1024 ** 2, '1.0 MB'],
    [3.5 * 1024 ** 3, '3.5 GB'],
    [1024 ** 4, '1.0 TB'],
    [1024 ** 5, '1.0 PB'],
    [1024 ** 6, '1.0 EB']
  ]
  for (const [bytes, expected] of cases) assert.equal(formatBytes(bytes), expected)
})

test('uses a placeholder for missing or invalid byte counts', () => {
  for (const value of [null, undefined, -1, NaN, Infinity, -Infinity, '', '0', '1024', false, {}, [], 1n]) {
    assert.equal(formatBytes(value), '-', `invalid input: ${String(value)}`)
  }
})

test('rounds fractional bytes without choosing an invalid unit', () => {
  assert.equal(formatBytes(0.25), '0 B')
  assert.equal(formatBytes(0.5), '1 B')
  assert.equal(formatBytes(1.5), '2 B')
})

test('uses the next unit when rounding reaches 1024', () => {
  assert.equal(formatBytes(1023.49), '1023 B')
  assert.equal(formatBytes(1023.5), '1.0 KB')
  assert.equal(formatBytes(1024 ** 2 - 100), '1023.9 KB')
  assert.equal(formatBytes(1024 ** 2 - 1), '1.0 MB')
})

test('keeps the largest unit defined for unusually large finite values', () => {
  const formatted = formatBytes(Number.MAX_VALUE)
  assert.match(formatted, / EB$/)
  assert.doesNotMatch(formatted, /NaN|undefined|Infinity/)
})
