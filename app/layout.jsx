import { Inter } from "next/font/google";
import { AuthSessionProvider } from "@/components/providers/AuthSessionProvider";
import { auth } from "@/lib/auth";
import { normalizeLocale } from "@/lib/i18n";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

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
    <html
      suppressHydrationWarning
      lang={lang}
      className={`${inter.variable} h-full antialiased`}
    >
      <body suppressHydrationWarning className="min-h-full flex flex-col font-sans">
        <AuthSessionProvider>{children}</AuthSessionProvider>
      </body>
    </html>
  );
}
