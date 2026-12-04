import React from 'react';
import { Link } from 'react-router-dom';
import {
    School, CalendarDays, Globe2, ClipboardCheck, Wallet, MessagesSquare,
    BellRing, ShieldCheck, FolderArchive, DatabaseZap, ScrollText, ChevronRight, MessageCircle,
    SplitSquareVertical,
} from 'lucide-react';
import AdminLayout from '../../components/layout/AdminLayout.jsx';
import { ROUTES } from '../../navigation/navConfig.js';

/**
 * SettingsHubPage — the configuration home. Live sections link through;
 * upcoming sections are visible (so admins learn where things will live)
 * but clearly marked and not clickable. No dead links.
 */
const SECTIONS = [
    {
        icon: School,
        title: 'Identity & Branding',
        description: 'School name, contact details, type, and status — the identity on everything parents see.',
        to: ROUTES.settingsIdentity,
        live: true,
    },
    {
        icon: CalendarDays,
        title: 'Academic Calendar',
        description: 'Academic years and terms — the calendar every module runs on.',
        to: ROUTES.settingsAcademic,
        live: true,
    },
    {
        icon: SplitSquareVertical,
        title: 'Grading & Assessment',
        description: 'Set up grading schemes (grade bands & points) and assessment policies (CA components, exam weights, and where each policy applies).',
        to: ROUTES.settingsGradingSetup,
        live: true,
    },
    {
        icon: Globe2,
        title: 'Locale',
        description: 'Currency, timezone, and date format for fees, receipts, reports, and the parent portal.',
        to: ROUTES.settingsLocale,
        live: true,
    },
    {
        icon: ClipboardCheck,
        title: 'Attendance Policy',
        description: 'Late grace, how long teachers can edit a register, and the evening email to parents.',
        to: ROUTES.settingsAttendance,
        live: true,
    },
    {
        icon: Wallet,
        title: 'Finance',
        description: 'Fee structures, invoices, payments, defaulters, and finance reports.',
        live: true,
        to: ROUTES.feeStructures,
    },
    {
        icon: MessagesSquare,
        title: 'Communication',
        description: 'Events and notices, plus delivery logs showing what actually arrived.',
        live: true,
        to: ROUTES.events,
    },
    {
        icon: BellRing,
        title: 'Notifications',
        description: 'Default channels (email, in-app, push) and which messages the school sends.',
        to: ROUTES.settingsNotifications,
        live: true,
    },
    {
        icon: MessageCircle,
        title: 'Messaging Policy',
        description: 'Choose which groups may message each other, who can start a conversation, and the scope.',
        to: ROUTES.messagingPolicy,
        live: true,
    },
    {
        icon: ShieldCheck,
        title: 'Roles & Permissions',
        description: 'Choose which teachers may create their own assessment policies, class by class.',
        live: true,
        to: ROUTES.settingsGradingSetup,
    },
    {
        icon: FolderArchive,
        title: 'Documents',
        description: 'Document types, admission requirements, and retention.',
        to: ROUTES.settingsDocuments,
        live: true,
    },
    {
        icon: DatabaseZap,
        title: 'Data & Import',
        description: 'Import students and teachers from a spreadsheet, and export your records.',
        to: ROUTES.settingsData,
        live: true,
    },
    {
        icon: ScrollText,
        title: 'Audit Log',
        description: 'Who changed what in your school, and when.',
        to: ROUTES.settingsAuditLog,
        live: true,
    },
];

export default function SettingsHubPage() {
    return (
        <AdminLayout>
            <div className="mx-auto px-2 py-4">
                <div className="mb-7">
                    <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {SECTIONS.map(section => {
                        const Icon = section.icon;
                        const card = (
                            <div
                                className={`relative h-full p-5 rounded-2xl border bg-white transition-all ${
                                    section.live
                                        ? 'border-gray-200 hover:border-blue-300 hover:shadow-md cursor-pointer group'
                                        : 'border-gray-100 opacity-70'
                                }`}
                            >
                                <div className="flex items-start justify-between">
                                    <div className={`p-2.5 rounded-xl ${section.live ? 'bg-blue-50 text-blue-600' : 'bg-gray-50 text-gray-300'}`}>
                                        <Icon size={20} />
                                    </div>
                                    {section.live ? (
                                        <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-green-600">
                                            <span className="w-1.5 h-1.5 rounded-full bg-green-500" /> Live
                                        </span>
                                    ) : (
                                        <span className="text-[10px] font-bold uppercase tracking-wider text-gray-300">
                                            Coming soon
                                        </span>
                                    )}
                                </div>
                                <h3 className={`mt-4 text-sm font-bold ${section.live ? 'text-gray-900' : 'text-gray-400'}`}>
                                    {section.title}
                                </h3>
                                <p className={`mt-1 text-xs leading-relaxed ${section.live ? 'text-gray-500' : 'text-gray-300'}`}>
                                    {section.description}
                                </p>
                                {section.live && (
                                    <ChevronRight
                                        size={15}
                                        className="absolute bottom-5 right-5 text-gray-300 group-hover:text-blue-500 group-hover:translate-x-0.5 transition-all"
                                    />
                                )}
                            </div>
                        );

                        return section.live
                            ? <Link key={section.title} to={section.to}>{card}</Link>
                            : <div key={section.title}>{card}</div>;
                    })}
                </div>
            </div>
        </AdminLayout>
    );
}
