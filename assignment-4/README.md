# Assignment 4 · Passenger explorer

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
