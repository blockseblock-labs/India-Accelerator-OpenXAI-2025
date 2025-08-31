import './globals.css';

export const metadata = {
  title: 'AI Email Writer',
  description: 'Craft emails instantly with AI.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
