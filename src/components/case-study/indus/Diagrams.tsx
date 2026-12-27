import { colors } from "@/components/case-study/palette";
import { Arrow, Box, ByWidth, Cases, Diagram, halo } from "@/components/case-study/svg";

const mono = "ui-monospace, SFMono-Regular, Menlo, monospace";

/** The rectangle around everything that runs on the same machine or machines. */
function Host({ x, y, width, height, label }: { x: number; y: number; width: number; height: number; label: string }) {
	return (
		<g>
			<rect x={x} y={y} width={width} height={height} rx={10} fill={colors.blueSoft} stroke={colors.blue} strokeWidth={1.5} />
			<text x={x + width / 2} y={y + 18} textAnchor="middle" fontSize={13} fontWeight={680} fill={colors.text}>{label}</text>
		</g>
	);
}

function PanelTitle({ y, children }: { y: number; children: string }) {
	return <text x={2} y={y} fontSize={15} fontWeight={700} fill={colors.text}>{children}</text>;
}

const setups = {
	title: "What Indus ran on in September, and what it runs on now",
	description: "In September, the browser went through CloudFront for the page files and a load balancer for everything else. Behind the load balancer, Kubernetes ran five programs on two machines: Rails, the background worker, the event sender, the Kafka reader and the Rust price service. They used four more services: Kafka, Valkey, a database proxy and an Aurora Postgres database. Today the browser talks to one server, which runs the Caddy web server, Rails, the background worker, the event sender, the Rust price service and Valkey. The only thing beside it is a small Postgres database.",
};

export function TwoSetups() {
	return (
		<ByWidth
			wide={
				<Diagram width={680} height={492} {...setups}>
					<PanelTitle y={16}>September 18</PanelTitle>
					<Box x={2} y={136} width={86} height={44} lines={["Browser"]} bold />
					<Box x={126} y={70} width={124} height={50} lines={["CloudFront", "page files"]} />
					<Box x={126} y={196} width={124} height={50} lines={["Load balancer", "everything else"]} />
					<Host x={290} y={34} width={198} height={248} label="Kubernetes, 2 machines" />
					<Box x={304} y={64} width={170} height={36} lines={["Rails"]} size={13} />
					<Box x={304} y={106} width={170} height={36} lines={["Worker"]} size={13} />
					<Box x={304} y={148} width={170} height={36} lines={["Event sender"]} size={13} />
					<Box x={304} y={190} width={170} height={36} lines={["Kafka reader"]} size={13} />
					<Box x={304} y={232} width={170} height={36} lines={["Rust (live prices)"]} size={13} />
					<Box x={528} y={34} width={150} height={44} lines={["Kafka"]} />
					<Box x={528} y={92} width={150} height={44} lines={["Valkey (job queue)"]} size={13} />
					<Box x={528} y={156} width={150} height={44} lines={["Database proxy"]} />
					<Box x={528} y={238} width={150} height={44} lines={["Aurora Postgres"]} />
					<Arrow from={[88, 148]} to={[124, 108]} />
					<Arrow from={[88, 168]} to={[124, 208]} />
					<Arrow from={[250, 221]} to={[288, 221]} />
					<Arrow from={[488, 56]} to={[526, 56]} />
					<Arrow from={[488, 114]} to={[526, 114]} />
					<Arrow from={[488, 178]} to={[526, 178]} />
					<Arrow from={[603, 200]} to={[603, 236]} />

					<line x1={2} y1={310} x2={678} y2={310} stroke={colors.rule} strokeDasharray="3 4" />
					<PanelTitle y={340}>Today</PanelTitle>
					<Box x={2} y={400} width={86} height={44} lines={["Browser"]} bold />
					<Host x={126} y={354} width={362} height={134} label="One server" />
					<Box x={138} y={384} width={106} height={42} lines={["Caddy", "web server"]} size={13} />
					<Box x={254} y={384} width={106} height={42} lines={["Rails", "accounts, figures"]} size={13} />
					<Box x={370} y={384} width={106} height={42} lines={["Worker", "reports"]} size={13} />
					<Box x={138} y={434} width={106} height={42} lines={["Event sender"]} size={13} />
					<Box x={254} y={434} width={106} height={42} lines={["Rust", "live prices"]} size={13} />
					<Box x={370} y={434} width={106} height={42} lines={["Valkey", "job queue"]} size={13} />
					<Box x={528} y={400} width={150} height={44} lines={["Small Postgres"]} />
					<Arrow from={[88, 422]} to={[124, 422]} />
					<Arrow from={[488, 422]} to={[526, 422]} />
				</Diagram>
			}
			compact={
				<Diagram width={300} height={570} minWidth={0} {...setups}>
					<PanelTitle y={14}>September 18</PanelTitle>
					<Box x={2} y={22} width={142} height={42} lines={["CloudFront", "page files"]} size={13} />
					<Box x={156} y={22} width={142} height={42} lines={["Load balancer", "everything else"]} size={13} />
					<Arrow from={[227, 64]} to={[227, 82]} />
					<Host x={2} y={84} width={296} height={154} label="Kubernetes, 2 machines" />
					<Box x={12} y={112} width={134} height={34} lines={["Rails"]} size={13} />
					<Box x={154} y={112} width={134} height={34} lines={["Worker"]} size={13} />
					<Box x={12} y={152} width={134} height={34} lines={["Event sender"]} size={13} />
					<Box x={154} y={152} width={134} height={34} lines={["Kafka reader"]} size={13} />
					<Box x={12} y={192} width={276} height={34} lines={["Rust (live prices)"]} size={13} />
					{[48, 150, 252].map((x) => <Arrow key={x} from={[x, 238]} to={[x, 256]} />)}
					<Box x={2} y={258} width={92} height={36} lines={["Kafka"]} size={13} />
					<Box x={104} y={258} width={92} height={36} lines={["Valkey"]} size={13} />
					<Box x={206} y={258} width={92} height={36} lines={["DB proxy"]} size={13} />
					<Arrow from={[252, 294]} to={[252, 312]} />
					<Box x={156} y={314} width={142} height={36} lines={["Aurora Postgres"]} size={13} />

					<line x1={2} y1={370} x2={298} y2={370} stroke={colors.rule} strokeDasharray="3 4" />
					<PanelTitle y={396}>Today</PanelTitle>
					<Host x={2} y={408} width={296} height={114} label="One server" />
					<Box x={10} y={436} width={90} height={36} lines={["Caddy"]} size={13} />
					<Box x={105} y={436} width={90} height={36} lines={["Rails"]} size={13} />
					<Box x={200} y={436} width={90} height={36} lines={["Worker"]} size={13} />
					<Box x={10} y={478} width={90} height={36} lines={["Event sender"]} size={12.5} />
					<Box x={105} y={478} width={90} height={36} lines={["Rust prices"]} size={12.5} />
					<Box x={200} y={478} width={90} height={36} lines={["Valkey"]} size={13} />
					<Arrow from={[150, 522]} to={[150, 536]} />
					<Box x={79} y={538} width={142} height={30} lines={["Small Postgres"]} size={13} />
				</Diagram>
			}
		/>
	);
}

