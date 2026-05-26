import { useEffect, useState, useRef, useMemo } from 'react';
import api from '../api/axios';
import { useSocket } from '../context/SocketContext';
import { useAuth } from '../context/AuthContext';
import { getUserId } from '../utils/getUserId';
import { getGuestSession } from '../utils/guestIdentity';
import {
  generateChatReply,
  ASSISTANT_NAME,
  ASSISTANT_SENDER,
} from '../utils/chatAssistant';

const formatTime = (d) =>
  new Date(d).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

export default function EventChat({ eventId, eventContext = {} }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [connected, setConnected] = useState(false);
  const [typing, setTyping] = useState(false);
  const bottomRef = useRef(null);
  const replyTimer = useRef(null);
  const socket = useSocket();
  const { user } = useAuth();
  const room = `event-chat-${eventId}`;

  const { chatUserId, chatUserName } = useMemo(() => {
    if (user) {
      return { chatUserId: getUserId(user), chatUserName: user.name };
    }
    const g = getGuestSession();
    return { chatUserId: g.guestId, chatUserName: g.guestName };
  }, [user]);

  const addAssistantReply = (userContent) => {
    setTyping(true);
    if (replyTimer.current) clearTimeout(replyTimer.current);
    replyTimer.current = setTimeout(() => {
      const reply = generateChatReply(userContent, eventContext);
      setMessages((m) => [
        ...m,
        {
          _id: `bot-${Date.now()}`,
          room,
          content: reply.replace(/\*\*/g, ''),
          sender: ASSISTANT_SENDER,
          senderName: ASSISTANT_NAME,
          createdAt: new Date().toISOString(),
          isBot: true,
        },
      ]);
      setTyping(false);
    }, 600 + Math.random() * 800);
  };

  useEffect(() => {
    if (!socket) return;
    setConnected(socket.connected);
    const onConnect = () => setConnected(true);
    const onDisconnect = () => setConnected(false);
    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
    };
  }, [socket]);

  useEffect(() => {
    if (!socket || !eventId) return;

    api.get(`/messages/${room}`).then((r) => setMessages(r.data.messages || [])).catch(() => {});

    socket.emit('joinRoom', { room, userId: chatUserId, userName: chatUserName });

    const onMessage = (msg) => {
      if (msg.room && msg.room !== room) return;
      setMessages((m) => {
        if (m.some((x) => x._id === msg._id)) return m;
        return [...m, msg];
      });
    };
    const onOnline = (users) => setOnlineUsers(users || []);

    socket.on('newMessage', onMessage);
    socket.on('onlineUsers', onOnline);

    return () => {
      socket.emit('leaveRoom', room);
      socket.off('newMessage', onMessage);
      socket.off('onlineUsers', onOnline);
      if (replyTimer.current) clearTimeout(replyTimer.current);
    };
  }, [socket, eventId, room, chatUserId, chatUserName]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  const send = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    const content = text.trim();
    const tempId = `temp-${Date.now()}`;
    setMessages((m) => [
      ...m,
      {
        _id: tempId,
        room,
        content,
        sender: chatUserId,
        senderName: chatUserName,
        createdAt: new Date().toISOString(),
        pending: true,
      },
    ]);
    socket?.emit('sendMessage', {
      room,
      content,
      sender: chatUserId,
      senderName: chatUserName,
      eventId,
    });
    setText('');
    addAssistantReply(content);
  };

  const isMine = (m) =>
    !m.isBot &&
    m.sender !== ASSISTANT_SENDER &&
    (String(m.sender) === String(chatUserId) || m.senderName === chatUserName);

  return (
    <div className="flex h-[400px] flex-col rounded-xl ee-card overflow-hidden transition-colors duration-300">
      <div className="flex items-center justify-between border-b ee-border px-4 py-3 ee-surface-2">
        <div>
          <h3 className="font-semibold ee-text">Live Chat</h3>
          <p className="text-xs ee-text-muted">
            <span className={connected ? 'ee-success-text' : 'ee-danger-text'}>
              {connected ? '● Connected' : '○ Reconnecting…'}
            </span>
            {' · '}{onlineUsers.length} online · AI assistant active
          </p>
        </div>
        <div className="flex -space-x-2">
          {onlineUsers.slice(0, 4).map((u) => (
            <span
              key={u.socketId || u.userId}
              title={u.userName}
              className="flex h-8 w-8 items-center justify-center rounded-full ee-btn-primary text-xs font-medium ring-2 ring-[var(--ee-bg)]"
            >
              {(u.userName || '?')[0].toUpperCase()}
            </span>
          ))}
        </div>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto px-4 py-3 ee-bg">
        {messages.length === 0 && (
          <p className="text-center text-sm ee-text-muted">Ask about seats, prices, or payment — we reply instantly.</p>
        )}
        {messages.map((m) => {
          const mine = isMine(m);
          const isBot = m.isBot || m.sender === ASSISTANT_SENDER;
          return (
            <div key={m._id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[88%] rounded-2xl px-4 py-2.5 ${
                  mine
                    ? 'rounded-br-md ee-btn-primary text-white'
                    : isBot
                      ? 'rounded-bl-md border border-violet-500/30 bg-violet-500/10 ee-text'
                      : 'rounded-bl-md ee-surface-2 border ee-border ee-text'
                } ${m.pending ? 'opacity-70' : ''}`}
              >
                {!mine && (
                  <p className={`mb-0.5 text-xs font-medium ${isBot ? 'text-violet-500 dark:text-violet-300' : 'text-indigo-600 dark:text-indigo-400'}`}>
                    {m.senderName}
                  </p>
                )}
                <p className="text-sm break-words leading-relaxed">{m.content}</p>
                <p className={`mt-1 text-[10px] ${mine ? 'text-white/70' : 'ee-text-subtle'}`}>
                  {formatTime(m.createdAt)}
                </p>
              </div>
            </div>
          );
        })}
        {typing && (
          <div className="flex justify-start">
            <div className="rounded-2xl rounded-bl-md border border-violet-500/30 bg-violet-500/10 px-4 py-2 text-sm ee-text-muted">
              {ASSISTANT_NAME} is typing…
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={send} className="flex gap-2 border-t ee-border p-3 ee-surface">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="flex-1 rounded-lg ee-input px-3 py-2.5 text-sm"
          placeholder="Type a message…"
          maxLength={500}
          aria-label="Chat message"
        />
        <button
          type="submit"
          disabled={!connected || !text.trim()}
          className="rounded-lg ee-btn-primary px-4 py-2.5 text-sm font-medium disabled:opacity-50"
        >
          Send
        </button>
      </form>
    </div>
  );
}
