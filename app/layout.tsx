import "./globals.css";
import type { Metadata, Viewport } from "next";
import { StoreProvider } from "@/lib/store";
import Shell from "@/components/Shell";

export const metadata: Metadata = { title: "Trading Academy — Learn. Analyze. Practice. Improve.", description: "A simulated trading education game. No real money." };
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#080D12" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body><StoreProvider><Shell>{children}</Shell></StoreProvider></body></html>;
}
