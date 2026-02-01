import { NavLink, Outlet } from "react-router-dom";

export default function AdminLayout() {
  const logout = () => {
    localStorage.removeItem("token");
    window.location.href = "/";
  };

  return (
    <div style={styles.app}>
      {/* ===== SIDEBAR ===== */}
      <aside style={styles.sidebar}>
        {/* Brand */}
        <div style={styles.brand}>
          <div style={styles.brandLogo}>HR</div>
          <div>
            <div style={styles.brandName}>HRMS</div>
            <div style={styles.brandSub}>Admin Panel</div>
          </div>
        </div>

        {/* Navigation */}
        <nav style={styles.nav}>
          <NavLink to="/admin" end style={navLinkStyle}>
            📊 Dashboard
          </NavLink>
          <NavLink to="/admin/employees" style={navLinkStyle}>
            👥 Employees
          </NavLink>
          <NavLink to="/admin/attendance" style={navLinkStyle}>
            ⏱ Attendance
          </NavLink>
          <NavLink to="/admin/leaves" style={navLinkStyle}>
            📝 Leaves
          </NavLink>
          <NavLink to="/admin/payrolls" style={navLinkStyle}>
            💰 Payrolls
          </NavLink>
        </nav>

        <button onClick={logout} style={styles.logoutBtn}>
          Logout
        </button>
      </aside>

      {/* ===== MAIN ===== */}
      <main style={styles.main}>
        <header style={styles.topbar}>
          <h3 style={styles.title}>Admin Dashboard</h3>
        </header>

        <section style={styles.content}>
          <Outlet />
        </section>
      </main>
    </div>
  );
}

/* ================= STYLES ================= */

const SIDEBAR_WIDTH = 260;

const styles = {
  app: {
    display: "flex",
    width: "100vw",
    height: "100vh",
    overflow: "hidden", // 🔥 MOST IMPORTANT
    fontFamily: "Inter, system-ui, sans-serif",
    background: "#f1f5f9",
  },

  /* SIDEBAR */
  sidebar: {
    width: SIDEBAR_WIDTH,
    height: "100vh",
    position: "fixed", // 🔥 FIX
    top: 0,
    left: 0,
    background: "linear-gradient(180deg, #0f172a, #1e1b4b)",
    color: "#fff",
    padding: "22px 18px",
    display: "flex",
    flexDirection: "column",
  },

  brand: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    marginBottom: 36,
  },

  brandLogo: {
    width: 44,
    height: 44,
    borderRadius: 14,
    background: "linear-gradient(135deg,#6366f1,#3b82f6)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: 800,
    fontSize: 16,
  },

  brandName: {
    fontSize: 20,
    fontWeight: 700,
  },

  brandSub: {
    fontSize: 12,
    opacity: 0.7,
  },

  nav: {
    display: "flex",
    flexDirection: "column",
    gap: 6,
  },

  logoutBtn: {
    marginTop: "auto",
    padding: 12,
    borderRadius: 12,
    border: "none",
    background: "linear-gradient(135deg,#ef4444,#dc2626)",
    color: "#fff",
    fontWeight: 600,
    cursor: "pointer",
  },

  /* MAIN */
  main: {
    marginLeft: SIDEBAR_WIDTH, // 🔥 sidebar space
    flex: 1,
    height: "100vh",
    display: "flex",
    flexDirection: "column",
  },

  topbar: {
    background: "#ffffff",
    padding: "18px 24px",
    borderBottom: "1px solid #e5e7eb",
    boxShadow: "0 2px 6px rgba(0,0,0,0.04)",
  },

  title: {
    fontSize: 20,
    fontWeight: 600,
    color: "#111827",
  },

  content: {
    flex: 1,
    overflowY: "auto", // 🔥 scrolling yahan hogi
    padding: 24,
  },
};

/* ===== NAV LINK ===== */
const navLinkStyle = ({ isActive }) => ({
  display: "flex",
  alignItems: "center",
  gap: 10,
  padding: "12px 14px",
  borderRadius: 12,
  textDecoration: "none",
  fontSize: 15,
  fontWeight: isActive ? 600 : 500,
  color: isActive ? "#fff" : "#c7d2fe",
  background: isActive
    ? "linear-gradient(135deg,#6366f1,#4f46e5)"
    : "transparent",
});
