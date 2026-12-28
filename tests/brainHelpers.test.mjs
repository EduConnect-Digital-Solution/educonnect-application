import test from 'node:test';
import assert from 'node:assert/strict';
import {
    brainLabelText,
    brainLabelTone,
    formatMasteryPercent,
    describeTrend,
    parseMappingJson,
    classCoverageText,
} from '../src/utils/brainFormat.js';

test('brain labels map to plain text with a safe fallback', () => {
    assert.equal(brainLabelText('mastered'), 'Mastered');
    assert.equal(brainLabelText('needs_practice'), 'Needs practice');
    assert.equal(brainLabelText('something_new', 'Custom'), 'Custom');
    assert.equal(brainLabelText('unknown'), 'No label');
    assert.equal(brainLabelTone('mastered'), 'green');
    assert.equal(brainLabelTone('unknown'), 'gray');
});

test('mastery percent formats to one decimal with an em dash for missing data', () => {
    assert.equal(formatMasteryPercent(90), '90%');
    assert.equal(formatMasteryPercent(78.45), '78.5%');
    assert.equal(formatMasteryPercent(null), '—');
    assert.equal(formatMasteryPercent(undefined), '—');
    assert.equal(formatMasteryPercent('not-a-number'), '—');
});

test('trends describe direction and point change', () => {
    assert.deepEqual(describeTrend(null), null);
    assert.deepEqual(describeTrend({ direction: 'up', deltaPct: 5 }), { text: 'Improving (+5 pts)', tone: 'green' });
    assert.deepEqual(describeTrend({ direction: 'down', deltaPct: -3 }), { text: 'Slipping (-3 pts)', tone: 'red' });
    assert.deepEqual(describeTrend({ direction: 'stable', deltaPct: 0 }), { text: 'Steady (0 pts)', tone: 'gray' });
});

test('mapping JSON must be a plain object', () => {
    assert.deepEqual(parseMappingJson('{"layout":"wide"}'), { mapping: { layout: 'wide' } });
    assert.ok(parseMappingJson('').error);
    assert.ok(parseMappingJson('[1,2]').error);
    assert.ok(parseMappingJson('{not json').error);
});

test('class coverage text reads naturally and handles empty classes', () => {
    assert.equal(classCoverageText({ students: 4, studentsWithEvidence: 2, coveragePercent: 50 }), '2 of 4 pupils have evidence (50% coverage)');
    assert.equal(classCoverageText({ students: 1, studentsWithEvidence: 1, coveragePercent: 100 }), '1 of 1 pupil have evidence (100% coverage)');
    assert.equal(classCoverageText({ students: 0, studentsWithEvidence: 0, coveragePercent: null }), '0 of 0 pupils have evidence (— coverage)');
});
