import { makeHeadings, DataTable, Figure, More, NeedsUpdate } from "@/components/case-study/Blocks";
import { indusSections, shots } from "@/content/projects/indus";

import { CitationCheck, Lifetimes, ReportPath, TwoSetups, TwoTokens } from "./Diagrams";

const { Section, Subheading } = makeHeadings(indusSections);

export default function IndusArticle() {
	return (
		<>
			<Section id="overview">
				<p>Indus is a website for looking up a stock or a cryptocurrency. You get its price chart and its financial figures, and if you don&apos;t know what one of the figures means, you click it and an AI explains it in a sentence or two. You can also ask it questions about the company, or have it write a short report. It&apos;s at <a href="https://tryindus.ca/">tryindus.ca</a>, and the code is <a href="https://github.com/TryIndus/indus">on GitHub</a>.</p>
				<Figure
					priority
					caption="The front page. Everything else is behind a sign-in, including the example."
					shots={[shots.home]}
					update="add a signed-in company page with an AI explanation open, since the front page doesn't show what the site does"
				/>
				<p>Reyab Saluja pushed the first version during a hackathon weekend in July 2025. In 2026 I rebuilt it with Kubernetes, Kafka and a lot of Amazon&apos;s other services, and about two weeks after launching that, I took most of it out again. It now runs on one rented server. Until a release on December 26, the new version couldn&apos;t give you a report you could read, and all the tests passed anyway. The rows with a + are extra detail you can skip.</p>
				{/* UPDATE: David, what small thing made you want this? Were any of you investing? Nothing in the public history says, so the page doesn't either. A sentence here would help. */}
			</Section>

			<Section id="first-version">
				{/* UPDATE: David, please confirm this was Hack the 6ix 2025. The only public evidence is the package name, finance-app-ht6. Who was on the team, and what did each of you build that weekend? */}
				<p>The first commit is Reyab&apos;s, from the Sunday morning: 93 files and 21,225 lines at once. Nothing before that is in Git. The project was called <code>finance-app-ht6</code>, for Hack the 6ix, and the code kept that name for another ten months.</p>
				<p>That version already had the idea the site is still built around. Its README says &ldquo;Hover over any number to see an AI-generated explanation&rdquo;, and it had the chat and the reports too.</p>
				<p>My first commit came a bit under an hour later and fixed the times on the price chart. It also raised a limit from 2,000 to 10,000 and left the comment beside it alone, so the line still said &ldquo;Reduced limit for better performance&rdquo;.</p>
				<p>Then it was quiet, with 23 commits in total by the end of April 2026. In May, Aryan Aggarwal rebuilt how live prices got to the browser in that app, swapping a two-way connection for a simpler one-way stream. The version running today is a rewrite, and those commits are mine.</p>
			</Section>

			<Section id="rewrite">
				<p>On August 3 I committed a plan for a rewrite. Its first paragraph describes a platform that &ldquo;demonstrates backend engineering, distributed systems, cloud infrastructure&rdquo; and a few more things like that, so showing that kind of work was a goal from the start.</p>
				{/* UPDATE: David, say this in your own words: what did you want to learn or show with the rewrite? The page only has the plan's wording. */}
				<p>It split the site into a Rails app for accounts and reports and a separate Rust program for live prices. Between them went Kafka, a shared log that programs use to pass messages without losing any. Temporal would keep long jobs like reports going through a crash. The programs would run on Kubernetes, which starts your programs across a group of machines and restarts them when they die.</p>
				<p>The plan also says &ldquo;do not attempt a single cutover rewrite&rdquo;. On September 18 it was merged as one pull request with 420 changed files.</p>
				<Figure caption="How long each part lasted in 2026. Temporal isn't here because it was dropped a couple of hours after the merge.">
					<Lifetimes />
				</Figure>
				{/* UPDATE: David, say in your own words how you used AI coding tools on Indus and how you checked what they wrote. */}
				<NeedsUpdate note="one or two sentences from David on how he used AI coding tools here and how he checked the output" />
				<More title="What the plan asked for, and what's left of it">
					<DataTable
						head={["Part", "What it was for", "What happened"]}
						rows={[
							["React", "The website", "Still used"],
							["Ruby on Rails", "Accounts, favourites, reports", "Still used. It replaced an earlier idea of writing this part in Go"],
							["Rust", "Live prices", "Still used"],
							["Temporal", "Long jobs", "Dropped on launch day, a couple of hours after the merge"],
							["Kafka", "Passing events between programs", "Two weeks, then a Postgres table"],
							["Kubernetes", "Running everything", "16 days, then Docker on one server"],
							["Aurora", "Amazon's larger Postgres", "Replaced by a small ordinary Postgres"],
						]}
					/>
				</More>
			</Section>

			<Section id="launch-day">
				<p>The rewrite was merged at 4:30 in the morning. Temporal was gone a couple of hours later, so that reports wouldn&apos;t depend on a Temporal Cloud account. Sixteen more pull requests followed by the end of the afternoon. Four were a bot updating version numbers, and most of the others fixed one small thing that was stopping the site from starting.</p>
				<p>Rails wouldn&apos;t start because of a capital C. It expects a class to be named after its file, and the file implied <code>ElasticacheIamToken</code> while the class was called <code>ElastiCacheIamToken</code>. Then it stopped again on the leftover Temporal code. Eight of these fixes came from one branch called <code>fix/allow-alb-params</code>, and only the first was about that.</p>
				<p>The rewrite had also left something out. Clicking a number for an explanation, the original hackathon idea, wasn&apos;t in the new version until December 23.</p>
				<More title="The rest of that day's fixes">
					<DataTable
						head={["What went wrong", "Fix"]}
						rows={[
							["The database proxy refused a connection setting that plain Postgres accepts", "Remove the setting"],
							["A setup job waited on a command the price service didn't have, so it could never finish", "Remove the job and let the service set up its own tables when it starts"],
							["The Rust program crashed because it had two encryption libraries loaded and couldn't pick one", "Pick one for it"],
							["One machine didn't have room for everything", "Use two"],
							["The load balancer couldn't reach the price service, so live prices timed out", "Open the port. There was a second problem behind it, which is further down this page"],
							["The program that sends events to Kafka quit, because the Kafka library passed its sign-in function two arguments and it took one", "Accept the second one"],
						]}
					/>
				</More>
			</Section>

			<Section id="kafka">
				<p>Kafka&apos;s job was to carry price updates and report events between the programs. Amazon&apos;s version of it charges a fixed amount for every hour it exists, however little you send, and that charge is why I took it out.</p>
				{/* UPDATE: David, what made you notice the cost, and are you glad you built it anyway? May the page say what it cost? The pull requests are public and give a figure. */}
				<p>On October 2 I moved those events into a table in the Postgres database the site already had. The Rust program checks the table for new rows four times a second and passes them on to browsers. I started deleting the Kafka cluster seven minutes after merging the change that turned it off.</p>
				<p>I haven&apos;t measured how many updates a second either version can handle, so I can&apos;t tell you what was lost in speed. The Kafka code is still there behind a setting, and some of the docs still say it&apos;s what the live site uses.</p>
			</Section>

			<Section id="one-server">
				<p>Two days later the rest went too, also to bring the cost down. The new setup is one server running everything through Docker Compose, which starts a list of programs from one file, with a small database beside it. The first release failed because a tool misread the semicolons in a command, and the second because the installer tried to copy a file onto itself. The third worked.</p>
				<Figure caption="The same website on launch day and now. The event sender picks up report requests saved in the database and passes them on. Sign-in, stock data and the AI come from outside services in both, so they're left out.">
					<TwoSetups />
				</Figure>
				<p>Deleting the old setup that evening took two tries, because parts of it were protected from being deleted. There&apos;s no spare anymore, so if that one server goes down, the site does too.</p>

				<Subheading id="smaller-database" />
				<p>I also wanted the next size down for the database, but Amazon had none free. So I wrote a job that asked again every twelve hours. Its first run failed because Amazon&apos;s answer was blank where the job expected <code>{"{}"}</code>. The next four found nothing available. On October 9 it got one and opened a GitHub issue to say so.</p>
				<p>I never turned it off. It ran another 137 times with nothing left to do, until GitHub disabled it for inactivity on December 23.</p>
			</Section>

			<Section id="reports">
				{/* UPDATE: David, were reports and live prices really broken on the live site from October 4 to December 26, or was the server patched by hand? The page only says what the released code did. How did you find out? The pull request just says "found by using the app". */}
				<p>In the version I released in October, pressing Generate added &ldquo;AAPL research report&rdquo; to a list and marked it as queued. The code couldn&apos;t get any further than that. There were four things wrong between the button and a report you could read.</p>
				<Figure caption="The steps from the button to a report, and the four faults along the way.">
					<ReportPath />
				</Figure>
				<ol>
					<li>Reports wait in a queue called Valkey until a background worker picks them up. Valkey was in protected mode, where it only answers programs in its own container (the box Docker runs it in). The worker has its own, so it was refused.</li>
					<li>The server only accepts a report with exactly three fields: a summary, the content and a list of claims. The request to the AI never mentioned them.</li>
					<li>The page listed your reports but had no link to open one.</li>
					<li>With all of that fixed, the report was a single short paragraph. The AI is now asked for 500 to 800 words under set headings.</li>
				</ol>
				<p>The second and third had been there since launch day in September. The first came with the move to one server, and I had a fix for it on October 16. It was in a pull request that would also have made the server smaller, and that one is still open. The fix that shipped is from December 25.</p>
				<p>There was a browser test for reports, and it did press Generate. It checked that the report said &ldquo;queued&rdquo;, reloaded the page and pressed Cancel, and all of that worked. The test for the AI step used a ready-made answer that already had the three fields, so it couldn&apos;t notice that the real request never asked for them. Even the queue had a health check, but it ran inside Valkey&apos;s own container, which is the one place protected mode allows.</p>

				<Subheading id="live-prices" />
				<p>When you sign in, Amazon&apos;s sign-in service gives your browser a token, a signed note saying who you are and which app it&apos;s for. The Rust program looked for the app&apos;s name in a field called <code>aud</code>. In these tokens, Amazon puts it in <code>client_id</code>. So from its first version in August, the program refused every signed-in user. The Rails side had been reading <code>client_id</code> the whole time.</p>
				<Figure caption="The Rust test passed because it made its own token, and gave it the field the code was looking for.">
					<TwoTokens />
				</Figure>
				<p>The page hid this well. If no live price arrives, the price card shows Yahoo&apos;s latest quote, with a small line underneath: &ldquo;Provider quote shown while the live feed connects.&rdquo; It was never going to connect.</p>
				<p>I fixed these in December, running the real services together instead of stand-ins, and released it all on December 26. There&apos;s now a test that reaches the queue from another container, and one with a token shaped like Amazon&apos;s. There still isn&apos;t one that reads a real AI answer or waits for a live stock price.</p>
				<More title="Prices that were wrong without looking wrong">
					<p>The same release fixed a few price bugs:</p>
					<ul>
						<li><code>SHOP.TO</code> is Shopify in Toronto, but the symbol got cut at the dot, so the page showed the American listing. <code>BRK.B</code> got cut the same way and just failed.</li>
						<li>London prices arrive in pence, so shown as pounds they were 100 times too high.</li>
						<li>Live prices are the middle of the best buy and sell offers. If nobody is selling, that side arrives as 0, and averaging it in would halve the price, so those updates are now skipped.</li>
					</ul>
				</More>
				<More title="The page that stayed black until you refreshed">
					<p>After a release, a browser could hold on to an old copy of the page that pointed to a script that no longer existed. When it asked for that script, the server sent back the page itself, which isn&apos;t a script, so the screen stayed black. Now a missing script gets a proper &ldquo;not found&rdquo;, and the browser checks for a new page on every visit.</p>
				</More>
			</Section>

			<Section id="ai">
				<p>The explanations, chat and reports all come from Google&apos;s Gemini. The server sends it the company&apos;s figures from Yahoo Finance and tells it to use only those. When the answer comes back, the server throws it out if it&apos;s in the wrong format or cites a source it wasn&apos;t given.</p>
				<p>That catches a made-up source. It doesn&apos;t catch a wrong number with a real source beside it, because the server checks the citation and not the sentence.</p>
				<Figure caption="An invented example where the real gross margin is 46%. The first and last answers look the same to the server.">
					<CitationCheck />
				</Figure>
				<p>Reports are checked less than that. The AI sends a separate list of claims, and those need sources, but the text you read is only checked for length. The report page doesn&apos;t show you the sources either.</p>
				<More title="What happens when you open a company page">
					<ol>
						<li>Your browser gets the page from Caddy, the web server. Caddy also passes requests on to Rails or to the Rust program.</li>
						<li>Rails fetches the figures and price history from Yahoo Finance.</li>
						<li>The Rust program stays connected to Alpaca, a stock data company, saves each update in Postgres and sends it to your browser. The stock prices come from one exchange, IEX, and only for a fixed list of symbols. Anything else shows Yahoo&apos;s latest quote.</li>
						<li>If you click a figure, Rails asks Gemini about it. If the main model takes more than 12 seconds, it tries a second one.</li>
					</ol>
					<p>Each person gets 20 explanations, 30 chat messages and 5 reports an hour.</p>
				</More>
			</Section>

			<Section id="status">
				{/* UPDATE: David, have you seen a live stock price since the December 26 release, and which symbols are live on the server now? If so, change the paragraph below. */}
				{/* UPDATE: David, has anyone besides the three of you used it? Are Reyab and Aryan still involved, and are they happy to be named here? */}
				<p>As of December 26, 2026, the site is up and the repaired version is out. I saw Bitcoin&apos;s price move in the browser before releasing it, but the stock market was closed, so it went out without anyone seeing a live stock price.</p>
				<p>On the Portfolios page you can name a portfolio and nothing else, because there&apos;s no screen for adding what you own. If you sign in with Google and also with a password, you get two separate accounts, even with the same email.</p>
				<p>I also still don&apos;t know how many price updates it can handle. The tools for measuring that are in an <a href="https://github.com/TryIndus/indus/pull/81">open pull request</a>, and what&apos;s left is to run the real tests.</p>
				{/* UPDATE: David, end on your own words here: what would you do differently, or what are you fixing next? */}
			</Section>
		</>
	);
}
