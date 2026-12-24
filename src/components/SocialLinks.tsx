import ExternalLink from "@/components/ExternalLink";
import LinkIcon from "@/components/LinkIcon";

/** The logo links at the top of the home page and in the footer. */
export default function SocialLinks() {
	return (
		<>
			<ExternalLink href="https://github.com/vicdenz/" label="GitHub"><LinkIcon name="github" /></ExternalLink>
			<ExternalLink href="https://www.linkedin.com/in/david-daniliuc/" label="LinkedIn"><LinkIcon name="linkedin" /></ExternalLink>
			<ExternalLink href="https://x.com/daviddaniliuc_" label="X"><LinkIcon name="twitter" /></ExternalLink>
			<a href="mailto:david.daniliuc24@gmail.com" aria-label="Email David Daniliuc"><LinkIcon name="email" /></a>
		</>
	);
}
