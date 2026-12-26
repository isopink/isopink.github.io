---
title: "Autonomous Drive 3 : Issues"
---
<div class="lang-toggle"><a href="/Work/Autonomous-Drive/Autonomous-Drive-3">KR</a></div>

<div class="home-notice"><div class="notice-text">

Under construction.

</div></div>

<p class="series-nav series-prev"><a href="/en/Work/Autonomous-Drive/Autonomous-Drive-2">Previous</a></p>

<div class="en-body" lang="en">

#### Issue Log

Period: from deployment on the robot, November 20, to the first full run, November 28. 39 issues in total.

| Category | Count | Examples |
| --- | --- | --- |
| Software | 21 | Rotation missing from odometry, duplicate object entries, recognition worker out of memory |
| Network and tooling | 7 | Lab Wi-Fi certificate, Jetson SSH access |
| Hardware | 6 | LiDAR mounted backwards, battery drain, camera intrinsics |
| Middleware | 5 | ROS nodes failing to discover each other, Jetson clock errors |

Peak day: November 27, 11 issues. Below are the 5 with the largest effect on results.

#### SLAM Map

The initial map had walls overlapping at several angles; start-point error after one loop was 8.8 m.

| Cause | Symptom | Fix |
| --- | --- | --- |
| LiDAR mounted backwards | Objects ahead observed at 185° | Rotate scan by 180° |
| Rotation missing from odometry | Wheels turn, logged rotation 0° | Compute rotation from wheel angles |
| Beam count varies per scan | SLAM discards over 60% of scans | Fix beam count at 240 |
| Manual turns overshoot | Turn overshoot | Use only 4 commands: straight, left 90°, right 90°, stop |

![[ad-slam.gif|Mapping run after fixes at 4x speed]]

Mapping run after the fixes, 4x speed.

- Start-point error: 8.8 m → 0.14 m
- Map extent: 14.6 × 15.5 m → 13.9 × 7.8 m, duplicate walls removed

![[ad-fig4-slam.png|Initial SLAM map on the left and fixed map on the right]]

Left: initial map. Right: map after the fixes.

#### Map Split

- **Cause**: Planning on the original map treats unobserved gray areas as free space; paths leave the map.
- **Fix 1**: Aisle map for planning, keeping only the area within 0.5 m of the driven trajectory.
- **Side effect**: Localizing on the aisle map makes everything outside the aisles a wall, so the scan matches anywhere. Position error 1.8 m.
- **Fix 2**: Localize on the original map, plan on the aisle map.

| Item | Before | After |
| --- | --- | --- |
| Position error | 1.8 m | 3 cm, heading 2° |
| Scan match rate | 38% | 86% |

![[ad-fig5-maps.png|Original map for localization on the left and aisle map for planning on the right]]

Left: original map for localization. Right: aisle map for planning.

A global scan-matching recovery tool handles complete loss of position. 9 seconds per run.

#### Aisle Mover

- **Cause**: Nav2 fails to plan in the aisles between desks or stops 0.31 m short of the goal.
- **Fix**: Aisle mover using only straight moves and 90° turns.

1. **Path search**: A\* on the aisle map over straight segments and 90° turns, minimum-turn path selected.
2. **Drive**: Turn to the axis direction using the AMCL pose, drive straight to the next corner, repeat.
3. **Arrival check**: Re-observe 3 times at ±15° left and right.

Each turn adds heading error, which accumulates with distance. Minimum turns means minimum error.

#### Duplicate Objects

- **Symptom**: The same object seen from a new angle is stored as a new memory. In the November 28 memory file one laptop was split across several memories. One cup: 223 observations, existence probability 0.9999, position standard deviation 3 mm.
- **Cause**: Filter overconfidence. Near-identical frames at 5 per second counted as independent evidence, underestimating uncertainty. Small position differences judged as different objects.

| Fix | Detail |
| --- | --- |
| Same-object test | Merge memories with the same name within 0.6 m |
| Evidence count | One probability update per 20 cm of robot motion |
| Uncertainty floor | Position standard deviation at least 3 cm |
| Observation noise | Bearing 0.03 → 0.06 rad, range 0.02 → 0.05 m |

- **Result**: 2 bananas on December 2, memories 4 → 2.

![[ad-fig6-dup.png|Duplicate memories before fix on November 28 showing split laptop on the left, and after fix on December 2 showing two bananas on the right]]

Left: before, November 28, one laptop split into several memories. Right: after, December 2, two bananas as two memories.

#### Memory

- **Symptom**: Recognition worker failed GPU memory allocation 3 of 4 times.
- **Figures**: One worker uses about 4.65 GB. `free` shows 2.0 GB available; the GPU can use 0.15 GB.
- **Cause**: File cache holding about 2.4 GB. The Jetson CPU and GPU share memory, but the GPU cannot reclaim file cache.
- **Fix**: Continuously drop the file cache of the model file during loading.
- **Result**: 4 consecutive successes; worker restarts without a reboot.

#### Sources

- W. Hess, D. Kohler, H. Rapp, and D. Andor, "Real-time loop closure in 2D LIDAR SLAM," in Proc. ICRA, 2016.
- S. Macenski, F. Martín, R. White, and J. Ginés Clavero, "The Marathon 2: A navigation system," in Proc. IROS, 2020.
- J. M. Correia Marques, A. Zhai, S. Wang, and K. Hauser, "On the overconfidence problem in semantic 3D mapping," in Proc. ICRA, 2024.

</div>

<div class="back-link back-link-row"><a href="/en/Work/Autonomous-Drive/">Autonomous Drive</a><a class="series-next" href="/en/Work/Autonomous-Drive/Autonomous-Drive-4">Next</a></div>
