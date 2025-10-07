import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await axios.post("http://localhost:5868/user/v1/login", {
        email,
        password,
      });

      console.log("Login Response:", res.data);

      if (res.data.success) {
        const userData = res.data.user || res.data.data || res.data.result;

        // Assuming you want the second user in array
        const loggedInUser = {
          id: userData[1]._id,
          name: userData[1].first_name || "",
          token: res.data.token || null,
        };

        console.log("Logged-in user:", loggedInUser);

        alert("Login successful ✅");

        // Pass user data to ChatRoom via React Router state
        navigate("/chat", { state: { user: loggedInUser } });
      } else {
        alert("Login failed: " + res.data.message);
      }
    } catch (err) {
      console.error("Login error:", err);
      alert("Something went wrong!");
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      style={{ textAlign: "center", marginTop: "50px" }}
    >
      <input
        type="text"
        placeholder="Enter your email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />
      <input
        type="password"
        placeholder="Enter your password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
      />
      <button type="submit">Join Chat</button>
    </form>
  );
}
