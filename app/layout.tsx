import type { ReactNode } from "react";

export const metadata = {
  title: "ManyFlow",
  description: "Automação de comentários e direct no Instagram",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <body
        style={{
          fontFamily: "system-ui, sans-serif",
          maxWidth: 720,
          margin: "40px auto",
          padding: "0 16px",
          lineHeight: 1.6,
          color: "#111",
        }}
      >
        {children}
      </body>
    </html>
  );
}
