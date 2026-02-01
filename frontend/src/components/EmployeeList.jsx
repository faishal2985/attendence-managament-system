import { useEffect, useState } from "react";
import api from "../api/axios";

export default function EmployeeList({ refresh }) {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const res = await api.get("/auth/employees");
      setEmployees(res.data || []);
    } catch (err) {
      console.error("EMPLOYEE LOAD ERROR:", err.response?.data || err.message);
      alert(err.response?.data?.message || "Failed to load employees");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, [refresh]);

  if (loading) {
    return <p style={styles.msg}>Loading employees...</p>;
  }

  if (employees.length === 0) {
    return <p style={styles.msg}>No employees found</p>;
  }

  return (
    <div style={styles.outerBox}>
      <table style={styles.table}>
        <thead>
          <tr>
            <th style={styles.th}>Sr No</th>
            <th style={styles.th}>Employee</th>
            <th style={styles.th}>Email</th>
            <th style={styles.th}>Status</th>
          </tr>
        </thead>

        <tbody>
          {employees.map((emp, index) => (
            <tr key={emp._id}>
              <td style={styles.td}>{index + 1}</td>

              {/* ✅ ONLY NAME — NO AVATAR */}
              <td style={styles.td}>{emp.name}</td>

              <td style={styles.td}>{emp.email}</td>

              <td style={styles.td}>
                <span style={styles.active}>Active</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ================= SIMPLE BOXED GRID STYLES ================= */

const styles = {
  outerBox: {
    background: "#ffffff",
    borderRadius: 18,
    padding: 14,
  },

  table: {
    width: "100%",
    borderCollapse: "collapse",
    fontFamily: "Arial, sans-serif",
  },

  th: {
    border: "1px solid #6b7280",
    padding: "12px 10px",
    fontSize: 15,
    fontWeight: 700,
    textAlign: "left",
  },

  td: {
    border: "1px solid #6b7280",
    padding: "12px 10px",
    fontSize: 14,
  },

  active: {
    background: "#2563eb",
    color: "#ffffff",
    padding: "6px 14px",
    borderRadius: 8,
    fontSize: 12,
    fontWeight: 600,
  },

  msg: {
    color: "#6b7280",
    fontSize: 14,
  },
};
// import { useEffect, useState } from "react";
// import api from "../api/axios";

// export default function EmployeeList({ refresh }) {
//   const [employees, setEmployees] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");

//   const fetchEmployees = async () => {
//     try {
//       setLoading(true);
//       setError("");

//       const res = await api.get("/auth/employees");
//       setEmployees(res.data || []);
//     } catch (err) {
//       const status = err.response?.status;

//       // ❌ silent fail for auth issues
//       if (status === 401 || status === 403) {
//         console.warn("Unauthorized – token issue");
//         return;
//       }

//       console.error("EMPLOYEE LOAD ERROR:", err.response?.data || err.message);
//       setError("Failed to load employees");
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchEmployees();
//   }, [refresh]);

//   if (loading) {
//     return <p style={styles.msg}>Loading employees...</p>;
//   }

//   if (error) {
//     return <p style={{ ...styles.msg, color: "red" }}>{error}</p>;
//   }

//   if (employees.length === 0) {
//     return <p style={styles.msg}>No employees found</p>;
//   }

//   return (
//     <div style={styles.outerBox}>
//       <table style={styles.table}>
//         <thead>
//           <tr>
//             <th style={styles.th}>Sr No</th>
//             <th style={styles.th}>Employee</th>
//             <th style={styles.th}>Email</th>
//             <th style={styles.th}>Mode</th>

//             <th style={styles.th}>Status</th>
//           </tr>
//         </thead>

//         <tbody>
//           {employees.map((emp, index) => (
//             <tr key={emp._id}>
//               <td style={styles.td}>{index + 1}</td>
//               <td style={styles.td}>{emp.name}</td>
//               <td style={styles.td}>{emp.email}</td>
//               <td style={styles.td}>
//   {emp.defaultWorkMode || "OFFICE"}
// </td>
//               <td style={styles.td}>
//                 <span style={styles.active}>Active</span>
//               </td>
//             </tr>
//           ))}
//         </tbody>
//       </table>
//     </div>
//   );
// }

// /* ===== STYLES ===== */
// const styles = {
//   outerBox: {
//     background: "#ffffff",
//     borderRadius: 18,
//     padding: 14,
//   },
//   table: {
//     width: "100%",
//     borderCollapse: "collapse",
//   },
//   th: {
//     border: "1px solid #6b7280",
//     padding: "12px 10px",
//     fontWeight: 700,
//   },
//   td: {
//     border: "1px solid #6b7280",
//     padding: "12px 10px",
//   },
//   active: {
//     background: "#2563eb",
//     color: "#fff",
//     padding: "6px 14px",
//     borderRadius: 8,
//     fontSize: 12,
//   },
//   msg: {
//     color: "#6b7280",
//     fontSize: 14,
//   },
// };
