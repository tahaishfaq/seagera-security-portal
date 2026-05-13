import { AuthSessionProvider } from "@/components/providers/AuthSessionProvider";
import { auth } from "@/lib/auth";
import { normalizeLocale } from "@/lib/i18n";
import "./globals.css";

const GOOGLE_SANS_STYLESHEET =
  "https://fonts.googleapis.com/css2?family=Google+Sans:wght@400;500;600;700&display=swap";

export const metadata = {
  title: {
    default: "Seagera Security Portal",
    template: "%s | Seagera Security",
  },
  description: "Operations platform for Seagera Security",
};

export default async function RootLayout({ children }) {
  const session = await auth();
  const lang = normalizeLocale(session?.user?.locale);

  return (
    <html suppressHydrationWarning lang={lang} className="h-full antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href={GOOGLE_SANS_STYLESHEET} rel="stylesheet" />
      </head>
      <body suppressHydrationWarning className="min-h-full flex flex-col font-sans">
        <AuthSessionProvider>{children}</AuthSessionProvider>
      </body>
    </html>
  );
}
