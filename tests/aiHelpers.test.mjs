import test from 'node:test';
import assert from 'node:assert/strict';
import {
    formatMicroUsd,
    formatStageLabel,
    computeQuotaStatus,
    flattenTaxonomyTree,
    buildTaxonomyCsvTemplate,
    currentPeriodUtc,
} from '../src/utils/aiFormat.js';

test('micro-USD formats whole cents and tiny sub-cent costs', () => {
    assert.equal(formatMicroUsd(0), '$0.00');
    assert.equal(formatMicroUsd(null), '$0.00');
    assert.equal(formatMicroUsd(197), '$0.0002');
    assert.equal(formatMicroUsd(1_250_000), '$1.25');
    assert.equal(formatMicroUsd(10_000), '$0.01');
});

test('stage labels fall back to school default', () => {
    assert.equal(formatStageLabel('jss'), 'Junior Secondary (JSS)');
    assert.equal(formatStageLabel(null), 'School default');
    assert.equal(formatStageLabel('custom'), 'custom');
});

test('quota status covers unlimited, available, near limit and reached', () => {
    assert.equal(computeQuotaStatus({ monthlyQuota: null }).label, 'Unlimited');
    assert.equal(computeQuotaStatus({ monthlyQuota: 100, used: 10, remaining: 90 }).label, 'Available');
    assert.deepEqual(computeQuotaStatus({ monthlyQuota: 100, used: 85, remaining: 15 }), { label: 'Near limit', tone: 'amber', pct: 85 });
    assert.equal(computeQuotaStatus({ monthlyQuota: 30, used: 30, remaining: 0 }).label, 'Limit reached');
    assert.equal(computeQuotaStatus({ monthlyQuota: 0, used: 0 }).label, 'Limit reached');
});

test('taxonomy tree flattens depth-first with indented labels', () => {
    const flat = flattenTaxonomyTree([
        { id: 'a', code: 'S', title: 'Root', nodeType: 'subject', children: [
            { id: 'b', code: 'T1', title: 'One', nodeType: 'topic', children: [] },
        ] },
    ]);
    assert.equal(flat.length, 2);
    assert.equal(flat[1].depth, 1);
    assert.equal(flat[1].label, '— T1 · One');
});

test('CSV template has the backend headers and only synthetic rows', () => {
    const lines = buildTaxonomyCsvTemplate().split('\n');
    assert.match(lines[0], /^code,node_type,title,parent_code/);
    assert.equal(lines.length, 4);
    assert.ok(lines.slice(1).every((l) => l.includes('replace me') || l.includes('Replace')));
});

test('current period is UTC YYYY-MM', () => {
    assert.equal(currentPeriodUtc(new Date('2026-12-16T23:30:00Z')), '2026-12');
});
