import React, { useState } from 'react';
import API from './api';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [msg, setMsg] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    try {
      const res = await API.post('user/v1/registration', { first_name:name, email, password: pass });
      if (res.data.success) setMsg('Registered! You can login now.');
      else setMsg(res.data.message);
    } catch (err) {
      setMsg(err.response?.data?.message || 'Registration error');
    }
  };

  return (
    <form onSubmit={submit} style={{ width: 320 }}>
      <h3>Register</h3>
      <input placeholder="Name " value={name} onChange={e => setName(e.target.value)}  />
      <input placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
      <input placeholder="Password" type="password" value={pass} onChange={e => setPass(e.target.value)} />
      <button type="submit">Register</button>
      {msg && <div>{msg}</div>}
    </form>
  );
}
