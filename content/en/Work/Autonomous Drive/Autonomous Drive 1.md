---
title: "Autonomous Drive 1 : Where Did I Put It?"
---
<div class="lang-toggle"><a href="/Work/Autonomous-Drive/Autonomous-Drive-1">KR</a></div>

<div class="home-notice"><div class="notice-text">

Under construction.

</div></div>

<div class="en-body" lang="en">

#### Where Did I Put the Cup

Everyone forgets where they left a cup or a laptop. I wish someone would just find my stuff for me.

So for a final project, we built a robot that remembers for you. Intelligent Robotics, fall 2026, a team of two. It wanders the lab remembering what it sees, and when you ask "Where is the cup?", it goes back to that spot, checks again, and tells you whether it found it.

![[ad-drive.gif]]

The December 2 test, at 2x. On the left is the lab; on the right is the inside of the robot's head.

The targets were a cup and a laptop. On December 2 we added a banana.

Results first. In the first full run on November 28, it found the object for all three questions. On December 2, it took a question in the middle of patrol and went to find the object. Along the way, the map's start-point error fell from 8.8 m to 0.14 m, and the position error from 1.8 m to 3 cm.

#### Three Constraints

The lab and the robot came with three constraints. Nearly every design choice that follows came from them.

- **Narrow aisles**: The gaps between desks are tight. The default navigation could not cope, so we built our own aisle mover.
- **Sensor height**: A 2D LiDAR sees only a knee-high slice. We set the LiDAR where desk undersides read as walls, and left the desktops to a camera raised on a column.
- **Compute**: The recognition models and the driving stack had to share a single 8 GB Jetson. We had no choice but to manage memory ourselves.

Sensor height comes in Part 2; the aisle mover and memory in Part 3.

#### The Chance It Is Still There

People move things. Recognition models get things wrong.

So the last place you saw something cannot simply be trusted. Instead, the robot remembers, for each object, **the probability that it is still there.** Seeing it again raises the number; not seeing it where it should be lowers it.

In the end, this whole project runs on that one probability.

</div>

<div class="back-link back-link-row"><a href="/en/Work/Autonomous-Drive/">Autonomous Drive</a><a class="series-next" href="/en/Work/Autonomous-Drive/Autonomous-Drive-2">Next</a></div>
