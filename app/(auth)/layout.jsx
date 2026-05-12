export default function AuthLayout({ children }) {
  return (
    <div className="grid min-h-screen bg-background md:grid-cols-2">
      <div className="relative hidden overflow-hidden border-r border-border bg-gradient-to-br from-primary via-primary to-slate-800 p-10 text-primary-foreground md:flex md:flex-col md:justify-between">
        <div>
          <p className="text-xl font-semibold tracking-tight">Seagera Security</p>
          <p className="mt-3 max-w-sm text-sm text-primary-foreground/85">
            Central platform for security service operations
          </p>
        </div>
        <p className="text-xs text-primary-foreground/60">
          Swedish alarm and security operations
        </p>
      </div>
      <div className="flex items-center justify-center p-6">{children}</div>
    </div>
  );
}
