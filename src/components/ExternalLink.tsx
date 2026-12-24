import type { ComponentPropsWithoutRef } from "react";

type ExternalLinkProps = Omit<ComponentPropsWithoutRef<"a">, "target" | "rel" | "aria-label"> & {
	/** Extra text for screen readers, such as a name for an icon-only link. */
	label?: string;
};

export default function ExternalLink({ children, label, ...props }: ExternalLinkProps) {
	return (
		<a {...props} target="_blank" rel="noreferrer">
			{children}
			<span className="sr-only"> {label} (opens in new tab)</span>
		</a>
	);
}
