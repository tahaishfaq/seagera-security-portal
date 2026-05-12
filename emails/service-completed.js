export function serviceCompletedEmail({ reportNumber }) {
  return {
    subject: `Service genomförd — ${reportNumber ?? ""}`,
    text: `Hej,\n\nEr service är dokumenterad (platshållare).\n\n— Seagera Security`,
  };
}
