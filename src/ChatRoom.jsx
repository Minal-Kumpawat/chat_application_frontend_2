import React, { useEffect, useState, useRef } from "react";
import { useLocation } from "react-router-dom";
import axios from "axios";
import { io } from "socket.io-client";

const ChatMessage = () => {
  const location = useLocation();
  const user = location.state?.user; // logged-in user

  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [oldMessages, setOldMessages] = useState([]);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");

  const socketRef = useRef(null);

  // ✅ Connect socket
  useEffect(() => {
    if (!user?.id) return;

    socketRef.current = io("http://localhost:5868", {
      auth: { userId: user.id },
    });

    socketRef.current.on("receiveMessage", (data) => {
      const senderName = data.senderId === user.id ? "Me" : selectedUser?.first_name || "User";

      setMessages((prev) => [...prev, { user: senderName, text: data.text }]);
    });

    return () => {
      socketRef.current?.disconnect();
    };
  }, [user, selectedUser]);

  // ✅ Fetch all users
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await axios.get("http://localhost:5868/user/v1/getuser");
        if (res.data?.data) setUsers(res.data.data);
      } catch (err) {
        console.error("Error fetching users:", err);
      }
    };
    fetchUsers();
  }, []);

  // ✅ Fetch old messages when selecting a user
  useEffect(() => {
    if (!user || !selectedUser) return;

    const fetchOldMessages = async () => {
      try {
        const res = await axios.get(
          `http://localhost:5868/messages?senderId=${user.id}&receiverId=${selectedUser._id}`
        );

        const formattedMessages = (res.data?.data || []).map((m) => ({
          user: m.sendId === user.id ? "Me" : selectedUser.first_name,
          text: m.message,
        }));

        setOldMessages(formattedMessages);
      } catch (err) {
        console.error("Error fetching messages:", err);
      }
    };

    fetchOldMessages();
  }, [user, selectedUser]);

  // ✅ Send message
  const sendMessage = () => {
    if (!input.trim()) return alert("Enter a message!");
    if (!selectedUser) return alert("Select a user to chat!");

    const messageData = {
      senderId: user.id,
      receiverId: selectedUser._id,
      text: input,
    };

    socketRef.current.emit("sendMessage", messageData);

    // Update local state immediately
    setMessages((prev) => [...prev, { user: "Me", text: input }]);
    setInput("");
  };

  if (!user) return <div>Please login first!</div>;

  return (
    <div style={{ display: "flex", height: "100vh" }}>
      {/* Sidebar */}
      <div style={{ width: "250px", borderRight: "1px solid gray", padding: "10px" }}>
        <h3>Users</h3>
        <ul style={{ listStyle: "none", padding: 0 }}>
          {users
            .filter((u) => u._id !== user.id)
            .map((usr) => (
              <li
                key={usr._id}
                style={{
                  padding: "10px",
                  cursor: "pointer",
                  borderBottom: "1px solid #eee",
                  backgroundColor: selectedUser?._id === usr._id ? "#f0f0f0" : "transparent",
                }}
                onClick={() => {
                  setSelectedUser(usr);
                  setMessages([]);
                  setOldMessages([]);
                }}
              >
                {usr.first_name}
              </li>
            ))}
        </ul>
      </div>

      {/* Chat Area */}
      <div style={{ flex: 1, padding: "20px", display: "flex", flexDirection: "column" }}>
        {!selectedUser ? (
          <div>Select a user to chat</div>
        ) : (
          <>
            <h3>Chat with {selectedUser.first_name}</h3>
            <div
              style={{
                flex: 1,
                overflowY: "auto",
                border: "1px solid #ccc",
                padding: "10px",
                marginBottom: "10px",
              }}
            >
              {[...oldMessages, ...messages].map((msg, index) => (
                <div key={index} style={{ marginBottom: "5px" }}>
                  <strong>{msg.user || "User"}:</strong> {msg.text}
                </div>
              ))}
            </div>
            <div>
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                style={{ width: "80%", padding: "5px" }}
                placeholder="Type a message..."
              />
              <button onClick={sendMessage} style={{ padding: "5px 10px", marginLeft: "5px" }}>
                Send
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ChatMessage;
