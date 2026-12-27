import styles from "@/components/case-study/CaseStudy.module.css";
import { colors } from "@/components/case-study/palette";
import { ByWidth, Diagram } from "@/components/case-study/svg";

const mono = { fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace" } as const;

/* June 14, 2025, from the commit times in the study-up repository. */

const clock = (hour: number, minute = 0) => (hour - 12) * 60 + minute;

/** Minutes after noon, Toronto time, for all 51 commits of the day. */
const commits = [
	17, 25, 32, 41, 49, 60, 68, 77, 83, 84, 92, 99, 101, 106, 106, 108, 112, 119, 131, 133, 137, 142, 151, 158, 164, 172, 176,
	180, 185, 188, 191, 193, 194, 196, 202, 204, 204, 206, 206, 208, 214, 218, 220, 222, 226, 229, 239, 294, 296, 307, 324,
];

type Tone = "blue" | "red" | "green" | "muted";

type Bar = { from: number; to: number; label?: string; tone: Tone };

const fills: Record<Tone, { fill: string; stroke: string }> = {
	blue: { fill: colors.blueSoft, stroke: colors.blue },
	red: { fill: colors.redSoft, stroke: colors.red },
	green: { fill: colors.greenSoft, stroke: colors.green },
	muted: { fill: "#f1efe7", stroke: colors.quiet },
};

const end = clock(17, 30);

const lanes: readonly { label: readonly string[]; bars: readonly Bar[] }[] = [
	{
		label: ["App name"],
		bars: [
			{ from: clock(12, 32), to: clock(13, 48), label: "Academic Aura", tone: "muted" },
			{ from: clock(13, 32), to: clock(13, 41), tone: "blue" },
			{ from: clock(13, 46), to: clock(13, 47), tone: "blue" },
			{ from: clock(13, 48), to: clock(15, 8), label: "Taski", tone: "blue" },
			{ from: clock(15, 8), to: end, label: "StudyUp", tone: "green" },
		],
	},
	{
		label: ["Study", "sessions"],
		bars: [
			{ from: clock(13, 23), to: clock(14, 56), label: "Say they saved, but didn't", tone: "red" },
			{ from: clock(14, 56), to: end, label: "Saved", tone: "green" },
		],
	},
	{
		label: ["What the", "tutor reads"],
		bars: [
			{ from: clock(12, 49), to: clock(15, 38), label: "None of your files", tone: "red" },
			{ from: clock(15, 38), to: clock(15, 59), tone: "muted" },
			{ from: clock(15, 59), to: clock(17, 7), label: "Text files", tone: "green" },
			{ from: clock(17, 7), to: end, label: "PDFs", tone: "green" },
		],
	},
];

const daySteps: readonly { time: string; text: string; tone?: "red" | "green" | "blue" }[] = [
	{ time: "12:17", text: "First commit" },
	{ time: "12:32", text: "First screens, called Academic Aura" },
	{ time: "12:49", text: "The tutor can chat, but sees none of your files" },
	{ time: "1:23", text: "Study sessions say they saved, but didn't", tone: "red" },
	{ time: "1:48", text: "Renamed Taski, on the third try", tone: "blue" },
	{ time: "2:56", text: "Study sessions get saved", tone: "green" },
	{ time: "3:08", text: "Renamed StudyUp", tone: "blue" },
	{ time: "3:38", text: "The tutor gets the names of your files" },
	{ time: "3:45", text: "Planned code freeze", tone: "red" },
	{ time: "3:59", text: "The tutor reads text files", tone: "green" },
	{ time: "5:07", text: "The tutor reads PDFs", tone: "green" },
	{ time: "5:24", text: "Last commit: the login page stops saying Taski" },
];

export function HackathonDay() {
	const left = 92;
	const x = (minute: number) => left + (minute / end) * 616;
	const laneY = (index: number) => 84 + index * 56;
	const bottom = laneY(lanes.length - 1) + 60;
	const freeze = x(clock(15, 45));
	const title = "June 14, 2025, from noon to 5:30 pm";
	return (
		<ByWidth
			wide={
				<Diagram
					width={720}
					height={bottom + 24}
					title={title}
					description="51 commits between 12:17 and 5:24 pm, with none between 3:59 and 4:54. The app is called Academic Aura from 12:32, with two short tries at Taski at 1:32 and 1:46, then Taski from 1:48 and StudyUp from 3:08. Study sessions claim to save from 1:23 but don't until 2:56. The tutor sees no files from 12:49, file names from 3:38, text files from 3:59 and PDFs from 5:07. The planned code freeze is at 3:45."
				>
					<text x={4} y={48} fontSize={12.5} fontWeight={650} fill={colors.text}>51 commits</text>
					{commits.map((minute, index) => (
						<line key={index} x1={x(minute)} y1={34} x2={x(minute)} y2={54} stroke={colors.ink} strokeWidth={1.6} />
					))}
					{lanes.map((lane, index) => (
						<g key={lane.label.join(" ")}>
							{lane.label.map((line, lineIndex) => (
								<text key={line} x={4} y={laneY(index) + 12 + lineIndex * 15} fontSize={12.5} fontWeight={650} fill={colors.text}>{line}</text>
							))}
							{lane.bars.map((bar) => (
								<g key={bar.from}>
									<rect x={x(bar.from)} y={laneY(index)} width={x(bar.to) - x(bar.from)} height={30} fill={fills[bar.tone].fill} stroke={fills[bar.tone].stroke} strokeWidth={1.2} />
									{bar.label && (
										<text x={bar.label === "Academic Aura" ? x(bar.from) + 8 : (x(bar.from) + x(bar.to)) / 2} y={laneY(index) + 15} textAnchor={bar.label === "Academic Aura" ? "start" : "middle"} dominantBaseline="central" fontSize={12.5} fontWeight={600} fill={colors.text}>{bar.label}</text>
									)}
								</g>
							))}
						</g>
					))}
					<text x={(x(clock(15, 38)) + x(clock(15, 59))) / 2} y={laneY(2) + 45} textAnchor="middle" fontSize={12} fontWeight={600} fill={colors.muted}>File names</text>
					<line x1={freeze} y1={22} x2={freeze} y2={laneY(2) + 30} stroke={colors.red} strokeWidth={1.8} strokeDasharray="5 4" />
					<text x={freeze} y={14} textAnchor="middle" fontSize={12.5} fontWeight={650} fill={colors.red}>3:45, planned code freeze</text>
					<line x1={left} y1={bottom} x2={x(end)} y2={bottom} stroke={colors.rule} strokeWidth={1.5} />
					{[12, 13, 14, 15, 16, 17].map((hour) => (
						<g key={hour}>
							<line x1={x(clock(hour))} y1={bottom} x2={x(clock(hour))} y2={bottom + 5} stroke={colors.quiet} />
							<text x={x(clock(hour))} y={bottom + 19} textAnchor="middle" fontSize={12} fill={colors.muted}>{hour === 12 ? "Noon" : `${hour - 12} pm`}</text>
						</g>
					))}
				</Diagram>
			}
			compact={
				<ol className={`${styles.steps} ${styles.timedSteps}`} aria-label={title}>
					{daySteps.map((step) => (
						<li key={step.time} data-tone={step.tone}>
							<b>{step.time}</b>
							{step.text}
						</li>
					))}
				</ol>
			}
		/>
	);
}

/* What reaches the model along with a question, using the wording in the code at each time. */

const prompts: readonly { when: string; day: string; tone: "red" | "green"; lines: readonly string[]; compactLines?: readonly string[] }[] = [
	{
		when: "3:38 pm",
		day: "June 14, 2025",
		tone: "red",
		lines: ['- "week3.pdf" (Type: application/pdf)', "Note that you cannot access the content of these files", "+ your question"],
		compactLines: ['- "week3.pdf" (Type: application/pdf)', "Note that you cannot access the", "content of these files", "+ your question"],
	},
	{
		when: "5:07 pm",
		day: "June 14, 2025",
		tone: "green",
		lines: ['Material Title: "week3.pdf"', "Type: application/pdf", "Content: all the text in the PDF", "+ your question"],
	},
	{
		when: "Now",
		day: "December 2026",
		tone: "green",
		lines: ["The same, and up to four of your images", "+ your question"],
	},
];

function PromptCards({ compact }: { compact: boolean }) {
	const width = compact ? 300 : 680;
	const lineHeight = compact ? 17 : 20;
	const cardX = compact ? 1 : 150;
	const labelHeight = compact ? 24 : 0;
	const heightOf = (index: number) => {
		const prompt = prompts[index];
		return ((compact && prompt.compactLines) || prompt.lines).length * lineHeight + 20;
	};
	const top = (index: number) => prompts.slice(0, index).reduce((sum, _, before) => sum + heightOf(before) + labelHeight + 16, 1);
	return (
		<Diagram
			width={width}
			height={top(prompts.length) - 14}
			minWidth={0}
			title="What the tutor is sent about a file called week3.pdf"
			description="At 3:38 pm on June 14, the file's name and type, a note that the content can't be accessed, and your question. At 5:07 pm, the name, the type, all the text in the PDF, and your question. Now, the same with up to four images."
		>
			{prompts.map((prompt, index) => {
				const lines = (compact && prompt.compactLines) || prompt.lines;
				const y = top(index) + labelHeight;
				const height = heightOf(index);
				return (
					<g key={prompt.when}>
						<text x={compact ? 1 : 4} y={compact ? y - 9 : y + height / 2 - 2} fontSize={14} fontWeight={700} fill={colors.text}>
							{prompt.when}
							{compact && <tspan fontSize={12.5} fontWeight={500} fill={colors.muted}> · {prompt.day}</tspan>}
						</text>
						{!compact && <text x={4} y={y + height / 2 + 15} fontSize={12.5} fill={colors.muted}>{prompt.day}</text>}
						<rect x={cardX} y={y} width={width - cardX - 1} height={height} rx={6} fill={colors.card} stroke={colors.rule} strokeWidth={1.2} />
						<rect x={cardX} y={y} width={4} height={height} fill={colors[prompt.tone]} />
						{lines.map((line, lineIndex) => (
							<text key={line} x={cardX + (compact ? 14 : 20)} y={y + 10 + lineHeight * (lineIndex + 0.5)} dominantBaseline="central" fontSize={compact ? 11.5 : 13.5} fill={line.startsWith("+") ? colors.muted : colors.text} style={mono}>{line}</text>
						))}
					</g>
				);
			})}
		</Diagram>
	);
}

export function TutorPrompt() {
	return <ByWidth wide={<PromptCards compact={false} />} compact={<PromptCards compact />} />;
}

/* The daily database check, from the "Supabase database health" runs on GitHub. Toronto dates. */

const days = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, index) => from + index);

