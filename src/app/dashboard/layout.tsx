export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="p-4 md:p-8 lg:p-12 overflow-y-auto">
      <div className="max-w-6xl mx-auto">
        {children}
      </div>
    </div>
  );
}
