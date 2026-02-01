import { useEffect, useState } from "react";
import api from "../api/axios";

export default function Attendance() {
  const [attendance, setAttendance] = useState([]);
  const [selectedDate, setSelectedDate] = useState("");
  const [loading, setLoading] = useState(false);

  /* ================= LOAD ALL ATTENDANCE (NO ALERT ON FIRST LOAD) ================= */
  useEffect(() => {
    const fetchAttendance = async () => {
      try {
        setLoading(true);
        const res = await api.get("/attendance/all");

        // 🔽 Sort by date desc
        const sorted = res.data.sort(
          (a, b) => new Date(b.date) - new Date(a.date)
        );

        setAttendance(sorted);
      } catch (err) {
        console.error(err);
        // ❌ first load pe alert nahi
      } finally {
        setLoading(false);
      }
    };

    fetchAttendance();
  }, []);

  /* ================= DATE FILTER (TIMEZONE SAFE) ================= */
  const filteredAttendance = selectedDate
    ? attendance.filter(a => {
        const recordDate = new Date(a.date);
        const yyyy = recordDate.getFullYear();
        const mm = String(recordDate.getMonth() + 1).padStart(2, "0");
        const dd = String(recordDate.getDate()).padStart(2, "0");
        return `${yyyy}-${mm}-${dd}` === selectedDate;
      })
    : attendance;

  /* ================= GROUP CONTINUOUS ABSENT ================= */
  const groupedAttendance = [];

  filteredAttendance.forEach(a => {
    const last = groupedAttendance[groupedAttendance.length - 1];
    const status = a.status || (a.checkIn ? "Present" : "Absent");

    if (
      last &&
      last.user?._id === a.user?._id &&
      last.status === "Absent" &&
      status === "Absent"
    ) {
      last.fromDate = a.date;
      last.count += 1;
    } else {
      groupedAttendance.push({
        ...a,
        status,
        fromDate: a.date,
        count: 1
      });
    }
  });

  return (
    <section
      style={{
        background: "#ffffff",
        borderRadius: 16,
        padding: 24,
        boxShadow: "0 10px 30px rgba(0,0,0,0.08)"
      }}
    >
      {/* ================= HEADER ================= */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 20
        }}
      >
        <h3 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>
          Attendance Records
        </h3>

        <span
          style={{
            background: "#eef2ff",
            color: "#4338ca",
            padding: "6px 14px",
            borderRadius: 999,
            fontSize: 13,
            fontWeight: 500
          }}
        >
          Total: {groupedAttendance.length}
        </span>
      </div>

      {/* ================= DATE FILTER ================= */}
      <div style={{ marginBottom: 16 }}>
        <input
          type="date"
          value={selectedDate}
          onChange={e => setSelectedDate(e.target.value)}
          style={{
            padding: "8px 12px",
            borderRadius: 8,
            border: "1px solid #d1d5db",
            fontSize: 14
          }}
        />

        {selectedDate && (
          <button
            onClick={() => setSelectedDate("")}
            style={{
              marginLeft: 10,
              padding: "8px 12px",
              borderRadius: 8,
              border: "none",
              background: "#fee2e2",
              color: "#991b1b",
              cursor: "pointer",
              fontSize: 13
            }}
          >
            Clear
          </button>
        )}
      </div>

      {/* ================= STATES ================= */}
      {loading && <p style={{ color: "#6b7280" }}>Loading attendance...</p>}

      {!loading && groupedAttendance.length === 0 && (
        <p style={{ color: "#6b7280" }}>
          No attendance found for selected date
        </p>
      )}

      {!loading && groupedAttendance.length > 0 && (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "#f9fafb" }}>
              <th style={th}>Sr. No.</th>
              <th style={th}>Employee</th>
              <th style={th}>Date</th>
              <th style={th}>Check In</th>
              <th style={th}>Check Out</th>
              <th style={th}>Status</th>
            </tr>
          </thead>

          <tbody>
            {groupedAttendance.map((a, index) => (
              <tr key={index} style={{ borderBottom: "1px solid #e5e7eb" }}>
                <td style={td}>{index + 1}</td>

                <td style={td}>
                  <div style={{ display: "flex", alignItems: "center" }}>
                    <div
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: "50%",
                        background:
                          "linear-gradient(135deg,#6366f1,#3b82f6)",
                        color: "#fff",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontWeight: 600,
                        marginRight: 10
                      }}
                    >
                      {a.user?.name?.charAt(0).toUpperCase()}
                    </div>
                    <span>{a.user?.name}</span>
                  </div>
                </td>

                <td style={td}>
                  {a.status === "Absent" && a.count > 1
                    ? `${new Date(a.fromDate).toLocaleDateString()} – ${new Date(
                        a.date
                      ).toLocaleDateString()} (${a.count} days)`
                    : new Date(a.date).toLocaleDateString()}
                </td>

                <td style={td}>
                  {a.checkIn
                    ? new Date(a.checkIn).toLocaleTimeString()
                    : "-"}
                </td>

                <td style={td}>
                  {a.checkOut
                    ? new Date(a.checkOut).toLocaleTimeString()
                    : "-"}
                </td>

                <td style={td}>
                  <span
                    style={{
                      padding: "6px 14px",
                      borderRadius: 999,
                      fontSize: 12,
                      fontWeight: 600,
                      background:
                        a.status === "Present" ? "#dcfce7" : "#fee2e2",
                      color:
                        a.status === "Present" ? "#166534" : "#991b1b"
                    }}
                  >
                    {a.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

/* ================= STYLES ================= */

const th = {
  textAlign: "left",
  padding: 14,
  fontSize: 13,
  color: "#6b7280",
  fontWeight: 600
};

const td = {
  padding: 14,
  fontSize: 14
};
