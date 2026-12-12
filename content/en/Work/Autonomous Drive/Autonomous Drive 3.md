---
title: "Autonomous Drive 3 : 39 Problems"
---
<div class="lang-toggle"><a href="/Work/Autonomous-Drive/Autonomous-Drive-3">KR</a></div>

<div class="home-notice"><div class="notice-text">

Under construction.

</div></div>

<p class="series-nav series-prev"><a href="/en/Work/Autonomous-Drive/Autonomous-Drive-2">Previous</a></p>

<div class="en-body" lang="en">

#### A Record of 39

From November 20, when we put everything on the real robot, we logged every problem we hit. By November 28, when the full flow first succeeded end to end, the count had reached 39.

More than half, 21, were software problems: rotations missing from the odometry log, the same cup saved several times, recognition workers dying from lack of memory. Seven were network and tooling issues such as the lab Wi-Fi certificate and SSH access to the Jetson. Six were hardware, including a LiDAR mounted backwards, battery drain, and camera intrinsics. Five were middleware, such as ROS nodes failing to find each other and the Jetson clock going out of sync.

By date, November 27, the day before the first full success, had the most, at 11. Below are the five that most affected the result.

#### A Map with Overlapping Walls

The map is built once with Cartographer, a Graph SLAM method, and during driving the robot localizes on it with AMCL, a particle filter. The first map had walls overlapping at several angles, and after one loop the start-point error was 8.8 m. There were four causes, fixed one by one.

| Cause | Symptom | Fix |
| --- | --- | --- |
| LiDAR mounted backwards | Objects ahead appear at 185° | Rotate the scan by 180° |
| Odometry logs no rotation | Wheels turned but logged rotation is 0° | Compute rotation directly from wheel angles |
| Beam count varies per scan | SLAM discards over 60% of scans | Fix the beam count at 240 |
| Overshooting turns in manual control | Turns overshoot when a person drives | Use only four commands: straight, left 90°, right 90°, stop |

![[ad-slam.gif]]

The mapping run after the fixes, sped up 4x.

After the fixes, the walls ran straight and the start-point error dropped to 0.14 m. With the doubled walls gone, the map's extent also shrank from 14.6 × 15.5 m to 13.9 × 7.8 m.

![[ad-fig4-slam.png]]

On the left, the initial map with walls overlapping at several angles; on the right, the map after the fixes.

#### Two Maps Instead of One

Localization uses the original map, and path planning uses an aisle map. Planning on the original map treated unobserved gray areas as free space, so paths ran outside the map. We therefore built a separate aisle map that keeps only the area within 0.5 m of where the robot actually drove.

Using the aisle map for localization fails the other way: everything outside the aisles is marked as wall, so the scan seems to fit almost anywhere. In that setup the position was off by 1.8 m. Switching localization to the original map brought the position error to 3 cm and the heading error to 2°, and the share of scans matching walls rose from 38% to 86%.

![[ad-fig5-maps.png]]

On the left, the original map used for localization; on the right, the aisle map used for path planning.

In case the robot loses its position entirely, we also built a tool that re-finds it by matching the scan against the whole map. One search takes 9 seconds.

#### The Aisle Mover

Nav2, the default navigation in ROS 2, either failed to plan paths in the aisles between desks or gave up 0.31 m short of the goal. So we built an aisle mover that reaches the goal using only straight moves and 90° turns.

1. **Find a path**: On the aisle map, A\* searches for paths made only of straight segments and 90° turns, preferring fewer turns.
2. **Turn and drive, repeat**: Watching the AMCL pose, the robot turns to an axis direction and drives straight to the next corner.
3. **Look around on arrival**: It looks ±15° left and right three times to confirm the object is really there.

Turns are limited to 90° because every turn introduces heading error, and distance traveled amplifies it. Fewer turns mean fewer chances for error to accumulate.

#### One Object, Many Memories

Seeing the same object again from a different angle saved it as a new object. In the November 28 memory file, one laptop was split across several memories, and one cup had been observed 223 times and stored with existence probability 0.9999 and a position standard deviation of 3 mm.

The cause was an overconfident filter. Nearly identical images arriving at five per second were counted as independent evidence, so the uncertainty became far smaller than it really was. As a result, even a slightly offset sighting was judged to be a different object.

| What we fixed | Change |
| --- | --- |
| Same-object test | Memories with the same name within 0.6 m are merged into one |
| Counting evidence | Probability is updated only once per 20 cm of robot motion |
| Uncertainty floor | Position standard deviation is kept from going below 3 cm |
| Realistic observation noise | Bearing 0.03 → 0.06 rad, range 0.02 → 0.05 m |

In the December 2 test, two bananas were stored as four memories before the fix and as two after it. The key was to count independent pieces of evidence, not the number of images.

![[ad-fig6-dup.png]]

On the left, one laptop stored as several memories before the fix on November 28; on the right, two bananas stored as two memories after the fix on December 2.

#### Within 8 GB

The recognition worker failed to allocate GPU memory three times out of four. One worker uses about 4.65 GB; the free command showed 2.0 GB remaining, but the GPU could actually use only 0.15 GB.

The cause was the file cache, which was taking about 2.4 GB at the time. On the Jetson, the CPU and GPU share memory, and the GPU cannot reclaim file cache. So we made the loader keep dropping a model file's cache while reading it. After that, the worker succeeded four times in a row and could be restarted without a reboot.

The next part reports measurements of how much these fixes actually helped.

#### Sources

- W. Hess, D. Kohler, H. Rapp, and D. Andor, "Real-time loop closure in 2D LIDAR SLAM," in Proc. ICRA, 2016.
- S. Macenski, F. Martín, R. White, and J. Ginés Clavero, "The Marathon 2: A navigation system," in Proc. IROS, 2020.
- J. M. Correia Marques, A. Zhai, S. Wang, and K. Hauser, "On the overconfidence problem in semantic 3D mapping," in Proc. ICRA, 2024.

</div>

<div class="back-link back-link-row"><a href="/en/Work/Autonomous-Drive/">Autonomous Drive</a><a class="series-next" href="/en/Work/Autonomous-Drive/Autonomous-Drive-4">Next</a></div>
