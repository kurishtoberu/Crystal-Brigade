# Recon map: Ninja Saga (browser, formerly on Facebook)

Scope: PROPOSED, not confirmed. Core loop only: village, mission, battle, level up, learn skill.
For: Fight Spirit Brigade, the existing prototype in this folder (`index.html`, `mini.js`).
Date: 2026-12-27

"Ninja Chibi" is not covered: two web searches found no game with that exact name.

## Confidence

Evidence is thin. The sources read are fan guides from 2010 to 2017. The Ninja Saga
wiki, ModDB and FilePlanet refused automated fetches. No screenshots of the original
were collected, so visual layout is unknown and `replica/screens/` is empty.

## Sources

| # | source | URL | notes |
| --- | --- | --- | --- |
| 1 | Fan guide, 2010 | https://caramembuatdollar.blogspot.com/2010/08/guide-ninja-saga.html | Village map, stats, clan, economy. Read through the blog homepage |
| 2 | Elements guide, 2017 | https://ninjasagaguideapp.blogspot.com/2017/05/ninja-saga-elements-guide.html | Elements, turn order, skill costs |
| 3 | Element choice guide | https://urgametips.com/ninja-saga-choose-your-element-guide/ | Free and premium element limits |
| 4 | Jounin exam guide | https://urgametips.com/ninja-saga-jounin-exams-guide/ | Exam stages, talents |
| 5 | News, 2020 | https://www.cnnindonesia.com/teknologi/20201230172834-185-587999/game-ninja-saga-tak-tersedia-di-facebook-per-1-januari-2021 | End of the Facebook version. Search summary only |

## Core loop

Take a mission, win turn-based fights, earn gold and XP, then buy skills and gear for harder missions.

## Screens

States were not observed for any screen.

| ID | screen | how to reach | purpose | key components | source |
| --- | --- | --- | --- | --- | --- |
| S01 | Character creation | first run | Make a ninja | appearance options | 1 |
| S02 | Village map | home | Hub to every building | buildings, bottom menu, options | 1 |
| S03 | Kage Room | village | Pick a mission | mission list, rewards | 1 |
| S04 | Mission map | S03 | Walk to enemies and start fights | map, enemy markers | 1 |
| S05 | Battle | S04, arena, practice | Turn-based fight | HP, CP, skills, charge, items | 1, 2 |
| S06 | Mission rewards | S05 | Show gold and XP | reward list | 1 |
| S07 | Academy | village | Preview and learn skills | skill list, preview, buy | 1 |
| S08 | Shop | village | Weapons, items, clothes | item list | 1 |
| S09 | Style Shop | village | Hair and skin | options | 1 |
| S10 | Pet Shop | village, level 20 | Buy pets | pet list | 1 |
| S11 | Recruit Friends | village | Hire allies for gold | friend list | 1 |
| S12 | Arena | village, level 5 | Player versus player | opponent list | 1 |
| S13 | Clan and Clan Hall | village | Create, join, manage | members, ranking, buildings | 1 |
| S14 | Headquarters | village | Token exchange, emblem, bloodline | exchange form | 1 |
| S15 | Profile | bottom menu | Stats and attribute points | five elements | 1, 2 |

## Flows

Click counts are unknown: the original was not driven.

```
F01 Start:        S01 -> tutorial -> S02
F02 Mission:      S02 -> S03 -> S04 -> S05 (repeat per enemy) -> S06 -> S02
                  edge: defeat, CP empty
F03 Learn skill:  S02 -> S07 -> preview -> buy
                  edge: not enough gold, element limit reached
F04 Level up:     S06 -> S15 -> assign attribute point
F05 Recruit:      S02 -> S11 -> pick 1 to 2 allies -> pay gold
F06 Rank exam:    level 40 -> S03 -> hand-seal memory, four fights in a row,
                  rune-guess maze, team fight, boss capture -> talents unlock
```

## Battle rules found

- Highest agility acts first.
- Skills spend CP. Charge and scrolls restore it; it refills after a battle.
- Taijutsu also costs HP. Genjutsu deals no damage and disables instead.
- Effects named: burn, stun, sleep, bleeding, restriction, healing, cleanse.
- Elements: wind (agility, dodge), fire (damage, burn), thunder (critical), water (CP, healing), earth (HP).
- Free players use two elements, premium players three.
- Sources conflict on values per attribute point (20 or 30 HP, 0.4% or 1% dodge).
- Not found: cooldown numbers, damage formulas, level cap, mission grades.

## Components

Building marker, HP and CP bar, skill button (ready, cooling down, no CP), item card,
mission card (open, locked, done), stat row with plus button, preview dialog.
States are our proposal.

## Inferred data model

```
Player   name, level, xp, gold, attributes{wind,fire,thunder,water,earth}, look
         evidence: sources 1, 2. confidence: high
Skill    name, element, cp_cost, cooldown, effect, price, level_required
         evidence: S05, S07. confidence: medium
Mission  name, level_required, enemies[], gold, xp
         evidence: S03, S04. confidence: medium
Enemy    name, hp, agility, skills[], element
         evidence: source 4. confidence: guess
Item     name, type(weapon|consumable|clothes), price, effect
         evidence: S08. confidence: medium
Pet      name, level_required, skill
         evidence: S10. confidence: guess
```

Relationships: Player n-n Skill (max two elements), Player 1-n Item, Player 1-n Pet, Mission n-n Enemy.

## Feature matrix

See `features.csv`. Must: 12, should: 7, could: 5, skip: 2.
The `clone` column reflects what the current prototype already has.

## Out of scope

- Original names, characters, art, music and skill names. They belong to the publisher.
- Characters or terms from Naruto. The clone uses its own.
- The original's accounts and players.
- Arena against real players, clans and payments: they need a server the prototype does not have.

## Size

Screens 15, flows 6, entities 6. Hard parts: battle balance, enough skill and enemy
content, art for the village and characters.
Full core loop: M. All features including arena and clans: XL, rescope first.

## Additional sources (2026-12-28)

| # | source | URL | notes |
| --- | --- | --- | --- |
| 6 | World boss guide, 2010 | https://ninjasagz.blogspot.com/2010/10/ninja-saga-guide-hunting-world-bosses.html | Once per day, attack cycles, stun resistant, party of three, forging materials |
| 7 | Ninja Sage rune puzzle | https://ninjasage.id/kekkai-training | 2 to 6 runes, green and yellow feedback |
| 8 | Ninja Sage patch notes v0.61 to v0.70 | https://forum.ninjasage.id/ | Change lists only: no damage formulas or balance numbers |
