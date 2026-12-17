import React from 'react';
import ParentLayout from './components/layout/ParentLayout.jsx';
import AiLabView from '../AiLab/AiLabView.jsx';

export default function AiLabPage() {
    return (
        <ParentLayout>
            <AiLabView role="parent" />
        </ParentLayout>
    );
}
