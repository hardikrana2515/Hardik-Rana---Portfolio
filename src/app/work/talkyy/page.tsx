import type { Metadata } from "next";
import { ProjectDetailPage } from "@/components/work/ProjectDetailPage";

export const metadata: Metadata = {
  title: "Talkyy — Real-Time Video & Messaging | Hardik Rana",
  description:
    "MERN real-time communication platform powered by Socket.IO, WebRTC, Cloudinary, TOTP 2FA, and AES-256 + HMAC-SHA256.",
};

export default function TalkyyWorkPage() {
  return <ProjectDetailPage projectId="talkyy" />;
}
