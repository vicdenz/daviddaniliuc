---
name: project-deep-dive
description: Build or revise a long-form project deep dive (case study) page on David's site at /projects/<slug>, in the same format as the Savi Split case study. Use when David asks for a project page, case study, deep dive or write-up of a project for the website, or asks to bring another project (Indus, StudyUp, …) up to the Savi Split format.
---

# Project deep dive

A deep dive is David, a student, showing someone what he built, how it works and what he got wrong. It is built around three to five problems the project had to solve; everything that is only reference sits in collapsed rows. It should never read like a pitch. The worked example is Savi Split: `/projects/savi-split`. Read it before starting:

- `src/app/projects/savi-split/page.tsx`: route and metadata
- `src/content/projects/saviSplit.ts`: header facts, section outline and screenshot list
- `src/components/case-study/savi-split/SaviSplitArticle.tsx`: the article
- `src/components/case-study/savi-split/{Diagrams,Charts,LeftoverCents,WeekdayReading}.tsx`: project figures

Shared pieces (reuse, don't copy): `src/components/case-study/` has `CaseStudyLayout`, `TableOfContents`, `Blocks` (`makeHeadings`, `Figure`, `Shots`, `Video`, `DataTable`, `More`, `Callout`, `CodeBlock`, `NeedsUpdate`), `svg.tsx` (`Diagram`, `Box`, `Arrow`, `Sequence`, `Timeline`, `Cases`, `ByWidth`), `palette.ts` and `CaseStudy.module.css`.

## 1. Gather before writing

- Ask David for the sources: draft text, notes, PR list, screenshots, recordings, data. Write from those only. Never invent facts, numbers, quotes or credits; if something is missing, tag it (step 6) or ask.
- Ask David before deciding anything that is his call: what to leave out, whether to show code, the closing reflection, anything about other people.
- Publishing rules, always:
  - Only David's own work, product screenshots and approved text go on the page. Teammates' work appears only as context, credited by name in the caption ("Built by …").
  - No emails, meeting links, internal URLs, private repo links, staff contact details, tokens or real customer data. Check every image and sampled video frames yourself; crop or blank anything risky in the published copy and leave the originals alone. QR codes count as links.
  - Code: at most a few short excerpts under ~20 lines, and only David's.
  - Status claims carry a date ("As of December 14 …") and never say users have a feature unless that is confirmed.

## 2. Page anatomy

Header (from the `meta` object):
- Eyebrow `Project · <period>`, title, and a plain `tagline` of one or two sentences: what it is, who made it and what the page covers.
- `stats`: leave out. A row of big numbers reads as a scoreboard; put each number next to the thing it explains.
- `details` in the left rail: Team (everyone, alphabetical by surname), Partner or context, Course if there was one, My part, Stack.

Pick the stories first. A story has stakes, a wrong turn and a fix ("review broke my fix", "the third attempt"). List every candidate, keep the three to five best, and turn the rest into short summaries or `More` rows. If a topic only says what exists, it is reference, not a story.

Pick the shape that fits the project. Course and capstone write-ups were the weakest student posts we studied, because they read like the report handed in for marks, so don't copy that shape for any of these.

| Project | Shape | Prose |
|---|---|---|
| Team course project with a company (Savi Split) | what it is → my part → three or four problems → team → where it stands | 1,200–2,000 words |
| Platform built over months (Indus) | the small reason it started → first version → turning points as headings (what broke, what was replaced and why) → who did what → state today, including unflattering facts | 1,200–1,800 words |
| Hackathon win (StudyUp) | what it is and that it won, said once → the idea scramble → how it works in a few lines → what broke, was cut or faked → what it can't do → what happened after | 500–1,000 words |

Sections, in this order for a team project (adapt for the other two):
1. **Opening** (`overview`): start from a scene, a person or an annoyance, never from the category ("a hackathon is…"), the course ("for this course we were asked to…") or David's CV. Within about 90 words a friend outside CS should know what it is, who made it and why anyone would bother, plus one honest limit. Then Figure 1 (the start-to-finish recording with one or two stills, poster frame chosen to show the idea). Figure 1 must start inside the first screen at 1280×860. Then who it was for, who built it, which part was David's, and what the rest of the page goes through.
2. **The stories**: open with the problem in one or two sentences a non-engineer follows, then what was tried, what broke, what held, and the evidence. One or two figures each. Put an interactive figure straight after the problem, before the explanation.
3. **What it looks like**: a short section on the interface.
4. **The rest of the team** (if a team project): one line per area with full names, one figure, screens in `More`. Every teammate stays credited in visible text, not only in a collapsed row.
5. **Shipping**: what was hard about getting it merged or launched, with one chart.
6. **Where it stands**: dated status and what's missing, two paragraphs.
7. **Looking back**: short and specific, ending on what happens to the thing now or the part still worth fixing. It has to come from David. Never draft it as him: keep a `Callout label="Placeholder"` with an `UPDATE:` comment and tell him. If his essays or the team's slides already say something useful, show it to him as a suggestion instead of publishing it. If the last paragraph could sit on someone else's project page unchanged, cut it.

Headings are plain and in sentence case: "The leftover cent", "What if someone deletes their account?", "Getting it merged". No headlines ("A 16-Minute Pause Broke My Fix", "You Paid $40. You Spent $24.") and no drama ("The Hardest Part").

`<More title="…">` rows hold rules tables, edge cases, code, secondary diagrams and extra screenshots. The title says what's inside. The main text must make sense with every row closed. Figures inside are unnumbered by design.

Budget with every row closed: the word range in the table above, and roughly one figure per 150–300 words (8–12 at most).

## 3. Writing rules

Sound like a student explaining his project to a friend who also codes. Two references: shopify.engineering, which David picked, for order (background, problem, what was tried, why it failed, what worked, where it still falls short), and good student posts for voice. The best of those are [Moses's people counter](https://www.amoses.dev/blog/upl-people-counter/), [Chiacchieri's robot capstone](http://glench.com/make/nodejs-robot/) for a team, [Winans's nice!nano](https://nick.winans.io/blog/nice-nano/) for a platform and [kryzp's first hackathon](https://kryzp.github.io/posts/first-hackathon) for a hackathon. Learn from them; don't borrow lines.

What makes those sound like a person:
- Odd, exact, true details carry the voice. Added jokes don't. Look for them in the notes, commit history and chat logs, and ask David when there aren't any.
- Show the option that was dropped and the real reason, even when it's dull ("Sam had used it once and we had eight hours").
- Each section has something that happened, not only how it works. Don't open every section the same way (hypothetical, problem, fix).
- Keep doubt where it exists: "I think", "as far as I can tell".
- "I" for David's work, "we" only for joint work, a name for anyone else's, including the parts he didn't build.
- An award gets one plain sentence. A number sits inside a moment, never in a banner.
- One unfixed flaw is stated where it belongs, not saved for "future work".
- AI tools: one or two sentences where relevant, saying what the tool did, what David did and how he checked it. No disclaimer, no advert.
- Casual in what it admits, not in grammar.

Cut on sight: seamless, robust, leverage, empower, intuitive, powerful, journey, passionate, "the key insight", "at scale" (unless it was), lists of three adjectives, and a moral at the end of a section.

- Connect sentences with "so", "because", "but". A run of short, punchy sentences sounds like an ad.
- Say what went wrong and why, in the first person: "Then I used the phone's time zone, which fixed the dinners and broke the bank transactions."
- Explain a term the first time, or use the everyday word: "a marker stays behind" rather than "a tombstone".
- Concrete examples with real amounts and names beat general statements.
- No bold lead-ins used as punchlines, no slogans, no closing one-liners, no "X, not Y" contrasts for effect, no superlatives about the work.
- Say what it can't do yet, and who found each problem. If a bot or automated reviewer found it, say that.
- Don't invent feelings or motives for David ("I loved", "I was surprised"). Use facts from the sources, and suggest places where a sentence of his own would help.
- Read it aloud. If a line would sound odd said to a friend, rewrite it.
- First person for David's work, names for everyone else's.
- One idea per figure. Captions say in plain words what the reader is looking at; credit goes after: `credit="Name"`.
- Don't follow a diagram with a table that says the same thing. Tables are for real comparisons (who sees what, rule → reason, bug → fix).
- No notes to David, file names or TODOs in the published text. Those go in `{/* UPDATE: … */}` comments or `NeedsUpdate` tags.

## 4. Figures

- Screenshots: `Figure shots={[…]}` with entries from the `shots` map in the content file (`phone()` for 1206×2622, `small()` for 600×1304, `wide()` for browser or desktop captures). `layout="grid"` for 4+ phones, `"stack"` for wide images. Alt text describes what's on screen.
- Video: `<Shots lead={<Video … />} shots={[…]} />` puts a recording in the same row as its stills. Videos are silent MP4s with a poster frame and `preload="metadata"`.
- Diagrams: hand-drawn SVG with `Diagram`, `Box`, `Arrow` and `Sequence`, colours from `palette.ts`. Each needs a `title` and `description`. Design them at ~680 px wide with 12–14 px text, and give each a phone layout around 300 px wide so nothing scrolls sideways: `ByWidth wide={…} compact={…}`, or `Timeline` and `Cases`, which stack. `Sequence` makes its own phone version.
- Charts: same primitives, data copied from the source CSVs into the component, real axis labels and units.
- Interactive figures: pass `interactive` to `Figure` for the "Try it" panel. At most two per page, only where playing with the input teaches the point (e.g. the leftover-cents splitter). Keyboard-operable, labelled controls, no animation.
- Numbering is automatic (CSS counter); never write "Figure 3" in the text.

Image prep (stills to WebP, videos copied with a poster):

```bash
cwebp -quiet -q 82 -resize 1600 0 in.png -o public/projects/<slug>/name.webp   # drop -resize if ≤1600 wide
ffmpeg -loglevel error -y -ss 0.5 -i public/projects/<slug>/clip.mp4 -frames:v 1 -q:v 4 public/projects/<slug>/clip-poster.jpg
ffprobe -v error -show_entries stream=codec_type -of csv=p=0 clip.mp4   # must print only "video"
```

## 5. Files for a new deep dive

1. `src/content/projects/<camelSlug>.ts`: export `<x>Meta: CaseStudyMeta` (title, period, summary, tagline, stats?, details), `<x>Sections: CaseStudySection[]` (every `h2` id, with `children` for `h3` ids) and the `shots` map.
2. `src/components/case-study/<slug>/<Name>Article.tsx`: `const { Section, Subheading } = makeHeadings(<x>Sections);` then one `<Section id="…">` per outline entry. Headings come from the outline, so the contents and the page can't drift.
3. Project figures beside it (`Diagrams.tsx`, `Charts.tsx`, interactive components as `"use client"` files). Import `colors` from `@/components/case-study/palette`, never from a `"use client"` module.
4. `public/projects/<slug>/`: WebP stills, MP4s, posters.
5. `src/app/projects/<slug>/page.tsx`: `metadata` (`"<Title> — David Daniliuc"`, description from `summary`) and `<CaseStudyLayout meta sections><Article /></CaseStudyLayout>`.
6. `src/content/portfolio.ts`: set `caseStudy: "/projects/<slug>"` on the project so the home page links to it.

## 6. Tag what needs new material

Anything waiting on a recapture, a recording or a fact gets `update="…"` on its `Figure`, or a `<NeedsUpdate note="…" />`. These red badges show only in `npm run dev`, never in production. Before finishing, grep `update=`, `NeedsUpdate` and `UPDATE:` and list every tag for David.

## 7. Check before saying it's done

- Get a cold read: give a fresh reviewer only the rendered page and ask for the reactions of a skimmer, a CS student and a senior engineer. Fix, then use a new reviewer, until what's left needs David.
- Check every new fact an edit adds against the sources, including which folder it came from. Dates, times and charts use the reader's time zone, and the text and charts must agree.
- Never publish something David hasn't confirmed as his own knowledge or opinion ("I don't know of…", "I was surprised"). Put it in an `UPDATE:` comment and ask.

- Tone test: read the headings, first paragraphs and captions as a stranger. Anything that sounds like marketing or a conference talk gets rewritten. If two figures in a row look alike, cut one.
- Open every `More` row at 375 px and check there is still no sideways page scroll.
- Browser at 1280, 768 and 375 px: no sideways page scroll, Figure 1 in the first desktop screen, contents sticky on desktop and collapsed on phones, every contents link and a cold `#hash` load lands on its heading.
- Every figure renders, numbering runs in order, every image has alt text, both videos play.
- Grep the page source and `public/projects/<slug>/` for `@`, internal hostnames and private repo names.
- Respect the repo rules in CLAUDE.md/AGENTS.md: shared loader, backdrop, footer, fonts and reduced motion untouched; no new heavy dependencies without asking.
- `npm run lint`, then stop the dev server and `npm run build`.
- Send David desktop and mobile screenshots and the list of open tags and decisions. Commit with short plain messages; don't push or deploy unless he asks.
