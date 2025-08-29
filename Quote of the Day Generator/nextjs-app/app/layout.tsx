import "./globals.css";
import { ReactNode } from "react";

export const metadata = {
  title: "Quote of the Day",
  description: "Daily motivational quotes – random or personalized by mood.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased text-gray-900 dark:text-gray-100">
        <div className="mx-auto max-w-5xl p-4 sm:p-8">{children}</div>
      </body>
    </html>
  );
}


