import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

// ===== ADMIN =====
import Login from "./pages/admin/Login";
import AdminLayout from "./pages/admin/AdminLayout";
import Dashboard from "./pages/admin/Dashboard";
import Employees from "./pages/admin/Employees";
import Attendance from "./pages/admin/Attendance";
import Leaves from "./pages/admin/Leaves"; // ✅ admin leaves page

// ===== EMPLOYEE =====
import EmployeeDashboard from "./pages/employee/EmployeeDashboard";
import EmployeeLeave from "./pages/employee/EmployeeLeave";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* ================= LOGIN ================= */}
        <Route path="/" element={<Login />} />

        {/* ================= ADMIN ROUTES ================= */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="employees" element={<Employees />} />
          <Route path="attendance" element={<Attendance />} />
          <Route path="leaves" element={<Leaves />} />
        </Route>

        {/* ================= EMPLOYEE ROUTES ================= */}
        {/* Redirect /employee → /employee/dashboard */}
        <Route
          path="/employee"
          element={<Navigate to="/employee/dashboard" />}
        />

        <Route
          path="/employee/dashboard"
          element={<EmployeeDashboard />}
        />

        <Route
          path="/employee/leave"
          element={<EmployeeLeave />}
        />

      </Routes>
    </BrowserRouter>
  );
}
