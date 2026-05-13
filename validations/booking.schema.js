import * as yup from "yup";

export const BOOKING_TYPE_VALUES = [
  "NEW_CUSTOMER_PRESENTATION",
  "INSTALLATION",
  "SERVICE_VISIT",
  "MAINTENANCE",
  "MEETING",
  "EMERGENCY_VISIT",
  "FOLLOW_UP",
];

export const BOOKING_STATUS_VALUES = [
  "SCHEDULED",
  "CONFIRMED",
  "COMPLETED",
  "CANCELLED",
  "NO_SHOW",
];

const idOrEmpty = () =>
  yup
    .string()
    .nullable()
    .transform((v) => (v === "" ? null : v));

export const bookingCreateSchema = yup.object({
  customerId: idOrEmpty().optional(),
  leadId: idOrEmpty().optional(),
  bookingType: yup.string().oneOf(BOOKING_TYPE_VALUES).required(),
  date: yup.date().required(),
  startTime: yup.string().trim().min(1, "Required").required(),
  endTime: yup.string().trim().min(1, "Required").required(),
  assignedTechnicianId: idOrEmpty().optional(),
  address: yup.string().trim().min(1, "Required").required(),
  notes: yup.string().nullable(),
  status: yup.string().oneOf(BOOKING_STATUS_VALUES).default("SCHEDULED"),
  relatedTicketId: idOrEmpty().optional(),
});

export const bookingUpdateSchema = yup
  .object({
    customerId: idOrEmpty().optional(),
    leadId: idOrEmpty().optional(),
    bookingType: yup.string().oneOf(BOOKING_TYPE_VALUES).optional(),
    date: yup.date().optional(),
    startTime: yup.string().trim().min(1).optional(),
    endTime: yup.string().trim().min(1).optional(),
    assignedTechnicianId: idOrEmpty().optional(),
    address: yup.string().trim().min(1).optional(),
    notes: yup.string().nullable().optional(),
    status: yup.string().oneOf(BOOKING_STATUS_VALUES).optional(),
    relatedTicketId: idOrEmpty().optional(),
  })
  .noUnknown(true);
