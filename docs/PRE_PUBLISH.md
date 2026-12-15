# Before publishing (open items)

Nothing here blocks building or TestFlight. All of it must be done before the app is public.

## 0. Verify all the content by hand (you; do this before anything else)
Eddy's river data was compiled and edited with AI assistance from public sources and has not been field-checked or
checked line by line by a person. Rivers are dangerous, so every number or instruction a boater could act on needs a
human pass before the app is public. Tick these off as you go:
- [ ] **Launch pages** (`LNT_ITEMS`, `GIVE_ORGS` in `src/App.jsx`): check the Leave No Trace wording and that each donate link opens the right page (American Whitewater, American Rivers, Leave No Trace, Grand Canyon River Guides). URLs written from memory.
- [ ] **Packing reference quantities** (`gear` in `data/general.json`, Gear > Packing reference): each item's "per person / per group / per boat" recommendation was written from general knowledge, not a source. Check the counts and who each item is for.
- [ ] **Gear categories** (`data/gear.json`): River Essentials was split into Boats & Rigging, Permits & Documents, Camp, Safety and Bathroom. Check each moved item sits where you expect.
- [ ] **Gear names** (`data/gear.json`, `src/gearRename.js`): quantity, size and unit moved after the item name (for example Solar Panel (21W)). Check the 16 renamed items read right.
- [ ] **Grand Canyon 2026 gear counts** (`data/trip.json`, `src/gearQty.js`): every item's counts (brings, lends, renting) were set from the Gear tab of the trip sheet; the sheet's needs and group totals are no longer in the app (the group total is what people bring plus what is rented); older copies take them once (`qtyV`). Check against the sheet:
  - PFD: the sheet counts 8 needed and 7 bringing; the app shows only the 7 brought (group total 7 plus any rented).
  - Rented with no price in the sheet (left blank): River Shoes, Neoprene Socks, Dry Suit, Rear Deck, Gear Pickup Tip, Gear Delivery Tip.
  - Rentals are now split either evenly or by nights on the river, and allocated to the whole group or unit by unit. Old copies were converted without changing totals; check the Grand Canyon items that were "Individual" or "Shared by users" (by-user lines below are divided among the whole group until you allocate them manually).
  - By-user lines (NPS pass, Hualapai personal vehicle fee, vehicle shuttle tip, personal-vehicle shuttles, parking) are split evenly; the sheet splits them by who uses each (Jane and Maya pay less or nothing).
  - Per-person Renting entries on group items (Extra Sand Stakes, Truck & Trailer Gear Pickup - Diamond Creek) are not carried.
  - Text in number cells: Guitar & Other Musical Instruments (Davis, "1 (guitar harp shaker)") counts as 1; "Optional", "BYO" and Jetboil Fuel "X ml" have no count.
  - Counts the sheet leaves blank stay blank.
  - Each person's "bringing for myself" and "bringing for others" counts became one quantity they can bring; on personal items the extras (formerly "for others") are allocated to the group, and on group items everything they bring is for the group. Check who each unit is meant for.
  - Personal/Group item type is gone; every unit defaults to the person bringing it, and the units the sheet had as group items are set to the group.
