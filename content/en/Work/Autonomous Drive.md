---
title: "Autonomous Drive"
date: 2026-12-12
---
<div class="lang-toggle"><a href="/Work/Autonomous-Drive">KR</a></div>

<div class="home-notice"><div class="notice-text">

Under construction.

</div></div>

<nav class="work-toc" aria-label="Contents"><div class="work-toc-title">Contents</div><ul><li class="toc-h3"><a href="#overview">Overview</a></li><li class="toc-h4"><a href="#goal">Goal</a></li><li class="toc-h4"><a href="#results">Results</a></li><li class="toc-h4"><a href="#constraints">Constraints</a></li><li class="toc-h4"><a href="#existence-probability">Existence Probability</a></li><li class="toc-h3"><a href="#design">Design</a></li><li class="toc-h4"><a href="#hardware">Hardware</a></li><li class="toc-h4"><a href="#system-flow">System Flow</a></li><li class="toc-h4"><a href="#recognition-model">Recognition Model</a></li><li class="toc-h4"><a href="#coordinate-transform">Coordinate Transform</a></li><li class="toc-h4"><a href="#probabilistic-memory">Probabilistic Memory</a></li><li class="toc-h4"><a href="#graph-slam-and-particle-filter">Graph SLAM and Particle Filter</a></li><li class="toc-h3"><a href="#issues">Issues</a></li><li class="toc-h4"><a href="#issue-log">Issue Log</a></li><li class="toc-h4"><a href="#slam-map">SLAM Map</a></li><li class="toc-h4"><a href="#map-split">Map Split</a></li><li class="toc-h4"><a href="#aisle-mover">Aisle Mover</a></li><li class="toc-h4"><a href="#duplicate-objects">Duplicate Objects</a></li><li class="toc-h4"><a href="#memory">Memory</a></li><li class="toc-h3"><a href="#experiments">Experiments</a></li><li class="toc-h4"><a href="#before-and-after">Before and After</a></li><li class="toc-h4"><a href="#november-28-run">November 28 Run</a></li><li class="toc-h4"><a href="#december-2-run">December 2 Run</a></li><li class="toc-h4"><a href="#limitations">Limitations</a></li><li class="toc-h3"><a href="#summary">Summary</a></li><li class="toc-h4"><a href="#summary-1">Summary</a></li><li class="toc-h4"><a href="#remaining-work">Remaining Work</a></li><li class="toc-h4"><a href="#sources">Sources</a></li></ul></nav>

<details class="work-toc-inline"><summary>Contents</summary><ul><li class="toc-h3"><a href="#overview">Overview</a></li><li class="toc-h4"><a href="#goal">Goal</a></li><li class="toc-h4"><a href="#results">Results</a></li><li class="toc-h4"><a href="#constraints">Constraints</a></li><li class="toc-h4"><a href="#existence-probability">Existence Probability</a></li><li class="toc-h3"><a href="#design">Design</a></li><li class="toc-h4"><a href="#hardware">Hardware</a></li><li class="toc-h4"><a href="#system-flow">System Flow</a></li><li class="toc-h4"><a href="#recognition-model">Recognition Model</a></li><li class="toc-h4"><a href="#coordinate-transform">Coordinate Transform</a></li><li class="toc-h4"><a href="#probabilistic-memory">Probabilistic Memory</a></li><li class="toc-h4"><a href="#graph-slam-and-particle-filter">Graph SLAM and Particle Filter</a></li><li class="toc-h3"><a href="#issues">Issues</a></li><li class="toc-h4"><a href="#issue-log">Issue Log</a></li><li class="toc-h4"><a href="#slam-map">SLAM Map</a></li><li class="toc-h4"><a href="#map-split">Map Split</a></li><li class="toc-h4"><a href="#aisle-mover">Aisle Mover</a></li><li class="toc-h4"><a href="#duplicate-objects">Duplicate Objects</a></li><li class="toc-h4"><a href="#memory">Memory</a></li><li class="toc-h3"><a href="#experiments">Experiments</a></li><li class="toc-h4"><a href="#before-and-after">Before and After</a></li><li class="toc-h4"><a href="#november-28-run">November 28 Run</a></li><li class="toc-h4"><a href="#december-2-run">December 2 Run</a></li><li class="toc-h4"><a href="#limitations">Limitations</a></li><li class="toc-h3"><a href="#summary">Summary</a></li><li class="toc-h4"><a href="#summary-1">Summary</a></li><li class="toc-h4"><a href="#remaining-work">Remaining Work</a></li><li class="toc-h4"><a href="#sources">Sources</a></li></ul></details>

