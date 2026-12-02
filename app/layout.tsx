import type { ReactNode } from "react";
import "./globals.css";

export const metadata = {
  title: "ManyFlow",
  description: "Automação de comentários e direct no Instagram",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        {children}
      </body>
    </html>
  );
}
