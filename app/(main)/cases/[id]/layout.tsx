export default function CaseDetailsLayout({
  children,
  caseDetailsModal,
}: {
  children: React.ReactNode;
  caseDetailsModal: React.ReactNode;
}) {
  return (
    <>
      {children}
      {caseDetailsModal}
    </>
  );
}
