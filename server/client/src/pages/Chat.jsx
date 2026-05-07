import React, { useEffect, useMemo, useState } from "react";
import { Avatar, EmptyState, PageHeader, Skeleton } from "../components";
import { chatService, connectionService } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Chat() {
  const { user } = useAuth();
  const [connections, setConnections] = useState([]);
  const [incoming, setIncoming] = useState([]);
  const [outgoing, setOutgoing] = useState([]);
  const [activeId, setActiveId] = useState("");
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [attachmentName, setAttachmentName] = useState("");
  const [attachmentType, setAttachmentType] = useState("resume");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    let intervalId;

    const load = async () => {
      if (!alive) return;
      await refreshConnections();
    };

    load();
    intervalId = setInterval(load, 4000);

    return () => {
      alive = false;
      clearInterval(intervalId);
    };
  }, []);

  const refreshConnections = async () => {
    try {
      const data = await connectionService.getConnections();
      const connected = data.connected || [];
      setConnections(connected);
      setIncoming(data.incoming || []);
      setOutgoing(data.outgoing || []);
      setActiveId((current) => current || connected?.[0]?.user?._id || "");
      setError("");
    } catch (err) {
      setError("Could not load connected users.");
    } finally {
      setLoading(false);
    }
  };

  const active = useMemo(
    () => connections.find((item) => item.user?._id === activeId) || connections[0],
    [connections, activeId]
  );

  useEffect(() => {
    let alive = true;
    let intervalId;

    const loadMessages = async () => {
      if (!active?.user?._id) {
        setMessages([]);
        return;
      }

      try {
        const data = await chatService.getConversation(active.user._id);
        if (alive) {
          setMessages(Array.isArray(data) ? data : []);
          setError("");
        }
      } catch (err) {
        if (alive) setError(err.response?.data?.message || "Could not load conversation.");
      }
    };

    loadMessages();
    intervalId = setInterval(loadMessages, 4000);

    return () => {
      alive = false;
      clearInterval(intervalId);
    };
  }, [active?.user?._id]);

  const handleSend = async (event) => {
    event.preventDefault();
    const trimmed = text.trim();
    const fileName = attachmentName.trim();
    if ((!trimmed && !selectedFile) || !active?.user?._id) return;

    setSending(true);
    try {
      const payload = new FormData();
      payload.append("text", trimmed);
      payload.append("attachmentName", fileName);
      payload.append("attachmentType", attachmentType);
      if (selectedFile) payload.append("file", selectedFile);

      const created = await chatService.sendMessage(active.user._id, payload);
      setMessages((current) => [...current, created]);
      setText("");
      setSelectedFile(null);
      setAttachmentName("");
      setAttachmentType("resume");
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Could not send message.");
    } finally {
      setSending(false);
    }
  };

  const handleAccept = async (id) => {
    try {
      await connectionService.acceptConnection(id);
      await refreshConnections();
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Could not accept request.");
    }
  };

  const handleReject = async (id) => {
    try {
      await connectionService.rejectConnection(id);
      await refreshConnections();
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Could not reject request.");
    }
  };

  return (
    <div>
      <PageHeader eyebrow="Chat" title="Conversations" />
      {error && <div className="mb-5 rounded-lg bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">{error}</div>}

      {loading ? (
        <Skeleton className="h-[620px]" />
      ) : connections.length ? (
        <div className="grid min-h-[620px] overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 md:grid-cols-[300px_1fr]">
          <aside className="border-b border-slate-200 dark:border-slate-800 md:border-b-0 md:border-r">
            {connections.map((item) => (
              <button
                key={item.user._id}
                onClick={() => setActiveId(item.user._id)}
                className={`flex w-full items-center gap-3 p-4 text-left transition ${
                  active?.user?._id === item.user._id ? "bg-slate-100 dark:bg-slate-800" : "hover:bg-slate-50 dark:hover:bg-slate-800"
                }`}
              >
                <Avatar name={item.user.name} />
                <div className="min-w-0">
                  <p className="truncate font-bold text-slate-950 dark:text-white">{item.user.name}</p>
                  <p className="truncate text-sm text-slate-500">Connected on MeetMux</p>
                </div>
              </button>
            ))}
          </aside>

          <section className="flex min-h-[520px] flex-col">
            <div className="flex items-center gap-3 border-b border-slate-200 p-4 dark:border-slate-800">
              <Avatar name={active.user.name} />
              <div>
                <p className="font-black text-slate-950 dark:text-white">{active.user.name}</p>
                <p className="text-xs font-semibold text-emerald-600">Connected</p>
              </div>
            </div>

            <div className="flex-1 space-y-3 p-4">
              {!messages.length && (
                <p className="text-sm text-slate-500">Start the conversation with {active.user.name}.</p>
              )}
              {messages.map((message) => (
                <div key={message._id} className={`flex ${message.sender === user?._id ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[78%] rounded-lg px-4 py-3 text-sm ${
                    message.sender === user?._id ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-100"
                  }`}>
                    {message.text ? <p>{message.text}</p> : null}
                    {message.attachment?.url && (
                      <a
                        href={message.attachment.url}
                        target="_blank"
                        rel="noreferrer"
                        className={`mt-2 block rounded-md px-3 py-2 text-xs font-bold underline ${
                          message.sender === user?._id
                            ? "bg-indigo-500 text-white"
                            : "bg-white text-indigo-700 dark:bg-slate-900 dark:text-indigo-300"
                        }`}
                      >
                        {message.attachment.type || "file"}: {message.attachment.name || "Open attachment"}
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={handleSend} className="border-t border-slate-200 p-4 dark:border-slate-800">
              <div className="mb-2 grid gap-2 md:grid-cols-[1fr_180px_120px]">
                <label className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200">
                  <span className="truncate">{selectedFile?.name || "Choose file (PDF, DOCX, image...)"}</span>
                  <input
                    type="file"
                    onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                    className="hidden"
                  />
                </label>
                <input
                  value={attachmentName}
                  onChange={(e) => setAttachmentName(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-950 placeholder:text-slate-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  placeholder="Attachment name"
                />
                <select
                  value={attachmentType}
                  onChange={(e) => setAttachmentType(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-950 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                >
                  <option value="resume">Resume</option>
                  <option value="document">Document</option>
                  <option value="image">Image</option>
                  <option value="link">Link</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className="flex gap-2">
                <input
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-950 placeholder:text-slate-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-400"
                  placeholder={`Message ${active.user.name}`}
                />
                <button
                  disabled={sending || (!text.trim() && !selectedFile)}
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {sending ? "Sending..." : "Send"}
                </button>
              </div>
            </form>
          </section>
        </div>
      ) : (
        <div className="space-y-4">
          {(incoming.length > 0 || outgoing.length > 0) && (
            <section className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <h3 className="font-black text-slate-950 dark:text-white">Pending requests</h3>
              {incoming.length > 0 && (
                <div className="mt-3 space-y-2">
                  {incoming.map((item) => (
                    <div key={item._id} className="flex items-center justify-between rounded-lg bg-slate-100 px-3 py-2 dark:bg-slate-800">
                      <span className="text-sm font-semibold">{item.user?.name} sent you a request</span>
                      <div className="flex gap-2">
                        <button onClick={() => handleAccept(item.user?._id)} className="rounded-md bg-indigo-600 px-3 py-1 text-xs font-bold text-white">Accept</button>
                        <button onClick={() => handleReject(item.user?._id)} className="rounded-md border border-slate-300 px-3 py-1 text-xs font-bold dark:border-slate-700">Reject</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {outgoing.length > 0 && (
                <div className="mt-3 space-y-2">
                  {outgoing.map((item) => (
                    <div key={item._id} className="rounded-lg bg-slate-100 px-3 py-2 text-sm font-semibold dark:bg-slate-800">
                      Request sent to {item.user?.name} (waiting for acceptance)
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}
          <EmptyState
            title="No connected chats yet"
            body="A user appears in chat only after they accept your connection request."
          />
        </div>
      )}
    </div>
  );
}
