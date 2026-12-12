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

To see whether the fixes from Part 3 and the camera calibration actually worked, we measured before and after on the real robot using the same method.

| Measure | Before | After |
| --- | --- | --- |
| Share of scans used by SLAM | 38% | 100%, 0 warnings |
| Odometry for a 90° in-place turn | 0° | 90.5°, 88.5° by LiDAR |
| Start-point error after one loop | 8.8 m | 0.14 m |
| AMCL robot pose | Off by 1.8 m, 38% scan match | 3 cm, 2°, 86% scan match |
| Camera focal length fx | 615, a placeholder with about 60% bearing error | 386.98, measured |
| Restarting the recognition worker | Reboot required | Succeeds without reboot |

The focal length fx was not covered in Part 3. Replacing the placeholder with the measured value corrected the computed object bearings. Recognition and feature extraction took 130 ms on average and 158 ms at most.

#### Two Runs

The full flow worked end to end in two real runs.

On November 28, the first full run, we asked three questions. All three times the robot reached the goal and found the object. Each move took two to three turns, and 93 to 112 seconds passed from question to find.

On December 2, we asked by voice during autonomous patrol. The robot remembered the objects it saw while patrolling, and when it got the question it stopped patrolling, went to the requested object, a banana, and found it.

![[ad-patrol.gif]]

The memory map during autonomous patrol on December 2. The original 10x video is sped up a further 4x.

Conditions and observations from that test:

- **Patrol route**: 13 points linking the upper and lower aisles, with a 4-second stop at each.
- **Targets**: "a yellow banana" and "a cup". A monitor, router, and switch were also queried as confusers and discarded.
- **Detection threshold**: 0.08, lowered because a banana lying flat scored below 0.15.
- **Handling a question**: When a question arrives, the patrol goal is canceled and the robot switches to search one second later.
- **Result**: Asked "Where is the banana?", it went to the banana memory and found it with probability 1.00.
- **Recognition range**: The banana was detected only within about 1 m, and a tumbler was detected as a cup at 0.5 m with a score of 0.32.

#### Limits

The two runs also revealed the conditions under which it fails.

- **Far end of the map**: AMCL loses its position at the far end of the map, around x = 7 m. For now, that end is left out of the patrol route.
- **Fake cups**: Similar objects were saved as cups, so 5 of 6 cup memories were fake. Repeated sightings, however, raised only the real cup's probability from 0.06 to 0.5, making it the top candidate, while the fakes stayed at 0.07 to 0.20.
- **Monitors caught as laptops**: Most of the 19 laptop memories were monitors. We now also query "computer monitor" and discard boxes caught as monitors.
- **Observing while turning**: Images blur during turns, so nothing is remembered then. We kept objects close to the aisles.

The fake-cup case is also an instance of the probabilistic memory working as intended. One or two false detections stay at low probability, and only objects observed repeatedly rise and get visited first. The false detections themselves remain, though. With a single detection threshold for all objects, lowering it to 0.08 for hard-to-detect objects increased false detections on the cup side.

</div>

<div class="back-link back-link-row"><a href="/en/Work/Autonomous-Drive/">Autonomous Drive</a><a class="series-next" href="/en/Work/Autonomous-Drive/Autonomous-Drive-5">Next</a></div>
