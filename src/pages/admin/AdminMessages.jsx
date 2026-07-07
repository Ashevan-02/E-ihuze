import { useEffect, useRef, useState } from 'react';
import { Search, ArrowLeft, MessageSquare } from 'lucide-react';
import EmptyState from '../../components/dashboard/EmptyState';
import { getAdminConversations, getAdminConversationMessages } from '../../api';
import { getAvatarUrl } from '../../utils/stockImages';
import './AdminMessages.css';

function timeAgo(dateStr) {
  return new Date(dateStr).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export default function AdminMessages() {
  const [conversations, setConversations] = useState([]);
  const [search, setSearch] = useState('');
  const [activeId, setActiveId] = useState(null);
  const [thread, setThread] = useState(null);
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef(null);

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    setLoading(true);
    getAdminConversations(token, search).then(setConversations).catch(() => setConversations([])).finally(() => setLoading(false));
  }, [search]);

  useEffect(() => {
    if (!activeId) return;
    const token = localStorage.getItem('access_token');
    getAdminConversationMessages(activeId, token).then(setThread).catch(() => setThread(null));
  }, [activeId]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [thread]);

  const activeConversation = conversations.find(c => c.id === activeId);

  return (
    <div className={`amsg-shell ${activeId ? 'amsg-thread-open' : ''}`}>
      <div className="amsg-list-pane">
        <div className="amsg-search">
          <Search size={16} />
          <input placeholder="Search by client or vendor..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>

        <div className="amsg-conversations">
          {loading ? (
            <div className="apage-loading">Loading…</div>
          ) : conversations.length === 0 ? (
            <EmptyState icon={MessageSquare} title="No conversations yet" />
          ) : (
            conversations.map(c => (
              <div key={c.id} className={`amsg-conv-row ${c.id === activeId ? 'amsg-conv-active' : ''}`} onClick={() => setActiveId(c.id)}>
                <div className="amsg-avatar-pair">
                  <img className="img-avatar" src={getAvatarUrl(c.client_name || `client-${c.id}`)} alt="" />
                  <img className="img-avatar" src={getAvatarUrl(c.vendor_name || `vendor-${c.id}`)} alt="" />
                </div>
                <div className="amsg-conv-body">
                  <div className="amsg-conv-top">
                    <span className="amsg-conv-name">{c.client_name} ↔ {c.vendor_name}</span>
                    <span className="amsg-conv-time">{timeAgo(c.updated_at)}</span>
                  </div>
                  <div className="amsg-conv-preview">{c.last_message || 'No messages yet'} · {c.message_count} messages</div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="amsg-thread-pane">
        {activeConversation && thread ? (
          <>
            <div className="amsg-thread-header">
              <button className="amsg-back" onClick={() => setActiveId(null)}><ArrowLeft size={18} /></button>
              <div className="amsg-thread-title">
                <span className="amsg-conv-name">{thread.client_name} ↔ {thread.vendor_name}</span>
                <span className="amsg-thread-sub">Read-only oversight view</span>
              </div>
            </div>

            <div className="amsg-thread-body" ref={scrollRef}>
              {thread.messages.map(m => {
                const isVendor = m.sender_email === activeConversation.vendor_email;
                return (
                  <div key={m.id} className={`amsg-bubble-row ${isVendor ? 'amsg-mine' : ''}`}>
                    <div className="amsg-bubble">
                      <span className="amsg-bubble-sender">{m.sender_name}</span>
                      {m.content}
                      <span className="amsg-bubble-time">{new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <div className="amsg-empty-thread">
            <EmptyState icon={MessageSquare} title="Select a conversation" subtitle="Choose a conversation to view it (read-only)." />
          </div>
        )}
      </div>
    </div>
  );
}
