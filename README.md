# First Issue

**A gentler first step into open source.** First Issue helps new contributors find a beginner-labeled issue in a familiar community, then measures which onboarding experience gets more people to shortlist an issue.

> Built for the Flagsmith Experimentation Hackathon, Track 01: Test Something Real.

## The problem

Many people who want to contribute to open source get stuck before they open a repository. A large issue list gives them nowhere to begin; a guided prompt may help them find a comfortable first step. First Issue tests that specific choice using live open GitHub issues, not a fabricated task list.

## The experiment

- **Hypothesis:** a short guided route will increase the number of visitors who shortlist a beginner-labeled issue compared with a search-first experience.
- **Control:** `guided` — pick a familiar topic, see a small guided start.
- **Treatment:** `browse` — search and filter before choosing a topic.
- **Primary metric:** `issue_shortlisted`, occurrence per identity, expected to increase.
- **One changed variable:** the discovery/onboarding layout. The issue cards and action are the same.
- **Assignment:** Flagsmith multivariate feature `first_contribution_onboarding`, split 50/50.

The app loads current open issues from GitHub's public Issues Search API for the selected topic. If GitHub is unavailable or rate-limited, clearly labeled search shortcuts remain available. Saving an issue keeps its URL on this device and emits `issue_shortlisted` in live Flagsmith mode.

## Run locally

```bash
npm install
npm run dev
```

The default is **Preview mode**. It lets you inspect both layouts, but it does not call Flagsmith or send experiment events. Open **The experiment** and use the Guided/Browse preview selector to compare them.

## Connect Flagsmith Experimentation

Experimentation is currently in beta. A connected warehouse is required for experiment events and results. Follow the current [Flagsmith experiment guide](https://docs.flagsmith.com/experimentation/run-an-experiment) and use these exact names:

1. In a Flagsmith Cloud project, connect a warehouse to the environment you will use.
2. Create an enabled multivariate feature called `first_contribution_onboarding` with control value `guided` and a labeled variation with value/key `browse`.
3. Create a metric named **Issue Shortlisted**: aggregation **Occurrence**, direction **Up**, event name `issue_shortlisted`.
4. Create a 50/50 experiment for the feature. Attach the metric with expected direction **Increase**, then start the experiment.
5. Copy the environment's **client-side** key into `.env.local`:

   ```dotenv
   VITE_FLAGSMITH_ENVIRONMENT_KEY=your_client_side_environment_key
   VITE_EXPERIMENT_MODE=1
   ```

6. Restart the dev server. The status chip should show `FLAGSMITH · GUIDED` or `FLAGSMITH · BROWSE`. Open the experiment panel to verify the assigned experience. Shortlist an issue; the same identified browser visitor is used for assignment and conversion.

The client-side environment key is intended for browser SDKs. Never put a Flagsmith server-side or admin API key in `.env.local` or the browser bundle. Do not commit `.env.local`.

## Optional synthetic traffic

The hackathon accepts simulated visits. Use the script only after the experiment is running and the warehouse is connected:

```powershell
$env:FLAGSMITH_ENVIRONMENT_KEY = "your_client_side_environment_key"
npm run simulate -- 120
```

The script creates unique `synthetic-*` identities and gives both variations the same conversion probability. It tests that assignments and events reach Flagsmith; **it does not manufacture a winning result or represent real users**. Keep any reported result labeled as synthetic. Wait for ingestion, refresh the experiment results in Flagsmith, and follow its current analysis guidance.

## Demo flow

1. State the problem: a first-time contributor often does not know where to begin.
2. Show a live GitHub issue and both discovery layouts. State which one the current visitor received.
3. Shortlist an issue and show that the action appears in the local shortlist.
4. Show the Flagsmith feature, metric, experiment split, exposure, event and result. Make clear whether the traffic was real or synthetic.
5. Explain the decision rule: keep the treatment only if the experiment's evidence supports it; otherwise keep learning or retain control.

## Stack

- React + Vite
- Flagsmith JavaScript SDK with Events enabled
- GitHub Issues Search API (public, unauthenticated)
- Local storage for an anonymous stable visitor identity and device-local shortlist

## Sources

- [Hackathon challenge, tracks and scorecard](https://www.wemakedevs.org/hackathons/flagsmith)
- [Hackathon rules](https://www.wemakedevs.org/hackathons/flagsmith/rules)
- [Flagsmith: Run an Experiment](https://docs.flagsmith.com/experimentation/run-an-experiment)
- [Flagsmith: Create Metrics](https://docs.flagsmith.com/experimentation/create-metrics)
- [GitHub Issues Search API](https://docs.github.com/en/rest/search/search#search-issues-and-pull-requests)

## AI assistance

OpenAI Codex assisted with research, implementation and documentation. The project owner should review the implementation and be ready to explain the experiment and SDK integration.
