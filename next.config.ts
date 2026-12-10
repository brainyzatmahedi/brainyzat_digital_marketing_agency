import type { NextConfig } from "next";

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

export default config;