<div class="en-body" lang="en">

<div class="work-post">

### Overview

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
| False cup detections | 5 of 6 cup memories; real cup ranked first after repeated observation, see Experiments |
| False laptop detections | Most of 19 laptop memories were monitors, see Experiments |

#### Constraints

| Constraint | Detail | Response |
| --- | --- | --- |
| Narrow aisles | Nav2 fails to plan in the aisles between desks | Aisle mover using only straight moves and 90° turns, see Issues |
| Sensor height | A 2D LiDAR sees only a knee-high slice | LiDAR at desk-underside height, camera raised on a column, see Design |
| Compute | Recognition and driving stack on one 8 GB Jetson | File cache dropped during model loading, see Issues |

#### Existence Probability

People move objects, and recognition models produce false detections. The last observed location alone cannot set the search order.

Each memory stores an existence probability p. Re-observation raises p; a miss while the location is in view lowers p. Search order is semantic similarity times p.

### Design

#### Hardware

Three tiers of TurtleBot3 plates. Sensor heights were fixed first and the rest of the layout followed.

| Tier | Parts | Height and placement |
| --- | --- | --- |
| 3 | D455f depth camera | 0.815 m above the floor, sees desktops |
| 2 | LDS-02 2D LiDAR | 0.35 m above the base plate, desk-underside height, 360° scan |
| 1 | Wheels, OpenCR, battery, Jetson Xavier NX | Jetson between tiers 1 and 2 |

- **LiDAR height**: The scan plane passes through the desk undersides, so desks register as walls. No desk-leg handling code is needed.
- **Camera height**: At the default height the camera cannot see desktops; columns raise it to 0.815 m.

![[ad-fig1-robot.jpg|Robot hardware layout showing exploded view, before columns, and after columns]]

From left: exploded view, before the columns, after the columns.

#### System Flow

<div class="theme-figure">
<div class="theme-figure-light">

![[ad-fig2-system-motion-slow-en.webp|Animated system flow from patrol and memory, voice query, candidate ranking, movement, and re-check through a retry loop to finding report]]

</div>
<div class="theme-figure-dark">

![[ad-fig2-system-motion-slow-en-dark.webp|Animated system flow from patrol and memory, voice query, candidate ranking, movement, and re-check through a retry loop to finding report]]

</div>
</div>

Solid boxes are modules we implemented; dashed boxes are existing models and tools.

1. **Patrol and remember**: Recognize objects with NanoOWL and CLIP, locate them with D455f depth, store in probabilistic memory.
2. **Voice question**: faster-whisper on a laptop converts speech to text and sends it to the robot.
3. **Rank candidates**: Sort by semantic similarity × existence probability, take the top 3.
4. **Move**: Localize with AMCL on the Cartographer map, drive to the candidate with the aisle map and aisle mover.
5. **Re-check**: Re-recognize on arrival. Report if found, otherwise move to the next candidate.

| Area | Technology |
| --- | --- |
| Platform | Ubuntu 20.04, JetPack 5.1.5, ROS 2 Foxy, Fast DDS |
| Recognition | NanoOWL, based on OWL-ViT B/32 / OpenCLIP ViT-B-32, TensorRT |
| Sensors | librealsense, LDS-02 driver |
| Mapping and localization | Cartographer, Nav2 AMCL |
| Speech | faster-whisper, on a laptop |
| Other | PyTorch, NumPy, OpenCV |
| Implemented in-house | Probabilistic memory, aisle map, autonomous patrol, aisle mover |