const day = (month: number, date: number) => (Date.UTC(2026, month - 1, date) - Date.UTC(2026, 7, 1)) / 86_400_000;

const lifetimes = [
	{ label: "Writing the new version", dates: "Aug 3 to Sep 18", from: day(8, 3), to: day(9, 18), fill: colors.blueSoft, stroke: colors.blue },
	{ label: "Kafka", dates: "Sep 18 to Oct 2", from: day(9, 18), to: day(10, 2), fill: colors.redSoft, stroke: colors.red },
	{ label: "Kubernetes", dates: "Sep 18 to Oct 4", from: day(9, 18), to: day(10, 4), fill: colors.redSoft, stroke: colors.red },
	{ label: "One server", dates: "since Oct 4", from: day(10, 4), to: day(12, 26), fill: colors.greenSoft, stroke: colors.green },
];

const months = [
	{ label: "Aug", at: day(8, 1) },
	{ label: "Sep", at: day(9, 1) },
	{ label: "Oct", at: day(10, 1) },
	{ label: "Nov", at: day(11, 1) },
	{ label: "Dec", at: day(12, 1) },
];

function LifetimeRows({ width, left, rowHeight, labelsAbove, minWidth }: { width: number; left: number; rowHeight: number; labelsAbove: boolean; minWidth?: number }) {
	const top = 30;
	const right = 8;
	const x = (value: number) => left + (value / day(12, 31)) * (width - left - right);
	const height = top + lifetimes.length * rowHeight + 6;
	return (
		<Diagram
			width={width}
			height={height}
			minWidth={minWidth}
			title="How long each part of the setup lasted, August to December 2026"
			description="Writing the new version took from August 3 to September 18. Kafka ran from September 18 to October 2, and Kubernetes from September 18 to October 4. The single server has been running since October 4."
		>
			{months.map((month) => (
				<g key={month.label}>
					<line x1={x(month.at)} y1={top - 6} x2={x(month.at)} y2={height - 4} stroke={colors.rule} strokeDasharray="3 4" />
					<text x={x(month.at) + 4} y={14} fontSize={12.5} fontWeight={600} fill={colors.muted}>{month.label}</text>
				</g>
			))}
			{lifetimes.map((row, index) => {
				const y = top + index * rowHeight;
				const barY = labelsAbove ? y + 24 : y + 8;
				// Dates go after the bar, or before it when the bar runs to the edge.
				const nearEdge = x(row.to) > width - 110;
				return (
					<g key={row.label}>
						<text x={2} y={labelsAbove ? y + 15 : barY + 15} fontSize={13.5} fontWeight={650} fill={colors.text} {...halo}>
							{row.label}
							{labelsAbove && <tspan fontSize={12.5} fontWeight={500} fill={colors.muted}>{`  ${row.dates}`}</tspan>}
						</text>
						<rect x={x(row.from)} y={barY} width={x(row.to) - x(row.from)} height={labelsAbove ? 16 : 22} rx={4} fill={row.fill} stroke={row.stroke} strokeWidth={1.5} />
						{!labelsAbove && (
							<text x={nearEdge ? x(row.from) + 10 : x(row.to) + 8} y={barY + 15.5} fontSize={12.5} fill={colors.muted} {...(nearEdge ? {} : halo)}>{row.dates}</text>
						)}
					</g>
				);
			})}
		</Diagram>
	);
}

