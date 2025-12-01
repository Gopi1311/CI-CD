import { Navigate } from "react-router-dom";

interface ProtectedRouteProps {
  userRole: string;
  allowed: string[];
  element: React.ReactElement;
}
const ProtectedRoute = ({
  userRole,
  allowed,
  element,
}: ProtectedRouteProps) => {
  if (!userRole) {
    return <Navigate to="/login" replace />;
  }
  if (!allowed.includes(userRole)) {
    return <Navigate to="/unauthorized" replace />;
  }
  return element;
};

export default ProtectedRoute;
