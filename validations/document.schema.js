import * as yup from "yup";

export const documentCreateSchema = yup.object({
  customerId: yup.string().nullable(),
  title: yup.string().required(),
  type: yup.string().required(),
  visibility: yup.string().required(),
  fileUrl: yup.string().url().nullable(),
  relatedTicketId: yup.string().nullable(),
  relatedBookingId: yup.string().nullable(),
  relatedServiceReportId: yup.string().nullable(),
});
