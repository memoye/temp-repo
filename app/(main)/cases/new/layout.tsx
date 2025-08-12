import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "New Case",
  description: "Create a new case",
};



// {
//   children?: React.ReactNode;
//   clientSheet?: React.ReactNode;
// }
export default function NewCaseLayout({ children, clientSheet }: any) {
  return (
    <>
      {children}
      {clientSheet}
    </>
  );
} 
