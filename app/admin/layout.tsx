import Link from "next/link";
import { logout } from "../actions";
import { authorized } from "../store";
import AdminLogin from "./login";
import AdminNav from "./nav";
import SubmitButton from "./submit-button";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!(await authorized())) return <AdminLogin />;
  return (
    <div className="admin-shell">
      <header className="admin-bar">
        <Link href="/admin" className="admin-brand">
          <img
            src="/logo.svg"
            alt="We Are Else"
            width={299}
            height={200}
            fetchPriority="high"
          />
          <span>Dashboard</span>
        </Link>
        <AdminNav />
        <div className="admin-bar-actions">
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="textlink"
          >
            View site <span aria-hidden="true">↗</span>
          </Link>
          <form action={logout}>
            <SubmitButton className="textlink" pendingLabel="Signing out…">
              Sign out
            </SubmitButton>
          </form>
        </div>
      </header>
      <main id="main" className="admin-main">
        {children}
      </main>
    </div>
  );
}
