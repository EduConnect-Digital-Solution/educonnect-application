import React, { useEffect, useState } from 'react';
import { Download, FileText } from 'lucide-react';
import StudentLayout from '../components/layout/StudentLayout.jsx';
import { SectionLoader } from '../../../../components/brand/BrandLoader.jsx';
import { notify } from '../../../../components/patterns/toastBus.js';
import { getStudentReportCards, downloadStudentReportCard } from '../services/studentAPIs.js';

const StudentReportCardsPage = () => {
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(null);

  useEffect(() => {
    let alive = true;
    getStudentReportCards()
      .then((data) => { if (alive) setCards(data?.reportCards || []); })
      .catch((err) => notify.error(err?.response?.data?.message || 'Could not load report cards.'))
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, []);

  const download = async (card) => {
    setDownloading(card.termId);
    try {
      const blob = await downloadStudentReportCard(card.termId);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `report-card-${card.termName || card.termId}.pdf`;
      anchor.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      notify.error(err?.response?.data?.message || 'Could not download the report card.');
    } finally {
      setDownloading(null);
    }
  };

  return (
    <StudentLayout>
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">Report Cards</h1>
        <p className="text-xs text-gray-400 mt-1">Only report cards released by your school are shown.</p>
      </div>

      {loading ? <SectionLoader label="Loading report cards…" /> : cards.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-gray-300 bg-white p-12 text-center text-sm text-gray-400 dark:bg-slate-900 dark:border-slate-700">
          <FileText className="mx-auto mb-3 text-gray-300" /> No report cards have been released yet.
        </div>
      ) : (
        <div className="mt-6 grid gap-3 md:grid-cols-2">
          {cards.map((card) => (
            <div key={card.termId} className="flex items-center justify-between gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:bg-slate-900 dark:border-slate-800">
              <div>
                <p className="text-sm font-extrabold text-gray-900 dark:text-white">{card.termName}</p>
                <p className="text-[11px] text-gray-400">{card.session || 'Current session'}{card.releasedAt ? ` · released ${new Date(card.releasedAt).toLocaleDateString()}` : ''}</p>
              </div>
              <button onClick={() => download(card)} disabled={downloading === card.termId} className="inline-flex items-center gap-2 rounded-xl border border-blue-300 px-3 py-2 text-xs font-bold text-blue-700 hover:bg-blue-50 disabled:opacity-60 dark:border-blue-800 dark:text-blue-300">
                <Download size={13} /> {downloading === card.termId ? 'Preparing…' : 'Download'}
              </button>
            </div>
          ))}
        </div>
      )}
    </StudentLayout>
  );
};

export default StudentReportCardsPage;
