import type { CaseStudyMeta, CaseStudySection, Shot } from "@/components/case-study/types";

export const saviSplitMeta: CaseStudyMeta = {
	title: "Savi Split",
	period: "September to December 2026",
	summary: "How my team added bill splitting to Savi Finance, a personal finance app, for our software engineering course at the University of Toronto, and what I got wrong along the way.",
	tagline: "Seven of us added bill splitting to a personal finance app for our software engineering course. This is how my part of it works, and what I got wrong along the way.",
	details: [
		{ label: "Team", value: "Sambhav Athreya, Pranay Chopra, David Daniliuc, Shaun Danny, Sumedh Gadepalli, Shahmeer Khan, Praneeth Suryadevara" },
		{ label: "Partner", value: "Savi Finance" },
		{ label: "Course", value: "CSC301, University of Toronto" },
		{ label: "My part", value: "One-off splits: most of the Go backend, split suggestions, repayments, and the mobile editor together with Shaun" },
		{ label: "Stack", value: "Go, MongoDB, JSON-RPC, Bazel, React Native, Expo, TypeScript, Redux Toolkit" },
	],
};

export const saviSplitSections: readonly CaseStudySection[] = [
	{ id: "overview", title: "What we built" },
	{ id: "two-truths", title: "Leaving the payment alone" },
	{ id: "rounding", title: "The leftover cent" },
	{ id: "retries", title: "Sending the same split twice" },
	{ id: "fences", title: "What if someone deletes their account?" },
	{ id: "weekday", title: "Working out what day it is" },
	{ id: "repayments", title: "Getting paid back", children: [{ id: "four-bugs", title: "Bugs I found after merging" }] },
	{ id: "screens", title: "Redoing the editor" },
	{ id: "team", title: "What the rest of the team built" },
	{ id: "shipping", title: "Getting it merged" },
	{ id: "status", title: "Where it is now" },
	{ id: "lesson", title: "Looking back" },
];

const base = "/projects/savi-split";
const phone = (name: string, alt: string, width = 1206, height = 2622): Shot => ({ src: `${base}/${name}.webp`, width, height, alt });
const small = (name: string, alt: string) => phone(name, alt, 600, 1304);
const wide = (name: string, alt: string, width: number, height: number): Shot => ({ src: `${base}/${name}.webp`, width, height, alt, wide: true });

export const shots = {
	editorEqualDark: phone("editor-equal-dark", "Split expense sheet: a $42.00 total split equally, You $21.00 and Sarah Test $21.00."),
	householdSpendingShareLight: small("household-spending-share-light", "Household spending breakdown with expenses at $21, counting the shared dinner once."),
	currenciesSeparateLight: phone("currencies-separate-light", "Split balances in light mode with You owe US$60.00 and Owed to you CA$40.00 on separate cards."),
	guestInviteDark: phone("guest-invite-dark", "Invite to this split sheet for the guest Lee, with an email field and a Share invite button."),
	guestAcceptedDark: phone("guest-accepted-dark", "Split invitation accepted: Dinner with Sam, paid by Alex Morgan, $60.00 USD, and a View all balances button."),
	webInviteDesktop: wide("web-invite-desktop-after-light", "Desktop web page titled View your split expense, with an Open Savi button and app store download links.", 1440, 900),
	editorBefore: phone("editor-before", "The old split editor: amount and percentage fields on every row, $21.00 and 50.0% each for You and Jordan.", 599, 1304),
	editorPersonShareDark: small("editor-person-share-dark", "Sarah Test's share sheet offering Half · $21.00 and Nothing · $0.00, with people to reassign to below."),
	editorAmountErrorDark: phone("editor-amount-error-dark", "Amount mode with You $21.00 and Sarah Test $18.00, and the error: $3.00 left to assign. Amounts must add up to $42.00."),
	recommendChipsLight: phone("recommend-chips-light-v2", "Split expense for a $40.00 Movie night with Jordan Lee as the recommended person."),
	lastTimeCardDark: phone("last-time-card-dark", "An equal $40.00 split with a Split like last time card offering You 60%, Jordan Lee 40%."),
	lastTimeAppliedDark: phone("last-time-applied-dark", "Percentage mode after tapping the card: You 60%, Jordan Lee 40%."),
	repayPartialQuestionLight: phone("repay-partial-question-light-v2", "A CA$10.00 e-Transfer from Jordan Lee: Part of Concert tickets. Jordan Lee would still owe CA$5.00. With No and Yes."),
	repaySettledLight: phone("repay-settled-light-v2", "CA$0.00 owed, All settled up: Jordan Lee paid you CA$16.00 for Movie night, received in Everyday Chequing."),
	spendingShareLight: phone("spending-share-light-v2", "Insights for one day: Expenses $24, all of it Entertainment."),
	emailSplitAddedLight: phone("email-split-added-light", "Email in light mode: You've been added to an expense split. Your share: 60.00 USD.", 390, 844),
	teamReceiptChooseMethodDark: phone("team-receipt-choose-method-dark", "A $35.00 receipt with a menu titled How would you like to split? The options are Ask Savi, Assign by voice, Split equally and Assign items manually."),
	teamReceiptSplitItemsDark: phone("team-receipt-split-items-dark", "Split items screen assigning Soup × 2 to two people, each owing $17.50 with tax and tip."),
	teamGroupSavedDebt: phone("team-group-saved-debt", "Group history with a $12.00 Dinner paid by Jordan Lee, and Alex Morgan owing US$6.00.", 1206, 2130),
	teamGroupSummaryBeforeAfter: wide("team-group-summary-before-after", "A group's Summary screen before and after, in light and dark mode.", 1600, 890),
	teamOverviewCard: phone("team-overview-card", "Splits card on Overview: Owed to you $65, You owe $0.", 1170, 500),
	teamOverviewBreakdown: phone("team-overview-breakdown", "Owed to you breakdown: one-off splits $65, with Alex $40 and Jordan $25, each with Resolve.", 1170, 790),
	teamCallConsentDark: phone("team-call-consent-dark", "Notice about follow-up calls for shared expenses, with No calls and Allow calls.", 1080, 2400),
	teamEmailGroupAdded: phone("team-email-group-added-v2", "Email: You've been added to an expense split. Alex added you to Cabin groceries. Your share: 30.00 USD, with a Review your split balances button.", 430, 395),
	teamMcpTerminal: wide("team-mcp-terminal", "A terminal session in which an assistant splits a $90 dinner with Alex, lists one-off splits and records a $10 payment.", 1568, 722),
} satisfies Record<string, Shot>;
