# charlie-toybox

## Button Bandit

[`bandits-for-dummies/`](bandits-for-dummies/index.html) is an educational tool for teaching how multi-armed bandit algorithms work. Players act as the bandit: they press buttons with hidden payout distributions and try to earn as much as they can before their presses run out. Along the way they run into the explore/exploit trade-off firsthand.

To play, open `bandits-for-dummies/index.html` in a browser. It is a single self-contained file with no build step or dependencies.

### What it teaches

- **Explore vs. exploit:** every press either gathers information about a button or cashes in on the best one found so far.
- **Noise and sample size:** each button pays a value between 0 and 1 drawn from its own distribution (coin flip, tight or wide bell, uniform, jackpot, and others). Buttons with the same average can look very different after a few presses, so swingy buttons take longer to pin down.
- **Contextual bandits:** in wheel mode, a spin picks a number (the context) before each press, and the best button depends on that number. Players see why using context helps, and why splitting data across many contexts can hurt in short games.
- **Regret:** at the end, the game reveals the true distributions and plots the player's cumulative regret against Thompson-sampling bandits, one that uses the context and one that ignores it.

### Settings

| Setting | Options |
|---|---|
| Game | Contextual (wheel) or non-contextual (fixed odds) |
| Buttons | 2–8 |
| Wheel spaces (contexts) | 2–20, contextual mode only |
| Presses per game | Any whole number from 1 to 10,000 (default 20) |

While playing, the stats panel shows each button's presses, share of presses, total, mean, standard deviation and a payout histogram. It also shows a per-number notes grid in contextual mode and a press-by-press history.
