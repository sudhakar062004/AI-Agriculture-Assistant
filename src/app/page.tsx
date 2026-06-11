"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

export default function HomePage() {
  const router = useRouter();
  const [mode, setMode] = useState<"landing" | "login" | "register" | "forgot-password">("landing");
  const [formData, setFormData] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [loading, setLoading] = useState(false);
  const [loginError, setLoginError] = useState(false);

  const getRegisteredUsers = () => {
    if (typeof window === "undefined") return [];
    const stored = localStorage.getItem("agroai_registered_users");
    if (!stored) {
      // Seed default accounts
      const defaultUsers = [
        { id: "u1", name: "Demo Farmer", email: "farmer@example.com", password: "password", role: "user", language: "en", createdAt: new Date().toISOString() },
        { id: "u2", name: "Admin Officer", email: "admin@example.com", password: "admin", role: "admin", language: "en", createdAt: new Date().toISOString() }
      ];
      localStorage.setItem("agroai_registered_users", JSON.stringify(defaultUsers));
      return defaultUsers;
    }
    return JSON.parse(stored);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setLoginError(false);
    await new Promise((r) => setTimeout(r, 800));

    const users = getRegisteredUsers();
    const emailExists = users.some(
      (u: any) => u.email.toLowerCase() === formData.email.toLowerCase()
    );

    if (!emailExists) {
      toast.error("This email is not registered. Please register first.");
      setLoading(false);
      return;
    }

    const foundUser = users.find(
      (u: any) => u.email.toLowerCase() === formData.email.toLowerCase() && u.password === formData.password
    );

    if (!foundUser) {
      toast.error("Incorrect password.");
      setLoginError(true);
      setLoading(false);
      return;
    }

    localStorage.setItem("agroai_user", JSON.stringify({
      id: foundUser.id,
      name: foundUser.name,
      email: foundUser.email,
      language: foundUser.language || "en",
      role: foundUser.role,
      createdAt: foundUser.createdAt
    }));

    toast.success(`Welcome back, ${foundUser.name}! 🌱`);
    router.push("/dashboard");
    setLoading(false);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1000));

    const users = getRegisteredUsers();
    const exists = users.some((u: any) => u.email.toLowerCase() === formData.email.toLowerCase());
    if (exists) {
      toast.error("This email is already registered. Please sign in.");
      setLoading(false);
      return;
    }

    const newUser = {
      id: "u_" + Date.now(),
      name: formData.name,
      email: formData.email,
      password: formData.password,
      role: "user",
      language: "en",
      createdAt: new Date().toISOString()
    };

    const updatedUsers = [...users, newUser];
    localStorage.setItem("agroai_registered_users", JSON.stringify(updatedUsers));

    // Automatically log user in
    localStorage.setItem("agroai_user", JSON.stringify({
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      language: newUser.language,
      role: newUser.role,
      createdAt: newUser.createdAt
    }));

    toast.success("Account registered successfully! Welcome 🌿");
    router.push("/dashboard");
    setLoading(false);
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1000));

    const users = getRegisteredUsers();
    const userIndex = users.findIndex((u: any) => u.email.toLowerCase() === formData.email.toLowerCase());

    if (userIndex === -1) {
      toast.error("This email is not registered.");
      setLoading(false);
      return;
    }

    users[userIndex].password = formData.password;
    localStorage.setItem("agroai_registered_users", JSON.stringify(users));

    toast.success("Passcode reset successfully! Please sign in.");
    setMode("login");
    setFormData({ ...formData, password: "", confirmPassword: "" });
    setLoginError(false);
    setLoading(false);
  };

  if (mode === "login") {
    return (
      <div style={{ minHeight: "100vh", background: "var(--bg-primary)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "24px", fontFamily: "Inter, sans-serif" }}>
        <div style={{ width: "100%", maxWidth: 400 }}>
          <button onClick={() => setMode("landing")} style={{ background: "none", border: "none", color: "#6b7280", cursor: "pointer", marginBottom: 24, display: "flex", alignItems: "center", gap: 8 }}>
            ← Back
          </button>
          <div style={{ textAlign: "center", marginBottom: 32 }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🌿</div>
            <h1 style={{ fontFamily: "Outfit, sans-serif", fontWeight: 800, fontSize: 28, color: "#f0fdf4" }}>Welcome Back</h1>
            <p style={{ color: "#6b7280", marginTop: 8 }}>Sign in to your AgroAI account</p>
          </div>
          <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div>
              <label style={{ fontSize: 13, color: "#9ca3af", marginBottom: 6, display: "block" }}>Email Address</label>
              <input required type="email" className="input-field" placeholder="farmer@example.com"
                value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
            </div>
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                <label style={{ fontSize: 13, color: "#9ca3af", margin: 0 }}>Password</label>
              </div>
              <input required type="password" className="input-field" placeholder="••••••••"
                value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} />
            </div>

            {loginError && (
              <div style={{ padding: "10px 14px", background: "rgba(244,63,94,0.1)", border: "1px solid rgba(244,63,94,0.2)", borderRadius: 12, display: "flex", flexDirection: "column", gap: 6 }} className="fade-in-up">
                <p style={{ fontSize: 12, color: "#fb7185", margin: 0 }}>⚠️ Incorrect passcode.</p>
                <button type="button" onClick={() => setMode("forgot-password")} style={{ alignSelf: "flex-start", background: "none", border: "none", color: "#34d399", cursor: "pointer", fontWeight: 600, fontSize: 12, padding: 0 }}>
                  🔑 Reset your passcode here
                </button>
              </div>
            )}

            <button type="submit" className="btn-primary" disabled={loading} style={{ marginTop: 8, width: "100%", fontSize: 15 }}>
              {loading ? "Signing in..." : "Sign In 🌱"}
            </button>
          </form>
          <p style={{ textAlign: "center", marginTop: 24, fontSize: 14, color: "#6b7280" }}>
            Don&apos;t have an account?{" "}
            <button onClick={() => setMode("register")} style={{ background: "none", border: "none", color: "#10b981", cursor: "pointer", fontWeight: 600 }}>
              Register
            </button>
          </p>
          <div style={{ marginTop: 24, padding: "12px 16px", background: "rgba(16,185,129,0.05)", border: "1px solid rgba(16,185,129,0.15)", borderRadius: 12 }}>
            <p style={{ fontSize: 12, color: "#6b7280", textAlign: "center" }}>💡 New here? Register first to create your account.</p>
          </div>
        </div>
      </div>
    );
  }

  if (mode === "register") {
    return (
      <div style={{ minHeight: "100vh", background: "var(--bg-primary)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "24px", fontFamily: "Inter, sans-serif" }}>
        <div style={{ width: "100%", maxWidth: 400 }}>
          <button onClick={() => setMode("landing")} style={{ background: "none", border: "none", color: "#6b7280", cursor: "pointer", marginBottom: 24 }}>
            ← Back
          </button>
          <div style={{ textAlign: "center", marginBottom: 32 }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🌾</div>
            <h1 style={{ fontFamily: "Outfit, sans-serif", fontWeight: 800, fontSize: 28, color: "#f0fdf4" }}>Create Account</h1>
            <p style={{ color: "#6b7280", marginTop: 8 }}>Join thousands of smart farmers</p>
          </div>
          <form onSubmit={handleRegister} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div>
              <label style={{ fontSize: 13, color: "#9ca3af", marginBottom: 6, display: "block" }}>Full Name</label>
              <input required type="text" className="input-field" placeholder="Your full name"
                value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
            </div>
            <div>
              <label style={{ fontSize: 13, color: "#9ca3af", marginBottom: 6, display: "block" }}>Email Address</label>
              <input required type="email" className="input-field" placeholder="farmer@example.com"
                value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
            </div>
            <div>
              <label style={{ fontSize: 13, color: "#9ca3af", marginBottom: 6, display: "block" }}>Password</label>
              <input required type="password" className="input-field" placeholder="Min 6 characters"
                value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} />
            </div>
            <div>
              <label style={{ fontSize: 13, color: "#9ca3af", marginBottom: 6, display: "block" }}>Confirm Password</label>
              <input required type="password" className="input-field" placeholder="Repeat password"
                value={formData.confirmPassword} onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })} />
            </div>
            <button type="submit" className="btn-primary" disabled={loading} style={{ marginTop: 8, width: "100%", fontSize: 15 }}>
              {loading ? "Creating account..." : "Create Account 🌿"}
            </button>
          </form>
          <p style={{ textAlign: "center", marginTop: 24, fontSize: 14, color: "#6b7280" }}>
            Already have an account?{" "}
            <button onClick={() => setMode("login")} style={{ background: "none", border: "none", color: "#10b981", cursor: "pointer", fontWeight: 600 }}>
              Sign In
            </button>
          </p>
        </div>
      </div>
    );
  }

  if (mode === "forgot-password") {
    return (
      <div style={{ minHeight: "100vh", background: "var(--bg-primary)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "24px", fontFamily: "Inter, sans-serif" }}>
        <div style={{ width: "100%", maxWidth: 400 }}>
          <button onClick={() => setMode("login")} style={{ background: "none", border: "none", color: "#6b7280", cursor: "pointer", marginBottom: 24, display: "flex", alignItems: "center", gap: 8 }}>
            ← Back to Sign In
          </button>
          <div style={{ textAlign: "center", marginBottom: 32 }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🔑</div>
            <h1 style={{ fontFamily: "Outfit, sans-serif", fontWeight: 800, fontSize: 28, color: "#f0fdf4" }}>Reset Passcode</h1>
            <p style={{ color: "#6b7280", marginTop: 8 }}>Enter your email and choose a new passcode</p>
          </div>
          <form onSubmit={handleResetPassword} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div>
              <label style={{ fontSize: 13, color: "#9ca3af", marginBottom: 6, display: "block" }}>Email Address</label>
              <input required type="email" className="input-field" placeholder="farmer@example.com"
                value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
            </div>
            <div>
              <label style={{ fontSize: 13, color: "#9ca3af", marginBottom: 6, display: "block" }}>New Password</label>
              <input required type="password" className="input-field" placeholder="Min 6 characters"
                value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} />
            </div>
            <div>
              <label style={{ fontSize: 13, color: "#9ca3af", marginBottom: 6, display: "block" }}>Confirm New Password</label>
              <input required type="password" className="input-field" placeholder="Repeat new password"
                value={formData.confirmPassword} onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })} />
            </div>
            <button type="submit" className="btn-primary" disabled={loading} style={{ marginTop: 8, width: "100%", fontSize: 15 }}>
              {loading ? "Resetting passcode..." : "Reset Passcode 🔐"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Landing Page
  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-primary)", fontFamily: "Inter, sans-serif", overflowX: "hidden" }}>
      {/* Hero Section */}
      <div className="hero-pattern" style={{ padding: "60px 24px 40px", textAlign: "center", position: "relative" }}>
        {/* Decorative orbs */}
        <div style={{ position: "absolute", top: -100, right: -100, width: 300, height: 300, borderRadius: "50%", background: "radial-gradient(circle, rgba(16,185,129,0.12) 0%, transparent 70%)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", bottom: -50, left: -80, width: 250, height: 250, borderRadius: "50%", background: "radial-gradient(circle, rgba(245,158,11,0.08) 0%, transparent 70%)", pointerEvents: "none" }} />

        <div className="fade-in-up" style={{ fontSize: 72, marginBottom: 16 }}>🌾</div>
        <div className="fade-in-up" style={{ animationDelay: "0.1s" }}>
          <h1 style={{ fontFamily: "Outfit, sans-serif", fontWeight: 900, fontSize: "clamp(2rem, 8vw, 3rem)", color: "#f0fdf4", lineHeight: 1.1 }}>
            AgroAI
          </h1>
          <p style={{ fontFamily: "Outfit, sans-serif", fontWeight: 500, fontSize: "clamp(1rem, 4vw, 1.25rem)", color: "#10b981", marginTop: 8 }}>
            Agriculture & Environment Intelligence
          </p>
        </div>

        <p className="fade-in-up" style={{ animationDelay: "0.2s", fontSize: 15, color: "#9ca3af", maxWidth: 340, margin: "20px auto 0", lineHeight: 1.7 }}>
          AI-powered platform for crop disease detection, soil analysis, smart irrigation, and environmental monitoring — built for farmers and rural communities.
        </p>

        <div className="fade-in-up" style={{ animationDelay: "0.3s", display: "flex", gap: 12, justifyContent: "center", marginTop: 32, flexWrap: "wrap" }}>
          <button className="btn-primary" onClick={() => setMode("login")} style={{ fontSize: 15, padding: "14px 32px" }}>
            Sign In 🌱
          </button>
          <button className="btn-secondary" onClick={() => setMode("register")} style={{ fontSize: 15, padding: "14px 32px" }}>
            Get Started Free
          </button>
        </div>
      </div>

      {/* Stats */}
      <div style={{ padding: "0 24px 32px", display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, maxWidth: 480, margin: "0 auto" }}>
        {[
          { num: "7+", label: "AI Modules" },
          { num: "95%", label: "Accuracy" },
          { num: "10K+", label: "Farmers Helped" },
        ].map((stat) => (
          <div key={stat.label} className="card" style={{ padding: "16px 8px", textAlign: "center" }}>
            <div style={{ fontFamily: "Outfit, sans-serif", fontWeight: 800, fontSize: "1.5rem", background: "linear-gradient(135deg, #10b981, #34d399)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{stat.num}</div>
            <div style={{ fontSize: 11, color: "#6b7280", marginTop: 2 }}>{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Feature modules grid */}
      <div style={{ padding: "0 24px 40px", maxWidth: 480, margin: "0 auto" }}>
        <p className="section-label" style={{ marginBottom: 16 }}>Core AI Modules</p>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }} className="stagger">
          {[
            { icon: "🌿", name: "AI Crop Doctor", desc: "Disease detection from images", gradient: "gradient-crop" },
            { icon: "🦟", name: "Pest Detector", desc: "Identify & manage pests", gradient: "gradient-pest" },
            { icon: "🪱", name: "Soil Advisor", desc: "Soil health & nutrients", gradient: "gradient-soil" },
            { icon: "💧", name: "Smart Irrigation", desc: "Water management plans", gradient: "gradient-irrigation" },
            { icon: "⛅", name: "Weather Intel", desc: "Farming weather alerts", gradient: "gradient-weather" },
            { icon: "🌍", name: "Env Monitor", desc: "Air & water quality", gradient: "gradient-env" },
            { icon: "♻️", name: "Waste Assistant", desc: "Waste segregation AI", gradient: "gradient-waste" },
            { icon: "🤖", name: "AI Chat", desc: "24/7 farming advisor", gradient: "gradient-chat" },
          ].map((feature) => (
            <div key={feature.name} className="card" style={{ padding: "16px", cursor: "pointer" }} onClick={() => setMode("login")}>
              <div className={`${feature.gradient} flex items-center justify-center`} style={{ width: 44, height: 44, borderRadius: 14, fontSize: 22, marginBottom: 10 }}>
                {feature.icon}
              </div>
              <p style={{ fontSize: 13, fontWeight: 700, color: "#f0fdf4" }}>{feature.name}</p>
              <p style={{ fontSize: 11, color: "#6b7280", marginTop: 3 }}>{feature.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Target users */}
      <div style={{ padding: "0 24px 40px", maxWidth: 480, margin: "0 auto" }}>
        <p className="section-label" style={{ marginBottom: 16 }}>Built For</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {["👨‍🌾 Farmers", "🎓 Agri Students", "🏘️ Rural Communities", "👷 Agri Officers", "🔬 Researchers", "♻️ NGOs", "🏛️ Govt Workers", "🌱 Sustainability Orgs"].map((u) => (
            <span key={u} className="badge badge-muted" style={{ fontSize: 12 }}>{u}</span>
          ))}
        </div>
      </div>

      {/* Languages */}
      <div style={{ padding: "0 24px 60px", maxWidth: 480, margin: "0 auto" }}>
        <div className="card" style={{ padding: 20 }}>
          <p style={{ fontSize: 13, color: "#6b7280", marginBottom: 12 }}>🌐 Language Support</p>
          <div style={{ display: "flex", gap: 10 }}>
            {["🇺🇸 English", "🇮🇳 Telugu", "🇮🇳 Hindi"].map((l) => (
              <span key={l} className="badge badge-info" style={{ fontSize: 12 }}>{l}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
