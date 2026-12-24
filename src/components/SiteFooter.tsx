import Link from "next/link";

import SocialLinks from "@/components/SocialLinks";

export default function SiteFooter() {
	return (
		<footer className="site-footer reveal reveal-from-bottom reveal-offset-12 reveal-500">
			<nav className="site-footer-pages" aria-label="Pages">
				<Link href="/">home</Link>
				<Link href="/music">music</Link>
				<Link href="/resume">resume</Link>
			</nav>
			<div className="site-footer-links">
				<SocialLinks />
			</div>
		</footer>
	);
}
