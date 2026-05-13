"use client";

import { Formik, Form, Field, ErrorMessage } from "formik";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ROLES } from "@/constants/roles";
import { patch } from "@/lib/axios";
import { formatBookingStatus } from "@/lib/booking-display";
import { BOOKING_STATUS_VALUES, bookingUpdateSchema } from "@/validations/booking.schema";

const adminPatchSchema = bookingUpdateSchema.pick(["status", "notes", "assignedTechnicianId"]);
const technicianPatchSchema = bookingUpdateSchema.pick(["status", "notes"]);

/**
 * @param {{
 *   bookingId: string;
 *   role: string;
 *   initialStatus: string;
 *   initialNotes: string | null;
 *   initialAssignedTechnicianId: string | null;
 *   assignableUsers?: { id: string; name: string | null; email: string | null }[];
 * }} props
 */
export function BookingPatchForm({
  bookingId,
  role,
  initialStatus,
  initialNotes,
  initialAssignedTechnicianId,
  assignableUsers = [],
}) {
  const router = useRouter();
  const isAdmin = role === ROLES.ADMIN;

  return (
    <Card className="border-border shadow-sm">
      <CardHeader>
        <CardTitle className="text-base">Update booking</CardTitle>
        <CardDescription>
          {isAdmin ? "Status, notes, and assignment." : "Status and notes."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Formik
          enableReinitialize
          initialValues={{
            status: initialStatus,
            notes: initialNotes ?? "",
            assignedTechnicianId: initialAssignedTechnicianId ?? "",
          }}
          validationSchema={isAdmin ? adminPatchSchema : technicianPatchSchema}
          onSubmit={async (values, { setSubmitting }) => {
            try {
              /** @type {{status: string; notes: string | null; assignedTechnicianId?: string | null}} */
              const payload = {
                status: values.status,
                notes: values.notes.trim() || null,
              };
              if (isAdmin) {
                payload.assignedTechnicianId = values.assignedTechnicianId || null;
              }
              await patch(`/bookings/${bookingId}`, payload);
              toast.success("Booking updated.");
              router.refresh();
            } catch (e) {
              const msg =
                e && typeof e === "object" && "normalizedMessage" in e
                  ? String(e.normalizedMessage)
                  : "Could not update booking.";
              toast.error(msg);
            } finally {
              setSubmitting(false);
            }
          }}
        >
          {({ isSubmitting }) => (
            <Form className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="booking-status">Status</Label>
                <Field
                  as="select"
                  id="booking-status"
                  name="status"
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                >
                  {BOOKING_STATUS_VALUES.map((v) => (
                    <option key={v} value={v}>
                      {formatBookingStatus(v)}
                    </option>
                  ))}
                </Field>
                <ErrorMessage name="status" component="p" className="text-sm text-destructive" />
              </div>

              {isAdmin ? (
                <div className="space-y-2">
                  <Label htmlFor="booking-assignee">Assigned technician</Label>
                  <Field
                    as="select"
                    id="booking-assignee"
                    name="assignedTechnicianId"
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  >
                    <option value="">Unassigned</option>
                    {assignableUsers.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name ?? u.email ?? u.id}
                      </option>
                    ))}
                  </Field>
                  <ErrorMessage name="assignedTechnicianId" component="p" className="text-sm text-destructive" />
                </div>
              ) : null}

              <div className="space-y-2">
                <Label htmlFor="booking-notes">Notes</Label>
                <Field as={Textarea} id="booking-notes" name="notes" rows={5} className="resize-y" />
                <ErrorMessage name="notes" component="p" className="text-sm text-destructive" />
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
