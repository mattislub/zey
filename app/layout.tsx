import './globals.css';
import type { Metadata } from 'next';


export const metadata: Metadata = {
title: 'Tranzila CRM Mini',
};


export default function RootLayout({ children }: { children: React.ReactNode }) {
return (
<html lang="he" dir="rtl">
<body>
<header className="hdr"><h1>Tranzila CRM Mini</h1></header>
<main className="main">{children}</main>
<footer className="ftr">© {new Date().getFullYear()} Tranzila CRM Mini</footer>
</body>
</html>
);
}