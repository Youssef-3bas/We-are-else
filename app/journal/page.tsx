import { JournalIndex } from "../cms-view";
import { listArticles } from "../cms";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Journal",
  description:
    "Practical notes on SaaS product design, software engineering and digital protection from We Are Else.",
};
export default function Journal() {
  return <JournalIndex articles={listArticles()} />;
}
