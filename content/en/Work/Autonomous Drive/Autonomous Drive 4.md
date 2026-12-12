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

Fixing something is not the end. You have to measure whether it got better. On the real robot, with the same method, we measured before and after.

| Measure | Before | After |
| --- | --- | --- |
| Share of scans used by SLAM | 38% | 100%, 0 warnings |
| Odometry for a 90° in-place turn | 0° | 90.5°, 88.5° by LiDAR |
| Start-point error after one loop | 8.8 m | 0.14 m |
| AMCL robot pose | Off by 1.8 m, 38% scan match | 3 cm, 2°, 86% scan match |
| Camera focal length fx | 615, a placeholder with about 60% bearing error | 386.98, measured |
| Restarting the recognition worker | Reboot required | Succeeds without reboot |

One thing Part 3 left out: the camera focal length fx. The placeholder 615 had object bearings off by about 60%. Only after switching to the measured 386.98 did the robot look the right way.

Recognizing an object and extracting its features took 130 ms on average, 158 ms at most.

#### Two Runs

Two runs went all the way through.

**November 28**, the first full run. Three questions, and all three times it reached the goal and found the object. Each move took two to three turns, and 93 to 112 seconds passed from question to find.

**December 2**, this time we asked aloud in the middle of patrol. The robot remembered what it had seen on its rounds, and when it heard the question it stopped patrolling and went to the banana. Found it.

![[ad-patrol.gif]]

The memory map during autonomous patrol on December 2. The original 10x video, sped up 4x more.

The conditions that day:

- **Patrol route**: 13 points linking the upper and lower aisles, a 4-second stop at each.
- **Targets**: "a yellow banana" and "a cup". A monitor, router, and switch were queried as confusers and filtered out.
- **Detection threshold**: 0.08, lowered because a banana lying flat scored under 0.15.
- **Handling a question**: The patrol goal is canceled and search starts one second later.
- **Result**: Asked "Where is the banana?", it went to the banana memory and found it with probability 1.00.
- **Recognition range**: The banana was caught only within about 1 m. A tumbler was caught as a cup at 0.5 m with a score of 0.32.

The tumbler became a cup. Hard to argue it was entirely wrong..

#### What Does Not Work

Two runs also showed what does not work.

- **Far end of the map**: Around x = 7 m, AMCL loses its position. For now that end is left out of the patrol route.
- **Fake cups**: Similar objects were saved as cups, so 5 of 6 cup memories were fake. Still, repeated sightings lifted only the real cup from 0.06 to 0.5, making it the top candidate, while the fakes stayed between 0.07 and 0.20.
- **Monitors turned laptops**: Most of the 19 laptop memories were monitors. Now we also query "computer monitor" and throw out anything caught as one.
- **Observing while turning**: Images blur during turns, so nothing is remembered then. We kept objects near the aisles.

The fake cups are a failure and a success at once. **One or two misreads stay at low probability, and only what is seen again and again rises to the top.** The probabilistic memory did exactly the job it was built for.

The misreads themselves remain, though. With one detection threshold for every object, lowering it to 0.08 to catch the banana brought more phantom cups. Gain one, lose one.

</div>

<div class="back-link back-link-row"><a href="/en/Work/Autonomous-Drive/">Autonomous Drive</a><a class="series-next" href="/en/Work/Autonomous-Drive/Autonomous-Drive-5">Next</a></div>
