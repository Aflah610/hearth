import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Nunito } from "next/font/google";
import "./globals.css";
import { PiProvider } from "@/components/PiProvider";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

const nunito = Nunito({ variable: "--font-nunito", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Hearth: mental wellness for verified humans", template: "%s · Hearth" },
  description:
    "Free mental health screening, licensed psychologists, trained peer listeners and AI wellness companions, all inside one calm, private app.",
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${nunito.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-white">
        <Script src="https://sdk.minepi.com/pi-sdk.js" strategy="beforeInteractive" />
        <PiProvider>
          <SiteHeader />
          <main className="mx-auto w-full max-w-3xl flex-1 px-5 pb-16">{children}</main>
          <SiteFooter />
        </PiProvider>
      </body>
    </html>
  );
}
