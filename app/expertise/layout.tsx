import type { Metadata } from "next";
import { pageMetadata } from "../lib/siteMetadata";

export const metadata: Metadata = pageMetadata(
  "Expertise",
  "Explore Pranav Gujjar's expertise in production machine learning, Generative AI, RAG, MLOps, computer vision, NLP and analytics.",
  "/expertise",
);

export default function PageLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
