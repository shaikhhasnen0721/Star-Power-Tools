import { Link } from "react-router-dom";
import EmptyState from "../../components/ui/EmptyState";

export default function NotFound() {
  return (
    <section className="section-pad">
      <div className="container" style={{ maxWidth: 600 }}>
        <EmptyState
          title="404 — Page Not Found"
          description="The page you are looking for does not exist or has been moved."
          action={
            <Link to="/" className="btn btn--primary">
              Back to Home
            </Link>
          }
        />
      </div>
    </section>
  );
}
