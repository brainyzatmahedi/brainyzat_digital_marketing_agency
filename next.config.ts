import type { NextConfig } from "next";
import createBundleAnalyzer from "@next/bundle-analyzer";

const config: NextConfig = {
  redirects() {
    return [
      {
        source: "/privacy-policy",
        destination: "https://brainyzat.com/privacy-policy/",
        permanent: false,
      },
      {
        source: "/terms-and-condition",
        destination: "https://brainyzat.com/terms-and-condition/",
        permanent: false,
      },
    ];
  },
};

export default createBundleAnalyzer({
  enabled: process.env.ANALYZE === "true",
  analyzerMode: "json",
  openAnalyzer: false,
})(config);
