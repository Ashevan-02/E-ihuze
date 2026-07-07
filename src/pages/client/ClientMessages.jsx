import { useEffect, useRef, useState } from 'react';
import { Search, Send, ArrowLeft, MessageSquare } from 'lucide-react';
import EmptyState from '../../components/dashboard/EmptyState';
import { getConversations, getConversationMessages, sendMessage } from '../../api';
import { getAvatarUrl } from '../../utils/stockImages';
import './ClientMessages.css';

function timeAgo(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export default function ClientMessages({ user }) {
  const [conversations, setConversations] = useState([]);
  const [search, setSearch] = useState('');
  const [activeId, setActiveId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const scrollRef = useRef(null);

  const loadConversations = () => {
    const token = localStorage.getItem('access_token');
    getConversations(token, search).then(setConversations).catch(() => setConversations([])).finally(() => setLoading(false));
  };

  useEffect(loadConversations, [search]);

  useEffect(() => {
    if (!activeId) return;
    const token = localStorage.getItem('access_token');
    getConversationMessages(activeId, token).then(setMessages).catch(() => setMessages([]));
  }, [activeId]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages]);

  const activeConversation = conversations.find(c => c.id === activeId);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!draft.trim() || !activeConversation) return;
    setSending(true);
    try {
      const token = localStorage.getItem('access_token');
      await sendMessage({ vendor_id: activeConversation.other_party_id, content: draft }, token);
      setDraft('');
      const updated = await getConversationMessages(activeId, token);
      setMessages(updated);
      loadConversations();
    } finally {
      setSending(false);
    }
  };

  return (
    <div className={`cmsg-shell ${activeId ? 'cmsg-thread-open' : ''}`}>
      <div className="cmsg-list-pane">
        <div className="cmsg-search">
          <Search size={16} />
          <input placeholder="Search messages..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>

        <div className="cmsg-conversations">
          {loading ? (
            <div className="cpage-loading">Loading…</div>
          ) : conversations.length === 0 ? (
            <EmptyState icon={MessageSquare} title="No conversations yet" subtitle="Message a vendor from their service page to start a conversation." />
          ) : (
            conversations.map(c => (
              <div
                key={c.id}
                className={`cmsg-conv-row ${c.id === activeId ? 'cmsg-conv-active' : ''}`}
                onClick={() => setActiveId(c.id)}
              >
                <img className="cmsg-avatar img-avatar" src={getAvatarUrl(c.other_party_name || c.id)} alt="" />
                <div className="cmsg-conv-body">
                  <div className="cmsg-conv-top">
                    <span className="cmsg-conv-name">{c.other_party_name}</span>
                    <span className="cmsg-conv-time">{timeAgo(c.updated_at)}</span>
                  </div>
                  <div className="cmsg-conv-preview">{c.last_message || 'No messages yet'}</div>
                </div>
                {c.unread_count > 0 && <span className="cmsg-unread-dot" />}
              </div>
            ))
          )}
        </div>
      </div>

      <div className="cmsg-thread-pane">
        {activeConversation ? (
          <>
            <div className="cmsg-thread-header">
              <button className="cmsg-back" onClick={() => setActiveId(null)}><ArrowLeft size={18} /></button>
              <img className="cmsg-avatar img-avatar" src={getAvatarUrl(activeConversation.other_party_name || activeConversation.id)} alt="" />
              <div className="cmsg-thread-title">
                <span className="cmsg-conv-name">{activeConversation.other_party_name}</span>
                <span className="cmsg-thread-sub">{activeConversation.other_party_email}</span>
              </div>
            </div>

            <div className="cmsg-thread-body" ref={scrollRef}>
              {messages.map(m => {
                const isMine = m.sender_email === user?.email;
                return (
                  <div key={m.id} className={`cmsg-bubble-row ${isMine ? 'cmsg-mine' : ''}`}>
                    <div className="cmsg-bubble">
                      {m.content}
                      <span className="cmsg-bubble-time">{new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            <form className="cmsg-input-bar" onSubmit={handleSend}>
              <input
                placeholder="Type a message..."
                value={draft}
                onChange={e => setDraft(e.target.value)}
              />
              <button type="submit" className="cmsg-send-btn" disabled={sending || !draft.trim()}>
                <Send size={16} />
              </button>
            </form>
          </>
        ) : (
          <div className="cmsg-empty-thread">
            <EmptyState icon={MessageSquare} title="Select a conversation" subtitle="Choose a conversation from the list to start chatting." />
          </div>
        )}
      </div>
    </div>
  );
}