const months: readonly { label: string; answered: readonly number[]; missing: readonly number[] }[] = [
	{ label: "Oct", answered: days(28, 31), missing: [] },
	{ label: "Nov", answered: [...days(1, 3), ...days(5, 16), ...days(23, 30)], missing: [4, ...days(17, 22)] },
	// December 16 had two runs. None ran on December 1 or 9.
	{ label: "Dec", answered: [...days(2, 7), ...days(17, 26)], missing: [8, ...days(10, 16)] },
];

function CheckCalendar({ compact }: { compact: boolean }) {
	const left = compact ? 30 : 48;
	const step = compact ? 8.7 : 20;
	const size = compact ? 7 : 16;
	const rowHeight = compact ? 22 : 30;
	const x = (day: number) => left + (day - 1) * step;
	const top = 24;
	const legendY = top + months.length * rowHeight + 12;
	return (
		<Diagram
			width={compact ? 300 : 680}
			height={legendY + 12}
			minWidth={0}
			title="Daily database checks from October 28 to December 26, 2026"
			description="The database couldn't be found on November 4, from November 17 to 22, or on any check from December 8 to 16. It answered on every other day that a check ran. No check ran on December 1 or 9."
		>
			{[1, 10, 20, 30].map((day) => (
				<text key={day} x={x(day) + size / 2} y={12} textAnchor="middle" fontSize={compact ? 11 : 12} fill={colors.muted}>{day}</text>
			))}
			{months.map((month, row) => {
				const y = top + row * rowHeight;
				return (
					<g key={month.label}>
						<text x={0} y={y + size / 2} dominantBaseline="central" fontSize={compact ? 12 : 13} fontWeight={650} fill={colors.text}>{month.label}</text>
						{month.answered.map((day) => <rect key={day} x={x(day)} y={y} width={size} height={size} rx={2} fill={colors.greenSoft} stroke={colors.green} strokeWidth={1} />)}
						{month.missing.map((day) => <rect key={day} x={x(day)} y={y} width={size} height={size} rx={2} fill={colors.red} stroke={colors.red} strokeWidth={1} />)}
					</g>
				);
			})}
			<rect x={left} y={legendY - 5} width={10} height={10} rx={2} fill={colors.greenSoft} stroke={colors.green} />
			<text x={left + 16} y={legendY} dominantBaseline="central" fontSize={12} fill={colors.muted}>Answered</text>
			<rect x={left + 90} y={legendY - 5} width={10} height={10} rx={2} fill={colors.red} stroke={colors.red} />
			<text x={left + 106} y={legendY} dominantBaseline="central" fontSize={12} fill={colors.muted}>Couldn&apos;t be found</text>
		</Diagram>
	);
}

export function DatabaseChecks() {
	return <ByWidth wide={<CheckCalendar compact={false} />} compact={<CheckCalendar compact />} />;
}
