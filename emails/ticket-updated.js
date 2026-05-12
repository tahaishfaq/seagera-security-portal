export function ticketUpdatedEmail({ ticketNumber }) {
  return {
    subject: `Uppdatering — ärende ${ticketNumber ?? ""}`,
    text: `Hej,\n\nDitt ärende har uppdaterats.\n\n— Seagera Security`,
  };
}
