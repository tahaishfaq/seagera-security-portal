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
  BOOKING_STATUS_VALUES,
  BOOKING_TYPE_VALUES,
  bookingCreateSchema,
} from "@/validations/booking.schema";
import { formatBookingStatus, formatBookingType } from "@/lib/booking-display";

const initialValues = {
  customerId: "",
  leadId: "",
  relatedTicketId: "",
  bookingType: "MEETING",
  date: "",
  startTime: "09:00",
  endTime: "10:00",
  assignedTechnicianId: "",
  address: "",
  notes: "",
  status: "SCHEDULED",
};

/**
 * @param {{
 *   customers: { id: string; customerNumber: string; companyName: string }[];
 *   leads: { id: string; companyName: string }[];
 *   tickets: { id: string; ticketNumber: string; subject: string }[];
 *   assignableUsers: { id: string; name: string | null; email: string | null }[];
 * }} props
 */
export function NewBookingForm({ customers, leads, tickets, assignableUsers }) {
  const router = useRouter();

  return (
    <Card className="max-w-3xl border-border shadow-sm">
      <CardHeader>
        <CardTitle>New booking</CardTitle>
        <CardDescription>
          Link either a customer or a lead, set schedule details, and optionally assign a technician.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Formik
          initialValues={initialValues}
          validationSchema={bookingCreateSchema}
          onSubmit={async (values, { setSubmitting }) => {
            try {
              const payload = {
                customerId: values.customerId || null,
                leadId: values.leadId || null,
                relatedTicketId: values.relatedTicketId || null,
                bookingType: values.bookingType,
                date: values.date,
                startTime: values.startTime,
                endTime: values.endTime,
                assignedTechnicianId: values.assignedTechnicianId || null,
                address: values.address.trim(),
                notes: values.notes.trim() || null,
                status: values.status,
              };

              const res = await post("/bookings", payload);
              const booking = res.data?.data?.booking;
              if (!booking?.id) {
                toast.error("Unexpected response from server.");
                return;
              }
              toast.success("Booking created.");
              router.push("/admin/bookings");
              router.refresh();
            } catch (e) {
              const msg =
                e && typeof e === "object" && "normalizedMessage" in e
                  ? String(e.normalizedMessage)
                  : "Could not create booking.";
              toast.error(msg);
            } finally {
              setSubmitting(false);
            }
          }}
        >
          {({ isSubmitting, values, setFieldValue }) => (
            <Form className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="booking-customer">Customer (optional)</Label>
                  <Field
                    as="select"
                    id="booking-customer"
                    name="customerId"
                    onChange={(event) => {
                      setFieldValue("customerId", event.target.value);
                      if (event.target.value) setFieldValue("leadId", "");
                    }}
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
                  <Label htmlFor="booking-lead">Lead (optional)</Label>
                  <Field
                    as="select"
                    id="booking-lead"
                    name="leadId"
                    onChange={(event) => {
                      setFieldValue("leadId", event.target.value);
                      if (event.target.value) setFieldValue("customerId", "");
                    }}
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  >
                    <option value="">None</option>
                    {leads.map((lead) => (
                      <option key={lead.id} value={lead.id}>
                        {lead.companyName}
                      </option>
                    ))}
                  </Field>
                  <ErrorMessage name="leadId" component="p" className="text-sm text-destructive" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="booking-type">Booking type</Label>
                  <Field
                    as="select"
                    id="booking-type"
                    name="bookingType"
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  >
                    {BOOKING_TYPE_VALUES.map((v) => (
                      <option key={v} value={v}>
                        {formatBookingType(v)}
                      </option>
                    ))}
                  </Field>
                  <ErrorMessage name="bookingType" component="p" className="text-sm text-destructive" />
                </div>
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

                <div className="space-y-2">
                  <Label htmlFor="booking-date">Date</Label>
                  <Field as={Input} type="date" id="booking-date" name="date" />
                  <ErrorMessage name="date" component="p" className="text-sm text-destructive" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label htmlFor="booking-start">Start</Label>
                    <Field as={Input} type="time" id="booking-start" name="startTime" />
                    <ErrorMessage name="startTime" component="p" className="text-sm text-destructive" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="booking-end">End</Label>
                    <Field as={Input} type="time" id="booking-end" name="endTime" />
                    <ErrorMessage name="endTime" component="p" className="text-sm text-destructive" />
                  </div>
                </div>

                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="booking-address">Address</Label>
                  <Field as={Input} id="booking-address" name="address" />
                  <ErrorMessage name="address" component="p" className="text-sm text-destructive" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="booking-technician">Assigned technician (optional)</Label>
                  <Field
                    as="select"
                    id="booking-technician"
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
                <div className="space-y-2">
                  <Label htmlFor="booking-ticket">Related ticket (optional)</Label>
                  <Field
                    as="select"
                    id="booking-ticket"
                    name="relatedTicketId"
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  >
                    <option value="">None</option>
                    {tickets.map((ticket) => (
                      <option key={ticket.id} value={ticket.id}>
                        {ticket.ticketNumber} — {ticket.subject}
                      </option>
                    ))}
                  </Field>
                  <ErrorMessage name="relatedTicketId" component="p" className="text-sm text-destructive" />
                </div>

                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="booking-notes">Notes (optional)</Label>
                  <Field as={Textarea} id="booking-notes" name="notes" rows={4} className="resize-y" />
                  <ErrorMessage name="notes" component="p" className="text-sm text-destructive" />
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                <Button type="submit" disabled={isSubmitting || (!values.customerId && !values.leadId)}>
                  {isSubmitting ? "Creating…" : "Create booking"}
                </Button>
                <Button type="button" variant="outline" disabled={isSubmitting} onClick={() => router.back()}>
                  Cancel
                </Button>
              </div>
              {!values.customerId && !values.leadId ? (
                <p className="text-sm text-muted-foreground">Pick either a customer or lead before submitting.</p>
              ) : null}
            </Form>
          )}
        </Formik>
      </CardContent>
    </Card>
  );
}