#### Recognition Model

Object detection uses NanoOWL, a ViT-based open-vocabulary detector with an OWL-ViT B/32 backbone optimized with TensorRT on Jetson Xavier NX. The image is split into fixed-size patch tokens, encoded with a Vision Transformer, and matched against text prompt embeddings to predict bounding boxes. Because classes are not fixed in advance, banana was added in the December 2 test without retraining.

Each detected region is encoded into a 512-dimensional vector with OpenCLIP ViT-B-32 and stored in memory. On a voice question, visit priority multiplies the cosine similarity between the query text vector $q$ and the stored feature vector $f_k$ by the existence probability $p_k$.

$$\text{score}_k = \frac{q \cdot f_k}{\|q\|\|f_k\|} \cdot p_k$$

Recognition and feature extraction take 130 ms on average and 158 ms maximum.

#### Coordinate Transform

<div class="theme-figure">
<div class="theme-figure-light">

![[ad-fig-coord-motion-slow-en.webp|Animated coordinate transform from pixel coordinates u, v and depth Z through camera intrinsics inverse, mounting pose B, and robot pose A to map coordinates]]

</div>
<div class="theme-figure-dark">

![[ad-fig-coord-motion-slow-en-dark.webp|Animated coordinate transform from pixel coordinates u, v and depth Z through camera intrinsics inverse, mounting pose B, and robot pose A to map coordinates]]

</div>
</div>

Pixel coordinates u, v of the detection box and depth Z become one point in map coordinates.

1. Inverse of the camera intrinsic matrix K → camera coordinates
2. Camera mounting pose B → robot coordinates
3. AMCL robot pose A → map coordinates

#### Probabilistic Memory

| Item | Stored value | Update |
| --- | --- | --- |
| What | CLIP image feature, 512-dimensional vector | Cosine similarity against the query text feature |
| Where | Position $\mu$, uncertainty $\Sigma$ | Kalman filter at each observation; $\Sigma$ shrinks with repeated observation |
| How sure | Existence probability $p$, stored as log-odds | Binary Bayes filter. Observed +2.08, in view but missed −1.50 |

Position estimation uses the Kalman filter update for a stationary object. With the state transition matrix set to the identity, each new observation $z_t$ with measurement noise covariance $Q_t$ computes the Kalman gain $K_t$ to update the mean and covariance.

$$K_t = \Sigma_{t-1}(\Sigma_{t-1} + Q_t)^{-1}$$

$$\mu_t = \mu_{t-1} + K_t(z_t - \mu_{t-1}), \qquad \Sigma_t = (I - K_t)\Sigma_{t-1}$$

The initial version treated all 5 frames per second as independent observations, causing filter overconfidence with position standard deviation dropping to 3 mm. Switching to one update per 20 cm of robot motion, a 3 cm standard deviation floor, and observation noise of 0.06 rad bearing and 0.05 m range reduced duplicate memories for 2 bananas from 4 to 2.

Existence probability $p$ is updated with a binary Bayes filter in log-odds form $l_t = \ln \frac{p_t}{1 - p_t}$.

$$l_t = l_{t-1} + \ln \frac{P(z_t \mid m)}{P(z_t \mid \neg m)}, \qquad p_t = \frac{1}{1 + e^{-l_t}}$$

The detector model assumes detection probability 0.8 when present and false-positive probability 0.1 when absent.

- Observed update: $\ln \frac{0.8}{0.1} = +2.08$.
- In view but missed update: $\ln \frac{0.2}{0.9} = -1.50$.

Locations not observed recently drop in rank even with high similarity. Fewer visits to the former location of a moved object.

![[ad-fig3-memory.jpg|Depth camera detections on the left and November 28 memory map with aisle mover path on the right]]

