# QA and change notes

*October 30, 2026.*

## Changes and purpose

- Added the Grow Lab landing page and one functional tool: light/canopy planning. Planned tools are clearly labeled and do not pretend to be available.
- Added exact 4-foot LED specification guidance, reconciled MGM's six versus ten lights, and traced his Hykolity link to the 22 W family.
- Added front/back spread, tray orientation and fit, growing-canopy clearance, independently entered PPFD/DLI, rack power and a downloadable plan.
- Added a specific guide, model documentation, creator notes, rendered/raw views and a source recovery log. Reused freely available extension/starter PDFs.
- Preserved all existing archive edits; Site source is isolated from the pre-existing uncommitted research work.

## Automated checks

The model tests pass for DLI identities, electrical arithmetic, clearance, overhang, positive finite outputs across 64 geometry combinations, symmetry, bar additivity, optical independence from electrical watts, and 48-versus-192-segment convergence at tested points within 2.5%.

The site validator checks every local link and fragment, script and stylesheet references, duplicate IDs, page titles and native input labels. JavaScript syntax checks run for both interactive scripts.

## Browser verification and limit

The local server returned HTTP 200. The initial desktop screenshot showed correct page hierarchy, controls, native form widgets, preset row and the top of the coverage diagram. Its accessibility state showed the expected default **8-inch gap**, **60 W/shelf**, **300 W/rack**, **144 kWh/30 days** and **$21.60/rack at $0.15/kWh**. The initial dose input was blank as intended.

Further interaction and responsive browser verification were blocked by the browser tool reporting **local browser use is disabled in Work settings**. Mobile CSS and SVG labels were adjusted by source inspection, but mobile rendering, live preset transitions, download behavior and measurement invalidation are **not browser-verified**. The reusable Node tests verify the underlying numeric calculations, not these UI events.

## Evidence limits

No exact shelf has been physically mapped. Relative optical geometry is uncalibrated, creator attribution does not prove an optimum, and hardware variants can change. Defaults for tray outer dimensions, medium elevation, fixture drop and several bar positions are explicitly illustrative. These are operational gaps for a future measured-shelf pass, not missing values silently filled with manufacturer lumens.

## Hosting handoff status

A private Site was registered and its exact identity persisted in `site/.openai/hosting.json`. The initial short-lived credential expired during research/build. Credential renewal and the subsequent read of the same Site both returned **Sites project not found**. No source was pushed, no version saved and no deployment succeeded. The original identity is retained; no duplicate Site was created. The expected URL is not presented as a live result.

The complete local `site/dist/` is usable as static files without a server because the tool does not fetch remote data. A portable ZIP of that folder accompanies the topic. Reconnect to the same Sites workspace/account and resolve access to the retained Site before resuming publication. Browser automation remains disabled as described above.

The archive topic audit also completed with **zero broken local links and zero warnings**.

## Follow-up validation: period dose and MGM edge placement

- Added hours/day, lit days and a selectable daily reference band. Total exposure uses mol/m²; daily DLI retains mol/m²/day. The period benchmark multiplies the daily reference by the same days.
- Added a cumulative reference-band chart, below/within/above status, corresponding PPFD reference for the chosen schedule, period energy/cost and schedule-aware export.
- Revised the MGM two-bar preset from 8-inch separation to a **2-inch edge inset / 14-inch separation** on its 18-inch shelf. Direct inspection of the rack chapter supports edge placement; exact coordinates remain inferred. The older article's inconsistent 8-inch wording is retained in the evidence notes.
- Numeric tests now cover seven-day totals, reference boundaries, zero/invalid inputs, daily-hour changes, period energy and the new bar positions.
- A non-browser harness executes the **actual UI script** and checks displayed totals/status, schedule-linked cost updates, blank/invalid states, and PPFD reset/retention. It caught and resolved a stale variable during implementation and now passes. This tests event logic, not visual rendering or real browser downloads.
- A fresh browser attempt still reported local browser use disabled in Work settings, so responsive visual QA remains unverified. The Sites read still returns project not found; publication was not attempted with a replacement identity.

