import { Flagsmith } from '@flagsmith/nodejs';

const environmentKey = process.env.FLAGSMITH_ENVIRONMENT_KEY;
if (!environmentKey) {
  console.error('Set FLAGSMITH_ENVIRONMENT_KEY to the client-side key for the experiment environment.');
  process.exit(1);
}

const userCount = Math.max(2, Math.min(500, Number(process.argv[2]) || 120));
const client = new Flagsmith({ environmentKey, enableEvents: true });
let enrolled = 0;
let converted = 0;
const exposureCounts = new Map();

try {
  for (let index = 0; index < userCount; index += 1) {
    const identity = `synthetic-${Date.now()}-${index}`;
    const flag = await client.getExperimentFlag('first_contribution_onboarding', identity);
    if (!flag?.experiment?.inExperiment || !flag.variant) continue;
    enrolled += 1;
    exposureCounts.set(flag.variant, (exposureCounts.get(flag.variant) || 0) + 1);

    // Equal conversion probability across variants: this only smoke-tests event delivery.
    // It deliberately does not manufacture a winning variant or a treatment effect.
    if (Math.random() < 0.18) {
      await client.trackEvent('issue_shortlisted', { identifier: identity });
      converted += 1;
    }
  }
} finally {
  await client.close();
}

console.log(JSON.stringify({
  notice: 'Synthetic events are labeled by their identity prefix and are not real participant behavior.',
  requested: userCount,
  enrolled,
  conversionsSent: converted,
  exposuresByVariant: Object.fromEntries(exposureCounts),
}, null, 2));
