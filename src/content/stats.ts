export const stats = {
  years: { value: 12, suffix: "+", label: "Years of experience" },
  customers: { value: 500, suffix: "+", label: "Customers worldwide" },
  companies: { value: 200, suffix: "+", label: "Trusted companies" },
} satisfies Record<string, { value: number; suffix: string; label: string }>;
