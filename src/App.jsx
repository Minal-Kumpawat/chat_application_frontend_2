import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./Login";
import ChatRoom from "./ChatRoom";
import Register from "./Register";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} /> {/* default route */}
        <Route path="/chat" element={<ChatRoom />} /> {/* chat route */}
        <Route path="/register" element={<Register/>} />
      </Routes>
    </Router>
  );
}

export default App;
