import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Applied AI Lab",
  description:
    "Interactive browser-based ML, retrieval, computer vision, model monitoring and forecasting experiments by Pranav Gujjar.",
  alternates: { canonical: "/lab" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
