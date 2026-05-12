import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

const pageTemplate = (title, segment) => `export const metadata = {
  title: "${title} | Seagera Security",
};

export default function Page() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold tracking-tight text-foreground">${title}</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Placeholder — ${segment} module (see PROJECT-CONTEXT.md).
      </p>
    </div>
  );
}
`;

const routes = [
  ["app/(auth)/login", "Login", "auth"],
  ["app/(auth)/register", "Register", "auth"],
  ["app/(auth)/forgot-password", "Forgot password", "auth"],
  ["app/(admin)/admin/dashboard", "Admin dashboard", "admin"],
  ["app/(admin)/admin/customers", "Customers", "admin"],
  ["app/(admin)/admin/customers/new", "New customer", "admin"],
  ["app/(admin)/admin/customers/[id]", "Customer detail", "admin"],
  ["app/(admin)/admin/leads", "Leads", "admin"],
  ["app/(admin)/admin/leads/new", "New lead", "admin"],
  ["app/(admin)/admin/tickets", "Tickets", "admin"],
  ["app/(admin)/admin/tickets/[id]", "Ticket detail", "admin"],
  ["app/(admin)/admin/bookings", "Bookings", "admin"],
  ["app/(admin)/admin/bookings/new", "New booking", "admin"],
  ["app/(admin)/admin/service-reports", "Service reports", "admin"],
  ["app/(admin)/admin/service-reports/new", "New service report", "admin"],
  ["app/(admin)/admin/documents", "Documents", "admin"],
  ["app/(admin)/admin/inbox", "Inbox", "admin"],
  ["app/(admin)/admin/contracts", "Contracts", "admin"],
  ["app/(admin)/admin/settings", "Settings", "admin"],
  ["app/(technician)/technician/dashboard", "Technician dashboard", "technician"],
  ["app/(technician)/technician/bookings", "My bookings", "technician"],
  ["app/(technician)/technician/tickets", "My tickets", "technician"],
  ["app/(technician)/technician/service-reports", "Service reports", "technician"],
  ["app/(portal)/portal/dashboard", "Översikt", "portal"],
  ["app/(portal)/portal/tickets", "Mina ärenden", "portal"],
  ["app/(portal)/portal/tickets/new", "Nytt ärende", "portal"],
  ["app/(portal)/portal/tickets/[id]", "Ärende", "portal"],
  ["app/(portal)/portal/bookings", "Bokade besök", "portal"],
  ["app/(portal)/portal/service-history", "Servicehistorik", "portal"],
  ["app/(portal)/portal/documents", "Dokument", "portal"],
];

const err = `import { errorResponse } from "@/lib/api-response";

export async function GET() {
  return errorResponse("Not implemented yet", 501, "NOT_IMPLEMENTED");
}

export async function POST() {
  return errorResponse("Not implemented yet", 501, "NOT_IMPLEMENTED");
}

export async function PATCH() {
  return errorResponse("Not implemented yet", 501, "NOT_IMPLEMENTED");
}

export async function DELETE() {
  return errorResponse("Not implemented yet", 501, "NOT_IMPLEMENTED");
}
`;

const byId = `import { errorResponse } from "@/lib/api-response";

export async function GET() {
  return errorResponse("Not implemented yet", 501, "NOT_IMPLEMENTED");
}

export async function PATCH() {
  return errorResponse("Not implemented yet", 501, "NOT_IMPLEMENTED");
}

export async function DELETE() {
  return errorResponse("Not implemented yet", 501, "NOT_IMPLEMENTED");
}
`;

const replies = `import { errorResponse } from "@/lib/api-response";

export async function POST() {
  return errorResponse("Not implemented yet", 501, "NOT_IMPLEMENTED");
}
`;

const nextAuth = `import { handlers } from "@/lib/auth";

export const { GET, POST } = handlers;
`;

const apiRoutes = [
  { dir: "app/api/auth/[...nextauth]", content: nextAuth },
  { dir: "app/api/customers", content: err },
  { dir: "app/api/customers/[id]", content: byId },
  { dir: "app/api/leads", content: err },
  { dir: "app/api/leads/[id]", content: byId },
  { dir: "app/api/tickets", content: err },
  { dir: "app/api/tickets/[id]", content: byId },
  { dir: "app/api/tickets/[id]/replies", content: replies },
  { dir: "app/api/bookings", content: err },
  { dir: "app/api/bookings/[id]", content: byId },
  { dir: "app/api/service-reports", content: err },
  { dir: "app/api/service-reports/[id]", content: byId },
  { dir: "app/api/documents", content: err },
  { dir: "app/api/documents/[id]", content: byId },
  { dir: "app/api/inbox", content: err },
  { dir: "app/api/contracts", content: err },
  { dir: "app/api/users", content: err },
];

async function main() {
  for (const [dir, title, segment] of routes) {
    const full = path.join(root, dir);
    await mkdir(full, { recursive: true });
    await writeFile(path.join(full, "page.jsx"), pageTemplate(title, segment));
  }

  for (const { dir, content } of apiRoutes) {
    const full = path.join(root, dir);
    await mkdir(full, { recursive: true });
    await writeFile(path.join(full, "route.js"), content);
  }
}

main().catch(console.error);
