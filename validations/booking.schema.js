import * as yup from "yup";

export const bookingCreateSchema = yup.object({
  customerId: yup.string().nullable(),
  leadId: yup.string().nullable(),
  bookingType: yup.string().required(),
  date: yup.date().required(),
  startTime: yup.string().required(),
  endTime: yup.string().required(),
  assignedTechnicianId: yup.string().nullable(),
  address: yup.string().required(),
  notes: yup.string().nullable(),
  status: yup.string().required(),
  relatedTicketId: yup.string().nullable(),
});