export function Lifetimes() {
	return (
		<ByWidth
			wide={<LifetimeRows width={680} left={172} rowHeight={38} labelsAbove={false} />}
			compact={<LifetimeRows width={300} left={2} rowHeight={48} labelsAbove minWidth={0} />}
		/>
	);
}

export function ReportPath() {
	return (
		<ByWidth
			wide={
				<Diagram
					width={680}
					height={262}
					title="The way to a finished report, and where it broke"
					description="A report goes through five steps: you press Generate, it waits in the queue, a worker asks Gemini, the server checks the answer, and you open the report. The browser test only covered pressing Generate and then cancelled. Fault 1 was at the queue, which refused the worker. Fault 2 was at the check, which wanted three fields nobody had asked for. Faults 3 and 4 were at the end: there was no link to open the report, and it was one short paragraph."
				>
					<path d="M6,44 L6,34 L122,34 L122,44" fill="none" stroke={colors.green} strokeWidth={1.8} />
					<text x={6} y={22} fontSize={13} fontWeight={620} fill={colors.green}>The browser test went this far, then pressed Cancel</text>
					<Box x={6} y={54} width={116} height={58} lines={["Button", "press Generate"]} bold tone="green" />
					<Box x={144} y={54} width={116} height={58} lines={["Queue", "report waits"]} bold />
					<Box x={282} y={54} width={116} height={58} lines={["Worker", "asks Gemini"]} bold />
					<Box x={420} y={54} width={116} height={58} lines={["Check", "is it usable?"]} bold />
					<Box x={558} y={54} width={116} height={58} lines={["Report", "you read it"]} bold />
					{[122, 260, 398, 536].map((x) => <Arrow key={x} from={[x, 83]} to={[x + 20, 83]} />)}
					{[202, 478, 616].map((x) => <line key={x} x1={x} y1={112} x2={x} y2={138} stroke={colors.red} strokeWidth={1.5} strokeDasharray="4 3" />)}
					<Box x={132} y={138} width={140} height={48} lines={["1. Refused", "the worker"]} tone="red" size={13} />
					<Box x={398} y={138} width={142} height={48} lines={["2. Three fields", "nobody asked for"]} tone="red" size={13} />
					<Box x={550} y={138} width={128} height={48} lines={["3. No link", "to open it"]} tone="red" size={13} />
					<line x1={616} y1={186} x2={616} y2={204} stroke={colors.red} strokeWidth={1.5} strokeDasharray="4 3" />
					<Box x={550} y={204} width={128} height={48} lines={["4. Too short", "one paragraph"]} tone="red" size={13} />
				</Diagram>
			}
			compact={
				<Cases
					title="The way to a finished report, and where it broke"
					items={[
						{ when: "You press Generate", then: "Worked. The browser test went this far, then pressed Cancel", tone: "green" },
						{ when: "It waits in the queue", then: "1. The queue refused the worker", tone: "red" },
						{ when: "A worker asks Gemini, and the server checks the answer", then: "2. It wanted three fields nobody asked for", tone: "red" },
						{ when: "You open the report", then: "3. There was no link to open it", tone: "red" },
						{ when: "You read it", then: "4. It was one short paragraph", tone: "red" },
					]}
				/>
			}
		/>
	);
}

