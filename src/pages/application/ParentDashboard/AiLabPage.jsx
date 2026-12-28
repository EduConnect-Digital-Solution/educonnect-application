import React from 'react';
import ParentLayout from './components/layout/ParentLayout.jsx';
import AiLabView from '../AiLab/AiLabView.jsx';
import ParentBrainPanel from '../AiLab/ParentBrainPanel.jsx';

export default function AiLabPage() {
    return (
        <ParentLayout>
            <div className="max-w-6xl mx-auto px-2 py-4 space-y-5">
                <AiLabView role="parent" />
                <ParentBrainPanel />
            </div>
        </ParentLayout>
    );
}
