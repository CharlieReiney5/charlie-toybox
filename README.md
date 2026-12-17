# charlie-toybox

## Bandits for Dummies

[`bandits-for-dummies/`](bandits-for-dummies/index.html) is a set of hands-on lessons on how multi-armed bandit algorithms work. It starts with a game where you play the bandit yourself, then moves on to modules showing how bandits are used in real products.

To start, open `bandits-for-dummies/index.html` in a browser. It is a menu that links to every module. There is no build step and no dependencies: each module is one HTML file that loads the shared `shared.js` (random draws, Thompson-sampling helpers, charts) and `shared.css` (base styles) from the same folder.

| File | What it is |
|---|---|
| `index.html` | Menu of modules |
| `button-bandit.html` | Button Bandit, the game |
| `website.html` | Website optimization: from A/B tests to bandits |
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

## Website optimization module

`website.html` uses a website that wants more sign-ups to build from A/B testing up to bandits. Each variant has a hidden sign-up rate, and every strategy is run on the same simulated visitors so the comparison is fair.

1. **The classic A/B test.** Two headlines. Choose the traffic and how much of it to test on, then see the test results with 95% intervals, a significance test, which headline was shipped, and the sign-ups lost along the way.
2. **Let a bandit route the traffic.** The same visitors run through a never-ending 50/50 test, test-then-ship, and Thompson sampling, with a chart of where the bandit sent traffic over time.
3. **More than two variants.** 3–6 call-to-action buttons: an even A/B/n split gets worse with every variant, while the bandit drops weak ones early.
4. **Different visitors, different winners.** Mobile and desktop visitors prefer different layouts. A contextual bandit that uses the device beats both a single shipped winner and a bandit that ignores the device.

Each step also averages many fresh runs, since a single run is partly luck. A wrap-up covers when a bandit is the better tool and when an A/B test still makes sense.

## More application modules (planned)

Website optimization is the first of several real-world modules. Two or three more are planned, for example recommendations and content ranking, pricing and promotions, or adaptive clinical trials. To add one:

1. Create `bandits-for-dummies/<module>.html`, loading `shared.css` and `shared.js`.
2. Reuse `BFD.betaSample` / `BFD.betaFast` for Thompson sampling and `BFD.drawLineChart` / `BFD.drawShareChart` for regret and traffic-share charts.
3. Replace the "Coming soon" card in `index.html` with a link to it.
