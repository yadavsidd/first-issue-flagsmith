# Demo video outline (about 2 minutes)

**0:00–0:20 — Problem**  
“Open source has room for new contributors, but the first issue can feel like a maze. First Issue helps someone find a real beginner-labeled issue in a community they already recognize.”

**0:20–0:45 — Product**  
Show the page and the live GitHub issue results. Select a topic, open an issue, and shortlist it. Show the local shortlist drawer. If GitHub is falling back, say so and open the linked GitHub search directly.

**0:45–1:15 — Experiment**  
Open “The experiment”. State the hypothesis and the single thing that changes. In the connected build, point to the visible Flagsmith assignment. Show the other layout in the dashboard or a separate Preview-mode browser session; never present a preview switch as a live assignment.

**1:15–1:45 — Measurement**  
Show the Flagsmith feature, 50/50 experiment, `issue_shortlisted` occurrence metric, exposures and results. Identify whether visits were real or synthetic. Do not imply a winner if the sample is too small or the interval is inconclusive.

**1:45–2:00 — Close**  
“Flagsmith assigns the experience and joins the exposure to the first shortlist event. We can now decide from evidence whether a guided first step helps more contributors begin.”

## Capture checklist

- Record the browser at a readable desktop size, with the project and experiment already loaded.
- Remove personal tabs and notifications; do not show environment keys.
- Ensure the chosen build visibly says `FLAGSMITH · GUIDED` or `FLAGSMITH · BROWSE`.
- Show enough Flagsmith dashboard to prove a real experiment exists; hide account identifiers or secrets.
- Say “synthetic traffic” whenever the data came from `npm run simulate`.
- Verify the uploaded video link is accessible to judges before submitting.
