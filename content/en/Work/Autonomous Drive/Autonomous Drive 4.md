---
title: "Autonomous Drive 4 : Experiments"
---
<div class="lang-toggle"><a href="/Work/Autonomous-Drive/Autonomous-Drive-4">KR</a></div>

<div class="home-notice"><div class="notice-text">

Under construction.

</div></div>

<p class="series-nav series-prev"><a href="/en/Work/Autonomous-Drive/Autonomous-Drive-3">Previous</a></p>

<div class="en-body" lang="en">

#### Before and After

Measured on the robot with the same method.

| Measure | Before | After |
| --- | --- | --- |
| Share of scans used by SLAM | 38% | 100%, 0 warnings |
| Odometry for a 90° in-place turn | 0° | 90.5°, 88.5° by LiDAR |
| Start-point error after one loop | 8.8 m | 0.14 m |
| AMCL robot pose | 1.8 m error, 38% scan match | 3 cm, 2°, 86% scan match |
| Camera focal length fx | 615, placeholder, about 60% bearing error | 386.98, measured |
| Recognition worker restart | Reboot required | Succeeds without reboot |

- Recognition and feature extraction time: 130 ms average, 158 ms maximum.

#### November 28 Run

| Item | Result |
| --- | --- |
| Questions | 3 |
| Goal reached and object found | 3 / 3 |
| Turns per move | 2 to 3 |
| Question to find | 93 to 112 s |

#### December 2 Run

Voice question during autonomous patrol. Patrol stopped; the robot drove to the banana and found it.

![[ad-patrol.gif|Memory map during autonomous patrol on December 2]]

Memory map during autonomous patrol on December 2. The original 10x video at 4x speed.

| Item | Setting and result |
| --- | --- |
| Patrol route | 13 points linking the upper and lower aisles, 4 s stop each |
| Targets | "a yellow banana", "a cup" |
| Confuser filtering | Monitor, router, switch queried and excluded |
| Detection threshold | 0.08; a lying banana scored below 0.15 |
| Question handling | Patrol goal canceled, switch to search after 1 s |
| Question result | "Where is the banana?", found with existence probability 1.00 |
| Recognition range | Banana within about 1 m; tumbler detected as a cup at 0.5 m, score 0.32 |

#### Limitations

| Limitation | Figure | Current handling |
| --- | --- | --- |
| Position loss at the map edge | Near x = 7 m | Excluded from the patrol route |
| False cup detections | 5 of 6 cup memories | Separated by repeated observation |
| Monitors detected as laptops | Most of 19 laptop memories | Also query "computer monitor" and discard those boxes |
| Observation while turning | Motion blur | No memory updates while turning; objects placed near aisles |

- **Ranking under false detections**: After repeated observation the real cup rose from p 0.06 to 0.5 and ranked first. False memories stayed at p 0.07 to 0.20.
- **Open issue**: One detection threshold for all objects. Lowering it to 0.08 for the banana increased false cup detections.

</div>

<div class="back-link back-link-row"><a href="/en/Work/Autonomous-Drive/">Autonomous Drive</a><a class="series-next" href="/en/Work/Autonomous-Drive/Autonomous-Drive-5">Next</a></div>
