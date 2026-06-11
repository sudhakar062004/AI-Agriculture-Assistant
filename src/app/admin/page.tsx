"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AppLayout } from "@/components/layout/AppLayout";
import { StatCard } from "@/components/ui/SharedComponents";
import toast from "react-hot-toast";

type TabType = "overview" | "users" | "apis" | "logs";

// ─── Admin Auth Gate ────────────────────────────────────────────────────────
const ADMIN_SECRET_KEY = "AGROAI@ADMIN2024"; // Change this to your own secret

function AdminLoginGate({ onSuccess }: { onSuccess: () => void }) {
  const [mode, setMode] = useState<"login" | "register">("login");

  // ── Login ──
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // ── Register ──
  const [regForm, setRegForm] = useState({ name: "", email: "", password: "", confirm: "", secretKey: "" });
  const [regLoading, setRegLoading] = useState(false);
  const [regError, setRegError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    await new Promise((r) => setTimeout(r, 700));

    const stored = localStorage.getItem("agroai_registered_users");
    const users = stored ? JSON.parse(stored) : [];
    const found = users.find(
      (u: any) =>
        u.email.toLowerCase() === email.toLowerCase() &&
        u.password === password &&
        u.role === "admin"
    );

    if (!found) {
      setError("Invalid credentials or insufficient admin privileges.");
      setLoading(false);
      return;
    }

    sessionStorage.setItem("agroai_admin_session", JSON.stringify({ id: found.id, email: found.email, name: found.name, at: Date.now() }));
    toast.success(`Welcome, Admin ${found.name}! 👑`);
    onSuccess();
    setLoading(false);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError("");

    if (regForm.secretKey !== ADMIN_SECRET_KEY) {
      setRegError("Invalid Admin Secret Key. Contact the system owner.");
      return;
    }
    if (regForm.password !== regForm.confirm) {
      setRegError("Passwords do not match.");
      return;
    }
    if (regForm.password.length < 6) {
      setRegError("Password must be at least 6 characters.");
      return;
    }

    setRegLoading(true);
    await new Promise((r) => setTimeout(r, 800));

    const stored = localStorage.getItem("agroai_registered_users");
    const users = stored ? JSON.parse(stored) : [];

    if (users.some((u: any) => u.email.toLowerCase() === regForm.email.toLowerCase())) {
      setRegError("This email is already registered.");
      setRegLoading(false);
      return;
    }

    const newAdmin = {
      id: "admin_" + Date.now(),
      name: regForm.name,
      email: regForm.email,
      password: regForm.password,
      role: "admin",
      language: "en",
      status: "active",
      createdAt: new Date().toISOString()
    };

    const updated = [...users, newAdmin];
    localStorage.setItem("agroai_registered_users", JSON.stringify(updated));

    // Auto login
    sessionStorage.setItem("agroai_admin_session", JSON.stringify({ id: newAdmin.id, email: newAdmin.email, name: newAdmin.name, at: Date.now() }));
    toast.success(`Admin account created! Welcome, ${newAdmin.name} 👑`);
    onSuccess();
    setRegLoading(false);
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "var(--bg-primary)",
      display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      padding: "24px", fontFamily: "Inter, sans-serif"
    }}>
      <div style={{ width: "100%", maxWidth: 420 }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{
            width: 72, height: 72, borderRadius: 20,
            background: "linear-gradient(135deg, #8b5cf6, #7c3aed)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 36, margin: "0 auto 16px",
            boxShadow: "0 0 30px rgba(139,92,246,0.35)"
          }}>⚙️</div>
          <h1 style={{ fontFamily: "Outfit, sans-serif", fontWeight: 800, fontSize: 26, color: "#f0fdf4" }}>
            Admin Portal
          </h1>
          <p style={{ color: "#6b7280", marginTop: 6, fontSize: 14 }}>
            Restricted area — administrators only
          </p>
        </div>

        {/* Mode Tabs */}
        <div style={{ display: "flex", background: "rgba(139,92,246,0.08)", borderRadius: 12, padding: 4, marginBottom: 24, border: "1px solid rgba(139,92,246,0.2)" }}>
          {(["login", "register"] as const).map((m) => (
            <button key={m} onClick={() => { setMode(m); setError(""); setRegError(""); }} style={{
              flex: 1, padding: "9px", borderRadius: 9, fontSize: 13, cursor: "pointer",
              background: mode === m ? "linear-gradient(135deg, #8b5cf6, #7c3aed)" : "transparent",
              border: "none", color: mode === m ? "white" : "#a78bfa",
              fontWeight: mode === m ? 700 : 500, transition: "all 0.2s"
            }}>
              {m === "login" ? "🔓 Sign In" : "✏️ Register Admin"}
            </button>
          ))}
        </div>

        {/* ── LOGIN ── */}
        {mode === "login" && (
          <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ padding: "10px 14px", background: "rgba(139,92,246,0.08)", border: "1px solid rgba(139,92,246,0.2)", borderRadius: 12, display: "flex", gap: 10 }}>
              <span style={{ fontSize: 16 }}>🔐</span>
              <p style={{ fontSize: 12, color: "#a78bfa" }}>Only registered admin accounts can sign in here.</p>
            </div>
            <div>
              <label style={{ fontSize: 13, color: "#9ca3af", marginBottom: 6, display: "block" }}>Admin Email</label>
              <input required type="email" className="input-field" placeholder="admin@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div>
              <label style={{ fontSize: 13, color: "#9ca3af", marginBottom: 6, display: "block" }}>Admin Password</label>
              <input required type="password" className="input-field" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            {error && (
              <div style={{ padding: "10px 14px", background: "rgba(244,63,94,0.1)", border: "1px solid rgba(244,63,94,0.25)", borderRadius: 12 }}>
                <p style={{ fontSize: 13, color: "#fb7185" }}>⚠️ {error}</p>
              </div>
            )}
            <button type="submit" disabled={loading} style={{
              marginTop: 4, padding: "13px", width: "100%",
              background: loading ? "rgba(139,92,246,0.4)" : "linear-gradient(135deg, #8b5cf6, #7c3aed)",
              color: "white", border: "none", borderRadius: 12,
              fontWeight: 700, fontSize: 15, cursor: loading ? "not-allowed" : "pointer",
              boxShadow: "0 4px 20px rgba(139,92,246,0.3)", transition: "all 0.2s"
            }}>
              {loading ? "Verifying..." : "🔓 Sign In as Admin"}
            </button>
          </form>
        )}

        {/* ── REGISTER ── */}
        {mode === "register" && (
          <form onSubmit={handleRegister} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ padding: "10px 14px", background: "rgba(245,158,11,0.08)", border: "1px solid rgba(245,158,11,0.2)", borderRadius: 12, display: "flex", gap: 10 }}>
              <span style={{ fontSize: 16 }}>🗝️</span>
              <p style={{ fontSize: 12, color: "#fbbf24" }}>You need the <strong>Admin Secret Key</strong> to register. Contact the system owner to get it.</p>
            </div>
            <div>
              <label style={{ fontSize: 13, color: "#9ca3af", marginBottom: 6, display: "block" }}>Full Name</label>
              <input required type="text" className="input-field" placeholder="Admin name" value={regForm.name} onChange={(e) => setRegForm({ ...regForm, name: e.target.value })} />
            </div>
            <div>
              <label style={{ fontSize: 13, color: "#9ca3af", marginBottom: 6, display: "block" }}>Email Address</label>
              <input required type="email" className="input-field" placeholder="admin@yourdomain.com" value={regForm.email} onChange={(e) => setRegForm({ ...regForm, email: e.target.value })} />
            </div>
            <div>
              <label style={{ fontSize: 13, color: "#9ca3af", marginBottom: 6, display: "block" }}>Password</label>
              <input required type="password" className="input-field" placeholder="Min 6 characters" value={regForm.password} onChange={(e) => setRegForm({ ...regForm, password: e.target.value })} />
            </div>
            <div>
              <label style={{ fontSize: 13, color: "#9ca3af", marginBottom: 6, display: "block" }}>Confirm Password</label>
              <input required type="password" className="input-field" placeholder="Repeat password" value={regForm.confirm} onChange={(e) => setRegForm({ ...regForm, confirm: e.target.value })} />
            </div>
            <div>
              <label style={{ fontSize: 13, color: "#9ca3af", marginBottom: 6, display: "block" }}>Admin Secret Key <span style={{ color: "#f43f5e" }}>*</span></label>
              <input required type="password" className="input-field" placeholder="Enter secret key from system owner"
                value={regForm.secretKey} onChange={(e) => setRegForm({ ...regForm, secretKey: e.target.value })}
                style={{ borderColor: regError && regError.includes("Secret") ? "rgba(244,63,94,0.5)" : undefined }}
              />
            </div>
            {regError && (
              <div style={{ padding: "10px 14px", background: "rgba(244,63,94,0.1)", border: "1px solid rgba(244,63,94,0.25)", borderRadius: 12 }}>
                <p style={{ fontSize: 13, color: "#fb7185" }}>⚠️ {regError}</p>
              </div>
            )}
            <button type="submit" disabled={regLoading} style={{
              marginTop: 4, padding: "13px", width: "100%",
              background: regLoading ? "rgba(139,92,246,0.4)" : "linear-gradient(135deg, #8b5cf6, #7c3aed)",
              color: "white", border: "none", borderRadius: 12,
              fontWeight: 700, fontSize: 15, cursor: regLoading ? "not-allowed" : "pointer",
              boxShadow: "0 4px 20px rgba(139,92,246,0.3)", transition: "all 0.2s"
            }}>
              {regLoading ? "Creating Admin Account..." : "👑 Register as Admin"}
            </button>
          </form>
        )}

        <div style={{ textAlign: "center", marginTop: 20 }}>
          <Link href="/dashboard" style={{ fontSize: 13, color: "#6b7280", textDecoration: "none" }}>
            ← Back to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}


