import React from 'react';
import TeacherLayout from '../components/layout/TeacherLayout.jsx';
import AiLabView from '../../AiLab/AiLabView.jsx';
import TeacherBrainPanel from '../../AiLab/TeacherBrainPanel.jsx';
import BrainInsightsPanel from '../../AiLab/BrainInsightsPanel.jsx';

export default function AiLabPage() {
    return (
        <TeacherLayout>
            <div className="max-w-6xl mx-auto px-2 py-4 space-y-5">
                <AiLabView role="teacher" />
                <TeacherBrainPanel base="/api/teacher/brain" />
                <BrainInsightsPanel base="/api/teacher/brain" />
            </div>
        </TeacherLayout>
    );
}
