import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "Desenvolve Tech CRM", description: "CRM de prospecção da Desenvolve Tech" };
export default function RootLayout({ children }: { children: React.ReactNode }) { return <html lang="pt-BR"><body>{children}</body></html>; }