// ─── Edit User Modal ─────────────────────────────────────────────────────────
function EditUserModal({ user, onSave, onClose }: { user: any; onSave: (updated: any) => void; onClose: () => void }) {
  const [form, setForm] = useState({ name: user.name, email: user.email, role: user.role, status: user.status || "active" });

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 200,
      background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)",
      display: "flex", alignItems: "center", justifyContent: "center", padding: 24
    }}>
      <div style={{
        background: "#131e2b", borderRadius: 20,
        border: "1px solid rgba(139,92,246,0.3)",
        padding: 24, width: "100%", maxWidth: 420,
        boxShadow: "0 20px 60px rgba(0,0,0,0.6)"
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <h2 style={{ fontFamily: "Outfit, sans-serif", fontWeight: 700, fontSize: 18, color: "#f0fdf4" }}>Edit User</h2>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "#6b7280", fontSize: 22, cursor: "pointer" }}>✕</button>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <label style={{ fontSize: 12, color: "#9ca3af", marginBottom: 6, display: "block" }}>Full Name</label>
            <input className="input-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <label style={{ fontSize: 12, color: "#9ca3af", marginBottom: 6, display: "block" }}>Email</label>
            <input className="input-field" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div>
            <label style={{ fontSize: 12, color: "#9ca3af", marginBottom: 6, display: "block" }}>Role</label>
            <select
              className="input-field"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              style={{ background: "#0f1923", color: "#f0fdf4" }}
            >
              <option value="user">User (Farmer)</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <div>
            <label style={{ fontSize: 12, color: "#9ca3af", marginBottom: 6, display: "block" }}>Account Status</label>
            <select
              className="input-field"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              style={{ background: "#0f1923", color: "#f0fdf4" }}
            >
              <option value="active">Active</option>
              <option value="suspended">Suspended</option>
            </select>
          </div>
        </div>

        <div style={{ display: "flex", gap: 10, marginTop: 24 }}>
          <button onClick={onClose} style={{
            flex: 1, padding: "11px", background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12,
            color: "#9ca3af", cursor: "pointer", fontWeight: 600
          }}>
            Cancel
          </button>
          <button onClick={() => onSave({ ...user, ...form })} style={{
            flex: 1, padding: "11px",
            background: "linear-gradient(135deg, #8b5cf6, #7c3aed)",
            border: "none", borderRadius: 12,
            color: "white", cursor: "pointer", fontWeight: 700
          }}>
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Confirm Delete Modal ─────────────────────────────────────────────────────
function ConfirmModal({ title, message, onConfirm, onClose, danger }: {
  title: string; message: string; onConfirm: () => void; onClose: () => void; danger?: boolean;
}) {
  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 200,
      background: "rgba(0,0,0,0.75)", backdropFilter: "blur(8px)",
      display: "flex", alignItems: "center", justifyContent: "center", padding: 24
    }}>
      <div style={{
        background: "#131e2b", borderRadius: 20,
        border: `1px solid ${danger ? "rgba(244,63,94,0.3)" : "rgba(139,92,246,0.3)"}`,
        padding: 28, width: "100%", maxWidth: 380,
        boxShadow: "0 20px 60px rgba(0,0,0,0.6)"
      }}>
        <div style={{ textAlign: "center", marginBottom: 20 }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>{danger ? "🗑️" : "⚠️"}</div>
          <h2 style={{ fontFamily: "Outfit, sans-serif", fontWeight: 700, fontSize: 18, color: "#f0fdf4", marginBottom: 8 }}>{title}</h2>
          <p style={{ fontSize: 13, color: "#9ca3af", lineHeight: 1.6 }}>{message}</p>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={onClose} style={{
            flex: 1, padding: "11px",
            background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12,
            color: "#9ca3af", cursor: "pointer", fontWeight: 600
          }}>Cancel</button>
          <button onClick={() => { onConfirm(); onClose(); }} style={{
            flex: 1, padding: "11px",
            background: danger ? "linear-gradient(135deg, #f43f5e, #e11d48)" : "linear-gradient(135deg, #8b5cf6, #7c3aed)",
            border: "none", borderRadius: 12,
            color: "white", cursor: "pointer", fontWeight: 700
          }}>Confirm</button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Admin Dashboard ─────────────────────────────────────────────────────
export default function AdminPage() {
  const router = useRouter();
  const [authenticated, setAuthenticated] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [tab, setTab] = useState<TabType>("overview");
  const [users, setUsers] = useState<any[]>([]);
  const [stats, setStats] = useState({ totalUsers: 0, totalAnalyses: 0, reportsGenerated: 0, apiCalls: 0 });
  const [modules, setModules] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [editingUser, setEditingUser] = useState<any | null>(null);
  const [confirmModal, setConfirmModal] = useState<any | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  // Check existing admin session
  useEffect(() => {
    const session = sessionStorage.getItem("agroai_admin_session");
    if (session) {
      try {
        const s = JSON.parse(session);
        // Session expires after 2 hours
        if (Date.now() - s.at < 2 * 60 * 60 * 1000) {
          setAuthenticated(true);
        } else {
          sessionStorage.removeItem("agroai_admin_session");
        }
      } catch { /* ignore */ }
    }
    setCheckingAuth(false);
  }, []);

  // Load data when authenticated
  useEffect(() => {
    if (!authenticated) return;
    loadData();
  }, [authenticated]);

  function loadData() {
    const usersStr = localStorage.getItem("agroai_registered_users");
    const rawUsers = usersStr ? JSON.parse(usersStr) : [];

    let totalAnalyses = 0, reportsCount = 0, apiCalls = 0;
    const moduleCounts: Record<string, number> = { crop: 0, pest: 0, soil: 0, weather: 0, chat: 0, irrigation: 0, environment: 0, waste: 0 };
    const allLogs: any[] = [];
    const diagTypes = ["crop", "pest", "soil", "irrigation", "waste", "environment", "weather"];

    const mappedUsers = rawUsers.map((u: any) => {
      const hStr = localStorage.getItem(`agroai_history_${u.id}`);
      const history = hStr ? JSON.parse(hStr) : [];
      const cStr = localStorage.getItem(`agroai_chat_${u.id}`);
      const chats = cStr ? JSON.parse(cStr) : [];

      totalAnalyses += history.length;
      reportsCount += history.filter((r: any) => diagTypes.includes(r.type)).length;
      apiCalls += history.length + chats.length;

      history.forEach((h: any) => {
        if (moduleCounts[h.type] !== undefined) moduleCounts[h.type]++;
        allLogs.push({
          time: new Date(h.createdAt).toLocaleString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true, month: "short", day: "numeric" }),
          timestamp: new Date(h.createdAt).getTime(),
          action: h.title,
          user: u.name,
          email: u.email,
          result: h.type === "crop" ? h.result?.diseaseName : h.type === "pest" ? h.result?.pestName : h.type === "soil" ? `Score: ${h.result?.healthScore}` : "Success",
          module: h.type
        });
      });

      chats.forEach(() => { moduleCounts["chat"]++; });

      return {
        ...u,
        location: u.location || "Not set",
        scans: history.length,
        chats: chats.length,
        status: u.status || "active",
        joined: new Date(u.createdAt).toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" })
      };
    });

    allLogs.sort((a, b) => b.timestamp - a.timestamp);

    const totalModuleCalls = Object.values(moduleCounts).reduce((a, b) => a + b, 0);
    const modArray = [
      { name: "Crop Doctor", key: "crop", color: "#10b981" },
      { name: "Pest Detection", key: "pest", color: "#f59e0b" },
      { name: "Soil Advisor", key: "soil", color: "#92400e" },
      { name: "Weather Intel", key: "weather", color: "#8b5cf6" },
      { name: "AI Chat", key: "chat", color: "#f43f5e" },
      { name: "Irrigation", key: "irrigation", color: "#0ea5e9" },
      { name: "Environment", key: "environment", color: "#06b6d4" },
    ].map(m => ({
      ...m,
      calls: moduleCounts[m.key],
      pct: totalModuleCalls > 0 ? Math.round((moduleCounts[m.key] / totalModuleCalls) * 100) : 0
    })).sort((a, b) => b.calls - a.calls);

    setUsers(mappedUsers);
    setStats({ totalUsers: mappedUsers.length, totalAnalyses, reportsGenerated: reportsCount, apiCalls });
    setModules(modArray);
    setLogs(allLogs.slice(0, 30));
  }

  function saveUsers(updated: any[]) {
    // Save back (strip runtime fields)
    const toSave = updated.map(({ scans, chats, joined, ...u }) => u);
    localStorage.setItem("agroai_registered_users", JSON.stringify(toSave));
  }

  function handleEditSave(updatedUser: any) {
    const updatedList = users.map(u => u.id === updatedUser.id ? { ...u, ...updatedUser } : u);
    setUsers(updatedList);
    saveUsers(updatedList);
    setEditingUser(null);
    toast.success("User updated successfully!");
  }

  function handleDeleteUser(userId: string) {
    const updatedList = users.filter(u => u.id !== userId);
    setUsers(updatedList);
    saveUsers(updatedList);
    // Also delete user's history
    const user = users.find(u => u.id === userId);
    if (user) {
      localStorage.removeItem(`agroai_history_${userId}`);
      localStorage.removeItem(`agroai_chat_${userId}`);
    }
    toast.success("User deleted.");
    loadData();
  }

  function handleToggleSuspend(user: any) {
    const newStatus = user.status === "suspended" ? "active" : "suspended";
    const updatedList = users.map(u => u.id === user.id ? { ...u, status: newStatus } : u);
    setUsers(updatedList);
    saveUsers(updatedList);
    toast.success(`User ${newStatus === "suspended" ? "suspended" : "reinstated"}.`);
  }

  function handleLogout() {
    sessionStorage.removeItem("agroai_admin_session");
    setAuthenticated(false);
    toast.success("Admin session ended.");
  }

  const filteredUsers = users.filter(u =>
    u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const TABS: { key: TabType; label: string; icon: string }[] = [
    { key: "overview", label: "Overview", icon: "📊" },
    { key: "users", label: `Users (${users.length})`, icon: "👥" },
    { key: "apis", label: "APIs", icon: "⚙️" },
    { key: "logs", label: "Activity Logs", icon: "📋" },
  ];

  if (checkingAuth) return null;
  if (!authenticated) return <AdminLoginGate onSuccess={() => setAuthenticated(true)} />;

  return (
    <AppLayout>
      {/* Modals */}
      {editingUser && <EditUserModal user={editingUser} onSave={handleEditSave} onClose={() => setEditingUser(null)} />}
      {confirmModal && (
        <ConfirmModal
          title={confirmModal.title}
          message={confirmModal.message}
          danger={confirmModal.danger}
          onConfirm={confirmModal.onConfirm}
          onClose={() => setConfirmModal(null)}
        />
      )}

      <div style={{ padding: "16px 20px" }}>
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{
              width: 44, height: 44, borderRadius: 14,
              background: "linear-gradient(135deg, #8b5cf6, #7c3aed)",
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22,
              boxShadow: "0 0 20px rgba(139,92,246,0.3)"
            }}>⚙️</div>
            <div>
              <h1 style={{ fontFamily: "Outfit, sans-serif", fontWeight: 800, fontSize: 20, color: "#f0fdf4" }}>Admin Dashboard</h1>
              <p style={{ fontSize: 11, color: "#6b7280" }}>Full system control & user management</p>
            </div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <Link href="/dashboard" style={{
              padding: "7px 12px", background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10,
              color: "#9ca3af", textDecoration: "none", fontSize: 12, fontWeight: 600
            }}>← Dashboard</Link>
            <button onClick={handleLogout} style={{
              padding: "7px 12px",
              background: "rgba(244,63,94,0.1)",
              border: "1px solid rgba(244,63,94,0.2)",
              borderRadius: 10, color: "#fb7185", cursor: "pointer", fontSize: 12, fontWeight: 600
            }}>🔒 Logout</button>
          </div>
        </div>

        {/* Admin badge */}
        <div style={{
          marginBottom: 16, padding: "8px 14px",
          background: "rgba(139,92,246,0.08)",
          border: "1px solid rgba(139,92,246,0.2)",
          borderRadius: 10, display: "inline-flex", alignItems: "center", gap: 8
        }}>
          <span style={{ fontSize: 14 }}>👑</span>
          <span style={{ fontSize: 12, color: "#a78bfa", fontWeight: 600 }}>Admin Session Active — All data is live from localStorage</span>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 4, marginBottom: 16 }}>
          {TABS.map((t) => (
            <button key={t.key} onClick={() => setTab(t.key)} style={{
              flexShrink: 0, padding: "8px 14px", borderRadius: 10, fontSize: 12, cursor: "pointer",
              background: tab === t.key ? "linear-gradient(135deg, #8b5cf6, #7c3aed)" : "rgba(139,92,246,0.05)",
              border: tab === t.key ? "none" : "1px solid rgba(139,92,246,0.2)",
              color: tab === t.key ? "white" : "#a78bfa",
              fontWeight: tab === t.key ? 700 : 400,
              transition: "all 0.2s"
            }}>
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {/* ── OVERVIEW ── */}
        {tab === "overview" && (
          <div className="fade-in-up" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 10 }}>
              <StatCard icon="👥" label="Total Users" value={stats.totalUsers} color="#a78bfa" />
              <StatCard icon="🔬" label="Total Analyses" value={stats.totalAnalyses.toLocaleString()} color="#f59e0b" />
              <StatCard icon="📊" label="Reports Generated" value={stats.reportsGenerated.toLocaleString()} color="#38bdf8" />
              <StatCard icon="🤖" label="AI API Calls" value={stats.apiCalls.toLocaleString()} color="#8b5cf6" />
            </div>

            {/* Module Usage */}
            <div className="card" style={{ padding: 20 }}>
              <p className="section-label" style={{ marginBottom: 14 }}>MODULE USAGE</p>
              {modules.length === 0
                ? <p style={{ fontSize: 13, color: "#6b7280" }}>No module data yet.</p>
                : modules.map((m) => (
                  <div key={m.name} style={{ marginBottom: 14 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                      <span style={{ fontSize: 13, color: "#f0fdf4", fontWeight: 600 }}>{m.name}</span>
                      <span style={{ fontSize: 12, color: "#6b7280" }}>{m.calls} calls · {m.pct}%</span>
                    </div>
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: `${m.pct}%`, background: m.color, transition: "width 0.8s ease" }} />
                    </div>
                  </div>
                ))}
            </div>

            {/* System Status */}
            <div className="card" style={{ padding: 16 }}>
              <p className="section-label" style={{ marginBottom: 12 }}>SYSTEM STATUS</p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                <span className="badge badge-success">✅ All Systems Operational</span>
                <span className="badge badge-info">99.7% Uptime</span>
                <span className="badge" style={{ background: "rgba(139,92,246,0.15)", color: "#a78bfa", border: "1px solid rgba(139,92,246,0.25)" }}>
                  👑 Admin Access Active
                </span>
              </div>
            </div>
          </div>
        )}

        {/* ── USERS ── */}
        {tab === "users" && (
          <div className="fade-in-up" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {/* Search & Add */}
            <div style={{ display: "flex", gap: 10 }}>
              <input
                className="input-field"
                placeholder="🔍 Search by name or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ flex: 1 }}
              />
            </div>

            <p style={{ fontSize: 12, color: "#6b7280" }}>Showing {filteredUsers.length} of {users.length} users</p>

            {filteredUsers.map((user) => (
              <div key={user.id} className="card" style={{
                padding: 16,
                borderColor: user.status === "suspended" ? "rgba(244,63,94,0.3)" : user.role === "admin" ? "rgba(139,92,246,0.3)" : "rgba(16,185,129,0.15)"
              }}>
                <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                  {/* Avatar */}
                  <div style={{
                    width: 46, height: 46, borderRadius: "50%",
                    background: user.role === "admin"
                      ? "linear-gradient(135deg, #8b5cf6, #7c3aed)"
                      : user.status === "suspended"
                        ? "linear-gradient(135deg, #f43f5e, #e11d48)"
                        : "linear-gradient(135deg, #10b981, #059669)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 22, flexShrink: 0
                  }}>
                    {user.role === "admin" ? "👑" : user.status === "suspended" ? "🚫" : "👤"}
                  </div>

                  {/* Info */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 2 }}>
                      <p style={{ fontSize: 14, fontWeight: 700, color: "#f0fdf4", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user.name}</p>
                      <span style={{
                        fontSize: 10, fontWeight: 700, padding: "2px 7px", borderRadius: 6,
                        background: user.role === "admin" ? "rgba(139,92,246,0.2)" : "rgba(16,185,129,0.15)",
                        color: user.role === "admin" ? "#a78bfa" : "#34d399",
                        border: `1px solid ${user.role === "admin" ? "rgba(139,92,246,0.3)" : "rgba(16,185,129,0.2)"}`,
                        flexShrink: 0, textTransform: "uppercase"
                      }}>{user.role}</span>
                    </div>
                    <p style={{ fontSize: 12, color: "#6b7280", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user.email}</p>
                    <div style={{ display: "flex", gap: 12, marginTop: 4 }}>
                      <span style={{ fontSize: 11, color: "#4b5563" }}>📍 {user.location}</span>
                      <span style={{ fontSize: 11, color: "#4b5563" }}>🔬 {user.scans} scans</span>
                      <span style={{ fontSize: 11, color: "#4b5563" }}>💬 {user.chats} chats</span>
                    </div>
                    <p style={{ fontSize: 11, color: "#374151", marginTop: 2 }}>Joined: {user.joined}</p>
                  </div>

                  {/* Status */}
                  <div style={{ textAlign: "right", flexShrink: 0 }}>
                    <span style={{
                      fontSize: 10, fontWeight: 700, padding: "3px 8px", borderRadius: 6,
                      background: user.status === "suspended" ? "rgba(244,63,94,0.15)" : "rgba(16,185,129,0.15)",
                      color: user.status === "suspended" ? "#fb7185" : "#34d399",
                      border: `1px solid ${user.status === "suspended" ? "rgba(244,63,94,0.3)" : "rgba(16,185,129,0.2)"}`,
                      display: "block", marginBottom: 8, textTransform: "uppercase"
                    }}>
                      {user.status === "suspended" ? "🚫 Suspended" : "✅ Active"}
                    </span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div style={{ display: "flex", gap: 8, marginTop: 14, flexWrap: "wrap" }}>
                  <button onClick={() => setEditingUser(user)} style={{
                    padding: "7px 14px", background: "rgba(139,92,246,0.1)",
                    border: "1px solid rgba(139,92,246,0.25)", borderRadius: 9,
                    color: "#a78bfa", fontSize: 12, cursor: "pointer", fontWeight: 600
                  }}>✏️ Edit</button>

                  <button onClick={() => setConfirmModal({
                    title: user.status === "suspended" ? "Reinstate User?" : "Suspend User?",
                    message: user.status === "suspended"
                      ? `Reinstating ${user.name} will restore their full access.`
                      : `Suspending ${user.name} will block their login. They can be reinstated later.`,
                    danger: user.status !== "suspended",
                    onConfirm: () => handleToggleSuspend(user)
                  })} style={{
                    padding: "7px 14px",
                    background: user.status === "suspended" ? "rgba(16,185,129,0.1)" : "rgba(245,158,11,0.1)",
                    border: `1px solid ${user.status === "suspended" ? "rgba(16,185,129,0.25)" : "rgba(245,158,11,0.25)"}`,
                    borderRadius: 9,
                    color: user.status === "suspended" ? "#34d399" : "#fbbf24",
                    fontSize: 12, cursor: "pointer", fontWeight: 600
                  }}>
                    {user.status === "suspended" ? "✅ Reinstate" : "⏸️ Suspend"}
                  </button>

                  {user.role !== "admin" && (
                    <button onClick={() => setConfirmModal({
                      title: "Delete User?",
                      message: `This will permanently delete ${user.name} and all their data (${user.scans} analyses, ${user.chats} chats). This cannot be undone.`,
                      danger: true,
                      onConfirm: () => handleDeleteUser(user.id)
                    })} style={{
                      padding: "7px 14px", background: "rgba(244,63,94,0.1)",
                      border: "1px solid rgba(244,63,94,0.2)", borderRadius: 9,
                      color: "#fb7185", fontSize: 12, cursor: "pointer", fontWeight: 600
                    }}>🗑️ Delete</button>
                  )}
                </div>
              </div>
            ))}

            {filteredUsers.length === 0 && (
              <div style={{ textAlign: "center", padding: "32px 20px", color: "#6b7280", fontSize: 13 }}>
                {searchQuery ? "No users match your search." : "No users registered yet."}
              </div>
            )}
          </div>
        )}

        {/* ── APIs ── */}
        {tab === "apis" && (
          <div className="fade-in-up" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {[
              { name: "Groq Inference (Llama 3.2 Vision)", desc: "Crop disease & pest detection", status: "Active", calls: stats.apiCalls, color: "#10b981", icon: "🤖" },
              { name: "OpenWeatherMap API", desc: "Real-time weather data", status: "Active", calls: modules.find(m => m.key === "weather")?.calls || 0, color: "#8b5cf6", icon: "⛅" },
              { name: "Open-Meteo Air Quality", desc: "AQI & pollution monitoring", status: "Active", calls: modules.find(m => m.key === "environment")?.calls || 0, color: "#06b6d4", icon: "🌍" },
            ].map((api) => (
              <div key={api.name} className="card" style={{ padding: 18 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
                  <div style={{ display: "flex", gap: 12, alignItems: "center", flex: 1, minWidth: 0 }}>
                    <div style={{
                      width: 44, height: 44, borderRadius: 12, flexShrink: 0,
                      background: api.color + "22", border: `1px solid ${api.color}44`,
                      display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22
                    }}>{api.icon}</div>
                    <div style={{ minWidth: 0 }}>
                      <p style={{ fontSize: 14, fontWeight: 700, color: "#f0fdf4", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{api.name}</p>
                      <p style={{ fontSize: 12, color: "#6b7280", marginTop: 2 }}>{api.desc}</p>
                      <span style={{ display: "inline-block", marginTop: 6, fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 6, background: api.color + "22", color: api.color, border: `1px solid ${api.color}44` }}>
                        {api.status}
                      </span>
                    </div>
                  </div>
                  <div style={{ textAlign: "right", flexShrink: 0 }}>
                    <p style={{ fontFamily: "Outfit, sans-serif", fontWeight: 800, fontSize: 22, color: api.color }}>{api.calls.toLocaleString()}</p>
                    <p style={{ fontSize: 11, color: "#6b7280" }}>API calls</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── LOGS ── */}
        {tab === "logs" && (
          <div className="fade-in-up" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <p style={{ fontSize: 12, color: "#6b7280", marginBottom: 4 }}>Showing latest {logs.length} activity records</p>
            {logs.length === 0 && (
              <div className="card" style={{ padding: "32px", textAlign: "center", color: "#6b7280", fontSize: 13 }}>
                No activity logs yet.
              </div>
            )}
            {logs.map((log, i) => {
              const moduleColors: Record<string,string> = {
                crop: "#10b981", pest: "#f59e0b", soil: "#92400e",
                irrigation: "#0ea5e9", environment: "#06b6d4", weather: "#8b5cf6",
                waste: "#64748b", chat: "#f43f5e"
              };
              const moduleIcons: Record<string,string> = {
                crop: "🌿", pest: "🦟", soil: "🪱",
                irrigation: "💧", environment: "🌍", weather: "⛅",
                waste: "♻️", chat: "🤖"
              };
              const color = moduleColors[log.module] || "#10b981";
              const icon = moduleIcons[log.module] || "📋";
              return (
                <div key={i} className="card" style={{ padding: "14px 16px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    {/* Module icon */}
                    <div style={{
                      width: 40, height: 40, borderRadius: 12, flexShrink: 0,
                      background: color + "18", border: `1px solid ${color}35`,
                      display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18
                    }}>{icon}</div>

                    {/* Main content */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 3, flexWrap: "wrap" }}>
                        <p style={{ fontSize: 13, fontWeight: 700, color: "#f0fdf4", margin: 0 }}>{log.action}</p>
                        <span style={{
                          fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 6,
                          background: color + "18", color: color, border: `1px solid ${color}35`,
                          flexShrink: 0, textTransform: "capitalize"
                        }}>{log.module}</span>
                      </div>
                      <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
                        <span style={{ fontSize: 11, color: "#6b7280" }}>👤 {log.user}</span>
                        <span style={{ fontSize: 11, color: "#4b5563" }}>✉️ {log.email}</span>
                      </div>
                    </div>

                    {/* Right side: result + time */}
                    <div style={{ textAlign: "right", flexShrink: 0 }}>
                      <p style={{ fontSize: 12, fontWeight: 600, color: "#34d399", marginBottom: 3 }}>{log.result || "Success"}</p>
                      <p style={{ fontSize: 10, color: "#4b5563" }}>{log.time}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div style={{ height: 16 }} />
      </div>
    </AppLayout>
  );
}
