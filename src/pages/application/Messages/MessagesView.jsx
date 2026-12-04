import React, { useEffect, useMemo, useState } from 'react';
import { MessageCircle, Plus, Search, Send, ShieldAlert, X } from 'lucide-react';
import { Avatar } from '../../../components/patterns/index.js';
import { SectionLoader } from '../../../components/brand/BrandLoader.jsx';
import { notify } from '../../../components/patterns/toastBus.js';
import { useAuth } from '../../../contexts/AuthContext.jsx';
import {
  listMessageContacts, listConversations, startConversation, getConversation, sendMessage, reportMessage
} from './services/messagesAPI.js';

const nameOf = (conversation) => conversation.participants?.map((person) => person.fullName).filter(Boolean).join(', ') || conversation.title || 'Conversation';

const MessagesView = () => {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [activeId, setActiveId] = useState(new URLSearchParams(window.location.search).get('conversation'));
  const [thread, setThread] = useState(null);
  const [loading, setLoading] = useState(true);
  const [threadLoading, setThreadLoading] = useState(false);
  const [body, setBody] = useState('');
  const [sending, setSending] = useState(false);
  const [contacts, setContacts] = useState(null);
  const [contactSearch, setContactSearch] = useState('');
  const [newOpen, setNewOpen] = useState(false);

  const loadList = async () => {
    setLoading(true);
    try {
      const data = await listConversations();
      setConversations(data?.conversations || []);
    } catch (err) {
      notify.error(err?.response?.data?.message || 'Could not load messages.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadList(); }, []);

  const loadThread = async (id) => {
    if (!id) return;
    setThreadLoading(true);
    try {
      const data = await getConversation(id);
      setThread(data);
      setActiveId(id);
      window.history.replaceState({}, '', `/dashboard/messages?conversation=${id}`);
    } catch (err) {
      notify.error(err?.response?.data?.message || 'Could not open the conversation.');
    } finally {
      setThreadLoading(false);
    }
  };

  useEffect(() => {
    if (activeId) loadThread(activeId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const send = async () => {
    if (!thread || !body.trim()) return;
    setSending(true);
    try {
      await sendMessage(thread.id, body.trim());
      setBody('');
      await loadThread(thread.id);
      await loadList();
    } catch (err) {
      notify.error(err?.response?.data?.message || 'Could not send the message.');
    } finally {
      setSending(false);
    }
  };

  const openNew = async () => {
    setNewOpen(true);
    if (contacts) return;
    try {
      const data = await listMessageContacts();
      setContacts(data?.contacts || []);
    } catch (err) {
      notify.error(err?.response?.data?.message || 'Could not load contacts.');
      setContacts([]);
    }
  };

  const beginWith = async (person) => {
    try {
      const data = await startConversation(person.id);
      setNewOpen(false);
      await loadList();
      await loadThread(data.conversationId);
    } catch (err) {
      notify.error(err?.response?.data?.message || 'Could not start that conversation.');
    }
  };

  const report = async (message) => {
    const reason = window.prompt('What is wrong with this message?');
    if (!reason) return;
    try {
      await reportMessage(message.id, reason);
      notify.success('Report sent to the school administrator.');
    } catch (err) {
      notify.error(err?.response?.data?.message || 'Could not report the message.');
    }
  };

  const filteredContacts = useMemo(() => {
    const query = contactSearch.trim().toLowerCase();
    return (contacts || []).filter((person) => !query || person.fullName.toLowerCase().includes(query) || person.role.includes(query));
  }, [contacts, contactSearch]);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">Messages</h1>
          <p className="text-xs text-gray-400 mt-1">Private conversations with your teachers, school office or family, depending on school policy.</p>
        </div>
        <button onClick={openNew} className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-800"><Plus size={14} /> New message</button>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-[320px_1fr]">
        <div className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden dark:bg-slate-900 dark:border-slate-800">
          <div className="border-b border-gray-100 px-4 py-3 dark:border-slate-800">
            <p className="text-xs font-bold uppercase tracking-wide text-gray-400">Conversations</p>
          </div>
          {loading ? <SectionLoader label="Loading conversations…" /> : conversations.length === 0 ? (
            <div className="p-8 text-center text-xs text-gray-400">No conversations yet.</div>
          ) : (
            <div className="max-h-[62vh] overflow-y-auto divide-y divide-gray-50 dark:divide-slate-800">
              {conversations.map((conversation) => (
                <button
                  key={conversation.id}
                  onClick={() => loadThread(conversation.id)}
                  className={`w-full text-left px-4 py-3 hover:bg-gray-50 dark:hover:bg-slate-800/60 ${activeId === conversation.id ? 'bg-blue-50/60 dark:bg-blue-950/30' : ''}`}
                >
                  <div className="flex items-center gap-2">
                    <Avatar name={nameOf(conversation)} src={conversation.participants?.[0]?.profileImage} size={32} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-gray-800 dark:text-slate-100">{nameOf(conversation)}</p>
                      <p className="truncate text-[11px] text-gray-400">{conversation.lastMessage?.body || 'No messages yet'}</p>
                    </div>
                    {conversation.unread > 0 && <span className="rounded-full bg-blue-600 px-1.5 py-0.5 text-[9px] font-bold text-white">{conversation.unread}</span>}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white shadow-sm min-h-[62vh] flex flex-col dark:bg-slate-900 dark:border-slate-800">
          {!thread ? (
            <div className="flex-1 grid place-items-center p-8 text-center text-sm text-gray-400">
              <div><MessageCircle className="mx-auto mb-3 text-gray-300" /> Choose a conversation or start a new one.</div>
            </div>
          ) : threadLoading ? <SectionLoader label="Opening conversation…" /> : (
            <>
              <div className="flex items-center justify-between gap-2 border-b border-gray-100 px-4 py-3 dark:border-slate-800">
                <div>
                  <p className="text-sm font-extrabold text-gray-900 dark:text-white">{nameOf(thread)}</p>
                  <p className="text-[10px] uppercase tracking-wide text-gray-400">{thread.participants?.map((person) => person.role).join(' · ')}</p>
                </div>
                {thread.locked && <span className="rounded-lg bg-amber-100 px-2 py-1 text-[10px] font-bold text-amber-700">Locked</span>}
              </div>

              <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 max-h-[48vh]">
                {(thread.messages || []).map((message) => {
                  const mine = message.senderId === user?.userId || message.senderId === user?.id;
                  return (
                    <div key={message.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${mine ? 'bg-blue-700 text-white' : 'bg-gray-100 text-gray-800 dark:bg-slate-800 dark:text-slate-100'}`}>
                        <p className="whitespace-pre-line">{message.body}</p>
                        <div className={`mt-1 flex items-center justify-end gap-2 text-[9px] ${mine ? 'text-blue-200' : 'text-gray-400'}`}>
                          {new Date(message.createdAt).toLocaleString()}
                          {!mine && <button onClick={() => report(message)} title="Report message" className="hover:text-rose-500"><ShieldAlert size={10} /></button>}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="border-t border-gray-100 p-3 dark:border-slate-800">
                <div className="flex items-end gap-2">
                  <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={2} placeholder="Write a message…" className="flex-1 rounded-xl border border-gray-200 p-3 text-sm dark:bg-slate-800 dark:border-slate-700 dark:text-white" />
                  <button onClick={send} disabled={sending || thread.locked || !body.trim()} className="rounded-xl bg-blue-700 p-3 text-white disabled:opacity-50" aria-label="Send message"><Send size={16} /></button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {newOpen && (
        <div className="fixed inset-0 z-[100] grid place-items-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-gray-900 dark:text-white">New message</h2>
              <button onClick={() => setNewOpen(false)} className="p-1.5 text-gray-400"><X size={16} /></button>
            </div>
            <div className="relative mt-3">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input value={contactSearch} onChange={(e) => setContactSearch(e.target.value)} placeholder="Search people" className="w-full rounded-xl border border-gray-200 py-2 pl-9 pr-3 text-xs dark:bg-slate-800 dark:border-slate-700 dark:text-white" />
            </div>
            <div className="mt-3 max-h-72 overflow-y-auto divide-y divide-gray-50 dark:divide-slate-800">
              {!contacts ? <p className="py-6 text-center text-xs text-gray-400">Loading contacts…</p>
                : filteredContacts.length === 0 ? <p className="py-6 text-center text-xs text-gray-400">No contacts available under the school messaging policy.</p>
                  : filteredContacts.map((person) => (
                    <button key={person.id} onClick={() => beginWith(person)} className="flex w-full items-center gap-2 py-2 text-left hover:bg-gray-50 dark:hover:bg-slate-800/60">
                      <Avatar name={person.fullName} src={person.profileImage} size={28} />
                      <div><p className="text-xs font-bold text-gray-800 dark:text-slate-100">{person.fullName}</p><p className="text-[10px] uppercase text-gray-400">{person.role}</p></div>
                    </button>
                  ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MessagesView;
