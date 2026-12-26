---
title: "Autonomous Drive 1 : Overview"
---
<div class="lang-toggle"><a href="/Work/Autonomous-Drive/Autonomous-Drive-1">KR</a></div>

<div class="home-notice"><div class="notice-text">

Under construction.

</div></div>

<div class="en-body" lang="en">

#### Goal

A robot that patrols the lab, remembers the objects it sees, and on a voice question drives to the remembered location and checks again. Final project for Intelligent Robotics, fall 2026, built by a team of two.

- **Target objects**: cup, laptop. Banana added in the December 2 test.
- **Input**: English voice questions such as "Where is the cup?".
- **Output**: visit candidate locations, re-observe, report whether the object was found.

![[ad-drive.gif|December 2 test run with voice question during patrol and banana re-check, lab view on the left and memory map with path on the right]]

December 2 test, 2x speed. Left: the lab. Right: memory map and driven path.

#### Results

| Item | Result |
| --- | --- |
| First full run, November 28 | 3 questions, 3 found |
| Question during patrol, December 2 | Patrol stopped, banana found, existence probability 1.00 |
| SLAM start-point error | 8.8 m → 0.14 m |
| AMCL position error | 1.8 m → 3 cm |
| False cup detections | 5 of 6 cup memories; real cup ranked first after repeated observation, Part 4 |
| False laptop detections | Most of 19 laptop memories were monitors, Part 4 |

#### Constraints

| Constraint | Detail | Response |
| --- | --- | --- |
| Narrow aisles | Nav2 fails to plan in the aisles between desks | Aisle mover using only straight moves and 90° turns, Part 3 |
| Sensor height | A 2D LiDAR sees only a knee-high slice | LiDAR at desk-underside height, camera raised on a column, Part 2 |
| Compute | Recognition and driving stack on one 8 GB Jetson | File cache dropped during model loading, Part 3 |

#### Existence Probability

People move objects, and recognition models produce false detections. The last observed location alone cannot set the search order.

Each memory stores an existence probability p. Re-observation raises p; a miss while the location is in view lowers p. Search order is semantic similarity times p.

</div>

<div class="back-link back-link-row"><a href="/en/Work/Autonomous-Drive/">Autonomous Drive</a><a class="series-next" href="/en/Work/Autonomous-Drive/Autonomous-Drive-2">Next</a></div>
