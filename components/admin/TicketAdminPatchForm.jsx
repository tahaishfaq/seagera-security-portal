"use client";

import { Formik, Form, Field, ErrorMessage } from "formik";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { patch } from "@/lib/axios";
import {
  TICKET_PRIORITY_VALUES,
  TICKET_STATUS_VALUES,
  ticketUpdateSchema,
} from "@/validations/ticket.schema";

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

const patchFieldsSchema = ticketUpdateSchema.pick(["status", "priority", "assignedToId"]);

/**
 * @param {{
 *   ticketId: string;
 *   initialStatus: string;
 *   initialPriority: string;
 *   initialAssignedToId: string | null;
 *   assignableUsers: { id: string; name: string | null; email: string | null }[];
 * }} props
 */
export function TicketAdminPatchForm({
  ticketId,
  initialStatus,
  initialPriority,
  initialAssignedToId,
  assignableUsers,
}) {
  const router = useRouter();

  return (
    <Card className="border-border shadow-sm">
      <CardHeader>
        <CardTitle className="text-base">Update ticket</CardTitle>
        <CardDescription>Status, priority, and assignment.</CardDescription>
      </CardHeader>
      <CardContent>
        <Formik
          enableReinitialize
          initialValues={{
            status: initialStatus,
            priority: initialPriority,
            assignedToId: initialAssignedToId ?? "",
          }}
          validationSchema={patchFieldsSchema}
          onSubmit={async (values, { setSubmitting }) => {
            try {
              await patch(`/tickets/${ticketId}`, {
                status: values.status,
                priority: values.priority,
                assignedToId: values.assignedToId || null,
              });
              toast.success("Ticket updated.");
              router.refresh();
            } catch (e) {
              const msg =
                e && typeof e === "object" && "normalizedMessage" in e
                  ? String(e.normalizedMessage)
                  : "Could not update ticket.";
              toast.error(msg);
            } finally {
              setSubmitting(false);
            }
          }}
        >
          {({ isSubmitting }) => (
            <Form className="space-y-4">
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
                <Label htmlFor="ticket-assignee">Assigned to</Label>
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
              <Button type="submit" size="sm" disabled={isSubmitting}>
                {isSubmitting ? "Saving…" : "Save"}
              </Button>
            </Form>
          )}
        </Formik>
      </CardContent>
    </Card>
  );
}
