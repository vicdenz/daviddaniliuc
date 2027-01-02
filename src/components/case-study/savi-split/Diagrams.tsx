import { colors } from "@/components/case-study/palette";
import { Arrow, Box, ByWidth, Cases, Diagram, Sequence, Timeline, type TimelineEvent } from "@/components/case-study/svg";

const readings = {
	title: "One $42 payment, read two ways",
	description: "The −$42.00 payment is never changed. Balances read the full −$42: the account balance, net worth and card rewards. A split attached to the payment gives You $21 and Sarah $21. Spending, budgets and categories read your $21 share, and Sarah owes you $21.",
};

export function OnePaymentTwoReadings() {
	return (
		<ByWidth
			wide={
				<Diagram width={680} height={250} {...readings}>
					<Box x={14} y={95} width={160} height={60} lines={["Payment −$42.00", "never changed"]} bold />
					<Box x={238} y={22} width={170} height={48} lines={["What balances read"]} bold tone="muted" />
					<Box x={238} y={150} width={170} height={60} lines={["Split attached", "You $21 · Sarah $21"]} bold tone="blue" />
					<Box x={462} y={18} width={204} height={56} lines={["Account −$42", "Net worth · Card rewards"]} />
					<Box x={462} y={120} width={204} height={56} lines={["Spending $21", "Budgets · Categories"]} tone="blue" />
					<Box x={462} y={192} width={204} height={44} lines={["Sarah owes you $21"]} tone="blue" />
					<Arrow from={[174, 112]} to={[236, 52]} />
					<Arrow from={[174, 140]} to={[236, 178]} tone="blue" />
					<Arrow from={[408, 46]} to={[460, 46]} />
					<Arrow from={[408, 170]} to={[460, 150]} tone="blue" />
					<Arrow from={[408, 192]} to={[460, 212]} tone="blue" />
				</Diagram>
			}
			compact={
				<Diagram width={300} height={296} minWidth={0} {...readings}>
					<Box x={62} y={4} width={176} height={48} lines={["Payment −$42.00", "never changed"]} bold />
					<Arrow from={[108, 52]} to={[74, 84]} />
					<Arrow from={[192, 52]} to={[226, 84]} tone="blue" />
					<Box x={2} y={86} width={140} height={52} lines={["What balances read"]} bold tone="muted" />
					<Arrow from={[72, 138]} to={[72, 170]} />
					<Box x={2} y={172} width={140} height={52} lines={["Account −$42", "Net worth · Rewards"]} />
					<Box x={158} y={86} width={140} height={52} lines={["Split attached", "You $21 · Sarah $21"]} bold tone="blue" />
					<Arrow from={[218, 138]} to={[218, 170]} tone="blue" />
					<Box x={158} y={172} width={122} height={52} lines={["Spending $21", "Budgets · Categories"]} tone="blue" size={13} />
					<line x1={290} y1={138} x2={290} y2={266} stroke={colors.blue} strokeWidth={1.5} />
					<Arrow from={[290, 266]} to={[282, 266]} tone="blue" />
					<Box x={138} y={246} width={142} height={40} lines={["Sarah owes you $21"]} tone="blue" />
				</Diagram>
			}
		/>
	);
}

export function RetryFlow() {
	return (
		<ByWidth
			wide={
				<Diagram
					width={680}
					height={330}
					title="What the server does with a save"
					description="A save arrives with key K. If there is no save record for K, the server stores one, then saves the split. If there is a record with the same content and the split exists, it returns the original; if the split doesn't exist, it finishes the interrupted save. If the record has different content, it refuses."
				>
					<Box x={250} y={8} width={180} height={40} lines={["Save with key K"]} bold />
					<Box x={250} y={84} width={180} height={44} lines={["Save record for K?"]} bold tone="blue" />
					<Box x={10} y={178} width={210} height={56} lines={["Store a save record,", "then save the split"]} tone="green" />
					<Box x={250} y={184} width={180} height={44} lines={["Split already saved?"]} bold tone="blue" />
					<Box x={490} y={184} width={170} height={44} lines={["Refuse"]} bold tone="red" />
					<Box x={140} y={276} width={180} height={44} lines={["Return the original"]} tone="green" />
					<Box x={350} y={276} width={220} height={44} lines={["Finish the interrupted save"]} tone="green" />
					<Arrow from={[340, 48]} to={[340, 82]} />
					<Arrow from={[260, 128]} to={[150, 176]} label="no" labelAt={[192, 146]} />
					<Arrow from={[340, 128]} to={[340, 182]} label="yes, same content" labelAt={[348, 160]} labelAnchor="start" />
					<Arrow from={[420, 128]} to={[540, 182]} tone="red" label="yes, different content" labelAt={[498, 140]} labelAnchor="start" />
					<Arrow from={[300, 228]} to={[260, 274]} label="yes" labelAt={[262, 254]} labelAnchor="end" />
					<Arrow from={[380, 228]} to={[430, 274]} label="no" labelAt={[420, 252]} labelAnchor="start" />
				</Diagram>
			}
			compact={
				<Cases
					title="What the server does with a save"
					intro="A save comes in with key K. The server looks for a save record under K and finds:"
					items={[
						{ when: "No record", then: "Store one, then save the split", tone: "green" },
						{ when: "A record, and the split was saved", then: "Return the original", tone: "green" },
						{ when: "A record, but no split", then: "Finish the interrupted save", tone: "green" },
						{ when: "A record with different content", then: "Refuse", tone: "red" },
					]}
				/>
			}
		/>
	);
}

