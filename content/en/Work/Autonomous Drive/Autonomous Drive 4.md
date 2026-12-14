---
title: "Autonomous Drive 4 : Running It in the Lab"
---
<div class="lang-toggle"><a href="/Work/Autonomous-Drive/Autonomous-Drive-4">KR</a></div>

<div class="home-notice"><div class="notice-text">

Under construction.

</div></div>

<p class="series-nav series-prev"><a href="/en/Work/Autonomous-Drive/Autonomous-Drive-3">Previous</a></p>

<div class="en-body" lang="en">

#### Before and After

Fixing a bug is not enough on its own; the improvement has to be measured. We evaluated each change before and after on the same robot under the same procedure.

| Metric | Before | After |
| --- | --- | --- |
| Scan ratio used by SLAM | 38% | 100%, 0 warnings |
| Odometry on an in-place 90° turn | 0° | 90.5°, 88.5° by LiDAR |
| Loop-closure error after one lap | 8.8 m | 0.14 m |
| AMCL robot pose | 1.8 m drift, 38% scan match | 3 cm, 2°, 86% scan match |
| Camera focal length fx | 615 placeholder, ~60% bearing error | 386.98 calibrated |
| Restarting the perception worker | Required reboot | Succeeded without reboot |

One item not covered in Part 3 is the camera focal length `fx`. A placeholder value of 615 skewed object bearings by roughly 60%; only after replacing it with the calibrated value of 386.98 did the robot face objects accurately.

Detecting an object and extracting its embedding took 130 ms on average, and 158 ms at most.

#### Two Runs

We completed two full end-to-end runs.

On **November 28**, the first full run, all three queries reached their targets and located the requested objects. Each trip took two to three turns and completed in 93 to 112 seconds from query to confirmation.

On **December 2**, we issued a spoken query during an autonomous patrol. The robot had been logging objects along its route; upon hearing the question, it canceled the patrol, navigated to the banana, and confirmed it.

![[ad-patrol.gif]]

Memory map building up during the December 2 autonomous patrol, sped up 4x on top of an already 10x recording.

The test parameters for that run were as follows.

- **Patrol route**: 13 waypoints connecting the upper and lower aisles, pausing 4 seconds at each waypoint to observe.
- **Target prompts**: "a yellow banana" and "a cup", alongside distractor prompts for monitors, routers, and switches to filter out confusions.
- **Detection threshold**: Set to 0.08 because a banana lying flat scored below 0.15.
- **Query handling**: On receiving a query, the active patrol goal is canceled and search begins 1 second later.
- **Query result**: Asking "Where is the banana?" sent the robot to the banana memory, confirming it at probability 1.00.
- **Detection range**: The banana was detected only within about 1 m; a tumbler at 0.5 m scored 0.32 and was classified as a cup.

A tumbler registering as a cup was technically a mismatch, though reasonable enough given what it is used for.

#### What Still Fails

The two runs also made the remaining limits clear.

- **Far edge of the map**: Near x = 7 m at the end of the map, AMCL loses localization. For now, that section is excluded from the patrol route.
- **False cups**: Similar objects were logged as cups, making five of six cup entries false positives. Even so, repeated observations pushed the real cup's probability from 0.06 up to 0.5 to take first place, while false positives stayed between 0.07 and 0.20.
- **Monitors as laptops**: Most of the 19 laptop entries were actually monitors. We now query "computer monitor" alongside it and discard monitor detections.
- **Observations while turning**: Motion blur during rotation corrupts frames, so memory updates are disabled while turning. As a result, objects had to be placed close to the aisles.

The false-cup case was both a limitation and a validation of the design. Spurious detections stay at low probability, while genuine objects seen repeatedly rise to the top. The probabilistic memory did exactly what it was built to do.

Still, it did not eliminate false detections themselves. Because a single threshold applied to every class, lowering it to 0.08 to catch the banana inevitably brought in more false positives for cups.

</div>

<div class="back-link back-link-row"><a href="/en/Work/Autonomous-Drive/">Autonomous Drive</a><a class="series-next" href="/en/Work/Autonomous-Drive/Autonomous-Drive-5">Next</a></div>
