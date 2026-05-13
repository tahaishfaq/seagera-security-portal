"use client";

import { Formik, Form, Field, ErrorMessage } from "formik";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { post } from "@/lib/axios";
import {
  TICKET_PRIORITY_VALUES,
  TICKET_SOURCE_VALUES,
  TICKET_STATUS_VALUES,
  ticketCreateSchema,
} from "@/validations/ticket.schema";

const sourceLabels = {
  PORTAL: "Portal",
  EMAIL: "Email",
  ADMIN: "Admin",
  MONITORING_CENTER: "Monitoring center",
  PATROL_COMPANY: "Patrol company",
  WEBSITE: "Website",
};

const priorityLabels = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High",
  URGENT: "Urgent",
};

const statusLabels = {
  NEW: "New",
  OPEN: "Open",
  WAITING_FOR_CUSTOMER: "Waiting for customer",
  ASSIGNED_TO_TECHNICIAN: "Assigned to technician",
  ESCALATED_TO_ADMIN: "Escalated to admin",
  RESOLVED: "Resolved",
  CLOSED: "Closed",
};

const initialValues = {
  customerId: "",
  leadId: "",
  subject: "",
  description: "",
  source: "ADMIN",
  priority: "MEDIUM",
  status: "NEW",
  assignedToId: "",
};

/**
 * @param {{
 *   customers: { id: string; customerNumber: string; companyName: string }[];
 *   leads: { id: string; companyName: string }[];
 *   assignableUsers: { id: string; name: string | null; email: string | null }[];
 * }} props
 */
export function NewTicketForm({ customers, leads, assignableUsers }) {
  const router = useRouter();

  return (
    <Card className="max-w-2xl border-border shadow-sm">
      <CardHeader>
        <CardTitle>New ticket</CardTitle>
        <CardDescription>
          Link a customer or lead if applicable. Subject and description are required.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Formik
          initialValues={initialValues}
          validationSchema={ticketCreateSchema}
          onSubmit={async (values, { setSubmitting }) => {
            try {
              const payload = {
                customerId: values.customerId || null,
                leadId: values.leadId || null,
                subject: values.subject.trim(),
                description: values.description.trim(),
                source: values.source,
                priority: values.priority,
                status: values.status,
                assignedToId: values.assignedToId || null,
              };
              const res = await post("/tickets", payload);
              const ticket = res.data?.data?.ticket;
              if (!ticket?.id) {
                toast.error("Unexpected response from server.");
                return;
              }
              toast.success("Ticket created.");
              router.push(`/admin/tickets/${ticket.id}`);
              router.refresh();
            } catch (e) {
              const msg =
                e && typeof e === "object" && "normalizedMessage" in e
                  ? String(e.normalizedMessage)
                  : "Could not create ticket.";
              toast.error(msg);
            } finally {
              setSubmitting(false);
            }
          }}
        >
          {({ isSubmitting }) => (
            <Form className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="ticket-customer">Customer (optional)</Label>
                  <Field
                    as="select"
                    id="ticket-customer"
                    name="customerId"
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  >
                    <option value="">None</option>
                    {customers.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.customerNumber} — {c.companyName}
                      </option>
                    ))}
                  </Field>
                  <ErrorMessage name="customerId" component="p" className="text-sm text-destructive" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ticket-lead">Lead (optional)</Label>
                  <Field
                    as="select"
                    id="ticket-lead"
                    name="leadId"
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  >
                    <option value="">None</option>
                    {leads.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.companyName}
                      </option>
                    ))}
                  </Field>
                  <ErrorMessage name="leadId" component="p" className="text-sm text-destructive" />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="ticket-subject">Subject</Label>
                  <Field as={Input} id="ticket-subject" name="subject" />
                  <ErrorMessage name="subject" component="p" className="text-sm text-destructive" />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="ticket-description">Description</Label>
                  <Field as={Textarea} id="ticket-description" name="description" rows={6} className="resize-y" />
                  <ErrorMessage name="description" component="p" className="text-sm text-destructive" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ticket-source">Source</Label>
                  <Field
                    as="select"
                    id="ticket-source"
                    name="source"
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  >
                    {TICKET_SOURCE_VALUES.map((v) => (
                      <option key={v} value={v}>
                        {sourceLabels[v] ?? v}
                      </option>
                    ))}
                  </Field>
                  <ErrorMessage name="source" component="p" className="text-sm text-destructive" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ticket-priority">Priority</Label>
                  <Field
                    as="select"
                    id="ticket-priority"
                    name="priority"
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  >
                    {TICKET_PRIORITY_VALUES.map((v) => (
                      <option key={v} value={v}>
                        {priorityLabels[v] ?? v}
                      </option>
                    ))}
                  </Field>
                  <ErrorMessage name="priority" component="p" className="text-sm text-destructive" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ticket-status">Status</Label>
                  <Field
                    as="select"
                    id="ticket-status"
                    name="status"
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  >
                    {TICKET_STATUS_VALUES.map((v) => (
                      <option key={v} value={v}>
                        {statusLabels[v] ?? v}
                      </option>
                    ))}
                  </Field>
                  <ErrorMessage name="status" component="p" className="text-sm text-destructive" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ticket-assignee">Assigned to (optional)</Label>
                  <Field
                    as="select"
                    id="ticket-assignee"
                    name="assignedToId"
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  >
                    <option value="">Unassigned</option>
                    {assignableUsers.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name ?? u.email ?? u.id}
                      </option>
                    ))}
                  </Field>
                  <ErrorMessage name="assignedToId" component="p" className="text-sm text-destructive" />
                </div>
              </div>
              <div className="flex flex-wrap gap-2 pt-2">
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Creating…" : "Create ticket"}
                </Button>
                <Button type="button" variant="outline" disabled={isSubmitting} onClick={() => router.back()}>
                  Cancel
                </Button>
              </div>
            </Form>
          )}
        </Formik>
      </CardContent>
    </Card>
  );
}
