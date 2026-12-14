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

From November 20, the day we first deployed code onto the physical robot, we logged every problem that appeared. By November 28, when the first end-to-end run succeeded, the log had grown to 39 entries.

More than half, 21 in total, were software issues: odometry failing to record rotation, a single cup duplicated across multiple memory entries, and the perception worker crashing out of memory. Seven involved networking and tooling, such as lab Wi-Fi certificates and Jetson SSH access. Six were hardware issues, including an inverted LiDAR, depleted batteries, and incorrect camera intrinsics. The remaining five came from middleware, such as ROS nodes failing to discover one another and a drifted Jetson system clock.

The busiest day was November 27, the day before the first successful run, with 11 issues logged in a single day.

Below are the five that mattered most to the outcome.

#### Overlapping Walls

We build the map once with Cartographer, and localize against it with AMCL during operation.

When we opened the first generated map, walls overlapped at multiple angles. After driving one full loop back to the starting point, the closure error stood at 8.8 m, far too distorted to use as a map.

Four causes were responsible.

| Cause | Symptom | Fix |
| --- | --- | --- |
| LiDAR mounted backward | Objects directly ahead appeared at 185° | Rotated scans by 180° in software |
| Odometry dropped rotation | Wheels turned while logged yaw stayed at 0° | Computed yaw directly from wheel angles |
| Variable beam count per scan | SLAM discarded over 60% of scans | Fixed scan beam count at 240 |
| Excessive manual turning | Teleoperation introduced large yaw spikes | Restricted commands to forward, left 90°, right 90°, and stop |

With the LiDAR rotated 180° backward, obstacles ahead registered at 185°, while odometry reported zero rotation even as the wheels turned. Under those conditions, a coherent map was impossible.

![[ad-slam.gif]]

Mapping run after resolving all four causes, at 4x speed.

Once all four were fixed, the walls lined up cleanly and the loop-closure error dropped to 0.14 m. Without the ghost walls, the map dimensions shrank from 14.6 × 15.5 m to 13.9 × 7.8 m, matching the actual lab.

![[ad-fig4-slam.png]]

Left: the initial map. Right: the rebuilt map after the fixes.

#### Two Maps

Planning directly on the raw map treated unobserved gray space as traversable, sending paths outside the room. To prevent that, we built a separate corridor map retaining only the area within 0.5 m of the robot's recorded trajectory.

At first, we tried using the corridor map for localization as well.

Because everything outside the corridor became a solid wall, AMCL believed its scan matched the walls almost anywhere, producing 1.8 m of localization drift.

In the end, we split the roles: the raw map for localization, and the corridor map for path planning. Position error settled to 3 cm and heading error to 2°, while scan-to-wall match rose from 38% to 86%.

![[ad-fig5-maps.png]]

Left: raw map used for localization. Right: corridor map used for path planning.

In case the robot ever loses its pose completely, we also built a global recovery routine that matches the current scan across the entire map. Each run takes about 9 seconds.

#### Corridor Navigator

Nav2, the default ROS 2 navigation stack, either failed to find paths through the narrow desk aisles or stalled 0.31 m short of the goal.

We replaced it with a custom corridor navigator restricted to straight segments and 90° turns.

1. **Path search**: Run A\* on the corridor map over axis-aligned straight segments and 90° corners, preferring fewer turns.
2. **Turn and drive**: Use AMCL to align with the corridor axis, then drive straight to the next corner.
3. **Inspect on arrival**: Sweep ±15° three times to verify whether the target object is present.

Limiting motion to 90° turns had a straightforward reason: every turn introduces heading error that accumulates over distance. Minimizing the number of turns directly limited drift.

#### Duplicated Cups

Viewing the same object from a slightly different angle caused it to be saved as a separate entry.

Inspecting the November 28 memory file revealed a single laptop split into several records. One cup had been observed 223 times, reaching a presence probability of 0.9999 and a positional standard deviation of 3 mm. The robot trusted its own observations far too much.

The root cause was filter overconfidence. Five frames per second show nearly identical views, yet the filter counted every frame as fresh independent evidence. Uncertainty collapsed far below reality, so even a slight offset looked like a brand-new object.

| Change | Detail |
| --- | --- |
| Same-object merging | Merge entries sharing a label within 0.6 m |
| Evidence gating | Update presence probability at most once per 20 cm of travel |
| Uncertainty floor | Clamp positional standard deviation at no less than 3 cm |
| Realistic sensor noise | Bearing 0.03 → 0.06 rad, range 0.02 → 0.05 m |

On December 2, testing with two bananas showed four duplicated entries before the fix and exactly two afterward.

The principle at the core of this issue was simple: count independent observations, not raw frames.

![[ad-fig6-dup.png]]

Left: before the fix on November 28, with one laptop fragmented into multiple memories. Right: after the fix on December 2, with two bananas cleanly stored as two entries.

#### The 8 GB Trap

Three times out of four, the perception worker crashed unable to allocate GPU memory.

A single worker needed roughly 4.65 GB. Running `free` showed 2.0 GB available, yet the GPU could claim only 0.15 GB.

The culprit was about 2.4 GB of Linux page cache. Although CPU and GPU share physical memory on Jetson, the GPU allocator cannot evict file cache on its own.

We modified the loader to drop the file cache continuously while reading model weights. Afterward, the worker launched four times in a row without failure and could be restarted cleanly without rebooting.

Part 4 examines how these fixes held up in measured lab trials.

#### References

- W. Hess, D. Kohler, H. Rapp, and D. Andor, "Real-time loop closure in 2D LIDAR SLAM," in Proc. ICRA, 2016.
- S. Macenski, F. Martín, R. White, and J. Ginés Clavero, "The Marathon 2: A navigation system," in Proc. IROS, 2020.
- J. M. Correia Marques, A. Zhai, S. Wang, and K. Hauser, "On the overconfidence problem in semantic 3D mapping," in Proc. ICRA, 2024.

</div>

<div class="back-link back-link-row"><a href="/en/Work/Autonomous-Drive/">Autonomous Drive</a><a class="series-next" href="/en/Work/Autonomous-Drive/Autonomous-Drive-4">Next</a></div>
