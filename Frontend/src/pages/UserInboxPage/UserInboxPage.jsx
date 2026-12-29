import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate, useSearchParams } from "react-router-dom";
import socketIO from "socket.io-client";
import axios from "axios";
import { toast } from "react-toastify";
import Header from "../../components/Layout/Header";
import {
  backend_Url,
  isSocketConfigured,
  server,
  socket_Url,
} from "../../server";
import { getApiErrorMessage } from "../../utils/apiError";
import {
  ChatComposer,
  ChatThreadHeader,
  ConversationRow,
  EmptyInboxIllustration,
  MessageThread,
  chatShell,
  getAvatarUrl,
} from "../../components/Chat/ChatShared";
import {
  ConversationListSkeleton,
  MessageThreadSkeleton,
} from "../../components/Chat/ChatSkeletons";
import { Button } from "../../components/ui";

/**
 * Small, non-blocking hint about realtime availability. Messages are always
 * fetched and sent over HTTP, so a socket that cannot connect only costs live
 * pushes — it must never block the thread or leave it spinning.
 */
const LiveIndicator = ({ status }) => {
  const config = {
    live: { tone: "bg-emerald-500", label: "Live" },
    connecting: { tone: "bg-amber-400", label: "Connecting…" },
    offline: { tone: "bg-slate-300", label: "Live updates unavailable" },
  }[status] || { tone: "bg-slate-300", label: "Offline" };

  return (
    <span
      className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500 shrink-0"
      role="status"
    >
      <span
        className={`w-2 h-2 rounded-full ${config.tone}`}
        aria-hidden="true"
      />
      {config.label}
    </span>
  );
};

