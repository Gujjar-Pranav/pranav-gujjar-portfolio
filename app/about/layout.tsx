import type { Metadata } from "next";
import { pageMetadata } from "../lib/siteMetadata";

export const metadata: Metadata = pageMetadata(
  "About",
  "Learn about Pranav Gujjar's professional AI/ML experience across healthcare, insurance and manufacturing, voluntary engineering projects, education and credentials.",
  "/about",
);

export default function PageLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
