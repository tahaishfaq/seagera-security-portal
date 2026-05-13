import Link from "next/link";
import { format } from "date-fns";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { TicketAdminPatchForm } from "@/components/admin/TicketAdminPatchForm";
import { TicketInternalNoteForm } from "@/components/admin/TicketInternalNoteForm";
import { TicketPriorityBadge } from "@/components/admin/TicketPriorityBadge";
import { TicketReplyForm } from "@/components/admin/TicketReplyForm";
import { TicketStatusBadge } from "@/components/admin/TicketStatusBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ROLES } from "@/constants/roles";
import { getAdminTicketById, listAssignableStaffForTickets } from "@/lib/data/tickets";
import {
  formatReplyAs,
  formatReplyVisibility,
  formatTicketSource,
} from "@/lib/ticket-display";
import { prisma } from "@/lib/prisma";

/**
 * @param {{ params: Promise<{ id: string }> }} props
 */
export async function generateMetadata(props) {
  const { id } = await props.params;
  const row = await prisma.ticket.findUnique({
    where: { id },
    select: { ticketNumber: true, subject: true },
  });
  return {
    title: row ? `${row.ticketNumber} · ${row.subject} | Seagera Security` : "Ticket | Seagera Security",
  };
}

/**
 * @param {{ params: Promise<{ id: string }> }} props
 */
export default async function Page(props) {
  const session = await auth();
  if (session?.user?.role !== ROLES.ADMIN) {
    redirect("/login");
  }

  const { id } = await props.params;
  const [ticket, assignableUsers] = await Promise.all([
    getAdminTicketById(id),
    listAssignableStaffForTickets(),
  ]);
  if (!ticket) {
    notFound();
  }

  const fmtDateTime = (d) => (d ? format(new Date(d), "yyyy-MM-dd HH:mm") : "—");
  const authorLabel = (u) => u?.name ?? u?.email ?? u?.id ?? "Unknown";

  return (
    <div className="p-6">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="font-mono text-sm text-muted-foreground">{ticket.ticketNumber}</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground">{ticket.subject}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <TicketStatusBadge status={ticket.status} />
            <TicketPriorityBadge priority={ticket.priority} />
            <Badge variant="outline">{formatTicketSource(ticket.source)}</Badge>
          </div>
        </div>
        <Button variant="outline" asChild>
          <Link href="/admin/tickets">Back to list</Link>
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Description</CardTitle>
              <CardDescription>Original request</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">{ticket.description}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Replies</CardTitle>
              <CardDescription>Thread visible to staff; public vs internal is labeled per message.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {ticket.replies.length === 0 ? (
                <p className="text-sm text-muted-foreground">No replies yet.</p>
              ) : (
                ticket.replies.map((reply) => (
                  <div key={reply.id} className="rounded-lg border border-border bg-muted/30 p-4">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      <span className="font-medium text-foreground">{authorLabel(reply.author)}</span>
                      <span className="tabular-nums">{fmtDateTime(reply.createdAt)}</span>
                      <Badge variant={reply.visibility === "INTERNAL" ? "secondary" : "outline"} className="text-[0.65rem]">
                        {formatReplyVisibility(reply.visibility)}
                      </Badge>
                      <Badge variant="outline" className="text-[0.65rem]">
                        {formatReplyAs(reply.replyAs)}
                      </Badge>
                    </div>
                    <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed">{reply.body}</p>
                  </div>
                ))
              )}
              <TicketReplyForm ticketId={ticket.id} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Internal notes</CardTitle>
              <CardDescription>Not shown to customers</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {ticket.internalNotes.length === 0 ? (
                <p className="text-sm text-muted-foreground">No internal notes.</p>
              ) : (
                ticket.internalNotes.map((n) => (
                  <div key={n.id} className="rounded-lg border border-border border-dashed bg-card p-4">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      <span className="font-medium text-foreground">{authorLabel(n.author)}</span>
                      <span className="tabular-nums">{fmtDateTime(n.createdAt)}</span>
                    </div>
                    <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">{n.note}</p>
                  </div>
                ))
              )}
              <TicketInternalNoteForm ticketId={ticket.id} />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Context</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              {ticket.customer ? (
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Customer</p>
                  <Link
                    href={`/admin/customers/${ticket.customer.id}`}
                    className="mt-1 block font-medium text-foreground underline-offset-4 hover:underline"
                  >
                    {ticket.customer.companyName}
                  </Link>
                  <p className="mt-1 font-mono text-xs text-muted-foreground">{ticket.customer.customerNumber}</p>
                  <p className="mt-1 text-muted-foreground">{ticket.customer.email}</p>
                </div>
              ) : null}
              {ticket.lead ? (
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Lead</p>
                  <Link
                    href={`/admin/leads/${ticket.lead.id}`}
                    className="mt-1 block font-medium text-foreground underline-offset-4 hover:underline"
                  >
                    {ticket.lead.companyName}
                  </Link>
                  <p className="mt-1 text-muted-foreground">{ticket.lead.email}</p>
                </div>
              ) : null}
              {!ticket.customer && !ticket.lead ? (
                <p className="text-muted-foreground">No customer or lead linked.</p>
              ) : null}
              <Separator />
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Assigned to</p>
                <p className="mt-1">{ticket.assignedTo ? authorLabel(ticket.assignedTo) : "Unassigned"}</p>
              </div>
              {ticket.createdBy ? (
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Created by</p>
                  <p className="mt-1">{authorLabel(ticket.createdBy)}</p>
                </div>
              ) : null}
              <Separator />
              <div className="space-y-2 tabular-nums text-muted-foreground">
                <div className="flex justify-between gap-4">
                  <span>Created</span>
                  <span>{fmtDateTime(ticket.createdAt)}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span>Updated</span>
                  <span>{fmtDateTime(ticket.updatedAt)}</span>
                </div>
                {ticket.closedAt ? (
                  <div className="flex justify-between gap-4">
                    <span>Closed</span>
                    <span>{fmtDateTime(ticket.closedAt)}</span>
                  </div>
                ) : null}
              </div>
            </CardContent>
          </Card>

          <TicketAdminPatchForm
            ticketId={ticket.id}
            initialStatus={ticket.status}
            initialPriority={ticket.priority}
            initialAssignedToId={ticket.assignedToId}
            assignableUsers={assignableUsers}
          />

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Activity counts</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between border-b border-border pb-2">
                <span className="text-muted-foreground">Documents</span>
                <span className="font-medium tabular-nums">{ticket._count.documents}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Bookings</span>
                <span className="font-medium tabular-nums">{ticket._count.bookings}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
