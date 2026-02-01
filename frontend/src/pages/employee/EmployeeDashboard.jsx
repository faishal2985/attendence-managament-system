import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";

export default function EmployeeDashboard() {
  const navigate = useNavigate();

  const [history, setHistory] = useState([]);
  const [todayAttendance, setTodayAttendance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [employeeName, setEmployeeName] = useState("");

  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");
  const [summary, setSummary] = useState(null);
  const [checkingIn, setCheckingIn] = useState(false);

useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        () => {},
        () => {},
        { maximumAge: 60000 }
      );
    }
  }, []);

  // existing useEffect
  useEffect(() => {
    fetchProfile();
    fetchHistory();
  }, []);
  /* ================= FETCH PROFILE ================= */
  const fetchProfile = async () => {
    const res = await api.get("/auth/me");
    setEmployeeName(res.data.name);
  };

  /* ================= FETCH HISTORY + TODAY ================= */
  const fetchHistory = async () => {
    try {
      setLoading(true);
      const res = await api.get("/attendance/my");
      setHistory(res.data);
      setSummary(null);

      const today = new Date();
      const todayStr = `${today.getFullYear()}-${String(
        today.getMonth() + 1
      ).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

      const todayRec = res.data.find(h => {
        const d = new Date(h.date);
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
          2,
          "0"
        )}-${String(d.getDate()).padStart(2, "0")}` === todayStr;
      });

      setTodayAttendance(todayRec || null);
    } finally {
      setLoading(false);
    }
  };

  /* ================= MONTHLY REPORT ================= */
  const fetchMonthlyReport = async () => {
    if (!month || !year) return alert("Select month & year");
    setLoading(true);

    const res = await api.get(
      `/attendance/my/monthly?month=${month}&year=${year}`
    );

    setHistory(res.data.records);
    setSummary(res.data.summary);
    setLoading(false);
  };

  /* ================= CHECK-IN (OFFICE / WFH) ================= */
