import { requireAdmin } from "../../../store";
import Editor from "../../editor";

export const dynamic = "force-dynamic";
export const metadata = { title: "New article" };
export default async function NewArticle() {
  await requireAdmin();
  return <Editor type="article" record={null} />;
}
