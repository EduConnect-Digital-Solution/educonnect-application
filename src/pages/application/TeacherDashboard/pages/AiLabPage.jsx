import React from 'react';
import TeacherLayout from '../components/layout/TeacherLayout.jsx';
import AiLabView from '../../AiLab/AiLabView.jsx';

export default function AiLabPage() {
    return (
        <TeacherLayout>
            <AiLabView role="teacher" />
        </TeacherLayout>
    );
}
