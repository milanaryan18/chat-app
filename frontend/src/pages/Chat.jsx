import { useState, useEffect, useRef } from "react";
import axios from "axios";
import { io } from "socket.io-client";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

let socket;

export default function Chat() {
  const { user, logout } = useAuth();
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  // Connect socket
  useEffect(() => {
    socket = io("http://localhost:8000");
    socket.emit("user_online", user._id);

    socket.on("online_users", (users) => setOnlineUsers(users));

    socket.on("receive_message", (message) => {
      setMessages((prev) => [...prev, message]);
    });

    socket.on("user_typing", () => setIsTyping(true));
    socket.on("user_stop_typing", () => setIsTyping(false));

    return () => socket.disconnect();
  }, [user._id]);

  // Fetch all users
  useEffect(() => {
    axios.get("http://localhost:8000/api/users").then(({ data }) => setUsers(data));
  }, []);

  // Fetch messages when user selected
  useEffect(() => {
    if (!selectedUser) return;

    const roomId = [user._id, selectedUser._id].sort().join("_");
    socket.emit("join_room", roomId);

    axios
      .get(`http://localhost:8000/api/messages/${selectedUser._id}`)
      .then(({ data }) => setMessages(data));
  }, [selectedUser, user._id]);

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedUser) return;

    const roomId = [user._id, selectedUser._id].sort().join("_");

    try {
      const { data } = await axios.post("http://localhost:8000/api/messages", {
        receiverId: selectedUser._id,
        content: newMessage,
      });

      setMessages((prev) => [...prev, data]);

      // Emit to socket so receiver gets it instantly
      socket.emit("send_message", { ...data, roomId });

      setNewMessage("");
      socket.emit("stop_typing", { roomId, userId: user._id });
    } catch {
      toast.error("Failed to send message");
    }
  };

  const handleTyping = (e) => {
    setNewMessage(e.target.value);
    if (!selectedUser) return;
    const roomId = [user._id, selectedUser._id].sort().join("_");
    socket.emit("typing", { roomId, userId: user._id });

    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit("stop_typing", { roomId, userId: user._id });
    }, 1500);
  };

  const isOnline = (userId) => onlineUsers.includes(userId);

  return (
    <div className="h-screen bg-gray-900 flex">
      {/* Sidebar */}
      <div className="w-80 bg-gray-800 border-r border-gray-700 flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-gray-700 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-600 rounded-full flex items-center justify-center text-white font-bold">
              {user.username[0].toUpperCase()}
            </div>
            <div>
              <p className="text-white font-semibold">{user.username}</p>
              <p className="text-green-400 text-xs">● Online</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="text-gray-400 hover:text-white text-sm transition"
          >
            Logout
          </button>
        </div>

        {/* Users List */}
        <div className="flex-1 overflow-y-auto">
          <p className="text-gray-400 text-xs px-4 py-3 uppercase tracking-wider">
            All Users
          </p>
          {users.map((u) => (
            <div
              key={u._id}
              onClick={() => setSelectedUser(u)}
              className={`flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-gray-700 transition ${
                selectedUser?._id === u._id ? "bg-gray-700" : ""
              }`}
            >
              <div className="relative">
                <div className="w-11 h-11 bg-indigo-600 rounded-full flex items-center justify-center text-white font-bold">
                  {u.username[0].toUpperCase()}
                </div>
                {isOnline(u._id) && (
                  <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 rounded-full border-2 border-gray-800" />
                )}
              </div>
              <div>
                <p className="text-white font-medium">{u.username}</p>
                <p className="text-gray-400 text-xs">
                  {isOnline(u._id) ? "Online" : "Offline"}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col">
        {selectedUser ? (
          <>
            {/* Chat Header */}
            <div className="p-4 bg-gray-800 border-b border-gray-700 flex items-center gap-3">
              <div className="relative">
                <div className="w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center text-white font-bold">
                  {selectedUser.username[0].toUpperCase()}
                </div>
                {isOnline(selectedUser._id) && (
                  <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 rounded-full border-2 border-gray-800" />
                )}
              </div>
              <div>
                <p className="text-white font-semibold">{selectedUser.username}</p>
                <p className="text-xs text-gray-400">
                  {isTyping ? (
                    <span className="text-green-400">typing...</span>
                  ) : isOnline(selectedUser._id) ? (
                    "Online"
                  ) : (
                    "Offline"
                  )}
                </p>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.map((msg) => {
                const isMine = msg.sender._id === user._id || msg.sender === user._id;
                return (
                  <div
                    key={msg._id}
                    className={`flex ${isMine ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl text-sm ${
                        isMine
                          ? "bg-purple-600 text-white rounded-br-none"
                          : "bg-gray-700 text-gray-100 rounded-bl-none"
                      }`}
                    >
                      <p>{msg.content}</p>
                      <p className={`text-xs mt-1 ${isMine ? "text-purple-200" : "text-gray-400"}`}>
                        {new Date(msg.createdAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Message Input */}
            <form
              onSubmit={sendMessage}
              className="p-4 bg-gray-800 border-t border-gray-700 flex gap-3"
            >
              <input
                value={newMessage}
                onChange={handleTyping}
                className="flex-1 bg-gray-700 text-white rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 placeholder-gray-400"
                placeholder="Type a message..."
              />
              <button
                type="submit"
                className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-xl font-semibold transition"
              >
                Send
              </button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <div className="text-6xl mb-4">💬</div>
              <p className="text-gray-400 text-xl">Select a user to start chatting</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
