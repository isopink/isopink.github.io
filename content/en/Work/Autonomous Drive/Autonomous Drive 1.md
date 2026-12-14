---
title: "Autonomous Drive 1 : Where Did I Put It?"
---
<div class="lang-toggle"><a href="/Work/Autonomous-Drive/Autonomous-Drive-1">KR</a></div>

<div class="home-notice"><div class="notice-text">

Under construction.

</div></div>

<div class="en-body" lang="en">

#### Where Did I Put the Cup

Forgetting where you left a cup or a laptop is common enough. For the Intelligent Robotics final project in the fall semester of 2026, two of us built a lab robot to remember those locations on our behalf. It patrols the lab while recording the objects it sees; when asked, "Where is the cup?", it navigates back to that spot, checks again, and reports whether the object is still there.

![[ad-drive.gif]]

Test footage from December 2 at 2x speed. The left shows the lab, and the right shows the robot's internal state.

We chose cups and laptops as the initial targets, and added a banana for the December 2 test.

In the first full run on November 28, the robot located every requested object across three queries. By December 2, it was able to receive a spoken query mid-patrol, break off, and find the target. Over that period, the loop-closure error in the map dropped from 8.8 m to 0.14 m, and localization error fell from 1.8 m to 3 cm.

#### Three Constraints

The lab environment and robot hardware imposed three constraints, and most of the design decisions that follow grew directly out of them.

- **Narrow aisles**: The gaps between desks were too tight for the default navigation stack, so we wrote a dedicated corridor navigator.
- **Sensor height**: A 2D LiDAR only sees at knee level. We mounted the LiDAR at desk-apron height so desks register as solid walls, and raised the camera on standoffs to observe tabletops.
- **Compute budget**: Both the perception models and the navigation stack had to share a single 8 GB Jetson, which meant managing memory directly.

Hardware design around sensor height is covered in Part 2; the corridor navigator and memory management follow in Part 3.

#### The Probability It Is Still There

People move objects, and perception models make mistakes.

For that reason, the last observed location cannot be trusted at face value. Alongside each object, the robot stores the probability that it is still there. Seeing the object again raises that probability; failing to see it when the location is in view lowers it.

The entire project ultimately runs on this single presence probability.

</div>

<div class="back-link back-link-row"><a href="/en/Work/Autonomous-Drive/">Autonomous Drive</a><a class="series-next" href="/en/Work/Autonomous-Drive/Autonomous-Drive-2">Next</a></div>
