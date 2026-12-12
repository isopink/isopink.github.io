---
title: "Autonomous Drive 1 : Where Did I Put It?"
---
<div class="lang-toggle"><a href="/Work/Autonomous-Drive/Autonomous-Drive-1">KR</a></div>

<div class="home-notice"><div class="notice-text">

Under construction.

</div></div>

<div class="en-body" lang="en">

#### Where Did I Put the Cup

Forgetting where you left a cup or a laptop happens to everyone. As the final project for the Intelligent Robotics course in the fall 2026 semester, the two of us built a robot to solve exactly that. It wanders the lab remembering what it sees, and when you ask aloud, "Where is the cup?", it drives back to that spot, checks again, and reports whether it found it.

![[ad-drive.gif]]

The December 2 test, sped up 2x. On the left is the lab; on the right is the robot's memory map and the path it drove.

We chose two targets, a cup and a laptop, and added a banana for the December 2 test. In the first full run on November 28, the robot found the object for all three questions. On December 2, it handled the full flow of taking a question during autonomous patrol and going to find the object. Along the way, the map's start-point error dropped from 8.8 m to 0.14 m, and the localization error from 1.8 m to 3 cm.

#### Three Constraints

The lab and the robot imposed three constraints, and nearly every later design and implementation choice came from them.

- **Narrow aisles**: The aisles between desks are narrow, so instead of the default navigation we built our own aisle mover.
- **Sensor height**: A 2D LiDAR sees only a knee-high slice. We placed the LiDAR at a height where desk undersides register as walls, and recognized objects on the desks with a camera raised on a column.
- **Compute**: The recognition models and the driving stack had to share a single 8 GB Jetson, so we managed memory use ourselves.

Sensor height is covered in Part 2; the aisle mover and memory in Part 3.

#### The Probability It Is Still There

People move things, and recognition models make mistakes. So rather than trusting the last place an object was seen, the robot remembers, for each object, the probability that it is still there. That probability rises each time the object is seen again and falls when it should be in view but is not.

This one probability is the heart of the project. The next part describes how we built the robot's body and system to carry the idea.

</div>

<div class="back-link back-link-row"><a href="/en/Work/Autonomous-Drive/">Autonomous Drive</a><a class="series-next" href="/en/Work/Autonomous-Drive/Autonomous-Drive-2">Next</a></div>
