# Assignment 4 · Passenger explorer

The project follows passenger movement in one observed Metra car per trip between Cary and Chicago OTC. The final sample covers 50 trips on 25 weekdays, September 21–October 23, 2026. Open the explorer directly in a browser. [Final interface](index.html)

**Submission sections** · [Evaluation-driven refinement](#evaluation-driven-refinement) · [Task 2 findings](#task-2--passenger-findings) · [Task 3 project evolution](#task-3--project-evolution) · [Task 4 development-and-contribution record](#task-4--development-and-contributions)

## Evaluation-driven refinement

Ten participants used both the static overview and the interactive route profile in Assignment 3. The times and scores below come from those sessions. Both examples revisit inbound train 638 using the same ten observed trips in the final interface. [Assignment 3 evaluation](../Assignment-3.md#task-3-conducting-the-evaluation) · [Participant task records](../evaluation/evaluation-results.csv) · [Open the final explorer](index.html)

### Keep both weekdays’ trip peaks in view

**Before.** The static table listed every trip peak. The interactive profile labeled the peak for one highlighted date at a time. Participants made 6–10 date selections per interactive weekday comparison. They averaged 139.7 seconds with the interactive profile and 100.0 seconds with the static table, with six of ten answers fully correct in each condition. On train 638, P05 selected ten dates, correctly chose Tuesday as the more variable day, and reported a nine-passenger difference. [Static overview](../visualizations/assignment3-static.html) · [Earlier interactive profile](../visualizations/assignment3-interactive.html)

**After.** I put the individual peaks, trip count, minimum, maximum and range together in **Weekday peak ranges**. Train 638’s five Tuesday peaks span 38–52 passengers, a range of 14. Its five Thursday peaks span 44–51, a range of 7. Tuesday’s range is **wider by 7 passengers**. Both rows stay visible when the route is filtered to Tuesday. Selecting the peak of 52 traces the September 29 trip in the route profile. [Final weekday view](index.html#weekday-title)

![Assignment 3 highlights the September 29 peak of 52. The final weekday table shows that trip alongside all nine others and displays Tuesday’s range of 14 and Thursday’s range of 7.](figures/weekday-peaks.png)

### Keep the train filter and show the exact stop difference

**Before.** Participants averaged 85.5 seconds with the interactive profile and 119.4 seconds with the static overview on the two-stop task. The train filter let them isolate one service. They still had to estimate the two station medians from the vertical scale. P02 correctly identified Jefferson Park as the higher-load stop on train 638 and estimated a difference of 36 passengers. [Recorded response](../evaluation/evaluation-results.csv)

**After.** I kept the train filter and added **Compare stops** beneath the route profile. With **All weekdays** selected, stop A at Palatine shows a median of **13.5** passengers and stop B at Jefferson Park shows **44.5**. The readout gives **+31 passengers**, calculated as B minus A. The A and B markers identify those same stations on the chart. Highlighting a dated trip adds its observed load while the comparison continues to use the selected group’s medians. [Final route profile](index.html#profile-title)

![The earlier profile shows the train 638 median as a line across the stops. The final comparison prints the two station medians and their signed difference of +31 passengers.](figures/stop-medians.png)

## Task 2 · Passenger findings

Each trip contributes one observation to a service median. A *trip peak* is the highest recorded load aboard the car on the observed segment. The findings below use the explorer’s station bars, route profiles, dated trip table and service comparisons. The cross-trip counts and within-week calculations can also be reproduced from the repository root with `python -B assignment-4/summarize_findings.py`. [Calculation script](summarize_findings.py) · [Stop observations](../data/processed/passenger-stops.csv) · [Trip summaries](../data/processed/trip-summary.csv)

### 1. Palatine led outbound exits on both trains, with a larger share on the evening express

**Question and process.** Was the large number of people getting off at Palatine a recurring pattern on both outbound services? I chose **Outbound**, compared 627 and 655 with **All weekdays**, and selected Palatine in **Station activity**. I then opened each date in **Dated trip table** and compared Palatine’s exit count with the highest count at any other served stop on that trip. To measure concentration, I divided total exits at Palatine by all recorded exits on that service through Cary.

| Outbound train | Trips | Median exits at Palatine per trip | Sole highest / tied highest | Palatine’s share of observed exits |
| --- | ---: | ---: | ---: | ---: |
| 627 · 12:35 PM non-express | 15 | 7 | 12 / 3 | 101 of 442 (22.9%) |
| 655 · 5:15 PM express | 10 | 15 | 10 / 0 | 154 of 391 (39.4%) |

**Finding and limits.** Palatine ranked first or tied for first on all 25 outbound trips. On the evening express it accounted for nearly two in five exits across the sampled rides. Palatine was the first stop after Chicago on 655. Riders on 627 had several earlier opportunities to leave. Departure time and stopping pattern both differ, and the observer identified busy Palatine exits as especially difficult to count. Passengers who continued beyond Cary are outside the exit denominator. [Collection notes](../Assignment-1.md#task-2-pilot-and-data-collection)

![Station activity on outbound 655 across ten trips. Median exits were 15 at Palatine, 10 at Barrington, 7.5 at Fox River Grove and 7 at Cary.](figures/palatine-exits.png)

### 2. Arrival load understated the peak on every inbound 640 trip

**Question and process.** How closely did the number arriving at Chicago OTC represent the busiest point on an inbound trip? For each inbound train, I read **First peak stop** and **Peak** in the dated table, highlighted each trip, then inspected its Chicago OTC point. I subtracted that trip’s arrival load from its own peak. This pairs the two measurements from the same car on the same date.

| Inbound train | First observed peak locations | Arrivals equal to the trip peak | Median peak minus arrival (range) |
| --- | --- | ---: | ---: |
| 640 · express | Des Plaines on 11 trips, Jefferson Park on 4 | 0 of 15 | 3 passengers (1–5) |
| 638 · non-express | Irving Park on 9 trips, Clybourn on 1 | 7 of 10 | 0 passengers (0–2) |

**Finding and limits.** Both services first reached their peaks before the terminal. Train 638 often carried that load through arrival. Train 640 consistently arrived below its peak. On October 21, for example, 640 reached 32 at Des Plaines and arrived with 27. The blue all-weekday medians at those stations were 38 and 36. Subtracting those group values would miss the five-passenger drop on that particular trip. The terminal value is a calculated arrival count before unloading. These peaks describe the observed car and the portion of the route from Cary.

![Train 640 on October 21. The orange dated profile peaks at 32 at Des Plaines and ends at 27 at Chicago OTC. The blue markers label group medians.](figures/inbound-arrival.png)

### 3. The express service had a lower median peak inbound and a higher one outbound in all five weeks

**Question and process.** Did express trips consistently carry more people? I read **Service comparison** within each direction, keeping all sampled weekdays. I compared both total boardings per trip and the maximum aboard at once. To see whether a single week drove the result, I grouped the dated table entries by the Monday of their observation week and recalculated each service’s medians within that week.

| Direction | Train and departure | Sampled weekdays | Trips | Median total boardings | Median trip peak |
| --- | --- | --- | ---: | ---: | ---: |
| Inbound | 640 express · 8:24 AM | Mon/Wed/Fri | 15 | 33 | 38 |
| Inbound | 638 non-express · 7:54 AM | Tue/Thu | 10 | 47.5 | 46 |
| Outbound | 655 express · 5:15 PM | Tue/Thu | 10 | 41.5 | 41.5 |
| Outbound | 627 non-express · 12:35 PM | Mon/Wed/Fri | 15 | 32 | 30 |

**Finding and limits.** With all dates included, the express median peak was **8 passengers lower inbound** and **11.5 higher outbound**. The direction of each peak difference held in every individual week, with inbound differences from −16 to −3 and outbound differences from +3.5 to +16.5. Boardings tell a slightly different story. In the week of October 5, outbound 655 had a higher median peak than 627 (37.5 vs. 34) even though its median total boardings were slightly lower (37.5 vs. 38). Riders can board after others have left. Each weekly median represents only two or three rides, and comparing within a week still leaves the trains on different weekdays and at different hours.

### 4. The weekday with the wider spread depended on the train

**Question and process.** Did Tuesday or Thursday reliably have more variable peak loads? Trains 638 inbound and 655 outbound were observed on the same ten dates. For each train I compared the two rows of **Weekday peak ranges**, then inspected individual peaks to see how much a single trip influenced the range.

| Train | Tuesday peaks in date order | Tuesday median / range | Thursday peaks in date order | Thursday median / range |
| --- | --- | ---: | --- | ---: |
| 638 inbound | 50, 52, 38, 45, 46 | 46 / 14 | 44, 46, 46, 48, 51 | 46 / 7 |
| 655 outbound | 42, 41, 39, 40, 44 | 41 / 5 | 44, 40, 36, 43, 48 | 43 / 12 |

**Finding and limits.** Train 638 had the same median peak on both days despite twice the range on Tuesday. On 655, Thursday had the wider range. Selecting the Tuesday peak of 38 on 638 identified the October 6 trip. As a sensitivity check, the other four Tuesday peaks span 45–52, a range of 7, equal to Thursday’s. All five Tuesdays are included in the finding. With five observations per day, the extremes can change the weekday ranking substantially. [Weekday comparison in the explorer](index.html#weekday-title)

### Unresolved question · Does hybrid work reduce Friday ridership?

The original weekday question was motivated by hybrid commuting. On inbound 640, median trip peaks were 37 on Monday, 38 on Wednesday and 39 on Friday. These observations give little support to a Friday dip on that particular train. The study recorded one car per ride, and the same service was observed on only three weekdays. The workbook contains no passenger work schedules or trip purposes. Establishing a connection to hybrid work would need repeated counts for comparable departures and cars across weekdays, together with an independent measure of work attendance. [Original question and rationale](../Assignment-1.md#task-3-data-description-and-domain-questions)

## Task 3 · Project evolution

**The commute determined which comparisons were possible.** Assignment 1 began with a ten-ride pilot and grew to 20 rides over two weeks. Its original volume question compared inbound and outbound trips. The observer’s class schedule paired morning inbound trips with midday or evening outbound trips, and the four services also skipped different stops. The question shifted to express versus non-express service. By Assignment 2 the workbook contained 50 rides over five weeks, still with the same four departure times. This made it possible to ask whether a pattern recurred each week. It also motivated comparing services within direction and defining “volume” as two measures, total boardings and peak load. The October 5 comparison above shows why keeping both matters. [Observation plan and revised questions](../Assignment-1.md#task-3-data-description-and-domain-questions) · [Assignment 2 sampling diagram](../figures/exploratory/sampling-design.png)

**Each sketch answered a different question about the same passengers.** The station bars in Assignment 1 became horizontal paired bars in Assignment 2 so long station names could be read. The outbound pie made Palatine conspicuous on one express ride, but one slice represented passengers continuing past Cary. Those passengers had yet to exit. The final bars give every station the same count scale and allow a date to be changed while keeping the station selected. That made it possible to check whether Palatine led repeatedly and to count the ties on 627. [Bar sketch](../sketches/barsketch2.jpg) · [Implemented bars](../figures/implemented/barsketch2.png) · [Exit-share pie](../figures/implemented/piesketch.png)

**The route line needed both a typical trip and an individual trip.** Assignment 2’s first implementation connected counts from five Monday rides on 640. Crossings made an individual date hard to follow. The next iteration summarized all 15 rides with a median and a middle-50% band. That summary hid which dates produced a late drop, so the following iteration restored a single highlighted trip and marked its first peak. The final interface links that line to the dated table and station counts. Assignment 1 had anticipated the highest inbound load at Chicago. Following individual trips revealed that all 15 observations on 640 had already fallen below peak load before arrival, prompting the separate check of ties on 638. [Line sketch](../sketches/linesketch.jpg) · [First line implementation](../figures/implemented/linesketch.png) · [Median and band](../figures/iterations/line-iteration-1.png) · [Highlighted trip](../figures/iterations/line-iteration-2.png)

**The evaluation changed when a reader needs to select a trip.** Assignment 2’s weekday dot plot let a reader select a trip. In Assignment 3 that kind of date-by-date inspection took about 40 extra seconds on the weekday-range task, while isolating a train coincided with faster stop comparisons. The final weekday table exposes the individual peaks and their ranges together. Selecting a peak is useful for a follow-up such as identifying the October 6 low. For the route question, the final design retains train filtering and prints the two medians and their difference. The performance measurements belong to the two Assignment 3 versions. [Weekday dot plot](../figures/implemented/plotsketch.png) · [Recorded task times](../figures/evaluation/completion-time-by-task.png) · [Before-and-after examples](#evaluation-driven-refinement)

## Task 4 · Development and contributions

### Matching the same station across different stopping patterns

The Assignment 3 chart could index stops by their row position because each panel displayed one service with a common stopping pattern. A station selection in the final system has to survive a train change. The second outbound record is Clybourn on 627 and Palatine on 655. Keeping “row two” selected would silently change the place being investigated. Filling the gaps with zeroes would introduce observations at stations that the train skipped. [Earlier chart’s `valuesAt` implementation](../scripts/build_assignment3_visualizations.py) · [Stop records and service-relative orders](../data/processed/passenger-stops.csv)

The final packager joins each trip to its records by observation ID, orders its stops, and uses adjacent station names to assemble a common route order. It reverses outbound sequences for this step. In the browser, `summarize()` looks up a station **by name** in each trip and uses only the records present. Boardings and exits at the inbound terminal are kept as missing values, so its arrival load can appear on the line while the bars say **Arrival only**. A recorded zero at a served stop remains a number. [Data packaging](build_data.py) · [Station lookup and activity rendering](explorer.js)

```javascript
const records = cohort.map(trip => trip.stations.get(name)).filter(Boolean);
if (!records.length) continue;
const loads = records.map(stop => stop.load);
```

The lesson was to keep station identity, travel order and observed counts separate. The shared order describes this one corridor. Distances and travel times between marks would require more data.

### Keeping a selected trip in context as several views update

In the earlier interactive page, changing the weekday rebuilt the date menu and selected its first trip. That behavior surfaced while reproducing the September 29 comparison for the before-and-after figure. Applying a single weekday or date selection to every final view would also remove the other weekday needed for comparison. Conversely, retaining a stale trip or station after a train change could display a value from the previous service. [Earlier weekday and date handlers](../scripts/build_assignment3_visualizations.py) · [September 29 comparison](figures/weekday-peaks.png)

The final explorer keeps the selected service, weekday, trip ID and two station names in one selection object. Its render step derives three sets of values. The weekday table uses all trips on the service, the blue median and band use the filtered trips, and the highlighted route and station counts use the selected date. Changing trains clears the dated trace and checks that both stops are served. The service bars retain all weekdays within the chosen direction. [Selection and render functions](explorer.js) · [Route layers](profile.js)

I checked the transition in the running interface. Starting on Thursday for train 638 and choosing the September 29 peak of 52 switched the route to five Tuesday trips and kept Thursday’s row visible. Changing to outbound 655 cleared the highlight, kept Palatine as A and replaced the unserved Jefferson Park with Cary as B. Testing that sequence exposed the important distinction between the trip being inspected and the trips used for a statistic. The two-stop readout always uses group medians, even while a dated trace is visible.

### Keeping the weekday range visible on a phone

The first phone layout preserved the wide desktop table with a 410-pixel minimum width. On a 390-pixel viewport the peak buttons were visible and the **Range** column fell beyond the right edge. Reading each range required scrolling away from the peaks that produced it. The revised phone layout allocates column widths and wraps the peak buttons onto a second line. Browser checks at widths from 320 to 1440 pixels confirmed the weekday table fit its container. The practical test was whether a reader could see a range alongside its five observations. [Responsive table rules](styles.css)

### Individual contributions and commit evidence

**Dylan Smith was the sole student contributor.** He collected the observations, chose the domain questions and documented the earlier assignments. For Assignment 4 he supplied the project materials and directed the scope of the final work. Codex implemented and tested the final explorer, carried out the interface and CSV checks, captured the figures and drafted the final report. The commits below identify the artifacts at each stage. [Original individual-work statement](../Assignment-1.md#task-7-collaboration-process)

| Stage | Work and supporting material | Commit evidence |
| --- | --- | --- |
| Oct 4 · collection and sketches | Dylan recorded car-level movements, transcribed the rides into the workbook, defined the fields and sketched competing designs. [Data dictionary](../data-dictionary.md) · [Sketches](../sketches/) | [Workbook and field definitions](https://github.com/dsmith513/cs424-project/commit/39be057fe76b43cd633eb1ff82cbc1454da99530) · [Sketches and reflection](https://github.com/dsmith513/cs424-project/commit/9c9e0f1ced586d868c7c04b9a99d1b9297cb22f9) |
| Oct 25–26 · preparation and visualization | Dylan’s submissions extended the workbook, validated trip totals, produced the two analysis tables, implemented the sketches and documented both route-profile iterations. [Preparation script](../scripts/prepare_passenger_data.py) · [Iteration notes](../Assignment-2.md#task-6-iterate-and-refine) | [Processed data and exploratory analysis](https://github.com/dsmith513/cs424-project/commit/46bb373fbecccab5bed4fca10a7843b1fb0a3583) · [Interactive views and iterations](https://github.com/dsmith513/cs424-project/commit/798dce8f32b7f81f2939a2f702a79152324a0c10) |
| Nov 16–17 · evaluation | Dylan’s submissions supplied the static and interactive conditions, the task variants and answer key, the participant-task records and the timing and accuracy analysis. [Evaluation report](../Assignment-3.md) · [Analysis script](../scripts/analyze_assignment3_evaluation.py) | [Conditions and evaluation design](https://github.com/dsmith513/cs424-project/commit/a191c6e7621905f2c28551ec3437a5e54d6e3ce2) · [Results and interpretation](https://github.com/dsmith513/cs424-project/commit/ae134aa04c1c77f58e2606b5307fd9982fe12b51) |
| Dec 10 · final interface and refinement | Dylan’s project with the Codex assistance described above. The checkpoint contains the offline packager, coordinated views, exact stop comparison, weekday table and before-and-after evidence. [Explorer](index.html) · [Interaction code](explorer.js) | `829c9ea` |
| Dec 11 · investigation and submission | The dated trips were inspected in the explorer and checked against the source CSVs. The findings include reproducible calculations and two new interface captures. This report also records design decisions, implementation challenges and individual contributions. [Calculations](summarize_findings.py) · [Figures](figures/) | `7fa31eb` records the findings and figures. The subsequent documentation commit records the project history and contribution account. |

The October and November commits preserve the earlier questions, designs and evaluation as they were submitted. The December checkpoints can be inspected locally with `git show 829c9ea`, `git show 7fa31eb` and `git log --oneline -- assignment-4/`.
