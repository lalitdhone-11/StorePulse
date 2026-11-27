import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import { homePathFor, useAuth } from "./context/AuthContext.jsx";
import ChangePassword from "./pages/ChangePassword.jsx";
import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";
import AdminDashboard from "./pages/admin/Dashboard.jsx";
import AdminStores from "./pages/admin/Stores.jsx";
import AdminUsers from "./pages/admin/Users.jsx";
import OwnerDashboard from "./pages/owner/Dashboard.jsx";
import UserStores from "./pages/user/Stores.jsx";

function HomeRedirect() {
  const { user, loading } = useAuth();
  if (loading) return <p className="page-status">Loading your session...</p>;
  return <Navigate to={user ? homePathFor(user.role) : "/login"} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/" element={<HomeRedirect />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/change-password" element={<ChangePassword />} />

          <Route element={<ProtectedRoute roles={["ADMIN"]} />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/users" element={<AdminUsers />} />
            <Route path="/admin/stores" element={<AdminStores />} />
          </Route>

          <Route element={<ProtectedRoute roles={["USER"]} />}>
            <Route path="/stores" element={<UserStores />} />
          </Route>

          <Route element={<ProtectedRoute roles={["OWNER"]} />}>
            <Route path="/owner" element={<OwnerDashboard />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
