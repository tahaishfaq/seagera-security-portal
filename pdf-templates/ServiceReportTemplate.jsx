export function ServiceReportTemplate({ customerName, serviceDate }) {
  return (
    <div className="space-y-4 p-8 font-sans text-sm text-slate-800">
      <header className="border-b border-slate-200 pb-4">
        <h1 className="text-2xl font-bold text-slate-900">Seagera Security</h1>
        <p className="text-muted-foreground">Service report (preview)</p>
      </header>
      <section>
        <p>
          <strong>Customer:</strong> {customerName ?? "—"}
        </p>
        <p>
          <strong>Service date:</strong> {serviceDate ?? "—"}
        </p>
      </section>
      <footer className="border-t border-slate-200 pt-4 text-xs text-slate-500">
        PDF generation — later phase.
      </footer>
    </div>
  );
}
