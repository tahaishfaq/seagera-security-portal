export function ticketCreatedEmail({ ticketNumber, subject }) {
  return {
    subject: `Ärende ${ticketNumber ?? ""} skapat`,
    text: `Hej,\n\nDitt ärende har registrerats: ${subject ?? ""}\n\n— Seagera Security`,
  };
}
