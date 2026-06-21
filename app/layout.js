import './globals.css';

export const metadata = {
  title: 'PC TOOLZ — Repair Shop CRM',
  description: 'Customer, device, and repair ticket tracking for PC TOOLZ Computer Solutions.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="font-sans antialiased min-h-screen">{children}</body>
    </html>
  );
}
