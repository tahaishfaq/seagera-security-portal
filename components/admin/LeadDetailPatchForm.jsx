"use client";

import { Formik, Form, Field, ErrorMessage } from "formik";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { patch } from "@/lib/axios";
import { LEAD_STATUS_VALUES, leadQuickUpdateSchema } from "@/validations/lead.schema";

const statusLabels = {
  NEW: "New",
  CONTACTED: "Contacted",
  INTERESTED: "Interested",
  MEETING_BOOKED: "Meeting booked",
  OFFER_SENT: "Offer sent",
  WON: "Won",
  LOST: "Lost",
  DO_NOT_CONTACT: "Do not contact",
};

/**
 * @param {{ leadId: string; initialStatus: string; initialNote: string | null; initialFollowUpDate: string }} props
 */
export function LeadDetailPatchForm({ leadId, initialStatus, initialNote, initialFollowUpDate }) {
  const router = useRouter();

  return (
    <Card className="border-border shadow-sm">
      <CardHeader>
        <CardTitle className="text-base">Update pipeline</CardTitle>
        <CardDescription>Status, follow-up, and internal note.</CardDescription>
      </CardHeader>
      <CardContent>
        <Formik
          enableReinitialize
          initialValues={{
            status: initialStatus,
            note: initialNote ?? "",
            followUpDate: initialFollowUpDate,
          }}
          validationSchema={leadQuickUpdateSchema}
          onSubmit={async (values, { setSubmitting }) => {
            try {
              const payload = {
                status: values.status,
                note: values.note?.trim() ? values.note.trim() : null,
                followUpDate: values.followUpDate
                  ? new Date(`${values.followUpDate}T12:00:00`).toISOString()
                  : null,
              };
              await patch(`/leads/${leadId}`, payload);
              toast.success("Lead updated.");
              router.refresh();
            } catch (e) {
              const msg =
                e && typeof e === "object" && "normalizedMessage" in e
                  ? String(e.normalizedMessage)
                  : "Could not update lead.";
              toast.error(msg);
            } finally {
              setSubmitting(false);
            }
          }}
        >
          {({ isSubmitting }) => (
            <Form className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="lead-status">Status</Label>
                <Field
                  as="select"
                  id="lead-status"
                  name="status"
                  className="flex h-9 w-full max-w-md rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                >
                  {LEAD_STATUS_VALUES.map((v) => (
                    <option key={v} value={v}>
                      {statusLabels[v] ?? v}
                    </option>
                  ))}
                </Field>
                <ErrorMessage name="status" component="p" className="text-sm text-destructive" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lead-followUp">Follow-up date</Label>
                <Field as={Input} id="lead-followUp" name="followUpDate" type="date" className="max-w-xs" />
                <ErrorMessage name="followUpDate" component="p" className="text-sm text-destructive" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lead-note">Note</Label>
                <Field as={Textarea} id="lead-note" name="note" rows={4} className="resize-y" />
                <ErrorMessage name="note" component="p" className="text-sm text-destructive" />
              </div>
              <Button type="submit" size="sm" disabled={isSubmitting}>
                {isSubmitting ? "Saving…" : "Save changes"}
              </Button>
            </Form>
          )}
        </Formik>
      </CardContent>
    </Card>
  );
}
