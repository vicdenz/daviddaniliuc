import { DataTable, Figure, makeHeadings, NeedsUpdate } from "@/components/case-study/Blocks";
import { shots, studyUpSections } from "@/content/projects/studyUp";

import { DatabaseChecks, HackathonDay, TutorPrompt } from "./Figures";

const { Section } = makeHeadings(studyUpSections);

export default function StudyUpArticle() {
	return (
		<>
			<Section id="overview">
				<p>StudyUp keeps your courses, deadlines, notes and files in one place, and has an AI tutor that answers questions using the files you uploaded. My team made the first version on June 14, 2025, at the Lovable x Roam International Hackathon, in the Myhal Centre at U of T. It won first place, which came with US$10,000 and an invitation to San Francisco.</p>
				<Figure
					priority
					caption="StudyUp's home page as it looks now. The hackathon version didn't have one."
					shots={[shots.homeToday]}
					update="add a photo from the day, or a recording of the hackathon version if anyone has one"
				/>
				<p>The idea came from our own late nights, with slides, notes and deadlines spread over too many places. We settled on it with less than four hours left, and pitched it to a panel of judges.</p>
				<p>By the last commit of the day you could add your courses and assignments, tick them off and see how far along each course was, plan study sessions on a calendar, and upload a PDF and ask the tutor about it. All of that was saved in a real database. Some other parts were only for show, and I&apos;ll get to those.</p>
				<p>You can <a href="https://study-up-pi.vercel.app/">try it</a> or <a href="https://github.com/vicdenz/study-up">read the code</a>, including every commit from that day. If logging in doesn&apos;t work, the database has probably gone to sleep, which is the last part of this page.</p>
				{/* UPDATE: David, a short section on the pitch would help this page most: what you demoed, what the judges asked or liked, and how you found out you won. */}
				<NeedsUpdate note="David to confirm the full team and who gets credited for what" />
				{/* UPDATE: David, who else was on the team, may they be named, and what did each of you do on the day? Only Reyab is credited publicly. */}
				{/* UPDATE: David, which ideas did you drop before this one? One real example would fit here. */}
				{/* UPDATE: David, is there a public post or photo of the win to link to? Did you go to San Francisco? */}
			</Section>

			<Section id="names">
				<p>Everything had to be built inside Lovable, a site where you describe the app you want and it writes the code. That was a rule of the event, so all 51 commits from that day have Lovable&apos;s bot as their author. Our part was deciding what to ask for, and what to undo.</p>
				<p>The name got undone the most. The first screens said Academic Aura. At 1:32 it became Taski, along with a dark mode, and nine minutes later we took both back out. The second try at Taski lasted 32 seconds. The third one stayed until 3:08, when the app became StudyUp.</p>
				<Figure caption="The day, from the commit times. The two thin slivers are the short tries at Taski.">
					<HackathonDay />
				</Figure>
				<p>It didn&apos;t become StudyUp everywhere, though. At 3:40 the sidebar said StudyUp, the notebook said Academic Aura and the login page said Taski. The last commit of the day, at 5:24, fixes the login page.</p>
				{/* UPDATE: David, where did "Academic Aura" and "Taski" come from? */}
			</Section>

			<Section id="tutor">
				<p>The tutor could chat by 12:49, through Google&apos;s Gemini model, but it knew nothing about your files. For a while after three o&apos;clock we were mostly busy with its answers spilling out of their box.</p>
				<p>Just before the planned code freeze at 3:45, it finally got the course&apos;s files. More exactly, it got their names and types, and a note saying it couldn&apos;t open them. A minute later we added a banner above the chat. If your course had three files, it said &ldquo;This chat has context from 3 course material(s).&rdquo;</p>
				<Figure caption="What the tutor gets about a PDF, shortened. The file name is made up, but the wording is from the code.">
					<TutorPrompt />
				</Figure>
				<p>It could read text files about twenty minutes later. PDFs took three tries and worked at 5:07.</p>
				{/* UPDATE: David, did the day run to the planned times, and which version did you demo? Nothing records it, so the page doesn't say. */}
				<p>The way it reads them hasn&apos;t changed much. Your browser pulls the text out of the file when you upload it, and all of that text gets pasted in front of your question. There&apos;s no search step that picks the useful pages, so if a course has more than 50,000 characters of text, the tutor returns an error.</p>
				<p>It also gets each question by itself, so it can&apos;t see its own last answer. Asking it to &ldquo;explain that again&rdquo; doesn&apos;t work, because it doesn&apos;t know what &ldquo;that&rdquo; was.</p>
			</Section>

			<Section id="buttons">
				<p>Some of the app was only a screen with nothing behind it yet. These are all from that day:</p>
				<DataTable
					head={["On the screen", "What it did"]}
					rows={[
						["Add study session", "Said “Study session created successfully!” and saved nothing. That took five more commits to fix"],
						["Upload progress bar", "Went up 10% every 0.2 seconds, however the upload was going"],
						["Study streak and hours", "12 days and 28 hours, for everyone. The hours were later swapped for “Total notes”, which was 24 for everyone"],
						["Notebook", "The same three notes for everyone, on quantum mechanics, calculus and World War II. New Note, Ask AI and Quiz Me did nothing"],
					]}
				/>
				<p>The notebook became real the next night, with a button that wrote an AI summary of your note. The summary was the first 100 characters of the note with &ldquo;...&rdquo; on the end, followed by the message &ldquo;AI summary generated!&rdquo; It did that until July 2026, when I connected it to Gemini.</p>
			</Section>

			<Section id="cleanup">
				<p>Reyab Saluja wrote a README on June 25, 2025, and then nobody touched the code for 13 months. I came back to it on July 29, 2026, and moved it off Lovable. It had no tests at all, so most of the 37 commits I made the next day were about adding some and getting it to deploy.</p>
				<p>I was still finding dead buttons by the end of that week. View and Download on the upload page had never been connected to anything. I also limited the tutor to 30 questions an hour for each person, and then redid the interface.</p>
				{/* UPDATE: David, why did you come back to it in July 2026? And which AI tools did you use for this part, and how did you check their work? One or two sentences belong here. */}
			</Section>

			<Section id="database">
				<p>StudyUp runs on Supabase&apos;s free plan, which pauses a project when nobody uses it for a while. So since October 28, a small job on GitHub has sent the database a request every day to keep it awake.</p>
				<p>It hasn&apos;t really worked. On 15 of the 58 days it ran, up to December 26, it couldn&apos;t find the database at all. It was probably paused, but the logs only say that its address didn&apos;t exist.</p>
				<Figure caption="The daily checks from October 28 to December 26, 2026, by day of the month. Two days had no check.">
					<DatabaseChecks />
				</Figure>
				<p>It has answered every day since December 17. Nothing about the job has changed, though, so it could happen again.</p>
				{/* UPDATE: David, did you know about the November and December gaps, and did you restart the database by hand? Does anyone use the site? */}
			</Section>
		</>
	);
}
