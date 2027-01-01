import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "AI Insights",
  description:
    "Practical AI engineering principles and technical decision-making by Pranav Gujjar.",
  alternates: { canonical: "/insights" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
