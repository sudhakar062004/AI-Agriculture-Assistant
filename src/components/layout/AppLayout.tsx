"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const NAV_ITEMS = [
  { href: "/dashboard", icon: "🏠", label: "Home" },
  { href: "/scan", icon: "📷", label: "Scan" },
  { href: "/chat", icon: "💬", label: "AI Chat" },
  { href: "/community", icon: "👥", label: "Community" },
  { href: "/profile", icon: "👤", label: "Profile" },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav style={{
      position: "fixed",
      bottom: 0,
      left: 0,
      right: 0,
      zIndex: 50,
      background: "rgba(13, 20, 29, 0.95)",
      backdropFilter: "blur(20px)",
      WebkitBackdropFilter: "blur(20px)",
      borderTop: "1px solid rgba(16, 185, 129, 0.15)",
      padding: "8px 0 env(safe-area-inset-bottom, 8px)",
    }}>
      <div style={{ display: "flex", justifyContent: "space-around", alignItems: "center", maxWidth: 480, margin: "0 auto" }}>
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 3,
                padding: "6px 16px",
                textDecoration: "none",
                transition: "all 0.2s ease",
              }}
            >
              <div style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "20px",
                background: isActive ? "rgba(16, 185, 129, 0.15)" : "transparent",
                transition: "all 0.2s ease",
              }}>
                {item.icon}
              </div>
              <span style={{
                fontSize: "10px",
                fontWeight: isActive ? 700 : 400,
                color: isActive ? "#10b981" : "#6b7280",
                transition: "all 0.2s ease",
              }}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  icon?: string;
  gradient?: string;
  action?: React.ReactNode;
}

export function PageHeader({ title, subtitle, icon, gradient = "gradient-crop", action }: PageHeaderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const showBack = pathname !== "/dashboard" && pathname !== "/";

  return (
    <div style={{
      padding: "20px 20px 16px",
      background: "linear-gradient(135deg, rgba(16,185,129,0.08) 0%, rgba(10,15,20,0) 100%)",
      borderBottom: "1px solid rgba(16,185,129,0.1)",
    }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {showBack && (
            <button 
              type="button"
              onClick={() => {
                if (window.history.length > 2) {
                  router.back();
                } else {
                  router.push("/dashboard");
                }
              }} 
              style={{
                background: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(16,185,129,0.15)",
                borderRadius: "12px",
                width: "36px",
                height: "36px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#10b981",
                cursor: "pointer",
                fontSize: "18px",
                transition: "all 0.2s ease",
                flexShrink: 0
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(16,185,129,0.15)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.05)"; }}
            >
              ←
            </button>
          )}
          {icon && (
            <div className={`${gradient} flex items-center justify-center`} style={{
              width: 44, height: 44, borderRadius: 14, fontSize: "22px", flexShrink: 0
            }}>
              {icon}
            </div>
          )}
          <div>
            <h1 style={{ fontFamily: "Outfit, sans-serif", fontWeight: 800, fontSize: "19px", color: "#f0fdf4" }}>
              {title}
            </h1>
            {subtitle && (
              <p style={{ fontSize: "12px", color: "#6b7280", marginTop: 1 }}>{subtitle}</p>
            )}
          </div>
        </div>
        {action}
      </div>
    </div>
  );
}

interface AppLayoutProps {
  children: React.ReactNode;
  showNav?: boolean;
}

export function AppLayout({ children, showNav = true }: AppLayoutProps) {
  return (
    <div style={{
      minHeight: "100vh",
      background: "var(--bg-primary)",
      maxWidth: 480,
      margin: "0 auto",
      position: "relative",
    }}>
      <main style={{ paddingBottom: showNav ? 80 : 0 }}>
        {children}
      </main>
      {showNav && <BottomNav />}
    </div>
  );
}
