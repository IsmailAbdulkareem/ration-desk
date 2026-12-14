import type { Metadata } from "next";
import "./globals.css";
import { NavTabs } from "./nav-tabs";

export const metadata: Metadata = {
  title: "Ration Desk",
  description: "Monthly ration distribution for a welfare desk",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <NavTabs />
        {children}
      </body>
    </html>
  );
}