## Follow-up: specific TRINITY rack and installed height chain

Added the six-shelf model and its source evidence page. Product dimensions come from Costco/TRINITY, Hykolity and Bootstrap Farmer; unknown mounting, rail/grid depth, nesting and fill dimensions remain editable assumptions or direct measured overrides. The manufacturer manual is locally preserved.

The default reconstruction gives a 1.78-inch lamp drop, 1.275-inch medium elevation and 3.945-inch leaf gap for a 10-inch pitch and 3-inch shoots. This is conditional arithmetic, not a measured creator rack. Main MGM preset and selected-bay transfer use these offsets; generic presets retain their generic examples.

Numeric and actual-script event tests pass for grid vs rail mounting, measured overrides, nested trays, separate pitches, frame/fill validity, caster-invariant gaps, beginner unlit bays and precision-preserving transfer. A fresh browser attempt still reports local browser use disabled. A fresh Sites read still reports project not found; local output remains the delivery route.

## Follow-up: default light level and dropdown

At the user's request the dose calculator now initializes with an assumed **200 PPFD** and calculates 11.52 daily DLI / 80.64 mol/m² over its default 16-hour, 7-day period immediately. The dropdown offers 100, 150, 200, 250 and 300 PPFD examples and a custom/measured option. Custom numeric entry and value-source controls stay hidden until needed.

Assumed scenarios persist across layout changes with an explicit assumed-light label. Measured custom readings retain the existing invalidation on a physical change. Tests cover every dropdown option, default initialization, conditional fields, reference status, reading-basis export, assumption retention, measured reset and rack transfer. Browser rendering remains unverified; Sites access still returns project not found.

## Follow-up: 24-inch depth and Costco link

Defaulted the rack page and every planning lighting preset to 24-inch shelf depth. Added a prominent direct link identifying the original Costco item as 18 inches deep. Kept that original depth as an explicit reference, blocked its four-tray no-overhang transfer, and carried depth through the rack-to-lighting link. The adapted MGM method uses assumed 2-inch edge insets / 20-inch bar separation. Tests check default depth, containment, reference rejection and transferred depth.


### Original MGM preset restored

Restored a separate **Microgreen Manager · original 18″** lighting preset alongside the 24-inch adaptation. It uses the archived source-rack reconstruction (two 22 W bars, five lit shelves, four trays, 16 hours, 10-inch pitch and assumed 14-inch bar separation). Its note distinguishes source facts from reconstructed geometry and the tray-fit warning remains visible. The default remains the 24-inch shelf trial. Event-handler checks cover both presets and their independent depth/spacing values.


### MGM selected by default; 2-inch shoot example

The lighting page now opens on the original 18-inch MGM preset. Static form values, selected button and script initialization agree for every geometry field: 10-inch pitch, two 22 W bars, 14-inch assumed separation, 46.1-inch fixture length, 1.78-inch lamp drop, 1.275-inch medium elevation, four trays and five lit shelves. All presets and the detailed rack use an editable 2-inch canopy-height example. The original reference retains its tray-overhang note; the 24-inch adaptation remains available. Maryland Extension L27 supports a typical 2–3-inch harvest range; 2 inches is a scenario choice rather than a documented MGM height. Event tests verify every preset field, changing away and back, default selection, recalculated gap and costs.


### Representative midpoint between first light and harvest

Replaced the single starting height in the lighting planner with editable first-light and harvest examples (1 and 2 inches) and a first/midpoint/harvest/custom selector. The default is their 1.5-inch midpoint. All five presets reset the full profile, while imported rack geometry retains its supplied height in custom mode. The caption shows first-light and harvest clearances and explains the roughly linear growth assumption. Dose copy distinguishes midpoint height from time-average PPFD; the constant-PPFD dose equation is unchanged. Actual-script checks cover endpoints, midpoint changes, invalid/reversed/blank values, custom selection, preset reset and export. Local browser rendering remains unverified because the browser tool rejects file URLs.


### Simplified height control