function Token({ x, y, width, title, fields, verdict, tone }: { x: number; y: number; width: number; title: string; fields: readonly { text: string; mark?: boolean }[]; verdict: string; tone: "red" | "green" }) {
	return (
		<g>
			<text x={x} y={y + 13} fontSize={14} fontWeight={680} fill={colors.text}>{title}</text>
			<rect x={x} y={y + 24} width={width} height={fields.length * 24 + 18} rx={8} fill={colors.card} stroke={colors.ink} strokeWidth={1.5} />
			{fields.map((field, index) => (
				<text key={field.text} x={x + 14} y={y + 48 + index * 24} fontSize={12.5} fontWeight={field.mark ? 700 : 400} fill={field.mark ? colors[tone] : colors.muted} style={{ fontFamily: mono }}>
					{field.text}
				</text>
			))}
			<text x={x} y={y + 24 + fields.length * 24 + 40} fontSize={13.5} fontWeight={650} fill={colors[tone]}>{verdict}</text>
		</g>
	);
}

const tokens = {
	title: "The sign-in token in the test and the real one",
	description: "The test made its own token, with the app's name in a field called aud, and the price service accepted it. A real token from Amazon has no aud field. It has the app's name in client_id, so the price service refused it.",
};

const testToken = [{ text: "sub: user-1" }, { text: "exp: in 5 minutes" }, { text: "aud: indus-web", mark: true }];
const realToken = [{ text: "sub: (your user ID)" }, { text: "exp: (a time)" }, { text: "client_id: (the app)", mark: true }];

export function TwoTokens() {
	return (
		<ByWidth
			wide={
				<Diagram width={680} height={146} {...tokens}>
					<Token x={20} y={2} width={300} title="The one the test made" fields={testToken} verdict="Has an aud, so it's accepted" tone="green" />
					<Token x={360} y={2} width={300} title="The one Amazon makes" fields={realToken} verdict="No aud, so it's refused" tone="red" />
				</Diagram>
			}
			compact={
				<Diagram width={300} height={310} minWidth={0} {...tokens}>
					<Token x={2} y={2} width={296} title="The one the test made" fields={testToken} verdict="Has an aud, so it's accepted" tone="green" />
					<Token x={2} y={164} width={296} title="The one Amazon makes" fields={realToken} verdict="No aud, so it's refused" tone="red" />
				</Diagram>
			}
		/>
	);
}

const answers = [
	{ claim: "Gross margin is 46%", source: "Yahoo's figures", result: "Accepted", note: "and it's right", tone: "green" },
	{ claim: "Gross margin is 46%", source: "a news article", result: "Refused", note: "unknown source", tone: "green" },
	{ claim: "Gross margin is 64%", source: "Yahoo's figures", result: "Accepted", note: "and it's wrong", tone: "red" },
] as const;

export function CitationCheck() {
	return (
		<ByWidth
			wide={
				<Diagram
					width={680}
					height={190}
					title="Three made-up answers and what the server does with them"
					description="The real gross margin in this example is 46%. A claim of 46% that cites Yahoo's figures is accepted. The same claim citing a news article is refused, because the server never sent one. A claim of 64% that cites Yahoo's figures is also accepted, even though it's wrong."
				>
					{["The AI says", "and cites", "The server"].map((label, index) => (
						<text key={label} x={[8, 262, 462][index]} y={16} fontSize={12.5} fontWeight={650} fill={colors.muted}>{label}</text>
					))}
					{answers.map((answer, index) => {
						const y = 28 + index * 54;
						return (
							<g key={answer.claim + answer.source}>
								<Box x={8} y={y} width={214} height={42} lines={[answer.claim]} />
								<Box x={262} y={y} width={160} height={42} lines={[answer.source]} />
								<Arrow from={[222, y + 21]} to={[260, y + 21]} />
								<Arrow from={[422, y + 21]} to={[460, y + 21]} />
								<Box x={462} y={y} width={210} height={42} lines={[`${answer.result}, ${answer.note}`]} tone={answer.tone} bold />
							</g>
						);
					})}
				</Diagram>
			}
			compact={
				<Cases
					title="Three made-up answers and what the server does with them"
					intro="Say the real gross margin is 46%."
					items={answers.map((answer) => ({ when: `“${answer.claim}”, citing ${answer.source}`, then: `${answer.result}, ${answer.note}`, tone: answer.tone }))}
				/>
			}
		/>
	);
}
