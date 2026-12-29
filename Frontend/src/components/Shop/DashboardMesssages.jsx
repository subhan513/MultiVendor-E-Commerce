import axios from "axios";
import React, { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { backend_Url, isSocketConfigured, server, socket_Url } from "../../server";
import { useNavigate } from "react-router-dom";
import socketIO from "socket.io-client";
import {
  ChatComposer,
  ChatThreadHeader,
  ConversationRow,
  EmptyInboxIllustration,
  MessageThread,
  chatShell,
  getAvatarUrl,
} from "../Chat/ChatShared";
import {
  ConversationListSkeleton,
  MessageThreadSkeleton,
} from "../Chat/ChatSkeletons";
import { toast } from "react-toastify";
import { getApiErrorMessage } from "../../utils/apiError";

/**
 * Small, non-blocking hint about realtime availability. Messages are always
 * fetched and sent over HTTP, so an offline socket only costs live pushes.
 */
const LiveIndicator = ({ status }) => {
  const config = {
    live: { tone: "bg-emerald-500", label: "Live" },
    connecting: { tone: "bg-amber-400", label: "Connecting…" },
    offline: { tone: "bg-slate-400", label: "Live updates unavailable" },
  }[status] || { tone: "bg-slate-400", label: "Live updates unavailable" };

  return (
    <span
      className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500 whitespace-nowrap mt-1"
      title={
        status === "live"
          ? "Connected to the realtime server"
          : "New messages will appear when you reopen or refresh this chat"
      }
    >
      <span
        className={`w-2 h-2 rounded-full ${config.tone}`}
        aria-hidden="true"
      />
      {config.label}
    </span>
  );
};

const DashboardMesssages = () => {
  const [ArrivalMessage, setArrivalMessage] = useState(null);
  const [messages, setMessages] = useState([]);
  const [OnlineUsers, getOnlineUsers] = useState([]);
  const [newMessage, setnewMessage] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);
  const [currentChat, setCurrentChat] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [open, setOpen] = useState(false);
  const [activeStatus, setActiveStatus] = useState(false);
  const { seller } = useSelector((state) => state.seller);
  const [userData, setUserData] = useState(null);
  const [conversationsLoading, setConversationsLoading] = useState(false);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [liveStatus, setLiveStatus] = useState(
    isSocketConfigured ? "connecting" : "offline",
  );

  // The socket is owned by this screen, not by the module: creating it at
  // import time opened a connection on every seller page and never closed it.
  const socketRef = useRef(null);
  const sellerId = seller?._id;

  useEffect(() => {
    if (!sellerId) return undefined;

    // Without a realtime endpoint the inbox still works over HTTP; the
    // indicator already starts as "offline" in that case.
    if (!isSocketConfigured) return undefined;

    const socket = socketIO(socket_Url, { transports: ["websocket"] });
    socketRef.current = socket;

    const registerUser = () => {
      setLiveStatus("live");
      socket.emit("addUser", sellerId);
    };

    socket.on("connect", registerUser);
    socket.on("disconnect", () => setLiveStatus("offline"));
    socket.on("connect_error", () => setLiveStatus("offline"));
    socket.on("getUsers", (data) => {
      getOnlineUsers(Array.isArray(data) ? data : []);
    });
    socket.on("getMessage", (data) => {
      setArrivalMessage({
        sender: data?.senderId,
        text: data?.text,
        createdAt: Date.now(),
      });
    });

    if (socket.connected) registerUser();

    return () => {
      socket.off("connect", registerUser);
      socket.off("disconnect");
      socket.off("connect_error");
      socket.off("getUsers");
      socket.off("getMessage");
      socket.disconnect();
      socketRef.current = null;
    };
  }, [sellerId]);

  const onlineCheck = (chat) => {
    const chatMembers = chat?.members?.find(
      (member) => member !== seller?._id,
    );
    const online = OnlineUsers?.find((u) => u.userId === chatMembers);
    return online ? true : false;
  };

  useEffect(() => {
    if (
      ArrivalMessage &&
      currentChat?.members?.includes(ArrivalMessage.sender)
    ) {
      setMessages((prev) => [...prev, ArrivalMessage]);
    }
  }, [ArrivalMessage, currentChat]);

  useEffect(() => {
    if (!sellerId) return undefined;

    let cancelled = false;

    const loadConversations = async () => {
      setConversationsLoading(true);
      try {
        const res = await axios.get(
          `${server}/conversation/get-all-conversation-seller/${sellerId}`,
          { withCredentials: true },
        );
        if (cancelled) return;
        setConversations(
          Array.isArray(res.data?.conversations) ? res.data.conversations : [],
        );
      } catch (error) {
        if (cancelled) return;
        toast.error(
          getApiErrorMessage(error, "Could not load your conversations."),
        );
      } finally {
        if (!cancelled) setConversationsLoading(false);
      }
    };

    loadConversations();

    return () => {
      cancelled = true;
    };
  }, [sellerId]);

  const conversationId = currentChat?._id;

  useEffect(() => {
    let cancelled = false;

    const loadMessages = async () => {
      if (!conversationId) {
        setMessages([]);
        setMessagesLoading(false);
        return;
      }

      setMessagesLoading(true);
      setMessages([]);
      try {
        const res = await axios.get(
          `${server}/message/get-all-messages/${conversationId}`,
        );
        if (cancelled) return;
        setMessages(Array.isArray(res.data?.messages) ? res.data.messages : []);
      } catch (error) {
        if (cancelled) return;
        toast.error(getApiErrorMessage(error, "Could not load this chat."));
      } finally {
        if (!cancelled) setMessagesLoading(false);
      }
    };

    loadMessages();

    return () => {
      cancelled = true;
    };
  }, [conversationId]);

  const sendMessageHandler = async (e) => {
    e.preventDefault();

    if (!newMessage.trim() && !selectedImage) return;

    const recieverId = currentChat?.members?.find(
      (member) => member !== seller?._id,
    );

    if (!currentChat?._id || !recieverId) {
      toast.error("Pick a conversation before sending a message.");
      return;
    }

    const formData = new FormData();
    formData.append("sender", seller._id);
    formData.append("text", newMessage);
    formData.append("conversationId", currentChat._id);
    if (selectedImage) {
      formData.append("images", selectedImage);
    }

    socketRef.current?.emit("sendMessage", {
      senderId: seller._id,
      reciverId: recieverId,
      text: newMessage || "Sent an image",
    });

    try {
      const res = await axios.post(
        `${server}/message/create-new-message`,
        formData,
      );

      setMessages((prev) => [...prev, res.data.message]);
      UpdateLastMessage();
      setnewMessage("");
      setSelectedImage(null);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Your message was not sent."));
    }
  };

  const UpdateLastMessage = async () => {
    const lastMessageText = newMessage.trim() || "Sent an image";
    socketRef.current?.emit("updateLastMessage", {
      lastMessage: lastMessageText,
      LastMessageId: seller._id,
    });

    try {
      await axios.put(
        `${server}/conversation/update-last-message/${currentChat._id}`,
        {
          lastMessage: lastMessageText,
          LastMessageId: seller._id,
        },
      );
    } catch (error) {
      // Non-blocking: the message itself was saved, only the conversation
      // preview is stale, so do not interrupt the seller with a toast.
      console.error(getApiErrorMessage(error, "Could not update the preview."));
    }
  };

  if (!seller?._id) {
    return (
      <div className={chatShell.dashboardRoot}>
        <EmptyInboxIllustration
          title="Seller session required"
          body="Sign in as a seller to view messages."
        />
      </div>
    );
  }

  return (
    <div className={chatShell.dashboardRoot}>
      {!open ? (
        <>
          <div className={chatShell.listHeader}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h1 className={chatShell.listTitle}>Inbox</h1>
                <p className={chatShell.listSubtitle}>
                  Reply to customers in real time
                </p>
              </div>
              <LiveIndicator status={liveStatus} />
            </div>
          </div>
          <div className={chatShell.listScroll}>
            {conversationsLoading ? (
              <ConversationListSkeleton />
            ) : conversations.length === 0 ? (
              <EmptyInboxIllustration
                title="No messages yet"
                body="When a customer messages your shop, it will appear here."
              />
            ) : (
              <div className="space-y-2 pb-2">
                {conversations.map((item, index) => (
                  <MessageList
                    key={item._id || index}
                    data={item}
                    setOpen={setOpen}
                    setCurrentChat={setCurrentChat}
                    selectedConversationId={currentChat?._id}
                    me={seller._id}
                    onlineCheck={onlineCheck(item)}
                    setActiveStatus={setActiveStatus}
                    setUserData={setUserData}
                  />
                ))}
              </div>
            )}
          </div>
        </>
      ) : (
        <SellerInbox
          onClose={() => {
            setOpen(false);
            setCurrentChat(null);
            setUserData(null);
          }}
          newMessage={newMessage}
          setnewMessage={setnewMessage}
          sendMessageHandler={sendMessageHandler}
          selectedImage={selectedImage}
          setSelectedImage={setSelectedImage}
          messages={messages}
          messagesLoading={messagesLoading}
          sellerId={seller._id}
          userData={userData}
          activeStatus={activeStatus}
        />
      )}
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
}) => {
  const navigate = useNavigate();
  const [peer, setPeer] = useState(null);

  useEffect(() => {
    const userId = data?.members?.find((m) => m !== me);

    if (userId) {
      axios
        .get(`${server}/user/get-all-user-info/${userId}`)
        .then((res) => setPeer(res.data?.user || null))
        .catch(() => setPeer(null));
    }
  }, [data, me]);

  useEffect(() => {
    if (selectedConversationId === data._id && peer) {
      setUserData(peer);
    }
  }, [peer, data._id, selectedConversationId, setUserData]);

  const handleClick = () => {
    setOpen(true);
    setCurrentChat(data);
    setUserData(peer);
    navigate(`?${data._id}`);
    setActiveStatus(onlineCheck);
  };

  const sentByMe = data?.LastMessageId === me;
  const peerFirst = (peer?.name || "Customer").split(" ")[0];
  const snippet = (data?.lastMessage || "").slice(0, 72);
  const preview = sentByMe
    ? `You · ${snippet || "—"}`
    : `${peerFirst} · ${snippet || "—"}`;

  return (
    <ConversationRow
      active={selectedConversationId === data._id}
      onClick={handleClick}
      avatarUrl={getAvatarUrl(backend_Url, peer?.avatar)}
      title={peer?.name}
      preview={preview}
      online={onlineCheck}
      loadingTitle={!peer?.name}
    />
  );
};

const SellerInbox = ({
  onClose,
  newMessage,
  setnewMessage,
  sendMessageHandler,
  selectedImage,
  setSelectedImage,
  messages,
  messagesLoading,
  sellerId,
  userData,
  activeStatus,
}) => {
  return (
    <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
      <ChatThreadHeader
        backendUrl={backend_Url}
        userData={userData}
        activeStatus={activeStatus}
        onBack={onClose}
        loading={!userData}
      />
      <MessageThread
        messages={messages}
        messagesLoading={messagesLoading}
        selfId={sellerId}
        backendUrl={backend_Url}
        loadingSkeleton={<MessageThreadSkeleton />}
      />
      <ChatComposer
        value={newMessage}
        onChange={(e) => setnewMessage(e.target.value)}
        onSubmit={sendMessageHandler}
        onImageChange={(e) => setSelectedImage(e.target.files?.[0] || null)}
        selectedImageName={selectedImage?.name}
        selectedImagePreview={selectedImage}
        clearSelectedImage={() => setSelectedImage(null)}
      />
    </div>
  );
};

export default DashboardMesssages;