Removed the first-light, harvest-height and stage fields at the user’s request. The lighting planner returns to one shoot-height slider, with a representative **1.5-inch mid-growth planning default** for every preset and the detailed rack. MGM remains selected on opening, with all other setup dimensions unchanged. Removed stage-specific script, export data and UI checks; existing event checks verify the single slider, preset resets, clearance and imported height.


### Automatic lamp-based median dose

Defaulted the light-level dropdown to Auto and coupled the existing canopy geometry to an explicitly assumed output scale: Hykolity’s 2200 lm / 22 W = 100 lm/W, with Iowa State Extension’s rough divide-by-60 photon conversion. The true spatial median over equal-area planted cells feeds daily and period dose, while the sampled range stays visible. The heatmap now uses the exact same cells as the median calculation. Fixed examples and measured/custom overrides remain, with geometry invalidation for measured readings. Export records automatic basis, assumptions, median, mean, sampled range and spectrum-only sensitivity.

Tests cover watt scaling, median vs range midpoint, invalid/zero cases, geometry sensitivity, photon conservation, analytical kernel normalization, live UI updates, overrides and exports. The new estimate is about 81 median PPFD for the reconstructed MGM default, rather than the former independent 200 example. It is an uncalibrated scenario and not an audit of his actual farm. Browser rendering remains unverified due to the file-URL browser policy.


### Source-linked assessment of the user-pasted MGM setup

Added a separate review of the exact pasted configuration, with source distinctions for MGM practice, Virginia Tech general/species-specific guidance, Liu 2022 and archived de Lima 2026. The assessment treats the setup as a reasonable low-cost crop trial with limited lighting headroom; the generic low-DLI badge does not prove failure. It also explains that copying 2-inch edge insets onto a 24-inch shelf can weaken center coverage. Added reading links without changing lamp settings, presets, dose equations or thresholds. Preserved the input snapshot and source notebook records.


### Wider bar-spacing control

Removed the slider’s arbitrary 2-inch edge inset restriction while retaining the creator presets. Outer bar centers may now approach 0.5 inch from each edge. Three bars can spread to 8.5-inch adjacent spacing on an 18-inch shelf or 11.5 inches on a 24-inch shelf. Actual-script checks verify the expanded range, depth-change clamping, two-bar range, one-bar disable behavior and preset restoration.

## Coco coir calculator and guide — November 1, 2026

Added a dedicated [coir calculator](site/dist/coir.html) and [preparation/calibration research guide](12_coco_coir_preparation_and_calculator.md). The component preserves the supplied 6/8/6/8 cup crop trial, labels 4 mL/g as an uncalibrated starting assumption, separates hydration from later irrigation, and keeps earlier near-full fills as explicit comparisons. Rounded per-tray weigh-outs sum to 630 g and 2.52 L for one of each crop.

Validation: `test-coir.cjs` checks all 625 count combinations (including over-capacity rejection), conversions, rounding, incomplete/wet/dry calibration, invalid numeric bounds, scaling, cost-only price effects, stock shortfall and exports. `test-coir-interactions.cjs` executes the actual UI script and checks controls, diagrams, saved-state restoration, worksheet consistency and empty/error states. Browser interaction checks confirmed two-tray totals, four-tray limit suppression and measured water calibration; desktop and 390 px mobile visuals were inspected, with no body-width overflow at 390 or 320 px. Shared local-link/fragment/title/ID/label validation passed.

The supplied conversation and original source notebook are downloadable separately. The coir notebook uses a distinct filename from the existing crop-research notebook. Online publication is still blocked by `Sites project not found` for the retained project identity.


## November 2, 2026 — purchased shop T8 default

Added My Barrina T8 · 2 × 40 W as the selected default (ASIN B07G2Q4VZN, user-supplied listing: 5,500 lm per fixture, 5000 K). Output now uses editable fixture efficacy: 137.5 lm/W for the purchased T8 and the previous 100 lm/W for comparison presets. Default power is 80 W/shelf; a six-pack supports three shelves. Prior geometry is retained and its body length/mount drop explicitly remain assumptions for the T8. Added default, efficacy, power, export, preset-switching and rack-import checks. Rebuilt research views and portable ZIP. Hosting recovery still returned Sites project not found.

