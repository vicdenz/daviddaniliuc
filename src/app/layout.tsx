import type { Metadata } from "next";
import localFont from "next/font/local";

import PageCanvas from "@/components/PageCanvas";
import SiteFooter from "@/components/SiteFooter";
import { ropeProperties } from "@/lib/rope";

import "./globals.css";

const geist = localFont({ src: "./fonts/Geist-Latin.woff2", weight: "100 900", variable: "--font-geist" });
// Only project preview captions use the mono, so this file holds just ASCII at one weight.
const geistMono = localFont({ src: "./fonts/GeistMono-Caption.woff2", weight: "500", variable: "--font-geist-mono", preload: false });

// Page surface behind the content: "paper" is a solid sheet over the noise,
// "frosted" a translucent sheet that blurs it. Frosted is built but not in use.
const PAGE_SURFACE: "paper" | "frosted" = "paper";

export const metadata: Metadata = {
	title: "David Daniliuc",
	description: "David Daniliuc, prev. swe @ Shopify and cs & math student @ UofT.",
	icons: {
		icon: [{ url: "/david-logo.png", type: "image/png", sizes: "1024x1024" }],
	},
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html lang="en" className={`${geist.variable} ${geistMono.variable}`} data-surface={PAGE_SURFACE} style={ropeProperties}>
			<body>
				<PageCanvas>
					{children}
					<SiteFooter />
				</PageCanvas>
			</body>
		</html>
	);
}
