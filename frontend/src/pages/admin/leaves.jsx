import { useEffect, useState } from "react";
import api from "../../api/axios";

export default function Leaves() {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchLeaves = async () => {
    try {
      const res = await api.get("/leave/all");
      setLeaves(res.data);
    } catch {
      console.error("Failed to fetch leaves");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaves();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/leave/${id}`, { status });
      fetchLeaves();
    } catch {
      alert("Failed to update leave");
    }
  };

  const deleteLeave = async (id) => {
    if (!window.confirm("Delete this leave request?")) return;
    try {
      await api.delete(`/leave/${id}`);
      setLeaves(leaves.filter(l => l._id !== id));
    } catch {
      alert("Failed to delete leave");
    }
  };

  return (
    <div style={styles.page}>
      {/* HEADER */}
      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>Leave Requests</h2>
          <p style={styles.subTitle}>
            Approve, reject or manage employee leave requests
          </p>
        </div>
        <span style={styles.countBadge}>{leaves.length} Requests</span>
      </div>

      {loading ? (
        <p style={styles.loading}>Loading leave requests...</p>
      ) : (
        <div style={styles.card}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Name</th>
                <th style={styles.th}>From</th>
                <th style={styles.th}>To</th>
                <th style={styles.th}>Type</th>
                <th style={styles.th}>Reason</th>
                <th style={styles.th}>Status</th>
                <th style={{ ...styles.th, textAlign: "right" }}>Action</th>
              </tr>
            </thead>

            <tbody>
              {leaves.map(l => (
                <tr
                  key={l._id}
                  style={styles.row}
                  onMouseEnter={e =>
                    (e.currentTarget.style.background = "#f8fafc")
                  }
                  onMouseLeave={e =>
                    (e.currentTarget.style.background = "transparent")
                  }
                >
                  {/* NAME */}
                  <td style={styles.nameCell}>
                    <div style={styles.userCell}>
                      <div style={styles.avatar}>
                        {l.user?.name?.charAt(0).toUpperCase()}
                      </div>
                      <span>{l.user?.name}</span>
                    </div>
                  </td>

                  {/* FROM */}
                  <td style={styles.td}>
                    {new Date(l.fromDate).toLocaleDateString()}
                  </td>

                  {/* TO */}
                  <td style={styles.td}>
                    {new Date(l.toDate).toLocaleDateString()}
                  </td>

                  {/* TYPE */}
                  <td style={styles.td}>
                    <span style={styles.typeBadge}>{l.type}</span>
                  </td>

                  {/* REASON */}
                  <td style={{ ...styles.td, maxWidth: 220 }}>
                    <span style={styles.reason}>{l.reason || "-"}</span>
                  </td>

                  {/* STATUS */}
                  <td style={styles.td}>
                    <span
                      style={{
                        ...styles.statusBadge,
                        background:
                          l.status === "Approved"
                            ? "#dcfce7"
                            : l.status === "Rejected"
                            ? "#fee2e2"
                            : "#fef3c7",
                        color:
                          l.status === "Approved"
                            ? "#166534"
                            : l.status === "Rejected"
                            ? "#991b1b"
                            : "#92400e",
                      }}
                    >
                      {l.status}
                    </span>
                  </td>

                  {/* ACTION */}
                  <td style={{ ...styles.td, textAlign: "right" }}>
                    {l.status === "Pending" ? (
                      <>
                        <button
                          style={{ ...styles.btn, background: "#16a34a" }}
                          onClick={() => updateStatus(l._id, "Approved")}
                        >
                          Approve
                        </button>
                        <button
                          style={{ ...styles.btn, background: "#dc2626" }}
                          onClick={() => updateStatus(l._id, "Rejected")}
                        >
                          Reject
                        </button>
                      </>
                    ) : (
                      <button
                        style={{ ...styles.btn, background: "#6b7280" }}
                        onClick={() => deleteLeave(l._id)}
                      >
                        Delete
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {leaves.length === 0 && (
            <p style={styles.empty}>No leave requests found</p>
          )}
        </div>
      )}
    </div>
  );
}

/* ================= STYLES ================= */

const styles = {
  page: {
    padding: 28,
    background: "#f8fafc",
    minHeight: "100vh",
    fontFamily: "Inter, Arial",
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },

  title: {
    fontSize: 26,
    fontWeight: 700,
    margin: 0,
  },

  subTitle: {
    color: "#64748b",
    marginTop: 4,
  },

  countBadge: {
    background: "#eef2ff",
    color: "#4338ca",
    padding: "6px 14px",
    borderRadius: 999,
    fontSize: 13,
    fontWeight: 600,
  },

  loading: {
    color: "#64748b",
  },

  card: {
    background: "#fff",
    borderRadius: 18,
    boxShadow: "0 12px 30px rgba(0,0,0,0.08)",
    overflowX: "auto",
  },

  table: {
    width: "100%",
    borderCollapse: "collapse",
  },

  th: {
    textAlign: "left",
    padding: "14px 16px",
    fontSize: 13,
    fontWeight: 600,
    color: "#64748b",
  },

  td: {
    padding: "14px 16px",
    fontSize: 14,
    color: "#0f172a",
    verticalAlign: "middle",
  },

  row: {
    borderBottom: "1px solid #f1f5f9",
    transition: "background 0.2s",
  },

  nameCell: {
    padding: "14px 16px",
    verticalAlign: "middle",
  },

  userCell: {
    display: "flex",
    alignItems: "center",
    gap: 12,
  },

  avatar: {
    width: 36,
    height: 36,
    borderRadius: "50%",
    background: "linear-gradient(135deg,#6366f1,#3b82f6)",
    color: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: 700,
  },

  typeBadge: {
    padding: "4px 12px",
    borderRadius: 999,
    background: "#e0f2fe",
    color: "#0369a1",
    fontSize: 12,
    textTransform: "capitalize",
  },

  statusBadge: {
    padding: "6px 14px",
    borderRadius: 999,
    fontSize: 12,
    fontWeight: 600,
  },

  reason: {
    color: "#475569",
    fontSize: 14,
  },

  btn: {
    border: "none",
    color: "#fff",
    padding: "6px 14px",
    borderRadius: 10,
    cursor: "pointer",
    fontSize: 12,
    marginLeft: 6,
    height: 32,
    display: "inline-flex",
    alignItems: "center",
  },

  empty: {
    textAlign: "center",
    padding: 20,
    color: "#6b7280",
  },
};
