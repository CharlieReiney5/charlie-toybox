# charlie-toybox

## Bandits for Dummies

[`bandits-for-dummies/`](bandits-for-dummies/index.html) is a set of hands-on lessons on how multi-armed bandit algorithms work. It starts with a game where you play the bandit yourself, then moves on to modules showing how bandits are used in real products.

Play it online at https://charliereiney5.github.io/charlie-toybox/, or open `bandits-for-dummies/index.html` in a browser. It is a menu that links to every module. There is no build step and no dependencies: each module is one HTML file that loads the shared `shared.js` (random draws, Thompson-sampling helpers, charts) and `shared.css` (base styles) from the same folder.

| File | What it is |
|---|---|
| `index.html` | Menu of modules |
| `button-bandit.html` | Button Bandit, the game |
| `marketing.html` | Digital marketing: website/CX testing, pricing, promotions, budget allocation |
| `clinical.html` | Clinical trials: adaptive allocation, ethics, Thompson sampling's origins |
| `routing.html` | Server and network routing: costs and changing conditions |
| `shared.js`, `shared.css` | Code and styles every module reuses |

## Button Bandit

Players act as the bandit: they press buttons with hidden payout distributions and try to earn as much as they can before their presses run out. Along the way they run into the explore/exploit trade-off firsthand.

### Levels

1. **Intro: A vs B (A/B test).** The default. There are only two buttons, plus a striped coin-flip button that picks A or B at random, which is exactly what an A/B test does. A "Run the rest as a 50/50 A/B test" button plays the remaining presses that way. At the end the game shows which option was really better, whether an A/B test on your coin-flip presses would have picked it, and how the regret of a 50/50 A/B test (a straight line) compares with a Thompson-sampling bandit (a curve that flattens).
2. **Non-contextual (fixed odds).** 2–8 buttons, each with its own payout distribution.
3. **Contextual (wheel).** A spin picks a number (the context) before each press, and the best button depends on that number.

Add `?mode=fixed` or `?mode=ctx` to the URL to open a level directly.

### What it teaches

- **A/B testing vs. bandits:** a 50/50 split keeps sending half of all presses to the worse option no matter what it has seen; a bandit learns and shifts presses to the winner while it runs.
- **Explore vs. exploit:** every press either gathers information about a button or cashes in on the best one found so far.
- **Noise and sample size:** each button pays a value between 0 and 1 drawn from its own distribution (coin flip, tight or wide bell, uniform, jackpot, and others). Buttons with the same average can look very different after a few presses, so swingy buttons take longer to pin down.
- **Contextual bandits:** in wheel mode, players see why using context helps, and why splitting data across many contexts can hurt in short games.
- **Regret:** at the end, the game reveals the true distributions and plots the player's cumulative regret against the baselines for that level.

### Settings

| Setting | Options |
|---|---|
| Game | Intro: A vs B, contextual (wheel), or non-contextual (fixed odds) |
| Buttons | 2–8 (always 2 in the intro) |
| Wheel spaces (contexts) | 2–20, contextual mode only |
| Presses per game | Any whole number from 1 to 10,000 (default 50 in the intro, 20 otherwise) |

While playing, the stats panel shows each button's presses, share of presses, total, mean, standard deviation and a payout histogram. In the intro it also counts coin-flip presses. Contextual mode adds a per-number notes grid, and every mode keeps a press-by-press history.

## Digital marketing module

`marketing.html` builds from A/B testing up to bandits, then applies the same idea across marketing. Every strategy in a run faces the same simulated visitors, so the comparison is fair, and each section also averages many fresh runs, since a single run is partly luck.

**Part 1, website and CX testing**

1. **The classic A/B test.** Two headlines. Choose the traffic and how much of it to test on, then see the test results with 95% intervals, a significance test, which headline was shipped, and the sign-ups lost along the way.
2. **Let a bandit route the traffic.** The same visitors run through a never-ending 50/50 test, test-then-ship, and Thompson sampling, with a chart of where the bandit sent traffic over time.
3. **More than two variants.** 3–6 call-to-action buttons: an even A/B/n split gets worse with every variant, while the bandit drops weak ones early.
4. **Different visitors, different winners.** Mobile and desktop visitors prefer different layouts. A contextual bandit that uses the device beats both a single shipped winner and a bandit that ignores the device.