const handleCheckIn = async () => {
  setCheckingIn(true); // 🔥 UI instant

  if (!navigator.geolocation) {
    setCheckingIn(false);
    return alert("Geolocation not supported");
  }

  navigator.geolocation.getCurrentPosition(
    async (pos) => {
      try {
        await api.post("/attendance/checkin", {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        fetchHistory();
      } catch (err) {
        alert(err.response?.data?.msg || "Check-in failed");
      } finally {
        setCheckingIn(false);
      }
    },
    () => {
      setCheckingIn(false);
      alert("Location permission required");
    },
    {
      enableHighAccuracy: false, // 🔥 FAST MODE
      timeout: 5000,
      maximumAge: 60000, // 🔥 reuse last location
    }
  );
};



  /* ================= CHECK-OUT ================= */
  const handleCheckOut = async () => {
    try {
      await api.post("/attendance/checkout");
      fetchHistory();
    } catch (err) {
      alert(err.response?.data?.msg || "Check-out failed");
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    window.location.href = "/";
  };

  useEffect(() => {
    fetchProfile();
    fetchHistory();
  }, []);

  const isLeaveDay =
    todayAttendance &&
    ["Leave", "Holiday", "Weekend"].includes(todayAttendance.reason);

  return (
    <div style={styles.page}>
      {/* ================= HEADER ================= */}
      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>Welcome, {employeeName}</h2>
          <p style={styles.subTitle}>Have a productive day 🚀</p>
        </div>

        <div>
          <button
            style={{ ...styles.btn, background: "#f97316" }}
            onClick={() => navigate("/employee/leave")}
          >
            Apply Leave
          </button>
          <button
            style={{ ...styles.btn, background: "#ef4444" }}
            onClick={logout}
          >
            Logout
          </button>
        </div>
      </div>

      {/* ================= MONTHLY FILTER ================= */}
      <div style={styles.card}>
        <h3 style={styles.cardTitle}>Monthly Attendance Report</h3>

        <div style={styles.filterRow}>
          <select style={styles.select} onChange={e => setMonth(e.target.value)}>
            <option value="">Month</option>
            {[
              "January","February","March","April","May","June",
              "July","August","September","October","November","December"
            ].map((m, i) => (
              <option key={i} value={i + 1}>{m}</option>
            ))}
          </select>

          <select style={styles.select} onChange={e => setYear(e.target.value)}>
            <option value="">Year</option>
            <option value="2025">2025</option>
            <option value="2026">2026</option>
          </select>

          <button style={styles.primaryBtn} onClick={fetchMonthlyReport}>
            Generate
          </button>

          <button style={styles.secondaryBtn} onClick={fetchHistory}>
            Reset
          </button>
        </div>
      </div>

      {/* ================= SUMMARY ================= */}
      {summary && (
        <div style={styles.cardGrid}>
          <SummaryCard title="Present" value={summary.presentDays} color="#22c55e" />
          <SummaryCard title="Leave" value={summary.leaveDays} color="#f97316" />
          <SummaryCard
  title="Attendance %"
  value={`${summary.attendancePercent}%`}
  color="#3b82f6"
/>
        </div>
      )}

      {/* ================= TODAY STATUS ================= */}
      <div style={styles.card}>
        <h3 style={styles.cardTitle}>Today Status</h3>

        <div style={styles.statusBox}>
          <p><b>Status:</b>{" "}
            {!todayAttendance
              ? "Not Marked"
              : todayAttendance.reason === "Leave"
              ? "On Leave"
              : todayAttendance.status}
          </p>

          <p><b>Work Mode:</b> {todayAttendance?.workMode || "-"}</p>

          <p><b>Check In:</b>{" "}
            {todayAttendance?.checkIn
              ? new Date(todayAttendance.checkIn).toLocaleTimeString()
              : "-"}
          </p>

          <p><b>Check Out:</b>{" "}
            {todayAttendance?.checkOut
              ? new Date(todayAttendance.checkOut).toLocaleTimeString()
              : "-"}
          </p>
        </div>

        {!isLeaveDay && (
          <div style={{ marginTop: 12 }}>
            <button
              style={{ ...styles.actionBtn, background: "#16a34a" }}
              disabled={!!todayAttendance?.checkIn}
              onClick={handleCheckIn}
            >
              Check In
            </button>

            <button
              style={{ ...styles.actionBtn, background: "#2563eb" }}
              disabled={!todayAttendance?.checkIn || !!todayAttendance?.checkOut}
              onClick={handleCheckOut}
            >
              Check Out
            </button>
          </div>
        )}
      </div>

      {/* ================= HISTORY ================= */}
      <div style={styles.card}>
        <h3 style={styles.cardTitle}>Attendance History</h3>

        {loading ? (
          <p>Loading...</p>
        ) : history.length === 0 ? (
          <p>No records found</p>
        ) : (
          <div style={styles.tableWrapper}>
            <table style={styles.premiumTable}>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Check In</th>
                  <th>Check Out</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {history.map(h => (
                  <tr key={h._id}>
                    <td>{new Date(h.date).toLocaleDateString()}</td>
                    <td>{h.checkIn ? new Date(h.checkIn).toLocaleTimeString() : "-"}</td>
                    <td>{h.checkOut ? new Date(h.checkOut).toLocaleTimeString() : "-"}</td>
                    <td>{h.reason === "Leave" ? "Leave" : h.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

/* ================= SUMMARY CARD ================= */
function SummaryCard({ title, value, color }) {
  return (
    <div style={{ ...styles.summaryCard, borderLeft: `5px solid ${color}` }}>
      <p>{title}</p>
      <h2>{value}</h2>
    </div>
  );
}

/* ================= STYLES ================= */
const styles = {
  page: { padding: 24, background: "#f1f5f9", minHeight: "100vh" },
  header: { display: "flex", justifyContent: "space-between" },
  title: { fontSize: 26, fontWeight: 700 },
  subTitle: { color: "#64748b" },
  btn: { padding: "10px 16px", color: "#fff", borderRadius: 10, marginLeft: 8 },
  card: { background: "#fff", padding: 20, borderRadius: 16, marginBottom: 20 },
  cardTitle: { fontSize: 18, fontWeight: 600 },
  filterRow: { display: "flex", gap: 12, flexWrap: "wrap" },
  select: { padding: 10, borderRadius: 10 },
  primaryBtn: { padding: "10px 20px", background: "#4f46e5", color: "#fff", borderRadius: 10 },
  secondaryBtn: { padding: "10px 20px", background: "#94a3b8", color: "#fff", borderRadius: 10 },
  cardGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 16 },
  summaryCard: { background: "#fff", padding: 18, borderRadius: 14 },
  statusBox: { background: "#f8fafc", padding: 14, borderRadius: 12 },
  actionBtn: { padding: "10px 22px", borderRadius: 12, color: "#fff", marginRight: 10 },
  tableWrapper: { background: "#fff", padding: 14, borderRadius: 18 },
  premiumTable: { width: "100%" },
};