Verification: lighting model, actual-script interactions, rack model/interactions and 367 local links passed. Chrome desktop preview confirms the selected Barrina preset, two lights, 40 W each, 80 W/shelf and the recalculated estimate. Mobile rendering was not checked in this pass.

## Fill-height correction — November 2, 2026

The original 6/8/6/8-cup split had no established species-specific fill basis. The calculator now defaults to OTG’s documented economical six-cup baseline for all four crops (540 g dry coir / 2.16 L starting water for one of each). A separate 12/12/8/8-cup **seed-clearance trial** provides a higher small-seed bed and lower pea/sunflower bed (900 g / 3.60 L total). This relative pattern is supported by Scintilla Farms’ firsthand Paperpot method; its exact Bootstrap/coir volumes are explicitly an adaptation. Existing saved plans remain intact, with a legacy explanation when the old split is detected. See the [updated guide](12_coco_coir_preparation_and_calculator.md) and [November 2 notebook](source_docs/coir/research_resource_log_2026-11-02.txt). Earlier delivery figures in this document are historical.

## November 8, 2026 — MaxiGro mixing card and research

Added the first hub card and sixth tool for the user's selected MaxiGro 10-5-14. It scales water and powder in grams, offers 0.50/1.00/1.25 g/L evidence-labeled trial/reference strengths, displays approximate added N, checks scale rounding, switches germination/fertilized mix to plain water, records optional measured pH/EC and exports a matching mixing card. OceanSolution is a separate volume comparison without an assumed density. The starter is a project adaptation of general extension guidance, not a validated MaxiGro optimum. Full user marketplace text stays in the private archive.

Added a research guide, source/access notebook and deterministic model/actual-script interaction suites. Current manufacturer analysis, Penn State guidance, the existing Virginia Tech PDF and firsthand grower method are distinguished. Historical GH label/chart failures are explicit. Shared navigation, hub research links, CI rebuild and live verification include the sixth tool. Fixed two pre-existing generated-catalogue source routes exposed by the archive audit; the rendered routes remain the same.

Validation: all calculator and interaction suites and publisher tests passed. Browser checks confirmed batch/strength changes and water-only gating. Full desktop rendering inspected at 1280 px; 390 px mobile rendering inspected, and 320 px calculator and research-page widths measured without body overflow or clipped controls. Shared link/fragment/title/favicon/label audit passed. No installed-water chemistry, measured crop optimum or solution shelf-life claim is introduced.

## November 8, 2026 — OceanSolution-inspired formula follow-up

Changed the hub, calculator, reset and downloaded card default to **0.80 g/L: 1.60 g MaxiGro + 2,000 g water**, following the user's revised goal. Retained 0.50 g/L as conservative and added 0.90 g/L comparison. Added a dynamic N/K₂O comparison against OTG’s OceanSolution volume rate at explicitly assumed density 1.00 g/mL, plus formula, label download, chemistry limits and density sensitivity in the research guide. Ocean-inspired presets use a 5.5–6.0 trial pH target; other presets retain the prior GH guidance. No exact chemical/crop equivalence or validated bucket-storage time is claimed.

Follow-up validation: nutrient model and actual-script tests cover the new opening/reset/export rate, N and K₂O differences, density sensitivity, zero/control suppression, selected pH bounds and rounding. Browser interaction confirmed the 0.90 g/L comparison at 4,000 g water (3.60 g powder), water-only gating and responsive comparison layout.

## November 9, 2026 — tray sanitation card

Added a front hub card, shared Tray care navigation, complete empty-tray workflow, named bleach/PAA/quat examples, conditional rinse rules and grower comparisons. The guide distinguishes grower advice from exact product directions and flags conflicting On The Grow bleach/material instructions. Public official label PDFs and a dated source notebook preserve the evidence. No dosing calculator or crop/seed chemical treatment was added.

