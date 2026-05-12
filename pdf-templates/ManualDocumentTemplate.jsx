export function ManualDocumentTemplate({ title }) {
  return (
    <div className="space-y-2 p-8 font-sans text-sm text-slate-800">
      <h1 className="text-lg font-semibold">{title ?? "Document"}</h1>
      <p className="text-muted-foreground">Manual PDF template placeholder.</p>
    </div>
  );
}
