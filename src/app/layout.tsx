import type { Metadata } from "next";
import "./globals.css";
import { CartProvider } from "@/components/store/cart-provider";
import { CartSync } from "@/components/store/cart-sync";
import { Footer } from "@/components/store/footer";
import { Header } from "@/components/store/header";
import { AuthSessionProvider } from "@/components/store/session-provider";
import { CartFeedback } from "@/components/store/cart-feedback";
import { IntroScreen } from "@/components/store/intro-screen";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: {
    default: "Morrow — Objects for everyday",
    template: "%s — Morrow",
  },
  description:
    "A considered collection of everyday objects, made to bring a little more meaning to the things we keep.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AuthSessionProvider>
          <IntroScreen />
          <CartProvider />
          <CartSync />
          <Header />
          <main>{children}</main>
          <Footer />
          <CartFeedback />
        </AuthSessionProvider>
      </body>
    </html>
  );
}
