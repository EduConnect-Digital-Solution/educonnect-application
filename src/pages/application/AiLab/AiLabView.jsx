import React from 'react';
import { Sparkles } from 'lucide-react';
import { useEntitlements } from '../../../contexts/EntitlementsContext.jsx';
import AiEntitlementsPanel from './AiEntitlementsPanel.jsx';

const ROLE_COPY = {
    teacher: {
        title: 'AI Lab',
        description: 'See which AI Lab features are open for your school and stage. Teaching tools arrive here as the checkpoints ship.',
        note: 'Your school plan and each feature are set by the platform. AI is advisory: it never changes official marks.',
        visibleFeatureKeys: ['teacher_copilot', 'student_brain', 'school_leader_dashboard', 'accessibility'],
    },
    student: {
        title: 'AI Lab',
        description: 'Your learning tools: what is open for your school and your class stage.',
        note: 'Your stage comes from your current class. AI suggestions are practice and support only — teachers and the school own official results.',
        visibleFeatureKeys: ['student_brain', 'study_companion', 'academic_arena_join', 'career_hub', 'exam_prep', 'accessibility'],
    },
    parent: {
        title: 'AI Lab',
        description: 'AI features available for your child, according to your school plan and your child\'s stage.',
        note: 'Parent access is limited to children linked to your account. AI output supports teachers and guardians; it does not replace them.',
        visibleFeatureKeys: ['student_brain', 'parent_channels', 'accessibility'],
    },
};

export default function AiLabView({ role }) {
    const copy = ROLE_COPY[role] || ROLE_COPY.student;
    const entitlements = useEntitlements();

    return (
        <div className="max-w-5xl mx-auto px-2 py-4 space-y-5">
            <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-2xl bg-blue-50 text-blue-600 shrink-0">
                    <Sparkles size={20} />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100">{copy.title}</h1>
                    <p className="text-sm text-gray-500 mt-1 dark:text-slate-400">{copy.description}</p>
                </div>
            </div>

            <AiEntitlementsPanel
                entitlements={entitlements.data}
                loading={entitlements.loading && !entitlements.data}
                error={entitlements.error}
                onRetry={entitlements.refresh}
                stageNote={copy.note}
                visibleFeatureKeys={copy.visibleFeatureKeys}
            />
        </div>
    );
}
