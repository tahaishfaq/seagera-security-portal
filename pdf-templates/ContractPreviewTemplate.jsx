export function ContractPreviewTemplate({ title }) {
  return (
    <div className="space-y-4 p-8 font-sans text-sm text-slate-800">
      <h1 className="text-xl font-semibold">{title ?? "Contract"}</h1>
      <p className="text-muted-foreground">Contract HTML preview placeholder.</p>
    </div>
  );
}
