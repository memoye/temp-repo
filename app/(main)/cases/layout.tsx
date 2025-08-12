import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "Cases | Chronica",
    template: "%s | Cases | Chronica",
  },
};

export default function CasesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
