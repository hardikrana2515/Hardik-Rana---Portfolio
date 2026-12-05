import type { Metadata } from "next";
import { ProjectDetailPage } from "@/components/work/ProjectDetailPage";

export const metadata: Metadata = {
  title: "Wordloom — Editorial Publishing Platform | Hardik Rana",
  description:
    "MERN editorial publishing and notes platform with JWT authorization boundaries, validated CRUD, and Cloudinary media pipelines.",
};

export default function WordloomWorkPage() {
  return <ProjectDetailPage projectId="wordloom" />;
}
