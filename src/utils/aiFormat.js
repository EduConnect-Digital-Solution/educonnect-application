/**
 * Pure helpers for the AI Lab and curriculum screens. No React, no network, so they are unit-tested
 * in tests/aiHelpers.test.mjs.
 */

export const STAGE_LABELS = {
    nursery: 'Nursery / Early Years',
    lower_primary: 'Lower Primary',
    upper_primary: 'Upper Primary',
    jss: 'Junior Secondary (JSS)',
    sss: 'Senior Secondary (SSS)',
};

export const STAGES = Object.keys(STAGE_LABELS);

export const NODE_TYPES = ['subject', 'topic', 'subtopic', 'concept', 'skill'];

export const FEATURE_LABELS = {
    student_brain: 'Student Brain',
    study_companion: 'AI Study Companion',
    academic_arena_join: 'Academic Arena (join)',
    academic_arena_host: 'Academic Arena (host)',
    career_hub: 'Career & Talent Hub',
    teacher_copilot: 'Teacher Copilot',
    exam_prep: 'Exam Prep Hub',
    parent_channels: 'Parent channels',
    school_leader_dashboard: 'School leader dashboard',
    accessibility: 'Accessibility',
    ai_gateway: 'AI gateway',
};

export function formatStageLabel(stage) {
    if (!stage) return 'School default';
    return STAGE_LABELS[stage] || String(stage);
}

/** Integer micro-USD (1 USD = 1,000,000) to a readable dollar string. */
export function formatMicroUsd(micros) {
    const value = Number(micros) || 0;
    if (value <= 0) return '$0.00';
    const dollars = value / 1_000_000;
    if (dollars < 0.01) {
        return `$${dollars.toFixed(4).replace(/0+$/, '').replace(/\.$/, '')}`;
    }
    return `$${dollars.toFixed(2)}`;
}

export function currentPeriodUtc(date = new Date()) {
    return date.toISOString().slice(0, 7);
}

/** Quota status for one entitlement row from GET /api/entitlements. */
export function computeQuotaStatus(feature) {
    if (!feature) return { label: 'Unknown', tone: 'gray', pct: 0 };
    if (feature.monthlyQuota === null || feature.monthlyQuota === undefined) {
        return { label: 'Unlimited', tone: 'blue', pct: 0 };
    }
    const limit = Number(feature.monthlyQuota) || 0;
    const used = Number(feature.used) || 0;
    if (limit === 0) return { label: 'Limit reached', tone: 'red', pct: 100 };
    const pct = Math.min(100, Math.round((used / limit) * 100));
    const remaining = feature.remaining !== undefined && feature.remaining !== null
        ? Number(feature.remaining)
        : Math.max(0, limit - used);
    if (remaining <= 0) return { label: 'Limit reached', tone: 'red', pct: 100 };
    if (pct >= 80) return { label: 'Near limit', tone: 'amber', pct };
    return { label: 'Available', tone: 'green', pct };
}

/** Nested tree (GET .../tree) to a flat list for dropdowns. */
export function flattenTaxonomyTree(tree, depth = 0) {
    const out = [];
    for (const node of Array.isArray(tree) ? tree : []) {
        out.push({
            id: node.id,
            code: node.code,
            title: node.title,
            nodeType: node.nodeType,
            depth,
            label: `${'— '.repeat(depth)}${node.code} · ${node.title}`,
        });
        if (Array.isArray(node.children) && node.children.length) {
            out.push(...flattenTaxonomyTree(node.children, depth + 1));
        }
    }
    return out;
}

/** Synthetic CSV template. Example rows are placeholders, never real curriculum content. */
export function buildTaxonomyCsvTemplate() {
    return [
        'code,node_type,title,parent_code,description,education_stage,grade_label,sort_order,prerequisite_codes',
        'SUB-SAMPLE,subject,Sample Subject (replace me),,Replace with your verified subject,jss,,0,',
        'TOP-1,topic,Sample Topic One (replace me),SUB-SAMPLE,,jss,JSS1,1,',
        'TOP-2,topic,Sample Topic Two (replace me),SUB-SAMPLE,,jss,JSS1,2,TOP-1',
    ].join('\n');
}
