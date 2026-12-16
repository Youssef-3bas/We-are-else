import Link from "next/link";
import { Arrow, Spark } from "./art";
import { Header } from "./motion";
import { Footer } from "./site";

export const metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

export default function Missing() {
  return (
    <>
      <Header fr={false} />
      <main id="main" className="inner notfound">
        <Spark className="illustration" />
        <span className="eyebrow">404</span>
        <h1>Wrong somewhere.</h1>
        <p>
          This page has moved, or never existed. The good stuff is still back
          home.
        </p>
        <Link className="btn lime" href="/">
          Back home <Arrow />
        </Link>
      </main>
      <Footer fr={false} langHref="/fr" />
    </>
  );
}
