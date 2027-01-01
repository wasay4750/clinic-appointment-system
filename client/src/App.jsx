import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate, Link } from "react-router-dom";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "firebase/auth";
import { auth } from "./firebase";
import "./App.css";

async function api(path, options = {}) {
  const token = await auth.currentUser.getIdToken();
  const res = await fetch("http://localhost:5000/api" + path, {
    ...options,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
}

function AuthForm({ signup }) {
  const [form, setForm] = useState({ name: "", phone: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const input = (key, label, type = "text") => (
    <input type={type} placeholder={label} required value={form[key]}
      onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
  );

  async function submit(e) {
    e.preventDefault();
    setError("");
    if (signup && !form.name.trim()) return setError("Name is required");
    setLoading(true);
    try {
      if (signup) {
        const { user } = await createUserWithEmailAndPassword(auth, form.email, form.password);
        try {
          await api("/register", { method: "POST", body: JSON.stringify({ name: form.name, phone: form.phone }) });
        } catch (err) {
          await user.delete();
          throw err;
        }
        window.location.assign("/");
      } else {
        await signInWithEmailAndPassword(auth, form.email, form.password);
      }
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  }

  return (
    <form className="card" onSubmit={submit}>
      <h1>{signup ? "Sign Up" : "Sign In"}</h1>
      {signup && input("name", "Full name")}
      {signup && input("phone", "Phone", "tel")}
      {input("email", "Email", "email")}
      {input("password", "Password", "password")}
      {error && <p className="error">{error}</p>}
      <button disabled={loading}>{loading ? "Please wait..." : signup ? "Create account" : "Sign in"}</button>
      <Link to={signup ? "/signin" : "/signup"}>{signup ? "Already registered? Sign in" : "New patient? Sign up"}</Link>
    </form>
  );
}

export default function App() {
  const [profile, setProfile] = useState(undefined);

  useEffect(() => onAuthStateChanged(auth, async (user) => {
    if (!user) return setProfile(null);
    try {
      setProfile(await api("/me"));
    } catch {
      setProfile(null);
    }
  }), []);

  if (profile === undefined) return <p>Loading...</p>;

  const home = profile && (
    <div className="card">
      <h1>Welcome, {profile.name}</h1>
      <p>{profile.email}</p>
      <p>Role: {profile.role}</p>
      <button onClick={() => signOut(auth)}>Log out</button>
    </div>
  );

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={profile ? home : <Navigate to="/signin" />} />
        <Route path="/signin" element={profile ? <Navigate to="/" /> : <AuthForm key="in" />} />
        <Route path="/signup" element={profile ? <Navigate to="/" /> : <AuthForm key="up" signup />} />
      </Routes>
    </BrowserRouter>
  );
}