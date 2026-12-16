import { requireAdmin } from "../../../store";
import Editor from "../../editor";

export const dynamic = "force-dynamic";
export const metadata = { title: "New project" };
export default async function NewProject() {
  await requireAdmin();
  return <Editor type="project" record={null} />;
}