Validation: all existing Node calculator/interaction suites and publisher regression checks passed; topic audit reported zero broken local links/warnings. Regenerated all research pages and checked website navigation, assets, fragments and labels (783 local references). Browser inspection confirmed the card route and readable guide at desktop width 1131 and mobile 390; 320 px checks showed no page overflow, with wide tables contained in horizontal scroll areas. The actual user bleach bottle remains unknown: the concrete example applies only when its food-contact directions match.

## November 9, 2026 — shopping identity and card priorities

Added the exact Clorox Disinfecting Bleach Unscented / Regular liquid 121 fl oz bottle (UPC 044600324166), verified through Clorox’s product page and its linked SmartLabel record. Kept bottle-specific food-contact directions and avoided inferring a stock percentage. Reordered the hub and shared navigation to seed amounts/schedules, coir, sanitation, then the remaining cards; seed card copy now emphasizes grams and growing dates.

## November 9, 2026 — Dollar Tree and store-brand bleach

Added a label-first selection checklist and a specific Dollar Tree catalog listing for 11 fl oz Clorox Disinfecting Bleach Regular. Clarified that the earlier brand/121 fl oz reference is optional, that EPA Est. is not EPA Reg., and that stock percentage alone does not authorize a food-contact use. LA’s Totally Awesome Fresh Scent was identified as fragranced without assigning an unverified concentration or judging every variant. Kept product-specific dilution/contact/rinse directions intact.

## Grow Planner watering targets · November 22, 2026

The board’s weight link now shows the full-stack range to aim for after watering and draining. The previous board showed the link alone. The range uses the current check time and stage, and learned day or overnight loss through the next check. A recipe estimate uses a 20 g window below its starting weight until there is a measured reference.

New scale setups previously left the tray weights blank. The perforated and solid trays now default to the grower’s measured 290 g each. The cover also starts at 290 g for setups that reuse a solid tray on top. Each weight is editable, and saved setups retain their recorded weights.

The board now shows **After watering now** and recalculates for the hours left until the next planned check. The earlier AM and PM labels switched at the midpoint between the two check times. The forecast learns from the actual times of compatible same-stage weigh-ins, including checks made between the usual morning and night times. Repeated evenly moist, drained weights on the same setup can move the reference within a day and across days. Projection stops twelve hours beyond the last confirmed moist weight.

The first tap now shows the after-watering equation for trays, dry coco coir, seed, and the remaining mass. The previous estimate omitted rinsed or soaked seed until a drained seed weight was entered. It now includes the dated dry seed and flags the missing rinse or soak weight. The grower reported approximately 1,900 g before watering broccoli under lights and 1,700–2,000 g after watering. Those figures appear as a comparison while measured, drained readings continue to set tray-specific targets. The popup scrolls inside its own body below a fixed title and close button.

