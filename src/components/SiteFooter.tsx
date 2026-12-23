import Link from "next/link";

import ExternalLink from "@/components/ExternalLink";
import LinkIcon from "@/components/LinkIcon";

export default function SiteFooter() {
	return (
		<footer className="site-footer reveal reveal-from-bottom reveal-offset-12 reveal-500">
			<nav className="site-footer-pages" aria-label="Pages">
				<Link href="/">home</Link>
				<Link href="/music">music</Link>
				<Link href="/resume">resume</Link>
			</nav>
			<div className="site-footer-links">
				<ExternalLink href="https://github.com/vicdenz/"><LinkIcon name="github" />GitHub</ExternalLink>
				<ExternalLink href="https://www.linkedin.com/in/david-daniliuc/"><LinkIcon name="linkedin" />LinkedIn</ExternalLink>
				<ExternalLink href="https://x.com/daviddaniliuc_"><LinkIcon name="twitter" />Twitter</ExternalLink>
			</div>
		</footer>
	);
}
