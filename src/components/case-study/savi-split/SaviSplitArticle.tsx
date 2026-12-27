import { makeHeadings, Callout, CodeBlock, DataTable, Figure, More, Shots, Video } from "@/components/case-study/Blocks";
import styles from "@/components/case-study/CaseStudy.module.css";
import { saviSplitSections, shots } from "@/content/projects/saviSplit";

import { CommitsPerDay, LinesByArea, MatchingCost, PullRequestTimeline } from "./Charts";
import { LateRestore, OnePaymentTwoReadings, RetryFlow, StuckRequest, TokenSteps, TwoEdits } from "./Diagrams";
import LeftoverCents from "./LeftoverCents";
import WeekdayReading from "./WeekdayReading";

const { Section, Subheading } = makeHeadings(saviSplitSections);

const distributeSnippet = `for i, w := range weights {
	out[i] = (total/sum)*w + ((total%sum)*w)/sum
	remaining -= out[i]
}
for i := 0; remaining > 0; i = (i + 1) % len(weights) {
	if weights[i] > 0 {
		out[i]++
		remaining--
	}
}`;

const shaunAndDavid = "Shaun Danny and David Daniliuc";

export default function SaviSplitArticle() {
	return (
		<>
			<Section id="overview">
				<p>Savi Finance is a budgeting app. Its users were splitting bills in Splitwise and then typing their own share into Savi by hand, so every dinner got entered twice. In CSC301, at the University of Toronto, you spend the term building something for a real partner, and Savi was ours, so we built the splitting into the app itself. It&apos;s merged into Savi&apos;s code, but as of mid-December it&apos;s still switched off.</p>
				<p>Say you pay $40 for a movie and your friend Jordan owes you $16 of it. Your bank account goes down by $40, but you only really spent $24. When Jordan pays you back, the $16 looks like income even though it&apos;s your own money.</p>
				<Figure
					priority
					caption="Left: a 48-second video of that movie getting split 60/40, up to Jordan paying it back. Then the $24 that counts as spending, and the settled debt. Amounts are in Canadian dollars."
					credit="Shaun Danny (spending), David Daniliuc (suggestions and repayments) and both together (the editor)"
				>
					<Shots
						priority
						lead={<Video src="/projects/savi-split/dinner-short.mp4" poster="/projects/savi-split/dinner-start-to-finish-poster.jpg" width={804} height={1748} label="Recording: a $40 movie night split 60/40 with Jordan Lee, through to Jordan paying back $16" />}
						shots={[shots.spendingShareLight, shots.repaySettledLight]}
					/>
				</Figure>
				<p>Shaun Danny and I took one-off splits, where you split a single payment with someone directly. The app has groups too, but nobody wants to name a group for one dinner. Shaun did the spending side and the first version of the editor, which is the screen where you pick people and set their shares. I did most of the backend, the suggestions and the repayments, and we reworked the editor together.</p>
				<p>The division itself is about ten lines of Go. Most of the time went into what can happen to a debt afterwards. The phone sends it twice, or someone deletes their account, or a repayment shows up weeks later with only half a name on it. The rest of this page is about those. The rows with a + are extra detail you can skip.</p>
			</Section>

			<Section id="two-truths">
				<p>We had to decide what a split does to the original transaction. We could change it, so a $42 dinner split evenly with Sarah becomes $21, but then it doesn&apos;t match your bank balance anymore. We could leave it and add a $21 refund, but then the app thinks you received money that never arrived.</p>
				<p>So the payment stays at $42, and the split gets attached to it.</p>
				<Figure caption="The same $42 payment. Balances read the payment itself, and budgets read your share from the split.">
					<OnePaymentTwoReadings />
				</Figure>
				<p>Attaching it had a side effect I missed. In my first version, anyone who could load the transaction also got everyone&apos;s share, so someone you share a bank account with could see what your friends owe you. Savi&apos;s CTO caught it in review, and Ralph Maamari, the founder, fixed it. Now only the person who paid gets the full split.</p>
				<More title="Who can see what">
					<DataTable
						head={["Who", "What they see"]}
						rows={[
							["You, the payer", "Everyone's share and the full history"],
							["Someone who owes you", "Their own share and history, the expense's name and date, and that you paid"],
							["A collaborator on your account", "The payment, with no split details"],
							["Your household", "Your share of each shared payment, counted once"],
							["Anyone else", "Nothing"],
						]}
					/>
				</More>
				<More title="Refunds, budget alerts and households">
					<p>Shaun went through the rest of Savi&apos;s spending code and moved it over to the share: categories, tags, vendors, AI insights, and household and partner budgets.</p>
					<p>Refunds work the same way. If your share of a $100 purchase is 60% and $30 comes back, your spending is −$60 + $18, because $18 is your part of the refund. There was also an odd case where you pay for something but owe none of it yourself. Your share is $0, and the analytics code was counting that zero as income until it got caught in review.</p>
					<p>Budget alerts were trickier, because an alert remembers how much a transaction already added to it. When you edit a split, it has to take away what it counted before, so every split write saves the old contribution next to the new one.</p>
					<Figure
						caption="A household total with a $42 dinner in it. Only Alex's $21 share counts, and it counts once."
						credit="Shaun Danny"
						shots={[shots.householdSpendingShareLight]}
					/>
				</More>
			</Section>

			<Section id="rounding">
				<p>If you split $100 three ways, everyone owes $33.33, and that only adds up to $99.99. Someone has to take the extra cent.</p>
				<Figure interactive caption="Change the total or the number of people to see who ends up with the extra cents.">
					<LeftoverCents />
				</Figure>
				<p>I ran every total from one cent to $200 to see how often this happens. If you just round each share, it only adds up when the total divides evenly, so two thirds of three-way splits come out wrong. With eight people it&apos;s seven out of eight, by up to four cents.</p>
				<p>We store split amounts as whole cents instead of decimals. Everyone&apos;s share gets rounded down, then the leftover cents are handed out one at a time down the list, starting with whoever paid.</p>
				<p>The order never changes, so the phone and the server get the same answer. The server still redoes the math, and rejects a split that&apos;s off by even a cent.</p>
				<More title="The code, and currencies that don't have cents">
					<CodeBlock language="Go" code={distributeSnippet} />
					<p>It divides before it multiplies so nothing overflows. The weights are at most 10,000 each and a million in total, so the remainder times a weight stays under ten billion, and the other half can&apos;t be bigger than the total. Multiplying first could overflow 64 bits at the largest total we allow, which is the biggest whole number JavaScript can hold exactly. Anyone with a zero share gets skipped when the extra cents go out.</p>
					<p>Not every currency has cents, either. The yen has no decimal places and the Kuwaiti dinar has three, so each split saves how many its currency uses. We also never add two currencies together.</p>
					<Figure
						caption="Owing US$60 and being owed CA$40 stay on separate cards, since they don't cancel out."
						credit={shaunAndDavid}
						shots={[shots.currenciesSeparateLight]}
					/>
				</More>
			</Section>

			<Section id="retries">
				<p>If your phone loses signal right after you tap Save, the app can&apos;t tell whether the split went through, so it sends it again. If the server just saved whatever it got, Jordan would now owe you twice.</p>
				<p>So the phone makes up a key for each save and sends the same key when it retries. Before the server saves a split, it stores a small save record under that key, so it can look up what already happened when a retry comes in.</p>
				<Figure caption="What the server does when a save comes in.">
					<RetryFlow />
				</Figure>
				<p>The record stays even after the split is deleted, because otherwise a slow retry could bring the debt back. The automated reviewer on Savi&apos;s pull requests found a hole in my version, though. A second request with the same key but no split in it would have been saved as an ordinary transaction. I fixed that the evening before the pull request merged.</p>
				<More title="Editing the same split on two devices">
					<p>Every edit says which version of the split it was looking at. The database checks that in the same step as the write, so if you already changed it on another device, the edit is refused and the app asks you to reload.</p>
					<Figure caption="Two edits that both start from revision 3. The first one becomes revision 4 and the second is refused.">
						<TwoEdits />
					</Figure>
					<p>The same step also checks that the payment is still what you were looking at, like its amount and currency. The automated reviewer pointed out one I didn&apos;t have: an installment plan could get attached in the gap between reading the transaction and saving the split.</p>
					<p>A debt keeps the same ID when you edit it, so its history stays with it. You can&apos;t change the payment&apos;s amount or account while it&apos;s split, because people may have already paid you based on the old numbers.</p>
				</More>
				<More title="Deleting and restoring a split">
					<p>When you delete a split, a marker stays behind under its original ID. If a retry shows up later, it finds the ID taken and stops.</p>
					<p>Restoring from the trash had its own version of this problem. If you delete a transaction, restore it and delete it again, a slow restore request from the first time could undo the second delete. Restoring now checks that it&apos;s undoing the exact deletion it was meant for.</p>
					<Figure caption="A transaction is deleted, restored and deleted again. The late restore request is refused.">
						<LateRestore />
					</Figure>
				</More>
			</Section>

			<Section id="fences">
				<p>On November 19, the same reviewer found a problem in another one of my pull requests. If saving a split failed partway through, the people in it might never be able to delete their accounts.</p>
				<p>That code was there to stop a different problem. If you save a split with Sarah at the same moment she deletes her account, and both go through, you end up with a debt that belongs to nobody. Normally you&apos;d put both changes in one database transaction, but Savi runs MongoDB as a single server, and MongoDB only supports those across several documents on a replica set (a group of servers that keep the same data).</p>
				<p>So before saving a split, the server left a token on everyone in it, and an account with a token couldn&apos;t be deleted until the split was done. But if the save died after leaving the token, nothing would ever clean it up.</p>
				<p>I made the tokens expire after 15 minutes, and committed that just before 6pm. The reviewer found a problem with that too. A request could get stuck for longer than that, lose its token, then wake up and save the split after Sarah&apos;s account was already gone.</p>
				<Figure caption="A request that gets stuck for 16 minutes, in the second and third versions.">
					<StuckRequest />
				</Figure>
				<p>I committed the third version just before 9 that evening. Now a request that finds its token gone can only finish if Sarah&apos;s account is still open, and the database checks that in the same step as linking the split to her. If the account is closed, the request takes its own change back out. There&apos;s a test that pauses a request, closes the account while it&apos;s stuck, and checks that it cleans up.</p>
				<p>Once a split is saved, the token turns into a permanent link, and an account with one of those can&apos;t be deleted at all. That part is on purpose, since the debt needs someone to belong to. The bug was people getting blocked by a split that never got saved.</p>
				{/* UPDATE: David, does removing or settling the split free the account again? */}
				<More title="The full sequence, step by step">
					<Figure caption="The three steps of saving a split, and what happens if someone tries to delete their account in between.">
						<TokenSteps />
					</Figure>
					<p>Shaun extended the clean-up to bank accounts and guest invitations.</p>
					<p>That pull request ended up with 20 review threads, all from the automated reviewer. My other 18 pull requests had 17 between them.</p>
					<p>The test for the stuck request needs a real MongoDB. It makes its own database with a random name, and refuses to run if the server isn&apos;t on the same machine.</p>
				</More>
			</Section>

			<Section id="weekday">
				<p>The editor suggests who to add, since people tend to split with the same few friends. One hint is the day of the week, so if you usually get dinner with Sam on Fridays, Sam ranks a bit higher on a Friday. It&apos;s only the fourth thing the ranking looks at, and I still got it wrong three times.</p>
				<ol>
					<li>First I compared the days in UTC. But 9pm on a Friday in Toronto is already Saturday in UTC, so late dinners were counted as the next day.</li>
					<li>Then I used the phone&apos;s time zone, which fixed the dinners and broke the bank transactions. Banks send a date with no time, which gets stored as midnight UTC, and in Toronto that&apos;s still the evening before.</li>
					<li>Then I treated anything at exactly midnight UTC as a plain date. But in the winter, 7pm in Toronto is exactly midnight UTC, and plenty of people eat dinner at 7. The automated reviewer caught that one.</li>
				</ol>
				<Figure interactive caption="Drag the dinner time to see which day each version picks. At 7pm, the dinner and the bank transaction have the same timestamp.">
					<WeekdayReading />
				</Figure>
				<p>What worked was checking where the transaction came from. If it came from a bank, it&apos;s treated as a plain date (except Apple Card, which sends real times), and if someone typed it in, it uses their time zone.</p>
				<More title="How the suggestions work">
					<p>It&apos;s all just sorting. The app looks at your last 90 days of splits, puts people in order by the first rule, uses the next one to break ties, and suggests the top three:</p>
					<ol>
						<li>Who you&apos;ve split with most at this store or restaurant</li>
						<li>Who you&apos;ve split with most in this category</li>
						<li>Who you&apos;ve split with most overall</li>
						<li>Who you&apos;ve split with most on this day of the week</li>
						<li>Who you split with last</li>
					</ol>
					<p>Once you&apos;ve picked people, it also looks for the last time you split with exactly that group and offers the same percentages. It has to be the same people, since you might split differently when someone else is there.</p>
					<Figure caption="Jordan is suggested, then “Split like last time” offers the 60/40 from before. Nothing changes until you tap it." shots={[shots.recommendChipsLight, shots.lastTimeCardDark, shots.lastTimeAppliedDark]} />
				</More>
			</Section>

			<Section id="repayments">
				<p>When Jordan pays you back, there&apos;s a debt in Savi and a $16 deposit in your bank account, and nothing says they belong together.</p>
				<p>Tapping <strong>Got paid</strong> clears the debt, and then the server looks for the deposit. If exactly one has the right amount and Jordan&apos;s full name on it, it gets linked for you. If nothing has arrived yet, the server keeps checking for 30 days. With no bank connected, Savi adds the repayment to your account itself.</p>
				<p>If it&apos;s less certain than that, Savi asks you. Two deposits might both match, or one might show up before you&apos;ve tapped anything, which is what happens at the end of the video at the top of this page.</p>
				<Figure caption="Left: a short video where Got paid waits for the deposit and then links it. Right: a CA$10 deposit doesn't cover a CA$15 debt, so Savi asks about it.">
					<Shots
						lead={<Video src="/projects/savi-split/repayment-match.mp4" poster="/projects/savi-split/repayment-match-poster.jpg" width={804} height={1748} label="Recording: Got paid on a CA$25 debt, waiting for the deposit, then received" />}
						shots={[shots.repayPartialQuestionLight]}
					/>
				</Figure>

				<Subheading id="four-bugs" />
				<p>The day after this merged, I read back through my own code and found four bugs. The first was the worst, because the debt was marked as paid but the money wasn&apos;t recorded anywhere. I fixed all four that day.</p>
				<DataTable
					head={["Bug", "Fix"]}
					rows={[
						["With no bank connected, Savi could ask if a deposit you'd typed in was the repayment. If you said no, the debt was still marked as paid, but no repayment was added", "Add the repayment after a “No”"],
						["If adding a repayment failed, it was never tried again", "Remember that it's missing, and keep trying for 30 days"],
						["You could change a linked $40 repayment to $35, and the debt still said $40", "Lock the amount, currency and type until it's undone"],
						["Savi can phone people about unpaid shares. Undoing a payment didn't bring those calls back", "Restart them at least a day later, still with a limit of three"],
					]}
				/>
				<More title="When one deposit covers several debts">
					<p>Friends often pay back a few things at once. If Jordan owes you $40, $30, $15 and $25 and sends $70, the app looks for the fewest debts that add up to exactly that, so it suggests $40 and $30 over $30, $15 and $25. This is always a question, and nothing gets linked until you say yes.</p>
					<p>It finds them by trying every combination. The number of combinations doubles with each extra debt, so I capped it at 12.</p>
					<Figure caption="The slowest matching can get as the number of open debts grows. The line at 12 is the cap.">
						<MatchingCost />
					</Figure>
				</More>
				<More title="Matching names in bank descriptions">
					<p>Bank descriptions look like &ldquo;INTERAC E-TRF JORDAN LEE&rdquo;. The code lowercases that, removes accents and splits it into words. It only counts as a full match if every word of a first and last name is there. If all it finds is &ldquo;Jordan&rdquo;, the app asks you instead of linking it.</p>
					<p>If the deposit or one of the debts changes before you answer, the app throws away the old question so your answer can&apos;t be applied to something different.</p>
				</More>
				<More title="Rules for recording and undoing a payment">
					<p>We never edit or delete anything in a debt&apos;s history. You can add a payment, forgive the debt with a reason, or undo one of those, and what&apos;s left to pay is always worked out from the full list.</p>
					<DataTable
						head={["Rule", "Why"]}
						rows={[
							["Only the person who paid the bill can record a repayment", "Otherwise you could mark your own debt as paid"],
							["Each entry has an ID made by the phone", "Tapping twice or retrying only records it once"],
							["Each write checks that nothing was added since the server last read the history", "Two devices can't both add to the same old version"],
							["You can't undo an undo, and a debt can't go below zero", "It keeps the history simple to follow"],
							["You can't edit or delete a split someone has paid into", "It would change what they already paid for"],
						]}
					/>
					<p>If Savi added the repayment itself, undoing removes it. If it was a real deposit, undoing only unlinks it, because that money did arrive.</p>
				</More>
			</Section>

			<Section id="screens">
				<p>Shaun built the first version of the editor, and then the two of us reworked it over several rounds of feedback from Ralph. He wanted fewer words, fewer inputs, and more of the components Savi already had. The first version had an amount and a percentage box on every row. Now it&apos;s just a list of people, and you tap someone to change their share.</p>
				<Figure caption="The old editor on the left, with two boxes for each person, and the current one on the right." credit={shaunAndDavid} shots={[shots.editorBefore, shots.editorEqualDark]} />
				<More title="Smaller things in the editor">
					<ul>
						<li>While you&apos;re typing amounts, you can be up to $1.00 off, and there&apos;s a button that puts the difference in your own share. The server only accepts splits that add up exactly.</li>
						<li>If you take everyone else out of a split, the &ldquo;Apply&rdquo; button turns into a red &ldquo;Remove split&rdquo;, so it&apos;s clear what you&apos;re about to do.</li>
						<li>The amount boxes only let you type as many decimals as the currency has, which is none for yen and three for dinar.</li>
						<li>If you&apos;re offline, Shaun&apos;s save queue keeps the split on your phone until the server confirms it.</li>
						<li>At the largest text size on iOS, two of our buttons got cut off to &ldquo;Can…&rdquo; and &ldquo;Got…&rdquo;. They come from a confirmation sheet that the whole app shares, so fixing it there fixed it everywhere.</li>
					</ul>
					<Figure caption="Changing one person's share, and the message you get when the amounts don't add up." credit={shaunAndDavid} shots={[shots.editorPersonShareDark, shots.editorAmountErrorDark]} />
				</More>
				<More title="Splitting with someone who isn't on Savi">
					<p>You can add someone by name and send them an invite link later. The link lasts 24 hours, and they have to sign in with the email you invited. If the link is expired, replaced, or opened with the wrong email, the message is the same each time, so nobody can use it to find out who was invited.</p>
					<Figure caption="Inviting a guest, and what they see after accepting." credit={shaunAndDavid} shots={[shots.guestInviteDark, shots.guestAcceptedDark]} />
					<Figure caption="The page people see if they don't have the app. It sends them to the store, and then they can open the same link again." credit="Shaun Danny" shots={[shots.webInviteDesktop]} />
				</More>
			</Section>

			<Section id="team">
				<p>One-off splits are only one part of Savi Split. This is what everyone else worked on:</p>
				<ul>
					<li><strong>Receipts</strong>, by Praneeth Suryadevara and Shahmeer Khan. You take a photo of the bill and then say who had what, by tapping, typing or talking to it, like &ldquo;Sarah had the burger, we shared the nachos.&rdquo;</li>
					<li><strong>Groups</strong>, by Sumedh Gadepalli and Pranay Chopra. Shared expenses for roommates and trips, where the same people keep splitting things.</li>
					<li><strong>The home screen card</strong>, by Sambhav Athreya. It adds up what you owe and what you&apos;re owed across every kind of split.</li>
					<li><strong>Emails</strong>, by Shaun, with Sumedh on the group emails. You get an email when someone adds you to a split, and it only shows your own share.</li>
					<li><strong>Reminder calls</strong>, by Sumedh and Pranay, with a fix from Shahmeer. Savi has a voice agent that can call someone about an unpaid share, but only if that person agreed to get calls.</li>
					<li><strong>AI tools</strong>, by Sumedh. These let an assistant like Claude split a bill for you, with the same rules as the app.</li>
				</ul>
				<Figure
					caption="Picking how to split a receipt after scanning it."
					credit="Praneeth Suryadevara and Shahmeer Khan, with Sumedh Gadepalli and Pranay Chopra on saving it to a group"
					shots={[shots.teamReceiptChooseMethodDark]}
				/>
				<More title="More screens from the team">
					<Figure caption="Choosing who had what on a receipt. “E2E Test User” is one of our test accounts." credit="Praneeth Suryadevara and Shahmeer Khan" shots={[shots.teamReceiptSplitItemsDark]} />
					<Figure caption="The Splits card and its breakdown." credit="Sambhav Athreya" shots={[shots.teamOverviewCard, shots.teamOverviewBreakdown]} />
					<Figure caption="A saved group expense and its debts." credit="Praneeth Suryadevara, Sumedh Gadepalli and Pranay Chopra" shots={[shots.teamGroupSavedDebt]} />
					<Figure caption="A group's summary, before and after Shaun's pass." credit="Shaun Danny" shots={[shots.teamGroupSummaryBeforeAfter]} />
					<Figure caption="The email you get when someone adds you to a split." credit="Shaun Danny" shots={[shots.emailSplitAddedLight]} />
					<Figure
						caption="Agreeing to calls after joining a group, a group email as sent at the time, and a split made from a terminal."
						credit="Sumedh Gadepalli"
					>
						<Shots shots={[shots.teamCallConsentDark]} />
						<div className={styles.figureGap} />
						<Shots shots={[shots.teamEmailGroupAdded]} />
						<div className={styles.figureGap} />
						<Shots shots={[shots.teamMcpTerminal]} layout="stack" />
					</Figure>
				</More>
			</Section>

			<Section id="shipping">
				<p>Savi&apos;s codebase is more than 1.2 million lines, with 140,000 added in one week of October. I opened the backend on October 21 as five pull requests stacked on top of each other, and they didn&apos;t merge until late November.</p>
				<p>Any change to the bottom one had to be merged up through the other four, and Savi&apos;s main branch kept moving too. Of my 104 commits on those five branches, 72 were merges.</p>
				<Figure caption="My 19 pull requests, from opened to merged. The five long bars are the stack.">
					<PullRequestTimeline />
				</Figure>
				<p>Our TA suggested shallower stacks. Once the backend was in, I switched to pull requests that could each merge by themselves, behind a feature flag (a switch that keeps new code off until Savi turns it on). Those took a day or less.</p>
				<p>On December 2 my laptop ran out of memory and rebooted. It&apos;s a Mac with 8 GB, and I had two copies of the full stack starting at once. After that, a lock script only let one heavy thing run at a time, and the rest went to the checks that run on GitHub.</p>
				<p>Savi encouraged us to use AI tools, and I used Claude Code the whole way through. Nearly all of the commits I wrote are co-authored with it. About 10,900 of my roughly 23,000 lines in Savi&apos;s main branch are tests.</p>
				<More title="Charts of my commits and lines of code">
					<Figure caption="My commits per day, not counting merges.">
						<CommitsPerDay />
					</Figure>
					<Figure caption="Which parts of Savi those lines are in.">
						<LinesByArea />
					</Figure>
				</More>
			</Section>

			<Section id="status">
				<p>We handed the project over on December 7, and Shaun kept working on the group screens for two more days. It&apos;s all merged into Savi&apos;s main branch, behind feature flags. As of December 14, the switch for one-off splits is still off in Savi&apos;s code and nobody has been added to test it, so it&apos;s up to Savi when people get it.</p>
				<p>There&apos;s still a lot it can&apos;t do. You can only split ordinary expenses, not income, transfers or refunds. If a friend splits something with you, your share doesn&apos;t show up in your own budget yet. And Savi only keeps track of repayments, so you still have to send the money some other way.</p>
			</Section>

			<Section id="lesson">
				{/* UPDATE: David's own reflection. He asked for this to stay a marked placeholder until he writes it. */}
				<Callout label="Placeholder">
					<p>My own reflection goes here.</p>
				</Callout>
			</Section>
		</>
	);
}
