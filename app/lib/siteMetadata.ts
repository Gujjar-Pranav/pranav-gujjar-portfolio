import type { Metadata } from "next";

const configuredUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  "https://pranav-gujjar-portfolio.vercel.app";

export const SITE_URL = configuredUrl.replace(/\/$/, "");

export const SITE_NAME = "Pranav Gujjar";

export const SITE_DESCRIPTION =
  "Explore Pranav Gujjar's AI engineering portfolio: production machine learning, Generative AI, RAG, MLOps, computer vision, and enterprise analytics across healthcare, insurance and manufacturing.";

export function pageMetadata(
  title: string,
  description: string,
  pathname: string,
): Metadata {
  return {
    title,
    description,
    alternates: {
      canonical: pathname,
    },
    openGraph: {
      title,
      description,
      url: pathname,
      siteName: SITE_NAME,
      type: "website",
    },
    twitter: {
      card: "summary",
      title,
      description,
    },
  };
}
