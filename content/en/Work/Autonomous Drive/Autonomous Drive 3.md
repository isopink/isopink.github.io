---
title: "Autonomous Drive 3 : 39 Problems"
---
<div class="lang-toggle"><a href="/Work/Autonomous-Drive/Autonomous-Drive-3">KR</a></div>

<div class="home-notice"><div class="notice-text">

Under construction.

</div></div>

<p class="series-nav series-prev"><a href="/en/Work/Autonomous-Drive/Autonomous-Drive-2">Previous</a></p>

<div class="en-body" lang="en">

#### 39

On November 20 the code went onto the real robot for the first time. From that day we wrote down every problem that came up. By November 28, when it first ran end to end, there were 39.

More than half, 21, were software. Rotations missing from the odometry log, the same cup saved over and over, recognition workers dying for lack of memory. Seven were network and tooling: the lab Wi-Fi certificate, SSH into the Jetson. Six were hardware: a LiDAR mounted backwards, a drained battery, wrong camera intrinsics. Five were middleware: ROS nodes unable to find each other, the Jetson clock going out of sync.

The worst day was November 27, the day before success, with 11.

Here are the five that changed the outcome most.

#### A Map with Overlapping Walls

The map is built once with Cartographer, and while driving the robot finds itself on it with AMCL.

The first map had walls overlapping at several angles. After one loop, the robot came back 8.8 m off its starting point. A map that drifts 8.8 m over one lap of a lab is hard to call a map.

There were four culprits.

| Cause | Symptom | Fix |
| --- | --- | --- |
| LiDAR mounted backwards | Objects ahead appear at 185° | Rotate the scan by 180° |
| Odometry logs no rotation | Wheels turned but logged rotation is 0° | Compute rotation directly from wheel angles |
| Beam count varies per scan | SLAM discards over 60% of scans | Fix the beam count at 240 |
| Overshooting turns in manual control | Turns overshoot when a person drives | Use only four commands: straight, left 90°, right 90°, stop |

**The LiDAR was mounted backwards.** Things straight ahead showed up at 185°. The wheels turned, yet the log said 0° of rotation. It would have been stranger if the map had not come out tangled.

![[ad-slam.gif]]

The mapping run after the fixes, at 4x.

With all four fixed, the walls ran straight. Start-point error: 0.14 m. The doubled walls vanished and the map shrank from 14.6 × 15.5 m to 13.9 × 7.8 m. That was the lab's real size all along.

![[ad-fig4-slam.png]]

Left, the first map; right, the fixed one.

#### Two Maps

Planning on the original map treats unseen gray areas as open space, and paths shot off the edge of the map. So we made a separate aisle map that keeps only the area within 0.5 m of where the robot had actually driven.

Then why not use the aisle map for everything? We tried.

With everything outside the aisles turned into wall, the robot thought its scan fit wherever it stood. Its position was off by 1.8 m.

In the end, **position from the original map, paths from the aisle map.** Position error 3 cm, heading error 2°. The share of scans matching walls rose from 38% to 86%.

![[ad-fig5-maps.png]]

Left, the original map for localization; right, the aisle map for planning.

In case it ever loses itself entirely, we also built a tool that finds the robot again by matching the scan against the whole map. Nine seconds a search.

#### The Aisle Mover

Nav2, the default navigation in ROS 2, could not plan in the aisles between desks. When it did, it gave up 0.31 m short of the goal. A robot that stops 31 cm from the cup..

So we built our own: an aisle mover that only drives straight and turns 90°.

1. **Find a path**: On the aisle map, A\* looks for paths made only of straight runs and 90° turns, and picks the one with fewer turns.
2. **Turn and drive, repeat**: Watching the AMCL pose, it turns to an axis and drives straight to the next corner.
3. **Look around on arrival**: It looks ±15° left and right three times to make sure the object is really there.

Why only 90°? Every turn adds heading error, and distance makes it grow. **Fewer turns means less error.**

#### The Cup Multiplied

See the same object from a new angle, and it was saved as a new object.

The November 28 memory file had one laptop split into several. One cup had been seen 223 times and stored with existence probability 0.9999 and a position standard deviation of 3 mm. Three millimeters. The robot trusted its own eyes far too much.

The cause was an overconfident filter. Images arriving five per second are nearly identical, yet the filter counted each one as fresh evidence. Uncertainty shrank far below reality, and anything slightly off was judged a different object.

| What we fixed | Change |
| --- | --- |
| Same-object test | Memories with the same name within 0.6 m are merged into one |
| Counting evidence | Probability is updated only once per 20 cm of robot motion |
| Uncertainty floor | Position standard deviation is kept from going below 3 cm |
| Realistic observation noise | Bearing 0.03 → 0.06 rad, range 0.02 → 0.05 m |

On December 2 we compared with two bananas. Four memories before the fix, two after.

**Count independent evidence, not images.** In the end, that one line was the whole problem.

![[ad-fig6-dup.png]]

Left, before the fix: one laptop split into several memories on November 28. Right, after: two bananas, two memories, on December 2.

#### The 8 GB Trap

Three times out of four, the recognition worker died without getting its GPU memory.

One worker uses about 4.65 GB. The free command said 2.0 GB was left. The GPU could actually use 0.15 GB.

The culprit was the file cache, sitting on about 2.4 GB. On the Jetson the CPU and GPU share memory, and the GPU cannot clear file cache to take it.

So we made the loader keep dropping a model file's cache while reading it. Four successes in a row after that, and the worker could be restarted without a reboot.

Next: measuring whether these fixes really worked.

#### Sources

- W. Hess, D. Kohler, H. Rapp, and D. Andor, "Real-time loop closure in 2D LIDAR SLAM," in Proc. ICRA, 2016.
- S. Macenski, F. Martín, R. White, and J. Ginés Clavero, "The Marathon 2: A navigation system," in Proc. IROS, 2020.
- J. M. Correia Marques, A. Zhai, S. Wang, and K. Hauser, "On the overconfidence problem in semantic 3D mapping," in Proc. ICRA, 2024.

</div>

<div class="back-link back-link-row"><a href="/en/Work/Autonomous-Drive/">Autonomous Drive</a><a class="series-next" href="/en/Work/Autonomous-Drive/Autonomous-Drive-4">Next</a></div>
