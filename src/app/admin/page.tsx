"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { AppLayout } from "@/components/layout/AppLayout";
import { StatCard } from "@/components/ui/SharedComponents";

type TabType = "overview" | "users" | "apis" | "feedback" | "logs";

export default function AdminPage() {
  const [tab, setTab] = useState<TabType>("overview");
  
  const [users, setUsers] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalAnalyses: 0,
    reportsGenerated: 0,
    apiCalls: 0,
  });
  const [modules, setModules] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Load users
    const usersStr = localStorage.getItem("agroai_registered_users");
    const rawUsers = usersStr ? JSON.parse(usersStr) : [];
    
    let totalAnalyses = 0;
    let reportsCount = 0;
    let apiCalls = 0;

    const moduleCounts: Record<string, number> = {
      crop: 0, pest: 0, soil: 0, weather: 0, chat: 0, irrigation: 0, environment: 0, waste: 0
    };
    
    const allLogs: any[] = [];
    const diagTypes = ["crop", "pest", "soil", "irrigation", "waste", "environment", "weather"];

    const mappedUsers = rawUsers.map((u: any) => {
      // Load user history
      const hStr = localStorage.getItem(`agroai_history_${u.id}`);
      const history = hStr ? JSON.parse(hStr) : [];
      
      const cStr = localStorage.getItem(`agroai_chat_${u.id}`);
      const chats = cStr ? JSON.parse(cStr) : [];

      totalAnalyses += history.length;
      reportsCount += history.filter((r: any) => diagTypes.includes(r.type)).length;
      apiCalls += history.length + chats.length;

      history.forEach((h: any) => {
        if (moduleCounts[h.type] !== undefined) moduleCounts[h.type]++;
        
        // Build global log
        allLogs.push({
          time: new Date(h.createdAt).toLocaleString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true, month: "short", day: "numeric" }),
          timestamp: new Date(h.createdAt).getTime(),
          action: h.title,
          user: u.email,
          result: h.type === "crop" ? h.result?.diseaseName : h.type === "pest" ? h.result?.pestName : h.type === "soil" ? `Score: ${h.result?.healthScore}` : "Success",
          module: h.type
        });
      });
      
      chats.forEach(() => {
        moduleCounts["chat"]++;
      });

      return {
        ...u,
        location: u.location || "Location not set",
        scans: history.length,
        joined: new Date(u.createdAt).toLocaleDateString("en-IN", { month: "short", year: "numeric" })
      };
    });

    // Sort logs descending
    allLogs.sort((a, b) => b.timestamp - a.timestamp);

    // Calculate module percentages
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
    setStats({
      totalUsers: mappedUsers.length,
      totalAnalyses,
      reportsGenerated: reportsCount,
      apiCalls,
    });
    setModules(modArray);
    setLogs(allLogs.slice(0, 20)); // Keep latest 20 logs
  }, []);

  const TABS: { key: TabType; label: string; icon: string }[] = [
    { key: "overview", label: "Overview", icon: "📊" },
    { key: "users", label: "Users", icon: "👥" },
    { key: "apis", label: "APIs", icon: "⚙️" },
    { key: "logs", label: "Logs", icon: "📋" },
  ];

  return (
    <AppLayout>
      <div style={{ padding: "16px 16px 0" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
          <Link href="/dashboard" style={{ color: "#6b7280", textDecoration: "none", fontSize: 13 }}>← Dashboard</Link>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
          <div style={{ width: 44, height: 44, borderRadius: 14, background: "linear-gradient(135deg, #8b5cf6, #7c3aed)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>⚙️</div>
          <div>
            <h1 style={{ fontFamily: "Outfit, sans-serif", fontWeight: 800, fontSize: 20, color: "#f0fdf4" }}>Admin Dashboard</h1>
            <p style={{ fontSize: 12, color: "#6b7280" }}>System monitoring & management</p>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 4, marginBottom: 16 }}>
          {TABS.map((t) => (
            <button key={t.key} onClick={() => setTab(t.key)} style={{
              flexShrink: 0, padding: "8px 14px", borderRadius: 10, fontSize: 12, cursor: "pointer",
              background: tab === t.key ? "linear-gradient(135deg, #8b5cf6, #7c3aed)" : "rgba(139,92,246,0.05)",
              border: tab === t.key ? "none" : "1px solid rgba(139,92,246,0.2)",
              color: tab === t.key ? "white" : "#a78bfa", fontWeight: tab === t.key ? 700 : 400, transition: "all 0.2s"
            }}>
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {tab === "overview" && (
          <div className="fade-in-up" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <StatCard icon="👥" label="Total Users" value={stats.totalUsers} />
              <StatCard icon="🔬" label="Total Analyses" value={stats.totalAnalyses.toLocaleString()} color="#f59e0b" />
              <StatCard icon="📊" label="Reports Generated" value={stats.reportsGenerated.toLocaleString()} color="#38bdf8" />
              <StatCard icon="🤖" label="AI API Calls" value={stats.apiCalls.toLocaleString()} color="#8b5cf6" />
            </div>

            {/* Module usage */}
            <div className="card" style={{ padding: 20 }}>
              <p className="section-label" style={{ marginBottom: 14 }}>MODULE USAGE</p>
              {modules.slice(0, 5).map((m) => (
                <div key={m.name} style={{ marginBottom: 12 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                    <span style={{ fontSize: 13, color: "#f0fdf4" }}>{m.name}</span>
                    <span style={{ fontSize: 12, color: "#6b7280" }}>{m.calls.toLocaleString()} calls</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${m.pct}%`, background: m.color }} />
                  </div>
                </div>
              ))}
            </div>

            <div className="card" style={{ padding: 16 }}>
              <p className="section-label" style={{ marginBottom: 10 }}>SYSTEM STATUS</p>
              <div style={{ display: "flex", gap: 8 }}>
                <span className="badge badge-success">✅ All Systems Operational</span>
                <span className="badge badge-info">99.7% Uptime</span>
              </div>
            </div>
          </div>
        )}

        {/* Users Tab */}
        {tab === "users" && (
          <div className="fade-in-up" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {users.map((user) => (
              <div key={user.id} className="card" style={{ padding: 16 }}>
                <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                  <div style={{ width: 44, height: 44, borderRadius: "50%", background: user.role === "admin" ? "linear-gradient(135deg, #8b5cf6, #7c3aed)" : "linear-gradient(135deg, #10b981, #059669)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 }}>
                    {user.role === "admin" ? "👑" : "👤"}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: 14, fontWeight: 700, color: "#f0fdf4", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{user.name}</p>
                    <p style={{ fontSize: 12, color: "#6b7280", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{user.email}</p>
                    <p style={{ fontSize: 11, color: "#4b5563" }}>📍 {user.location}</p>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <span className={user.role === "admin" ? "badge badge-info" : "badge badge-success"}>{user.role}</span>
                    <p style={{ fontSize: 11, color: "#6b7280", marginTop: 4 }}>{user.scans} scans</p>
                  </div>
                </div>
              </div>
            ))}
            {users.length === 0 && (
              <div style={{ textAlign: "center", padding: "20px", color: "#6b7280", fontSize: 13 }}>
                No users registered yet.
              </div>
            )}
          </div>
        )}

        {/* APIs Tab */}
        {tab === "apis" && (
          <div className="fade-in-up" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {[
              { name: "Groq Inference (Llama 3)", status: "Active", calls: stats.apiCalls, color: "#10b981" },
              { name: "OpenWeatherMap", status: "Active", calls: modules.find(m => m.key === "weather")?.calls || 0, color: "#10b981" },
              { name: "OpenAQ (Air Quality)", status: "Active", calls: modules.find(m => m.key === "environment")?.calls || 0, color: "#10b981" },
            ].map((api) => (
              <div key={api.name} className="card" style={{ padding: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div>
                    <p style={{ fontSize: 14, fontWeight: 700, color: "#f0fdf4", marginBottom: 4 }}>{api.name}</p>
                    <div style={{ display: "flex", gap: 8 }}>
                      <span className="badge" style={{ background: api.color + "22", color: api.color, border: `1px solid ${api.color}44` }}>
                        {api.status}
                      </span>
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <p style={{ fontFamily: "Outfit, sans-serif", fontWeight: 800, fontSize: 18, color: api.color }}>{api.calls.toLocaleString()}</p>
                    <p style={{ fontSize: 11, color: "#6b7280" }}>API calls</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Logs Tab */}
        {tab === "logs" && (
          <div className="fade-in-up" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div className="card" style={{ padding: 0, overflow: "hidden" }}>
              <div style={{ padding: "12px 16px", borderBottom: "1px solid rgba(16,185,129,0.1)", display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
                <span style={{ fontSize: 11, fontWeight: 700, color: "#6b7280" }}>TIME</span>
                <span style={{ fontSize: 11, fontWeight: 700, color: "#6b7280" }}>ACTION</span>
                <span style={{ fontSize: 11, fontWeight: 700, color: "#6b7280" }}>RESULT</span>
              </div>
              {logs.map((log, i) => (
                <div key={i} style={{ padding: "12px 16px", borderBottom: i < logs.length - 1 ? "1px solid rgba(16,185,129,0.05)" : "none", display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, alignItems: "start" }}>
                  <span style={{ fontSize: 10, color: "#6b7280" }}>{log.time}</span>
                  <div style={{ minWidth: 0 }}>
                    <p style={{ fontSize: 12, color: "#f0fdf4", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{log.action}</p>
                    <p style={{ fontSize: 10, color: "#4b5563", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{log.user}</p>
                  </div>
                  <span style={{ fontSize: 11, color: "#34d399", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{log.result || "Complete"}</span>
                </div>
              ))}
              {logs.length === 0 && (
                <div style={{ textAlign: "center", padding: "20px", color: "#6b7280", fontSize: 13 }}>
                  No recent activity.
                </div>
              )}
            </div>
          </div>
        )}

        <div style={{ height: 16 }} />
      </div>
    </AppLayout>
  );
}