Left: depth camera detections. Right: memory map from the November 28 run. Each point shows existence probability p; the orange line is the aisle mover path.

#### Graph SLAM and Particle Filter

Offline mapping uses Cartographer, a 2D Graph SLAM system. The front end matches consecutive LiDAR scans into local submaps to form trajectory nodes, while the back end minimizes nonlinear least-squares pose-graph error over loop-closure constraints to correct accumulated drift.

$$x^* = \arg\min_{x} \sum_{(i,j) \in \mathcal{C}} e_{ij}(x_i, x_j)^{\top} \Omega_{ij} e_{ij}(x_i, x_j)$$

Here $x_i$ and $x_j$ are trajectory node poses, $\mathcal{C}$ is the set of constraint pairs, $e_{ij}$ is the registration error, and $\Omega_{ij}$ is the information matrix.

Online localization uses AMCL, a particle filter over the known map $m$. The posterior over robot pose $x_t$ is approximated by $M$ weighted particles $\{x_t^{[i]}, w_t^{[i]}\}_{i=1}^{M}$.

1. **Prediction**: Propagate each particle with the motion model $x_t^{[i]} \sim p(x_t \mid u_t, x_{t-1}^{[i]})$ given odometry $u_t$.
2. **Weight update**: Score each particle by scan-to-map likelihood $w_t^{[i]} \propto p(z_t \mid x_t^{[i]}, m)$ using the current LiDAR scan $z_t$.
3. **Resampling**: Draw particles in proportion to their importance weights.

After complete localization loss, MCL relocalization redistributes particles across the full map to recover pose in 9 seconds per run.

### Issues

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

### Experiments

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

### Summary

#### Summary

- **Scope**: Voice question, candidate ranking, motion, and re-check run end to end in the lab.
- **Implemented in-house**: Probabilistic memory, aisle map, aisle mover, autonomous patrol. Existing recognition models and mapping tools.
- **Existence probability**: False memories at p 0.07 to 0.20; repeatedly observed real objects ranked first.
- **Issue log**: 39 issues. Five, in mapping, localization, motion, memory, and compute memory, measured before and after with the same method.

| Key figure | Before | After |
| --- | --- | --- |
| SLAM start-point error | 8.8 m | 0.14 m |
| AMCL position error | 1.8 m | 3 cm |
| Memories for 2 bananas | 4 | 2 |
| Recognition worker launch | 1 of 4 succeeded | 4 consecutive successes |

#### Remaining Work

| Item | Goal |
| --- | --- |
| Per-object detection thresholds | Replace the shared 0.08 threshold to reduce false detections |
| Localization at the map edge | Stabilize AMCL near x = 7 m, widen the patrol range |
| Observation while turning | Allow memory updates while turning, remove object placement constraints |

#### Sources


- S. Thrun, W. Burgard, and D. Fox, Probabilistic Robotics. MIT Press, 2005.
- A. Radford et al., "Learning transferable visual models from natural language supervision," in Proc. ICML, 2021.
- M. Minderer et al., "Simple open-vocabulary object detection with vision transformers," in Proc. ECCV, 2022.
- W. Hess, D. Kohler, H. Rapp, and D. Andor, "Real-time loop closure in 2D LIDAR SLAM," in Proc. ICRA, 2016.
- S. Macenski, F. Martín, R. White, and J. Ginés Clavero, "The Marathon 2: A navigation system," in Proc. IROS, 2020.
- A. Radford et al., "Robust speech recognition via large-scale weak supervision," in Proc. ICML, 2023.
- Intelligent Robotics lecture notes, University of Seoul, fall 2026.
- J. M. Correia Marques, A. Zhai, S. Wang, and K. Hauser, "On the overconfidence problem in semantic 3D mapping," in Proc. ICRA, 2024.

</div>

</div>

<p class="back-link"><a href="/en/Work/">Work</a></p>