Under lights, the recipe estimate now adds 150 g to the previous low end and 200 g to the previous high end based on the grower’s proposed adjustment. In the reported setup, broccoli goes from 1,381.7–1,401.7 g to 1,531.7–1,601.7 g and sunflower from 1,478.7–1,498.7 g to 1,628.7–1,698.7 g. Covered stages still use the sowing recipe, and compatible, evenly moist readings take precedence. On The Grow reports roughly 237–473 g of water applied daily to a 10×20 broccoli tray in light and recommends checking for water left in the reservoir. Daily applied water can replace evaporation and transpiration, remain in the plants or growing medium, or leave as drainage. The adjustment is a trial for the drained scale target. [On The Grow watering guide](https://onthegrow.net/blogs/microgreens/how-to-water-microgreens-complete-guide)

## Under-lights watering trials · November 25, 2026

The grower reported that the uppermost layer often looks dry while the coir below still feels moist, with little standing water and possible droop around 1,800 g. The previous under-lights estimate used a 20 g refill window and added 150–200 g. The new starting trial adds 400–500 g to the sowing weight after removing the cover’s tare, rounded to the nearest 10 g. The planner uses the tray’s own setup and seed weight. With two 290 g trays, 185 g dry coir, about 617 mL of hydration water and the dated dry seed defaults, the estimates are 1,800–1,900 g for broccoli, 1,820–1,920 g for daikon, 2,010–2,110 g for pea and 1,900–2,000 g for sunflower. A heavier drained seed input increases the estimate for soaked crops. The suggested 2,050–2,150 g sunflower trial corresponds to roughly 270 g of seed as sown with those tray and coir inputs.

Compatible, evenly moist readings still set the tray’s calibrated target. Without a moist reference, a dry reading at or above the starter range can raise the trial to 100 g above that reading, subject to any observed wet limit. The coir recipe, covered-stage estimates and saved readings retain their earlier values.

For established plants under lights, check the coir about 5–10 mm below the surface. Bottom-water in small amounts, allow 20–30 minutes for uptake, and discard any remaining pool before weighing. An empty bottom tray calls for more water only if the root zone still feels dry. Keep the morning and night routine, with an earlier check if the tray dries out between sessions. The numerical targets are setup-specific trials drawn from the grower’s observations. [Virginia Tech on surface evaporation](https://www.vt.edu/content/pubs_ext_vt_edu/en/SPES/spes-750.html), [Utah State Extension on draining the bottom tray](https://extension.usu.edu/yardandgarden/research/grow-your-own-microgreens), [Bootstrap Farmer on checking moisture after bottom watering](https://www.bootstrapfarmer.com/blogs/microgreens/watering-microgreens-which-method-is-best)

## Optional blackout for every Grow Planner crop · November 26, 2026

A saved mung bean tray exposed a restriction in Grow Planner. Only crops whose saved method included a separate blackout step could enter the blackout lane. Every germinating tray now offers both **Begin blackout** and **Move to lights**. A crop’s own guidance still determines which action is emphasized, so mung bean continues to suggest direct light. This applies to existing trays and backups without rewriting their crop methods or recorded events.

When a crop has no separate blackout schedule, Grow Planner offers an inspection checklist and leaves the duration to the grower. After the actual move to lights, the harvest check uses the crop’s usual time under lights as an approximate fallback. Crop-specific blackout and harvest schedules still apply where available. Scale setup now lets every crop account for the cover used during blackout.

## November 29, 2026 — 7,000 g nutrient-water default

Changed the opening and reset batch from 2,000 g to 7,000 g starting water at the user's request for their 2-gallon bucket. The current 1.50 g/L coir trial stays selected, giving 10.50 g MaxiGro. Updated the hub card, non-JavaScript weighing card, slider, OceanSolution volume comparison and research guide. The existing 2,000 g quick preset retains the former batch; no saved tray or history schema changes. Regression checks cover opening/reset/slider/export consistency and preserve the earlier batch comparisons.

## Bowl-and-colander bean sprouts · December 5, 2026

The shared soybean and mung bean card introduces a water-only method with a stainless steel catch bowl, a colander, a dark towel, and at least three daily rinses. The small first trials use 50 g dry mung beans and 45–50 g dry soybeans, with soak times from colander references and amounts drawn from small-batch recipes. The card links to those methods and the larger video demonstrations. [Mung bean batch](https://charwok.com/homegrown-mung-bean-sprouts/), [mung bean colander method](https://www.gardensbythebay.com.sg/en/learn-with-us/explore-resources/articles/speedy-sprouts.html), [soybean batch](https://ozsprout.com.au/products/soybean-sprouting-seeds), [soybean colander method](https://sydneysprouts.com.au/products/soybean-sprouting-seeds-korean-style-kongnamul)

The sprout diary at the bottom of Grow Planner records the bean type, soak start, optional finish date, and notes. Planner backups include the diary as an optional collection, so earlier tray backups still open.

On December 5 the grower reported starting a soybean sprout batch with 150 g dry seed. The card now shows 150 g as their batch amount and retains the first 45–50 g suggestion with the smaller-batch recipe links.

## Grow Planner timing and blackout · December 12, 2026

The grower uses a loose-cover blackout on every microgreen tray. Grow Planner previously offered both **Begin blackout** and **Move to lights** during germination. The new sequence is **Germination → Blackout → Under lights** for every tray crop. Past direct-to-lights events, crop snapshots, and backups retain their original records.

**Timing history & why** reads actual stage changes in the current browser, including corrected times and restored backups. It shows each stage’s count, observed range, and median for the same crop. With three or more comparable durations for a stage, the planner uses the middle half as the inspection window. With fewer, it uses the crop guide or a 12–24 hour starter inspection window for blackout when the crop guide has no duration. The earlier end is a readiness check. Use the later end if the tray still needs time and the shoots remain upright. Historical direct-light rows and same-time entries are visible for context. Forecasts use positive durations from the blackout path.

**When to begin blackout** shows three lines in hours and days. Average uses all comparable sowing-to-blackout durations for that crop. Last uses the tray with the most recent recorded blackout start. Recommended shows the inspection window, its calendar dates, and whether it comes from tray history or the crop guide.

## Grow Planner card settings · December 13, 2026

Soybean and mung bean batches now share the microgreen card styling. Active batches show their current sprout check, harvest forecast, 1020 tray soak-water amount, and a reminder to empty the catch tray after rinsing. The diary keeps its existing timing estimates and recorded dates.

The microgreen board previously showed its estimated after-watering weight on every tray. That estimate is now off by default. The Grow Planner settings let each browser show it again, and the tray detail still offers **Weight check**.

## Grow Planner stage window · December 13, 2026

**When to begin blackout** and **When to move to lights** now show the current elapsed time against a green check window in both the tray details and the move confirmation. The window uses the middle half of same-crop timings when at least three comparable trays are available. The chart labels guide-based timings as suggested and marks a single check time when the recommendation gives one duration.

The bar marks stage start at 0 h and labels the green window's boundaries in hours. A fixed check time gets one tick. When the ticks are close together, the legend shows the hours together.

## Bean sprout diary soak amounts · December 13, 2026

Removed the 1020 soak-water amounts from the diary cards because the grower soaks beans in a mason jar with plenty of water.

## Grow Planner refined timing and check reminders · December 13, 2026

At six comparable timings for a crop and stage, Grow Planner switches from the middle half to the middle third when the middle half spans at most one quarter of the median duration. If the timings are more spread out, the planner keeps the middle half. The timing history still shows the full observed range. As a blackout or lights check approaches, **Today’s outlook** shows when to inspect and says to check now once the window opens.

## Grow Planner last transition marker · December 14, 2026

The timing bar marks the most recent comparable transition with a diamond. It shows how many hours the current tray is before or past that transition and the arithmetic average for the same crop and stage. The marker uses the latest recorded transition time, including corrections.

## Grow Planner timing card follows your own trays · December 14, 2026

The suggested window now follows the trays you logged from the first one, instead of waiting for three. With one comparable tray it centers a four-hour window on that tray's time. With two it spans the two trays, and widens to four hours when they are closer than that. From three trays it still uses the middle half, or the middle third at six. The crop guide stays on the card as a reference line and no longer sets the window. Check flags, **Today’s outlook** reminders and the calendar use the same window.

**When to begin blackout** and **When to move to lights** are now one card. The diamond for the last tray sits on the bar, a thin tick marks the average, and the black marker is now. Rows list Last time, Average and the suggested window with how many hours the tray is before or past each. A mark still ahead also shows the clock time you will reach it. The bar's scale uses even hour steps. The separate Average, Last and Recommended lines above the bar were removed because the card shows the same numbers.

## Grow Lab opens on the Grow Planner · December 16, 2026

The Grow Lab now opens on the Grow Planner, where most visits start. The tool hub moved from `index.html` to `hub.html`. `index.html` only forwards to the planner, so existing bookmarks and home-screen icons open the planner, and Back does not return to the forwarding page. The button at the top right switches between the two: **All tools** on the planner opens the hub, and **Grow Planner** on the hub returns. The planner's row of tool links still goes straight to Seed & water and Coco coir. The logo and **All tools** links on every other page still open the hub, and old links to the hub's `#tools` and `#research` sections land there. The site validator checks that `index.html` opens the planner, and the browser suite opens the site root on desktop and at phone width.

## Grow Planner evening list, timing windows and past notes · December 23, 2026

**Today’s outlook** listed a blackout or lights check only from four hours before its window opened, so a morning look missed most of what was due that night. From the morning on, it now lists every tray due by the end of the evening, grouped by what to do, such as "Tonight · begin blackout on 3 trays". Each row gives the clock time that matches last time. An evening round often runs past midnight, so anything due before 5 AM counts as the evening before, here and in the calendar. Trays due later are under **Coming up**. A tray under lights is due when it reaches the age of the last harvest of that crop, or when the growing method's window opens if there is none.

Once a crop had three logged trays, the middle half could shrink to less than an hour and leave out the most recent tray. Every window from logged trays now runs at least two hours either side of last time, so a tray that matches last time does not turn "past" minutes later. This replaces the four-hour minimum used for one and two trays. The middle half, the middle third at six trays, and the crop guide as a reference line are unchanged.

Harvest timing used only the growing method. Its window now widens to cover past harvests of the same crop. It opens at the shortest if that is earlier than the method, and stays open at least half a day past the longest. The card names the method's own range when the window differs from it. The half-day margin is a judgment call from a small number of trays. The harvest bar counts in days, and the weight page gives the same dates as the tray.

Choosing a crop under **Add one tray** shows past harvest weights, days under lights and notes for that crop. A growing tray shows the latest of those notes at the top and all of them under **Tray notes**. **History** is grouped by crop, with weights from oldest to newest. **Save tray** stays in view when the form is longer than the screen.

All of this is read from existing records. Nothing about how trays are stored changed, and earlier backups open as before.

## Grow Planner quick look · December 24, 2026

Yesterday's list gave each tray two times, such as "from 5:45 PM · 7:45 PM matches last time", in small text with nothing standing out. **Today’s outlook** now opens with one large sentence that says when, then what: "Tonight around 8 PM, move 3 trays to lights". It sits on a dark panel near the top of the page. Each tray below it has one time, the one that matches last time. The suggested window is still in the tray's details.

The first words are **Now**, **Later today**, **Tonight** or **Any time today**. Trays with the same move whose times are within two hours of each other share one time, the quarter hour in the middle. When they are further apart, the sentence gives the first. A single tray is named in the sentence, which opens it. A crop with no past trays uses the opening of its guide window and says what to look for. Later work is under **Coming up**, by day.

A tray is now due at the time that matches last time, not when its window opens. The board flags and the calendar follow the same time. Once one tray in an evening is due, others with the same move join it under **Now** when their own windows are open. A move that matches last time between 1 and 5 AM reads "before bed". A harvest is judged in days, so it reads **Any time today** and comes after the moves. A tray past its window reads "Already done? Open the tray to log it."

Over 15 logged moves with an earlier tray to compare, last time was off by 5.8 hours at the median. The window's opening was off by 5.2 and the average of past trays by 6.3, so none of them forecasts the hour well. Last time is shown because matching it is the goal. The two-hour grouping and the 1 AM bedtime are judgment calls.

On a phone the page title, the diary link and **Add one tray** share one row, so the outlook starts near the top of the first screen. How trays are stored did not change, and earlier backups open as before.

## Tray cards show one time · December 24, 2026

Each tray card on the board now gives one time in the outlook's words, right under the tray's name: "Tonight, 7:45 PM", then "Move to lights". It replaces a range counted from the start of the stage, such as "Approx. light check · 22.3–26.3 hours". A harvest gives its day, or **Any time today** once that day comes.

The stage and day counts are still on the card, in smaller type. The start line gives only the date, so a card never shows two clock times. The full window and the exact start time are in the tray's details, as before. Screen readers read the time after the card's name.

A single tray's time is no longer rounded to the quarter hour in **Today’s outlook**, so it always agrees with the tray's card. The calendar and the bean sprout diary are unchanged.
