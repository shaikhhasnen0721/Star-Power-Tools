import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/contexts";
import Skeleton from "../components/ui/Skeleton";

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, authLoading } = useAuth();
  const location = useLocation();

  if (authLoading) {
    return (
      <div className="container" style={{ paddingBlock: 48 }}>
        <Skeleton height={36} width="240px" />
        <div style={{ marginTop: 16 }}>
          <Skeleton height={180} />
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}
