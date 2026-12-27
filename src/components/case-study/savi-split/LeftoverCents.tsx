"use client";

import { useId, useState } from "react";

import styles from "./Interactive.module.css";

const MAX_CENTS = 100_000_000; // $1,000,000.00
const MIN_PEOPLE = 2;
const MAX_PEOPLE = 12;

/** The server's rule: integer cents, divide before multiplying, then hand out leftover cents in a fixed order. */
function distribute(total: number, weights: readonly number[]) {
	const sum = weights.reduce((a, b) => a + b, 0);
	const out = weights.map((w) => Math.floor(total / sum) * w + Math.floor(((total % sum) * w) / sum));
	let remaining = total - out.reduce((a, b) => a + b, 0);
	const extra = weights.map(() => 0);
	for (let i = 0; remaining > 0; i = (i + 1) % weights.length) {
		if (weights[i] > 0) {
			out[i]++;
			extra[i]++;
			remaining--;
		}
	}
	return { out, extra };
}

function parseCents(value: string): number | null {
	const match = /^\s*\$?\s*(\d{0,7})(?:\.(\d{0,2}))?\s*$/.exec(value);
	if (!match || (match[1] === "" && !match[2])) return null;
	const cents = Number(match[1] || 0) * 100 + Number((match[2] ?? "").padEnd(2, "0"));
	return cents > 0 && cents <= MAX_CENTS ? cents : null;
}

const money = (cents: number) => `$${(cents / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function LeftoverCents() {
	const id = useId();
	const [amount, setAmount] = useState("100.00");
	const [people, setPeople] = useState(3);
	const total = parseCents(amount);

	const naiveShare = total === null ? 0 : Math.round(total / people);
	const naiveSum = naiveShare * people;
	const result = total === null ? null : distribute(total, Array.from({ length: people }, () => 1));
	const leftover = result ? result.extra.reduce((a, b) => a + b, 0) : 0;
	const difference = total === null ? 0 : naiveSum - total;

	return (
		<div className={styles.widget}>
			<div className={styles.controls}>
				<label className={styles.field} htmlFor={`${id}-amount`}>
					<span>Total</span>
					<span className={styles.money}>
						<span aria-hidden="true">$</span>
						<input
							id={`${id}-amount`}
							inputMode="decimal"
							autoComplete="off"
							value={amount}
							onChange={(event) => setAmount(event.target.value.replace(/[^\d.]/g, ""))}
							aria-invalid={total === null}
							aria-describedby={`${id}-amount-help`}
						/>
					</span>
				</label>
				<div className={styles.field}>
					<span id={`${id}-people-label`}>People</span>
					<div className={styles.stepper} role="group" aria-labelledby={`${id}-people-label`}>
						<button type="button" onClick={() => setPeople((n) => Math.max(MIN_PEOPLE, n - 1))} disabled={people <= MIN_PEOPLE} aria-label="One fewer person">−</button>
						<output aria-live="polite">{people}</output>
						<button type="button" onClick={() => setPeople((n) => Math.min(MAX_PEOPLE, n + 1))} disabled={people >= MAX_PEOPLE} aria-label="One more person">+</button>
					</div>
				</div>
			</div>
			<p id={`${id}-amount-help`} className={total === null ? styles.error : styles.hint}>
				{total === null ? "Enter an amount from $0.01 to $1,000,000.00, with at most two decimals." : "You paid, so you're first in the list and get the first leftover cent."}
			</p>

			{result && total !== null && (
				<div aria-live="polite">
					<ol className={styles.shares}>
						{result.out.map((cents, index) => (
							<li key={index} className={result.extra[index] ? styles.shareExtra : undefined}>
								<span>{index === 0 ? "You" : `Friend ${index}`}</span>
								<span className={styles.bar} aria-hidden="true">
									<span style={{ width: `${(cents / Math.max(...result.out)) * 100}%` }} />
								</span>
								<strong>{money(cents)}</strong>
								<span className={styles.tag}>{result.extra[index] ? `+${result.extra[index]}¢ leftover` : ""}</span>
							</li>
						))}
					</ol>
					<dl className={styles.summary}>
						<div>
							<dt>How we do it</dt>
							<dd>{money(result.out.reduce((a, b) => a + b, 0))} <span className={styles.ok}>adds up</span>{leftover > 0 && <> · {leftover} leftover cent{leftover > 1 ? "s" : ""} handed out</>}</dd>
						</div>
						<div>
							<dt>Rounding each share</dt>
							<dd>
								{people} × {money(naiveShare)} = {money(naiveSum)}{" "}
								{difference === 0 ? <span className={styles.ok}>adds up</span> : <span className={styles.bad}>{Math.abs(difference)}¢ {difference > 0 ? "over" : "short"}</span>}
							</dd>
						</div>
					</dl>
				</div>
			)}
		</div>
	);
}
