export function bookingConfirmationEmail({ customerName, date }) {
  return {
    subject: `Bokningsbekräftelse — ${customerName ?? "Kund"}`,
    text: `Hej,\n\nDetta är en platshållare för bokningsbekräftelse.\nDatum: ${date ?? "TBD"}\n\n— Seagera Security`,
  };
}