**Part 2, dynamic pricing.** Five price points, each with a hidden conversion rate on a demand curve. The reward is profit (conversion × margin), not a 0/1 conversion, so the cheapest price with the most conversions is usually not the best.

**Part 3, promotions and discounts.** Discount depths from 0% to 40%. Deeper discounts are redeemed more often but each redemption earns less; the bandit scores offers on redemption × profit.

**Part 4, budget allocation across channels.** Six channels with hidden returns. Each $100 block of spend is a pull; the bandit shifts budget toward the channels with the best return, compared with an even split and with "test for a quarter, then all-in".

A wrap-up covers when a bandit is the better tool and when an A/B test still makes sense. The text notes what the simulation leaves out (price fairness rules, pulled-forward demand, channel saturation and attribution).

## Clinical trials module

`clinical.html` compares a fixed 1:1 randomized trial with adaptive (Thompson) randomization on the same simulated patients. The adaptive design uses a 20-patient burn-in and keeps allocation between 10% and 90%.

1. **Run a trial.** Choose the number of patients and the truth (new treatment better, no difference, or worse). It shows patients and recoveries per arm, the final test, regret counted in patients, and the allocation probability over time.
2. **A thousand trials.** Average patients on the worse treatment, recoveries, and power (or the false-positive rate when there is no difference). Adaptive allocation puts fewer patients on the worse arm but usually loses some power.
3. **The ethics of exploration.** Individual versus collective ethics, equipoise, drift and bias, delayed outcomes, and the ECMO trial as a cautionary example, plus platform trials and regulatory guidance.
4. **Where Thompson sampling came from.** Thompson's 1933 *Biometrika* paper, which framed the problem as allocating patients between two treatments, and its revival in online advertising. References are listed on the page.

It is a teaching simulation, not medical or statistical advice, and the page says so.

## Server and network routing module

`routing.html` sends requests down four routes whose latency changes over time: a sudden outage and recovery, gradual load cycles, both, or nothing (a control). Each route also has a cost, and the score is latency + cost weight × cost, so a slower but cheaper route can be the right choice.

It compares measure-once-then-pin, a plain Thompson-sampling bandit that remembers everything, a discounted bandit (γ = 0.995) and a sliding-window bandit (last 1,000 requests). Charts show each route's true score over time, cumulative regret, and where the plain and discounted bandits sent traffic. The lesson: a bandit that never forgets gets stuck, especially when an unused route gets better, and forgetting has a small price when nothing changes.

## Adding a module

1. Create `bandits-for-dummies/<module>.html`, loading `shared.css` and `shared.js`.
2. Reuse `BFD.betaSample` / `BFD.betaFast` for Thompson sampling, `BFD.pValue` (two-proportion z-test) and `BFD.normCdf` for significance, `BFD.runInChunks` for long averaging loops that keep the page responsive, and `BFD.drawLineChart` / `BFD.drawShareChart` for regret and traffic-share charts (both take `xfmt` / `yfmt` to format axis ticks).
3. Add a card for it to `index.html`.
4. Run `npm test` (or `node --test tests/*.test.js`). The tests check that every page's script parses and that every `BFD` helper it uses exists.

## Tests

The site itself has no dependencies; the tests need only Node 20 or later and use its built-in test runner. Run `npm test` from the repo root. GitHub Actions runs the same command on every pull request.

- `tests/sampling.test.js`: the random samplers (normal, Gamma, Beta, the fast Beta approximation, shuffle) match their known means and variances. The tests swap `Math.random` for a seeded generator, so every run gets the same draws and the checks never flake.
- `tests/stats.test.js`: the normal CDF and p-value match reference values, plus the chunked-loop helper.
- `tests/charts.test.js`: the SVG charts draw one line or band per series without `NaN`s.
- `tests/pages.test.js`: every page's inline script parses and only uses `BFD` helpers that exist.
