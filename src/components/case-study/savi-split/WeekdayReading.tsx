"use client";

import { useId, useState, type CSSProperties } from "react";

import styles from "./Interactive.module.css";

// Toronto in late November is UTC−5. The bank transaction is dated Saturday
// Nov 28 and stored as 2026-11-28T00:00:00Z. The dinner is entered in the app on
// Friday Nov 27 at the chosen local time.
const OFFSET_HOURS = -5;
const FRIDAY = "Friday";
const SATURDAY = "Saturday";

type Reading = { day: string; correct: boolean };

function formatTime(minutes: number) {
	const hours = Math.floor(minutes / 60);
	const rest = minutes % 60;
	const suffix = hours >= 12 ? "pm" : "am";
	const twelve = hours % 12 === 0 ? 12 : hours % 12;
	return `${twelve}:${String(rest).padStart(2, "0")}${suffix}`;
}

function utcLabel(minutes: number) {
	const utc = minutes - OFFSET_HOURS * 60;
	const day = utc >= 24 * 60 ? 28 : 27;
	const time = utc % (24 * 60);
	return `2026-11-${day}T${String(Math.floor(time / 60)).padStart(2, "0")}:${String(time % 60).padStart(2, "0")}:00Z`;
}

export default function WeekdayReading() {
	const id = useId();
	const [minutes, setMinutes] = useState(19 * 60);
	const utcMinutes = minutes - OFFSET_HOURS * 60;
	const appUtcDay = utcMinutes >= 24 * 60 ? SATURDAY : FRIDAY;
	const appIsMidnightUtc = utcMinutes === 24 * 60;

	const attempts: { name: string; app: Reading; bank: Reading }[] = [
		{
			name: "1. Compare days in UTC",
			app: { day: appUtcDay, correct: appUtcDay === FRIDAY },
			bank: { day: SATURDAY, correct: true },
		},
		{
			name: "2. Use the phone's time zone",
			app: { day: FRIDAY, correct: true },
			bank: { day: FRIDAY, correct: false },
		},
		{
			name: "3. Treat midnight UTC as a date",
			app: { day: appIsMidnightUtc ? SATURDAY : FRIDAY, correct: !appIsMidnightUtc },
			bank: { day: SATURDAY, correct: true },
		},
		{
			name: "4. Check if it came from a bank",
			app: { day: FRIDAY, correct: true },
			bank: { day: SATURDAY, correct: true },
		},
	];

	// Timeline: Friday noon to Saturday 6am, Toronto time. The slider covers the
	// part up to 11:30pm at the same scale, so its thumb sits above the dinner line.
	const start = 12 * 60;
	const end = 30 * 60;
	const latest = 23 * 60 + 30;
	const pct = (value: number) => ((value - start) / (end - start)) * 100;

	return (
		<div className={styles.widget}>
			<label className={styles.sliderField} htmlFor={`${id}-time`}>
				<span>Dinner time in Toronto, Friday November 27</span>
				<strong>{formatTime(minutes)}</strong>
			</label>
			<div className={styles.timeline}>
				<input
					id={`${id}-time`}
					className={styles.slider}
					style={{ "--reach": pct(latest) / 100 } as CSSProperties}
					type="range"
					min={start}
					max={latest}
					step={30}
					value={minutes}
					onChange={(event) => setMinutes(Number(event.target.value))}
					aria-valuetext={`${formatTime(minutes)} Friday in Toronto, ${utcLabel(minutes)}`}
				/>
				<div className={styles.dayBands} aria-hidden="true">
					<span className={styles.markerBank} style={{ left: `${pct(19 * 60)}%` }}>bank date (midnight UTC)</span>
					{[
						{ zone: "Toronto", midnight: 24 * 60 },
						{ zone: "UTC", midnight: 19 * 60 },
					].map(({ zone, midnight }) => (
						<div key={zone} className={styles.band}>
							<b>{zone}</b>
							<span style={{ width: `${pct(midnight)}%` }}>Fri<i> Nov 27</i></span>
							<span className={styles.bandNext}>Sat<i> Nov 28</i></span>
						</div>
					))}
					<span className={styles.markerApp} style={{ left: `${pct(minutes)}%` }}>dinner</span>
				</div>
			</div>

			<p className={styles.hint}>
				The dinner is stored as <code>{utcLabel(minutes)}</code> and the bank transaction as <code>2026-11-28T00:00:00Z</code>.
			</p>

			<div className={styles.tableWrap}>
				<table className={styles.readings}>
					<caption className={styles.visuallyHidden}>The weekday each version gives</caption>
					<thead>
						<tr>
							<th scope="col">Version</th>
							<th scope="col">Dinner you typed in <span>should be Friday</span></th>
							<th scope="col">Bank transaction, Nov 28 <span>should be Saturday</span></th>
						</tr>
					</thead>
					<tbody aria-live="polite">
						{attempts.map((attempt) => (
							<tr key={attempt.name}>
								<th scope="row">{attempt.name}</th>
								{[attempt.app, attempt.bank].map((reading, index) => (
									<td key={index} className={reading.correct ? styles.ok : styles.bad}>
										{reading.day} <span>{reading.correct ? "✓ right" : "✗ wrong"}</span>
									</td>
								))}
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</div>
	);
}