- [ ] **Grand Canyon 2026 gear counts after the id mix-up** (`src/gearAlign.js`): copies of the trip built from an older list numbered gear items differently, and combining them by id moved counts onto the wrong item (for example Maya's koozie showed as a packraft). Copies now match items by name, but entries already moved in the shared trip stay until repaired. Check each person's Bringing counts, especially Brian's, Maya's and Violet's, against what they actually bring.
- [ ] **Rental days default = trip days + 1** (put-in and take-out days both count; matches the Ceiba invoice: 20 days, launch 12/28, take-out 1/16). Trips can set their own.
- [ ] **Grand Canyon 2026 Bringing entries still at reset values**: ~340 entries carry the 11/23 03:05 UTC reset stamp (October values); edits made Nov 3–22 that no backup held are gone. Crew to re-check their Bringing lists.
- [ ] **Grand Canyon 2026 gear reset on 11/23/26 03:05 UTC** (`src/merge.js` stamp `under`): a device with an October copy ran the one-time gear upgrades and its copy overwrote every built-in item in the shared trip (prices, Renting, who pays, everyone's Bringing counts reset to the sheet). Fixed so it can't recur; check the restored values against what the crew entered.
- [ ] **Grand Canyon 2026 Ceiba prices** (`data/trip.json`): food pack flat $1,050, food/ice/sundries $28 per person per day, compost can $10, cook pots $3.75/day, plates $2.75/day, utensils $2.25/day, repair kit $5/day, fuel surcharges g218 and g219 at $60 each; all from the 11/17/26 Ceiba invoice. Recheck against the current invoice.
- [ ] **Sharing now needs an account** (`supabase/migrations/20261119_account_members.sql`, `privacy.html`, `terms.html`, `docs/ACCOUNTS_SETUP.md`): creating or joining a shared trip requires sign-in; solo use does not. Reword the "account is optional / works without an account" lines in the privacy policy and terms to say so, and give App Review a test account that can join a trip. Members who joined before keep syncing without signing in until they sign in;
- [ ] **LNT tab** (`lnt` in `data/general.json`): check each tip against current Leave No Trace guidance and the rules of the rivers you cover (gray water, ash, urine, toilet paper, wood collecting differ by river). Written from general knowledge, no sources recorded.
- [ ] **Preliminary river entries** (Alsek, Tatshenshini, Bruneau-Jarbidge, Deschutes, John Day, Owyhee, Green River
  Labyrinth/Stillwater, Dolores): the river miles, access-point miles and map coordinates were written from memory and are
  approximate. Permit text is from American Whitewater's permit list. Verify each against the managing agency, or fill them
  out with full data (and map data) before publishing.
- [ ] **River Overview stats, 19 filled-out rivers** (`stats` in `data/rivers/*.json`, shown in River > Overview): class, season,
  recommended flow (min, typical, max) and the note under it, flow bands, gauges. Sources disagree on several rivers, and
  many figures came from search summaries, not the agency or American Whitewater page itself. Check each against the
  agency page, American Whitewater and USGS.
- [ ] **USGS station numbers written from memory, not checked against USGS:** Rogue near Agness 14372300, Salt near
  Chrysotile 09497500, Colorado near the Colorado-Utah state line 09163500 (Ruby-Horsethief and Westwater), Green near
  Greendale 09234500, Salmon at White Bird 13317000, Middle Fork Salmon at the Lodge 13309220, Selway near Lowell 13336500.
  Open each link in River > Overview and confirm it is the right gauge.
- [ ] **Typical flow by time of year** (`flowDoy` in `data/rivers/*.json`, Notes > Typical flow). Not shown in the app, so check here: gauge ids, years of
  record, whether gauges are summed, the `where` sentence (several gauges sit above or below the run) and the source are in each river's `flowDoy`
  and listed per river in `data/sources.json` ("Typical flow: <river>"). Check each gauge choice and the **`from` year** used below dams (after the
  dam or the current operating rules began). Dam-controlled rivers show "A dam sets this river's flow. Check the release schedule before you go."
  Weather for 18 rivers is from NASA POWER, not Open-Meteo (see docs/RIVER_GAPS.md). Check Tatshenshini, John Day and Owyhee, whose coords are not on the river.
  Gauges added for Hells Canyon (13290450) and Illinois (14377100): confirm they match the guide.
  Left blank on purpose: Alsek, Tatshenshini (Canadian gauges) and Tuolumne (scheduled release, no gauge on that water).
- [ ] **Typical weather by time of year** (`climateDoy`, Notes > Typical weather). Not shown in the app, so check here: modelled values (Open-Meteo
  historical archive, ERA5-Land, grid about 9 km, 1991 to 2020), not a weather station; rain and cloud are the weakest numbers. Temperature is adjusted
  to the average of the river's put-in and take-out (`elevFrom: 'river'`); rivers with no `stats.elev` use the height at `coords` (`elevFrom: 'point'`),
  which can be a ridge, not the river, so fix those coords or add `elev`. Latitude, longitude and height used are in each river's `climateDoy` and in
  `data/sources.json` ("Typical weather: <river>"). Compare a few rivers with a station you trust. The rain figure is hidden until every river is rerun at the 0.04 in threshold (see docs/RIVER_GAPS.md). Open-Meteo is CC BY 4.0: credit it in Profile >
  About > Safety & sources.
- [ ] **Basin map gauge pins** (`gauges` in `data/basin/*.json`, from the USGS site service by `scripts/basin/gauges.py`): spot-check a few
  pins per river (right place, right name, the USGS link opens that gauge). Small creeks are left off (under 0.2% of the basin, between 10 and 250 sq mi), plus the
  ones the guide names; USGS has no gauges in Canada, so the Alsek and Tatshenshini basins show none north of the border.
- [ ] **Explanatory captions taken out of the app** (kept here in case any should come back): the Notes tab notes on the Shopping list ("Draft list from the
  sheet. The day names (Friday, Saturday...) predate the current menu dates, so match items to meals by name.") and Crew Council ("Notes are kept as
  recorded; plans changed over time, so check the Itinerary tab (including its Shuttle section) for the current plan."); the cost-summary footer ("The Ledger tab recomputes
  these from the gear list; the by-user shuttle shares differ (the sheet charges some shuttle lines to only part of the group)."); "(from the sheet)" in
  that section's title; and "(the larger of the flat fee or per-day x days)" on the gear price line.
- [ ] **Elevation and gradient** (`stats.elev`, `gradient`, `steep`): measured from terrain tiles, rounded to 50 ft, good
  to a few tens of feet. Take-outs on Lake Powell, Lake Mead and
  other reservoirs depend on the lake level.
- [ ] **Cataract Canyon additions from River Brain:** the camps Confluence, Lake Cataract, Big Drop Beach, Upper and Lower
  Ten Cent, Imperial and Indian Creek have approximate river miles; Upper and Middle Spanish Bottom were matched to River
  Brain's Spanish Bottom 1 and 2 by inference; check all of them against the current NPS designated-campsite list. Also
  the Big Drop 2 and 3 scouting lines, Hite Marina, the Kolb inscription, Little Niagara, and the four flow bands. River
  Brain's "16 ft/mi" gradient was not used: it looks like the whole 248 ft drop divided by the 15 miles of rapids. The
  app shows 2.6 ft/mi averaged over the run and 18 ft/mi for the steepest 5 miles (the Big Drops).
- [ ] **Grand Canyon rapid descriptions** (`data/rivers/grand-canyon.json`): generic ones blanked; 9 kept and need a source: Badger (first significant rapid), Hance (start of Upper Granite Gorge), Sockdolager (name origin), Hermit (big standing waves), Crystal (1966 debris flow), Bedrock (rock island, stay right), Upset (1923 USGS flip), Lava Falls (fastest navigable claim), Separation (1869 Powell Expedition). Camp text "A very large, excellent campsite" removed everywhere.
- [ ] **Grand Canyon camp GPS** (`data/geo/coords/grand-canyon.json`): USGS positions, not field-checked. 13 in the Lake Mead reach
  are approximate, 9 camps are on the opposite bank from their `bank` field, and Pearce Ferry (mile 280.5) is 4.4 km from
  the sheet's mile 280.
- [ ] **Rapids, camps, hikes, landmarks and access points** on every river, and each river's **permit and rules** text
  (agencies change these without notice).
- [ ] **Species guides and almanac entries**, especially the Indigenous homeland entries (docs/CONTENT_REVIEW.md).
- [ ] **Medical, signals, rescue and swim content** (cite sources; Apple 1.4.1).
- [ ] **The disclaimer wording**: first-launch gate (RiskGate), Profile > About > Safety & sources, and Terms sections 4 and 5.
- [ ] Work down the "Source / permission" column in docs/CONTENT_REVIEW.md and record sources in data/sources.json.
Edit the JSON in `data/rivers/*.json` (it is the source of truth), then `npm run build` and commit `index.html`.

## 1. Legal review of terms.html (do first)
Fill every [BRACKETED] item and get a lawyer's review. (The red draft box is already removed.)
- Publisher identity: individual or LLC (affects personal liability more than any clause).
- **Section 4 (danger, assumption of risk, release):** enforceability of a pre-injury release varies by state; wrongful-death and minors' claims; whether a click-through is enough; carve-outs for gross negligence.
- **Section 16 (limitation of liability):** cap amount; personal-injury and consumer-law limits.
- **Section 17 (indemnity):** keep or drop for consumers.
- **Section 18 (governing law, venue):** add arbitration and a class-action waiver if wanted (Strava and AllTrails both have them).
- Age floor (13) and whether to require 18+ for creating or owning shared trips.
- Contact address and a monitored support email (also replace the GitHub issues link in the app: SUPPORT_URL).

## 2. Product and platform
- Confirm the first-launch risk acknowledgement wording (RiskGate in src/App.jsx; bump RISK_VERSION to re-prompt everyone; it is at version 2 since the "do not rely on Eddy to make decisions" wording was added).
- Upgrade Supabase to Pro (free projects pause after inactivity), and add a custom SMTP sender on a domain you own so anyone can sign up (docs/ACCOUNTS_SETUP.md).
- Apple Developer Program, bundle id, App Store Connect record, GitHub secrets, TestFlight run (docs/APP_STORE.md).
- Content clearance for camp, rapid and hike data and the background art (docs/CONTENT_REVIEW.md, data/sources.json).
- Universal links need your own domain; until then invites open the web app.
- Fill the Unrated rapids and camp quality ratings from a licensed guidebook if you want them.

## 3. Reviewer notes
- Accounts are optional. Shared trips are invite-only (guideline 1.2 notes in docs/APP_STORE.md).

## Feedback
- Review feedback in Supabase: Table editor > feedback, or SQL editor on the views feedback_inbox, feedback_weekly, feedback_by_river. Triage by setting status, priority, tags and notes.
- Confirm the privacy policy Feedback section and the App Store privacy answers (Device ID, optional contact email) with counsel.
