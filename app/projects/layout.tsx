import type { Metadata } from "next";
import { pageMetadata } from "../lib/siteMetadata";

export const metadata: Metadata = pageMetadata(
  "Projects",
  "Explore enterprise AI case studies, RAG, healthcare analytics, insurance fraud detection, independent ML projects and academic research.",
  "/projects",
);

export default function PageLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
