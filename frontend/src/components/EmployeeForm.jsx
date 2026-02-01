import api from "../api/axios";
import { useState } from "react";

export default function EmployeeForm({ onSuccess }) {
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);

    try {
      await api.post("/auth/create-employee", data);
      e.target.reset();
      onSuccess();
    } catch (err) {
      alert("Error adding employee");
    } finally {
      setLoading(false);
    }
  };

  const styles = {
    formContainer: {
      display: "flex",
      alignItems: "center",
      gap: "10px",
      padding: "12px 16px",
      background: "#ffffff",
      borderRadius: "12px",
      boxShadow: "0 4px 20px rgba(0, 0, 0, 0.05)",
      border: "1px solid #e2e8f0",
      width: "fit-content",
      margin: "20px 0"
    },
    input: {
      padding: "10px 14px",
      borderRadius: "8px",
      border: "1px solid #cbd5e1",
      fontSize: "14px",
      outline: "none",
      width: "180px",
      transition: "all 0.2s ease",
      color: "#334155"
    },
    select: {
      padding: "10px 14px",
      borderRadius: "8px",
      border: "1px solid #cbd5e1",
      fontSize: "14px",
      outline: "none",
      width: "170px",
      color: "#334155",
      background: "#fff",
      cursor: "pointer"
    },
    button: {
      padding: "10px 20px",
      background: "#0f172a",
      color: "white",
      border: "none",
      borderRadius: "8px",
      fontSize: "14px",
      fontWeight: "600",
      cursor: "pointer",
      whiteSpace: "nowrap",
      transition: "all 0.2s"
    }
  };

  return (
    <form onSubmit={submit} style={styles.formContainer}>
      <style>{`
        input:focus, select:focus {
          border-color: #6366f1 !important;
          box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
        }
        button:hover {
          background: #334155 !important;
          transform: translateY(-1px);
        }
        button:active {
          transform: translateY(0);
        }
      `}</style>

      <input
        name="name"
        placeholder="Employee Name"
        required
        style={styles.input}
      />

      <input
        name="email"
        type="email"
        placeholder="Email Address"
        required
        style={styles.input}
      />

      <input
        name="password"
        type="password"
        placeholder="Password"
        required
        style={styles.input}
      />

      {/* ✅ NEW: WORK MODE SELECT */}
      <select
        name="defaultWorkMode"
        defaultValue="OFFICE"
        style={styles.select}
      >
        <option value="OFFICE">Work From Office</option>
        <option value="WFH">Work From Home</option>
      </select>

      <button type="submit" style={styles.button} disabled={loading}>
        {loading ? "Adding..." : "Add Employee"}
      </button>
    </form>
  );
}
