import React from 'react';
import StudentLayout from '../components/layout/StudentLayout.jsx';
import AiLabView from '../../AiLab/AiLabView.jsx';

export default function AiLabPage() {
    return (
        <StudentLayout>
            <AiLabView role="student" />
        </StudentLayout>
    );
}
