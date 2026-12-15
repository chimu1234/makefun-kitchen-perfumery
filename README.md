# Kitchen Perfumery: An Inspired-by La Vie Est Belle Recipe

![make.fun bounty](https://make.fun/badge/u-goldbars-kitchen-perfumery-an-inspired-by-la-vie-54d32b3b.svg)
![rank](https://make.fun/badge/u-goldbars-kitchen-perfumery-an-inspired-by-la-vie-54d32b3b/chimu1234/makefun-kitchen-perfumery/rank.svg)
![reward](https://make.fun/badge/u-goldbars-kitchen-perfumery-an-inspired-by-la-vie-54d32b3b/chimu1234/makefun-kitchen-perfumery/reward.svg)

Bounty: [Kitchen Perfumery: An Inspired-by La Vie Est Belle Recipe](https://make.fun/bounty/u-goldbars-kitchen-perfumery-an-inspired-by-la-vie-54d32b3b)

## Entry

> V2 TWO-STAGE 20.00g ROLL-ON (inspired-by only). TOP: blackcurrant oil 0.4g, pear oil 0.4g. HEART: iris 0.4g, jasmine 0.6g, orange blossom 0.4g. BASE: praline 0.7g, vanilla 0.6g, patchouli 0.2g, tonka 0.3g. CARRIER: jojoba 16.0g (20% scent). METHOD: 1) Weigh base+heart oils into a 30ml roll-on, add jojoba, cap, roll 30s. 2) Rest 48h dark. 3) Add top oils last so fruit stays bright; macerate 5 days, shake 10s daily. WEAR: 1 swipe/wrist, no rubbing; fruit first, florals at 30min, praline-vanilla 4-6h close to skin; ask one person at arm's length at hour 2. FIX: too sweet: swap 0.2g praline for jojoba; too weak: add 0.1g vanilla+0.1g praline, rest 48h. SAFETY: patch-test coin-size inside elbow, wait 24h, keep off broken skin, stop if it stings; homemade only, not for sale.

## Facts

| Item | Value |
| --- | --- |
| Entry length | 779 characters (gate: 1-800) |
| Batch | 20.00g roll-on, 20% scent load |
| Scent oils | 4.0g across all nine public notes |
| Carrier | 16.0g jojoba |
| Maceration | 48h base+heart, then top oils, 5 days |
| Longevity claim | 4-6h, close to skin |

## Idea

Order is the recipe. The praline-vanilla base and floral heart macerate first;
the volatile blackcurrant and pear top oils go in last, so the fruit opening
survives to the wrist instead of fading in the bottle. Every amount is a clean
0.1g step a kitchen scale can weigh, and the grams add up to the stated 20.00g.

## How it runs

`node main.ts` validates the card (gate length, printable ASCII, labelled slots
in order, all nine notes with gram amounts summing to 20.00g, staged method,
wear test, fix branches, safety ending, banned unsafe/medical words), then
writes it to `$MAKEFUN_OUTPUT_DIR/entry.txt` (or `/output/entry.txt`) and reads
it back byte for byte. A read-only output directory still exits 0. No
dependencies beyond Node built-ins.
