import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";

export default function Dashboard() {
  const navigate = useNavigate();

  const [totalEmployees, setTotalEmployees] = useState(0);
  const [todayPresent, setTodayPresent] = useState(0);
  const [todayAbsent, setTodayAbsent] = useState(0);

  // ================= MONTHLY REPORT STATES =================
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");
  const [monthlyReport, setMonthlyReport] = useState([]);
  const [loadingReport, setLoadingReport] = useState(false);

  useEffect(() => {
    api.get("/auth/employees")
      .then(res => setTotalEmployees(res.data.length))
      .catch(() => {});

    api.get("/attendance/all")
      .then(res => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const todayStr = today.toISOString().slice(0, 10);

        const todayRecords = res.data.filter(a => {
          if (!a.date) return false;
          const d = new Date(a.date);
          d.setHours(0, 0, 0, 0);
          return d.toISOString().slice(0, 10) === todayStr;
        });

        setTodayPresent(
          todayRecords.filter(a => a.status === "Present" && a.checkIn).length
        );

        setTodayAbsent(
          todayRecords.filter(
            a => a.status === "Absent" && !a.checkIn && !a.checkOut
          ).length
        );
      })
      .catch(() => {});
  }, []);

  // ================= ADMIN MONTHLY REPORT =================
  const fetchMonthlyReport = async () => {
    if (!month || !year) return alert("Select month & year");

    setLoadingReport(true);
    try {
      const res = await api.get(
        `/attendance/admin/monthly?month=${month}&year=${year}`
      );
      setMonthlyReport(res.data.report);
    } catch (err) {
      console.error("Monthly report error");
    } finally {
      setLoadingReport(false);
    }
  };

  return (
    <section>
      <h3 style={{ marginBottom: 20 }}>Dashboard</h3>

      {/* ================= TOP CARDS ================= */}
      <div style={cardGrid}>
        <div style={{ ...card, background: "#14b8a6" }}>
          <div style={cardContent}>
            <div>
              <p style={cardLabel}>Employees</p>
              <h2 style={cardValue}>{totalEmployees}</h2>
            </div>
            <div style={iconBox}>👥</div>
          </div>
        </div>

        <div style={{ ...card, background: "#7c3aed" }}>
          <div style={cardContent}>
            <div>
              <p style={cardLabel}>Present Today</p>
              <h2 style={cardValue}>{todayPresent}</h2>
            </div>
            <div style={iconBox}>📅</div>
          </div>
        </div>

        <div style={{ ...card, background: "#dc2626" }}>
          <div style={cardContent}>
            <div>
              <p style={cardLabel}>Absent Today</p>
              <h2 style={cardValue}>{todayAbsent}</h2>
            </div>
            <div style={iconBox}>❌</div>
          </div>
        </div>
      </div>

      {/* ================= MONTHLY REPORT (UI ENHANCED) ================= */}
      <div style={monthlyCard}>
        <h3 style={monthlyTitle}>
          Monthly Attendance Report (All Employees)
        </h3>

        <div style={filterBar}>
          <select style={selectStyle} onChange={e => setMonth(e.target.value)}>
            <option value="">Select Month</option>
            {[
              "January","February","March","April","May","June",
              "July","August","September","October","November","December"
            ].map((m, i) => (
              <option key={i} value={i + 1}>{m}</option>
            ))}
          </select>

          <select style={selectStyle} onChange={e => setYear(e.target.value)}>
            <option value="">Select Year</option>
            <option value="2025">2025</option>
            <option value="2026">2026</option>
          </select>

          <button style={generateBtn} onClick={fetchMonthlyReport}>
            Generate Report
          </button>
        </div>

        {/* ⚠️ BELOW THIS — SAME AS BEFORE (NOT TOUCHED) */}
        {loadingReport ? (
          <p>Loading report...</p>
        ) : monthlyReport.length === 0 ? (
          <p>No monthly data</p>
        ) : (
          <table border="1" cellPadding="8" width="100%">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Present</th>
      
                <th>Leave</th>
                <th>Attendance %</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {monthlyReport.map(r => (
                <tr key={r.user._id}>
                  <td>{r.user.name}</td>
                  <td>{r.presentDays}</td>
                  <td>{r.leaveDays}</td>
                  <td>{r.attendancePercent}%</td>
                  <td>
                    <button
                      style={{
                        padding: "6px 12px",
                        background: "#2563eb",
                        color: "#fff",
                        border: "none",
                        borderRadius: 6,
                        cursor: "pointer"
                      }}
                      onClick={() =>
                        navigate(
                          `/admin/employee-attendance/${r.user._id}?month=${month}&year=${year}`
                        )
                      }
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}

/* ================= STYLES ================= */

const cardGrid = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
  gap: 20,
};

const card = {
  color: "#fff",
  padding: 22,
  borderRadius: 16,
  boxShadow: "0 10px 30px rgba(0,0,0,0.15)",
};

const cardContent = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
};

const cardLabel = {
  margin: 0,
  fontSize: 14,
  opacity: 0.9,
};

const cardValue = {
  margin: 0,
  fontSize: 32,
  fontWeight: 700,
};

const iconBox = {
  background: "rgba(255,255,255,0.25)",
  width: 52,
  height: 52,
  borderRadius: 12,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontSize: 26,
};

/* ===== MONTHLY FILTER UI ===== */

const monthlyCard = {
  marginTop: 40,
  background: "#ffffff",
  borderRadius: 16,
  padding: 20,
  boxShadow: "0 8px 24px rgba(0,0,0,0.06)",
};

const monthlyTitle = {
  marginBottom: 14,
  fontSize: 18,
  fontWeight: 600,
};

const filterBar = {
  display: "flex",
  gap: 12,
  alignItems: "center",
  marginBottom: 20,   // 🔥 YE LINE ADD
};

const selectStyle = {
  padding: "10px 14px",
  borderRadius: 8,
  border: "1px solid #d1d5db",
  fontSize: 14,
  outline: "none",
  background: "#fff",
};

const generateBtn = {
  padding: "10px 20px",
  background: "linear-gradient(135deg, #4f46e5, #6366f1)",
  color: "#fff",
  border: "none",
  borderRadius: 10,
  cursor: "pointer",
  fontWeight: 600,
};