export function TwoEdits() {
	return (
		<Sequence
			title="Two edits from revision 3"
			description="A phone and a tablet both read the split at revision 3. The phone asks to replace it if it's still revision 3, and the database saves it as revision 4. The tablet then asks the same, and the database refuses and tells it to reload."
			actors={["Phone", "Database", "Tablet"]}
			steps={[
				{ from: 0, to: 1, label: "read (revision 3)" },
				{ from: 2, to: 1, label: "read (revision 3)" },
				{ from: 0, to: 1, label: "replace, if still revision 3" },
				{ from: 1, to: 0, label: "saved as revision 4", tone: "blue", reply: true },
				{ from: 2, to: 1, label: "replace, if still revision 3" },
				{ from: 1, to: 2, label: "refused, reload", tone: "red", reply: true },
			]}
		/>
	);
}

export function TokenSteps() {
	return (
		<Sequence
			title="The three steps of saving a split"
			description="The save first leaves a token on Sarah's account. A request to delete the account that arrives now only goes through if there are no tokens, so it is refused. The save writes the split to the payment, then swaps the token for a permanent link. A deletion that arrives now only goes through if there are no links, and is refused because a split depends on the account."
			actors={["Saving the split", "Sarah's account", "Payment", "Deleting the account"]}
			steps={[
				{ from: 0, to: 1, label: "1. leave a token", tone: "blue" },
				{ from: 3, to: 1, label: "delete, if there are no tokens" },
				{ from: 1, to: 3, label: "refused", tone: "red", reply: true },
				{ from: 0, to: 2, label: "2. write the split", tone: "blue" },
				{ from: 0, to: 1, label: "3. swap it for a link", tone: "blue" },
				{ from: 3, to: 1, label: "delete, if there are no links" },
				{ from: 1, to: 3, label: "refused, a split depends on it", tone: "red", reply: true },
			]}
		/>
	);
}

const stuckRequest: readonly TimelineEvent[] = [
	{ time: "0:00", lines: ["Token left", "on Sarah's", "account"] },
	{ time: "0:01", lines: ["Request", "gets stuck"] },
	{ time: "15:00", lines: ["Token", "expires"] },
	{ time: "15:01", lines: ["Sarah", "deletes her", "account"] },
];

export function StuckRequest() {
	return (
		<Timeline
			title="A request that gets stuck, in the second and third versions"
			description="In both versions, a token is left on Sarah's account at 0:00, the request gets stuck at 0:01, the token expires at 15:00, and Sarah deletes her account at 15:01. In version 2, the request wakes up at 16:00 and saves the split, leaving a debt owed by nobody. In version 3, the request wakes up at 16:00 and saves the split, then sees that the token is gone and the account is closed, and deletes its own split, so nothing is left over."
			tracks={[
				{
					label: "Version 2",
					outcome: ["Debt owed", "by nobody"],
					outcomeTone: "red",
					events: [...stuckRequest, { time: "16:00", lines: ["Request wakes,", "saves the", "split"], tone: "red" }],
				},
				{
					label: "Version 3",
					outcome: ["Nothing", "left over"],
					outcomeTone: "green",
					events: [
						...stuckRequest,
						{ time: "16:00", lines: ["Request wakes,", "saves the", "split"] },
						{ lines: ["Finds the token", "gone, account", "closed"], tone: "blue" },
						{ lines: ["Deletes its", "own split"], tone: "green" },
					],
				},
			]}
		/>
	);
}

export function LateRestore() {
	return (
		<Sequence
			title="Delete, restore, delete, and a late restore"
			description="You delete the payment, and a marker stays under the same ID. A request to restore it is sent but gets delayed. You tap restore again, that one works, and the debts come back once. You delete the payment a second time. The delayed restore, which was for the first deletion, arrives and is refused. A retry of the original save finds the ID taken and stops."
			actors={["You", "Payment", "Slow restore request"]}
			steps={[
				{ from: 0, to: 1, label: "delete (a marker stays)" },
				{ from: 0, to: 2, label: "restore, but the request is delayed" },
				{ from: 0, to: 1, label: "tap restore again, it works", tone: "blue" },
				{ from: 0, to: 1, label: "delete a second time" },
				{ from: 2, to: 1, label: "restore the first deletion" },
				{ from: 1, to: 2, label: "refused, wrong deletion", tone: "red", reply: true },
			]}
		/>
	);
}
