import { WorkIndex } from "../cms-view";
import { listProjects } from "../cms";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Work",
  description:
    "Case studies from SaaS products designed, built and protected by We Are Else.",
};
export default function Work() {
  return <WorkIndex projects={listProjects()} />;
}