const UserInboxPage = () => {
  const [socket, setSocket] = useState(null);
  const [liveStatus, setLiveStatus] = useState(
    isSocketConfigured ? "connecting" : "offline",
  );

  const [ArrivalMessage, setArrivalMessage] = useState(null);
  const [messages, setMessages] = useState([]);
  const [OnlineUsers, getOnlineUsers] = useState([]);
  const [newMessage, setnewMessage] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);
  const [currentChat, setCurrentChat] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [open, setOpen] = useState(false);
  const [activeStatus, setActiveStatus] = useState(false);
  const [userData, setUserData] = useState(null);
  const [conversationsLoading, setConversationsLoading] = useState(false);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [sending, setSending] = useState(false);

  const { user } = useSelector((state) => state.user);
  const [searchParams, setSearchParams] = useSearchParams();

  /* ----------------------------------------------------------- socket */

  /**
   * The socket used to be created at module scope against a hardcoded
   * `http://localhost:4000/`, so it opened a doomed connection as soon as the
   * bundle loaded — for every visitor, on every page — and was never closed.
   * It now lives with the component and comes from the environment.
   */
  useEffect(() => {
    const instance = socketIO(socket_Url, { transports: ["websocket"] });
    setSocket(instance);

    return () => {
      instance.removeAllListeners();
      instance.disconnect();
    };
  }, []);

  // Connection state drives the indicator only; nothing here gates rendering.
  useEffect(() => {
    if (!socket) return;

    const onConnect = () => setLiveStatus("live");
    const onDisconnect = () => setLiveStatus("offline");
    const onConnectError = () => setLiveStatus("offline");

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("connect_error", onConnectError);

    if (socket.connected) setLiveStatus("live");

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("connect_error", onConnectError);
    };
  }, [socket]);

  useEffect(() => {
    if (!socket) return;

    const onMessage = (data) => {
      setArrivalMessage({
        sender: data.senderId,
        text: data.text,
        createdAt: Date.now(),
      });
    };

    socket.on("getMessage", onMessage);
    // Remove the exact handler: a bare `off("getMessage")` would also drop
    // listeners other code registered, and leaving it on made every incoming
    // message handled once per remount.
    return () => socket.off("getMessage", onMessage);
  }, [socket]);

  useEffect(() => {
    if (!socket) return;

    const registerUser = () => {
      if (user?._id) socket.emit("addUser", user._id);
    };
    const onUsers = (data) => getOnlineUsers(Array.isArray(data) ? data : []);

    socket.on("connect", registerUser);
    socket.on("getUsers", onUsers);
    registerUser();

    return () => {
      socket.off("connect", registerUser);
      socket.off("getUsers", onUsers);
    };
  }, [socket, user]);

  useEffect(() => {
    if (!ArrivalMessage) return;
    if (!currentChat?.members?.includes(ArrivalMessage.sender)) return;
    setMessages((prev) => [...prev, ArrivalMessage]);
  }, [ArrivalMessage, currentChat]);

  const onlineCheck = useCallback(
    (chat) => {
      const peerId = chat?.members?.find((member) => member !== user?._id);
      return Boolean(OnlineUsers?.find?.((u) => u.userId === peerId));
    },
    [OnlineUsers, user],
  );

  /* ------------------------------------------------------------ fetch */

  useEffect(() => {
    if (!user?._id) return;

    let cancelled = false;
    setConversationsLoading(true);

    axios
      .get(`${server}/conversation/get-all-conversation-user/${user._id}`, {
        withCredentials: true,
      })
      .then((res) => {
        if (cancelled) return;
        setConversations(
          Array.isArray(res?.data?.conversations) ? res.data.conversations : [],
        );
      })
      .catch((error) => {
        if (cancelled) return;
        setConversations([]);
        toast.error(
          getApiErrorMessage(error, "Could not load your conversations."),
        );
      })
      .finally(() => {
        if (!cancelled) setConversationsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [user]);

  useEffect(() => {
    if (!currentChat?._id) {
      setMessages([]);
      setMessagesLoading(false);
      return;
    }

    let cancelled = false;
    setMessagesLoading(true);
    setMessages([]);

    axios
      .get(`${server}/message/get-all-messages/${currentChat._id}`)
      .then((res) => {
        if (cancelled) return;
        setMessages(
          Array.isArray(res?.data?.messages) ? res.data.messages : [],
        );
      })
      .catch((error) => {
        if (cancelled) return;
        setMessages([]);
        toast.error(
          getApiErrorMessage(error, "Could not load this conversation."),
        );
      })
      .finally(() => {
        // Always clears, so a failed fetch never leaves a permanent skeleton.
        if (!cancelled) setMessagesLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [currentChat]);

  // Restore the open conversation on a refresh or a shared link.
  const requestedId = searchParams.get("conversation");
  useEffect(() => {
    if (!requestedId || currentChat?._id === requestedId) return;
    const match = conversations.find((item) => item?._id === requestedId);
    if (!match) return;
    setCurrentChat(match);
    setOpen(true);
    setActiveStatus(onlineCheck(match));
  }, [requestedId, conversations, currentChat, onlineCheck]);

  /* ------------------------------------------------------------- send */

  const UpdateLastMessage = useCallback(
    async (lastMessageText) => {
      socket?.emit("updateLastMessage", {
        lastMessage: lastMessageText,
        LastMessageId: user._id,
      });

      try {
        await axios.put(
          `${server}/conversation/update-last-message/${currentChat._id}`,
          { lastMessage: lastMessageText, LastMessageId: user._id },
        );
        setConversations((prev) =>
          prev.map((item) =>
            item?._id === currentChat._id
              ? {
                  ...item,
                  lastMessage: lastMessageText,
                  LastMessageId: user._id,
                }
              : item,
          ),
        );
      } catch (error) {
        // Non-blocking: the message itself saved, only the preview is stale.
        console.error(getApiErrorMessage(error, "Preview not updated."));
      }
    },
    [socket, user, currentChat],
  );

  const sendMessageHandler = async (e) => {
    e.preventDefault();
    if (sending) return;

    const text = newMessage.trim();
    if (!text && !selectedImage) return;
    if (!currentChat?._id || !user?._id) return;

    const recieverId = currentChat.members?.find(
      (member) => member !== user._id,
    );

    const formData = new FormData();
    formData.append("sender", user._id);
    formData.append("text", newMessage);
    formData.append("conversationId", currentChat._id);
    if (selectedImage) formData.append("images", selectedImage);

    setSending(true);
    try {
      socket?.emit("sendMessage", {
        senderId: user._id,
        reciverId: recieverId,
        text: text || "Sent an image",
      });

      const res = await axios.post(
        `${server}/message/create-new-message`,
        formData,
      );

      if (res?.data?.message) {
        setMessages((prev) => [...prev, res.data.message]);
      }
      await UpdateLastMessage(text || "Sent an image");
      setnewMessage("");
      setSelectedImage(null);
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, "Your message didn't send. Please try again."),
      );
    } finally {
      setSending(false);
    }
  };

  /* ----------------------------------------------------------- render */

  const openConversation = useCallback(
    (conversation, peer) => {
      setCurrentChat(conversation);
      setUserData(peer || null);
      setOpen(true);
      setActiveStatus(onlineCheck(conversation));
      setSearchParams({ conversation: conversation._id }, { replace: true });
    },
    [onlineCheck, setSearchParams],
  );

  const closeConversation = useCallback(() => {
    setOpen(false);
    setCurrentChat(null);
    setUserData(null);
    setSearchParams({}, { replace: true });
  }, [setSearchParams]);

  const list = useMemo(
    () => (Array.isArray(conversations) ? conversations : []),
    [conversations],
  );

  return (
    <div className="min-h-screen flex flex-col bg-ink-50">
      <Header />

      <main className="flex-1 w-11/12 max-w-6xl mx-auto py-4 md:py-8">
        {/*
          Two panes from `lg` up; below that only one pane shows at a time and
          the thread header's back button returns to the list.
        */}
        <div className="rounded-2xl border border-ink-200/70 bg-white shadow-card overflow-hidden grid grid-cols-1 lg:grid-cols-[320px_minmax(0,1fr)] h-[calc(100vh-7.5rem)] min-h-[520px]">
          {/* Conversation list */}
          <div
            className={`flex-col border-r border-ink-100 min-h-0 ${
              open ? "hidden lg:flex" : "flex"
            }`}
          >
            <div className={chatShell.listHeader}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h1 className={chatShell.listTitle}>Messages</h1>
                  <p className={chatShell.listSubtitle}>
                    Chat with the shops you have contacted
                  </p>
                </div>
                <LiveIndicator status={liveStatus} />
              </div>
            </div>

            <div className={chatShell.listScroll}>
              {conversationsLoading ? (
                <ConversationListSkeleton />
              ) : list.length === 0 ? (
                <EmptyInboxIllustration
                  title="No conversations yet"
                  body="Message a shop from any product page and the thread will show up here."
                  action={
                    <Button to="/products" size="sm">
                      Browse products
                    </Button>
                  }
                />
              ) : (
                <div className="space-y-2 pb-2">
                  {list.map((item, index) => (
                    <MessageList
                      key={item._id || index}
                      data={item}
                      setOpen={setOpen}
                      setCurrentChat={setCurrentChat}
                      selectedConversationId={currentChat?._id}
                      me={user?._id}
                      onlineCheck={onlineCheck(item)}
                      setActiveStatus={setActiveStatus}
                      setUserData={setUserData}
                      onOpenConversation={openConversation}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Thread */}
          <div
            className={`flex-col min-h-0 ${open ? "flex" : "hidden lg:flex"}`}
          >
            {currentChat ? (
              <UserInbox
                onClose={closeConversation}
                newMessage={newMessage}
                setnewMessage={setnewMessage}
                sendMessageHandler={sendMessageHandler}
                selectedImage={selectedImage}
                setSelectedImage={setSelectedImage}
                messages={messages}
                messagesLoading={messagesLoading}
                userId={user?._id}
                userData={userData}
                activeStatus={activeStatus}
                sending={sending}
              />
            ) : (
              <EmptyInboxIllustration
                title="Pick a conversation"
                body="Choose a shop on the left to read and reply to its messages."
              />
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export const MessageList = ({
  data,
  setOpen,
  setCurrentChat,
  selectedConversationId,
  me,
  onlineCheck,
  setActiveStatus,
  setUserData,
  onOpenConversation,
}) => {
  const navigate = useNavigate();
  const [peer, setPeer] = useState(null);

  useEffect(() => {
    const userId = data?.members?.find((m) => m !== me);
    if (!userId) return;

    let cancelled = false;
    axios
      .get(`${server}/shop/get-shop-info/${userId}`)
      .then((res) => {
        if (!cancelled) setPeer(res?.data?.shop || null);
      })
      .catch(() => {
        // A deleted shop must not break the row; the fallback title covers it.
        if (!cancelled) setPeer(null);
      });

    return () => {
      cancelled = true;
    };
  }, [data, me]);

  useEffect(() => {
    if (selectedConversationId === data?._id && peer) setUserData(peer);
  }, [peer, data, selectedConversationId, setUserData]);

  const handleClick = () => {
    if (onOpenConversation) {
      onOpenConversation(data, peer);
      return;
    }
    // Retained for any caller that does not pass the newer callback.
    setOpen?.(true);
    setCurrentChat?.(data);
    setUserData?.(peer);
    setActiveStatus?.(onlineCheck);
    navigate(`?conversation=${data._id}`);
  };

  const sentByMe = data?.LastMessageId === me;
  const peerFirst = (peer?.name || "Shop").split(" ")[0];
  const snippet = (data?.lastMessage || "").slice(0, 72);
  const preview = sentByMe
    ? `You · ${snippet || "—"}`
    : `${peerFirst} · ${snippet || "—"}`;

  return (
    <ConversationRow
      // Was `active === index` against per-row state, which highlighted the
      // first row on load and never followed the real selection.
      active={selectedConversationId === data?._id}
      onClick={handleClick}
      avatarUrl={getAvatarUrl(backend_Url, peer?.avatar)}
      title={peer?.name}
      preview={preview}
      online={onlineCheck}
      loadingTitle={!peer?.name}
    />
  );
};

const UserInbox = ({
  onClose,
  newMessage,
  setnewMessage,
  sendMessageHandler,
  selectedImage,
  setSelectedImage,
  messages,
  messagesLoading,
  userId,
  userData,
  activeStatus,
  sending,
}) => {
  return (
    <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
      <ChatThreadHeader
        backendUrl={backend_Url}
        userData={userData}
        activeStatus={activeStatus}
        onBack={onClose}
        loading={!userData}
        backClassName="lg:hidden"
      />
      <MessageThread
        messages={messages}
        messagesLoading={messagesLoading}
        selfId={userId}
        backendUrl={backend_Url}
        loadingSkeleton={<MessageThreadSkeleton />}
        ariaLabel={`Conversation with ${userData?.name || "this shop"}`}
      />
      <ChatComposer
        value={newMessage}
        onChange={(e) => setnewMessage(e.target.value)}
        onSubmit={sendMessageHandler}
        onImageChange={(e) => setSelectedImage(e.target.files?.[0] || null)}
        selectedImageName={selectedImage?.name}
        selectedImagePreview={selectedImage}
        clearSelectedImage={() => setSelectedImage(null)}
        sending={sending}
      />
    </div>
  );
};

export default UserInboxPage;
