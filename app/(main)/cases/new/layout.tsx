import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "New Case",
  description: "Create a new case",
};

export default function NewCaseLayout({
  children,
  newClientSheet,
}: {
  children?: React.ReactNode;
  newClientSheet?: React.ReactNode;
}) {
  return (
    <>
      {children}
      {newClientSheet}
    </>
  );
}
