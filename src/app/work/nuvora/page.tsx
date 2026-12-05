import type { Metadata } from "next";
import { ProjectDetailPage } from "@/components/work/ProjectDetailPage";

export const metadata: Metadata = {
  title: "Nuvora — AI Knowledge Workspace | Hardik Rana",
  description:
    "Full-stack AI workspace built with React, Redux Toolkit, FastAPI, MongoDB, Redis, and Groq LLM.",
};

export default function NuvoraWorkPage() {
  return <ProjectDetailPage projectId="nuvora" />;
}
