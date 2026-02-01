import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";

export default function EmployeeLeave() {
  const navigate = useNavigate();

  const [authReady, setAuthReady] = useState(false);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    fromDate: "",
    toDate: "",
    type: "casual",
    reason: "",
  });

  // 🔥 AUTH CHECK (IMPORTANT)
  const checkAuth = async () => {
    try {
      await api.get("/auth/me");
      setAuthReady(true);
    } catch {
      alert("Session expired. Please login again.");
      navigate("/");
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  const submit = async () => {
    if (!form.fromDate || !form.toDate) {
      alert("Please select dates");
      return;
    }

    try {
      setLoading(true);

      await api.post("/leave/apply", {
        fromDate: form.fromDate,   // 👈 backend date handle kare
        toDate: form.toDate,
        type: form.type,
        reason: form.reason,
      });

      alert("Leave Applied Successfully");
      navigate(-1);

    } catch (err) {
      console.error(err.response?.data || err.message);
      alert(err.response?.data?.message || "Unauthorized / Token issue");
    } finally {
      setLoading(false);
    }
  };

  if (!authReady) return null; // 🔒 auth ke bina render nahi

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        {/* HEADER */}
        <div style={styles.header}>
          <h2 style={styles.title}>Apply Leave</h2>
          <button style={styles.backBtn} onClick={() => navigate(-1)}>
            ← Back
          </button>
        </div>

        {/* FORM */}
        <div style={styles.formGrid}>
          <div>
            <label style={styles.label}>From Date</label>
            <input
              type="date"
              style={styles.input}
              value={form.fromDate}
              onChange={e =>
                setForm({ ...form, fromDate: e.target.value })
              }
            />
          </div>

          <div>
            <label style={styles.label}>To Date</label>
            <input
              type="date"
              style={styles.input}
              value={form.toDate}
              onChange={e =>
                setForm({ ...form, toDate: e.target.value })
              }
            />
          </div>

          <div>
            <label style={styles.label}>Leave Type</label>
            <select
              style={styles.input}
              value={form.type}
              onChange={e =>
                setForm({ ...form, type: e.target.value })
              }
            >
              <option value="casual">Casual</option>
              <option value="sick">Sick</option>
              <option value="unpaid">Unpaid</option>
            </select>
          </div>

          <div style={{ gridColumn: "1 / -1" }}>
            <label style={styles.label}>Reason</label>
            <textarea
              style={{ ...styles.input, height: 90, resize: "none" }}
              placeholder="Enter reason for leave"
              value={form.reason}
              onChange={e =>
                setForm({ ...form, reason: e.target.value })
              }
            />
          </div>
        </div>

        {/* ACTION */}
        <div style={styles.actions}>
          <button
            style={{
              ...styles.submitBtn,
              opacity: loading ? 0.7 : 1,
              cursor: loading ? "not-allowed" : "pointer",
            }}
            disabled={loading}
            onClick={submit}
          >
            {loading ? "Applying..." : "Apply Leave"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ================= STYLES (same as before) ================= */
const styles = {
  page: {
    minHeight: "100vh",
    background: "#f1f5f9",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
    fontFamily: "Inter, system-ui, sans-serif",
  },
  card: {
    background: "#ffffff",
    width: "100%",
    maxWidth: 520,
    borderRadius: 18,
    padding: 24,
    boxShadow: "0 12px 32px rgba(0,0,0,0.08)",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  title: {
    margin: 0,
    fontSize: 22,
    fontWeight: 700,
  },
  backBtn: {
    background: "#e5e7eb",
    border: "none",
    borderRadius: 10,
    padding: "8px 14px",
    cursor: "pointer",
    fontWeight: 600,
  },
  formGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 16,
  },
  label: {
    display: "block",
    marginBottom: 6,
    fontSize: 13,
    color: "#475569",
    fontWeight: 600,
  },
  input: {
    width: "100%",
    padding: "10px 14px",
    borderRadius: 10,
    border: "1px solid #d1d5db",
    fontSize: 14,
    outline: "none",
  },
  actions: {
    marginTop: 24,
    textAlign: "right",
  },
  submitBtn: {
    padding: "12px 24px",
    background: "linear-gradient(135deg, #4f46e5, #6366f1)",
    color: "#ffffff",
    border: "none",
    borderRadius: 12,
    fontSize: 15,
    fontWeight: 700,
  },
};
