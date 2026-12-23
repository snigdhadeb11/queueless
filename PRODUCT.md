# QueueLess | Product brief and review

## Hypothesis
A student at a busy print counter may be willing to leave the physical line if they can see their place and trust the return rule. The goal is less time standing nearby, not a claim of faster service.

## Roles and journey
Staff open a desk → visitor takes a numbered ticket → checks the estimate → stays or steps away → returns at the back if away → staff calls and closes the ticket. A walk-in can join through staff.

## Alternatives
[Waitwhile](https://waitwhile.com/event-waitlist/) supports QR registration and message updates. [Google popular times](https://support.google.com/business/answer/6263531) gives venue-level context. QueueLess explores a small, single-counter workflow using numbered tickets without collecting contact details. The trade-off is no background notification or durable recovery.

## Priorities
|Priority|Requirement|Release check|
|---|---|---|
|P0|Order and visibility|One active number, ordered waiting list and a visible operator action.|
|P0|Admission control|Paused entry blocks new arrivals but service continues.|
|P0|Fairness|Away releases a position. Return preserves the number at the back.|
|P1|Live pilot|Host issues a link and QR. Visitors can only request changes to their ticket.|
|Later|Recovery, abuse prevention, authenticated operators|Needed before use with real customers.|

Estimate = configured service minutes × (waiting tickets ahead + one if someone is being served). It assumes a full remaining service interval. It ignores job size. A free counter can still require manual calling.

## Proposed test
Run two matched mock rushes with equal service times and the same number of volunteers. Alternate which condition uses paper tokens. Have one person step away and another miss a turn. Record anonymous ticket ID, join time, actual minutes beside the counter, predicted wait, call time, attendance and completion. Include abandoned tickets separately.

Primary outcome = median minutes physically waiting per completed ticket. Guardrails = missed calls / total calls, abandoned tickets / joins and idle minutes while a queue exists. Check absolute wait prediction error. If missed calls rise, test clearer return prompts before adding venues. If estimates are consistently low, show ranges and validate them in another round.

## Evidence and resume language
Eight automated checks cover ticket lifecycle and estimates. No customer time savings measured.

Built a two-sided virtual queue prototype and defined a controlled pilot to balance time away from the counter against missed turns.
