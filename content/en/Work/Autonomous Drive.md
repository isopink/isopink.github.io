---
title: "Where Is My Cup"
date: 2026-12-12
---
<div class="lang-toggle"><a href="/Work/Autonomous-Drive">KR</a></div>

<div class="home-notice"><div class="notice-text">

Under construction.

</div></div>

<div class="en-body" lang="en">

<div class="work-post">

### Overview

#### Background and Goal

Forgetting where an everyday object was left indoors is common. Built by a team of two for the fall 2026 Intelligent Robotics final project, this robot starts from that question. It patrols the lab on its own, remembers the objects it sees, and when asked something like "Where is the cup?" over voice, drives to the remembered candidate locations to check again and report the result. Initial targets were cups and laptops, with bananas added in the December 2 test.

![[ad-drive.gif|December 2 test run with voice question during patrol and banana re-check, lab view on the left and memory map with path on the right]]

December 2 test played back at 2x speed. Left shows the lab run; right shows the accumulated memory map and driven path.

Three clear constraints shaped the design from the start. First, narrow aisles between desks caused ROS 2's default Nav2 planner to fail frequently. Second, the 2D LiDAR scans only a single knee-high plane and cannot see cups or laptops on desktops. Third, the entire vision recognition and navigation stack had to run concurrently on a single 8 GB Jetson Xavier NX. Those three constraints dictated the stacked hardware layout, the custom aisle mover, and the model-loading cache eviction logic.

People move objects, and vision detectors sometimes misclassify unrelated items as cups or laptops. Relying solely on the last observed position therefore cannot produce a reliable search order. Our approach attaches an existence probability $p$ to every memory. Re-observing an object raises $p$, while missing it inside the camera field of view lowers $p$. When a query arrives, visit priority multiplies semantic similarity between query and memory by $p$.

In live runs, the November 28 first full run answered all 3 voice questions and found every target. On December 2, the robot interrupted an ongoing autonomous patrol upon hearing a banana query, drove to the banana, and confirmed it with existence probability 1.00. Along the way, SLAM loop closure start-point error dropped from 8.8 m to 0.14 m, and AMCL position error dropped from 1.8 m to 3 cm. Lowering the detection threshold also exposed false positives, with 5 of 6 cup memories being false detections and most of 19 laptop memories being monitors, yet repeated observation still pushed the real cup to rank first. Both outcomes are recorded in the Experiments section.

### Design

#### Three-Tier Hardware Built Around Sensor Heights

The hardware stacks three TurtleBot3 plates. Rather than packing components first, we fixed the observation heights of the two sensors and arranged the rest around them. Tier 1 holds the wheels, OpenCR, and battery, with the Jetson Xavier NX mounted between tiers 1 and 2. On tier 2, the LDS-02 2D LiDAR sits 0.35 m above the base plate so its scan plane slices cleanly across desk undersides, turning desks into clean walls without separate desk-leg handling code. Because the D455f depth camera could not see desktops at the default height, columns lift it to tier 3 at 0.815 m above the floor.

![[ad-fig1-robot.jpg|Robot hardware layout showing exploded view, before columns, and after columns]]

From left: exploded view, before adding the columns, and after raising the camera tier.

#### System Flow from Patrol to Re-check

<div class="theme-figure">
<div class="theme-figure-light">

![[ad-fig2-system-motion-slow-en.webp|Animated system flow from patrol and memory, voice query, candidate ranking, movement, and re-check through a retry loop to finding report]]

</div>
<div class="theme-figure-dark">

![[ad-fig2-system-motion-slow-en-dark.webp|Animated system flow from patrol and memory, voice query, candidate ranking, movement, and re-check through a retry loop to finding report]]

</div>
</div>

Solid boxes are modules we implemented; dashed boxes are existing models and tools. Operation splits into patrol before a query and search after a query. During patrol, NanoOWL and CLIP recognize objects in the frame while D455f depth maps them into probabilistic memory. When a user speaks a query, faster-whisper on a laptop converts speech to text and sends it to the robot. The robot ranks memories by semantic similarity times existence probability, picks the top 3 candidates, localizes with AMCL on the Cartographer map, and drives with the aisle mover. On arrival, the camera checks again, reporting if found or proceeding to the next candidate if not.

| Area | Technology |
| --- | --- |
| Platform | Ubuntu 20.04, JetPack 5.1.5, ROS 2 Foxy, Fast DDS |
| Recognition | NanoOWL, based on OWL-ViT B/32 / OpenCLIP ViT-B-32, TensorRT |
| Sensors | librealsense, LDS-02 driver |
| Mapping and localization | Cartographer, Nav2 AMCL |
| Speech | faster-whisper, on a laptop |
| Other | PyTorch, NumPy, OpenCV |
| Implemented in-house | Probabilistic memory, aisle map, autonomous patrol, aisle mover |

#### ViT-Based Recognition Model and Semantic Matching

Object detection uses NanoOWL, a ViT-based open-vocabulary detector running an OWL-ViT B/32 backbone optimized with TensorRT on Jetson Xavier NX. The image is split into fixed-size patch tokens, encoded by a Vision Transformer, and matched against text prompt embeddings to predict bounding boxes. Because classes are not fixed in advance, adding banana in the December 2 test required only a prompt change with no retraining.

Each detected crop is encoded into a 512-dimensional vector with OpenCLIP ViT-B-32 and stored in memory. When a voice query arrives, visit priority multiplies the cosine similarity between the query text vector $q$ and stored feature vector $f_k$ by existence probability $p_k$.

$$\text{score}_k = \frac{q \cdot f_k}{\|q\|\|f_k\|} \cdot p_k$$

On the robot, detection and feature extraction take 130 ms on average and 158 ms maximum.

#### Coordinate Transform from Pixel to Map

<div class="theme-figure">
<div class="theme-figure-light">

![[ad-fig-coord-motion-slow-en.webp|Animated coordinate transform from pixel coordinates u, v and depth Z through camera intrinsics inverse, mounting pose B, and robot pose A to map coordinates]]

</div>
<div class="theme-figure-dark">

![[ad-fig-coord-motion-slow-en-dark.webp|Animated coordinate transform from pixel coordinates u, v and depth Z through camera intrinsics inverse, mounting pose B, and robot pose A to map coordinates]]

</div>
</div>

Finding a box in the image does not immediately tell the robot where to drive. Pixel coordinates $u, v$ and depth $Z$ pass through three homogeneous coordinate transforms to become a single point on the map. First, the inverse of the camera intrinsic matrix $K$ recovers 3D coordinates in the camera frame. Next, the mounting transform $B$ maps that point into the robot frame. Finally, applying the current robot pose $A$ estimated by AMCL places the object in the global map frame.

#### Probabilistic Memory with Kalman and Bayes Filters

Each memory stores three quantities: a 512-dimensional CLIP feature vector describing what it is, a position $\mu$ with uncertainty covariance $\Sigma$ describing where it is, and an existence probability $p$ expressing confidence.

Position estimation applies the Kalman filter update for a stationary object. With the state transition matrix set to the identity, each new observation $z_t$ with measurement noise covariance $Q_t$ computes the Kalman gain $K_t$ and updates both mean and covariance.

$$K_t = \Sigma_{t-1}(\Sigma_{t-1} + Q_t)^{-1}$$

$$\mu_t = \mu_{t-1} + K_t(z_t - \mu_{t-1}), \qquad \Sigma_t = (I - K_t)\Sigma_{t-1}$$

Existence probability $p$ is updated using a binary Bayes filter in log-odds form $l_t = \ln \frac{p_t}{1 - p_t}$.

$$l_t = l_{t-1} + \ln \frac{P(z_t \mid m)}{P(z_t \mid \neg m)}, \qquad p_t = \frac{1}{1 + e^{-l_t}}$$

Assuming detection probability 0.8 when present and false-positive probability 0.1 when absent, each observation adds $\ln \frac{0.8}{0.1} = +2.08$ to the log-odds, while a miss inside the camera view adds $\ln \frac{0.2}{0.9} = -1.50$. Locations that go unobserved naturally drop in rank even when similarity is high, reducing wasted visits to places from which objects were already moved.

![[ad-fig3-memory.jpg|Depth camera detections on the left and November 28 memory map with aisle mover path on the right]]

Left shows live depth camera detections; right shows the November 28 memory map. Each point records existence probability $p$, and the orange line traces the aisle mover path.

#### Graph SLAM and Particle Filter

The prior map is built offline using Cartographer, a 2D Graph SLAM system. Its front end matches consecutive LiDAR scans into local submaps to create trajectory nodes, while its back end minimizes nonlinear least-squares pose-graph error across loop-closure constraints to correct accumulated drift.

$$x^* = \arg\min_{x} \sum_{(i,j) \in \mathcal{C}} e_{ij}(x_i, x_j)^{\top} \Omega_{ij} e_{ij}(x_i, x_j)$$

Here $x_i$ and $x_j$ are trajectory node poses, $\mathcal{C}$ is the set of constraint pairs, $e_{ij}$ is the registration error vector, and $\Omega_{ij}$ is the information matrix.

Online localization over the map $m$ uses AMCL, a particle filter that approximates the pose posterior over $x_t$ with $M$ weighted particles $\{x_t^{[i]}, w_t^{[i]}\}_{i=1}^{M}$ in three steps per cycle. Odometry $u_t$ propagates each particle via the motion model $x_t^{[i]} \sim p(x_t \mid u_t, x_{t-1}^{[i]})$. Scan-to-map likelihood with the current LiDAR scan $z_t$ updates weights as $w_t^{[i]} \propto p(z_t \mid x_t^{[i]}, m)$. Finally, resampling draws particles in proportion to their weights so they cluster around the true pose. If localization is completely lost, an MCL global relocalization routine redistributes particles uniformly across the map and recovers pose in about 9 seconds per run.

### Issues

#### 39 Issues Encountered on the Real Robot

Between November 20, when code first moved onto the real robot, and November 28, when the first full run succeeded, we logged 39 issues. Software accounted for 21, more than half. Network and tooling issues such as lab Wi-Fi certificates and Jetson SSH accounted for 7, hardware issues such as the reversed LiDAR and battery drain accounted for 6, and middleware issues such as ROS node discovery failures and Jetson clock skew accounted for 5. Eleven issues landed on November 27 alone, the day before the first full run. Below are the five that most shaped final performance.

#### Fixing an 8.8 m SLAM Map Drift

The first lab map had walls overlapping at multiple angles, with an 8.8 m start-point error after one loop. Digging through the logs revealed four stacked causes. The LiDAR was mounted backwards, placing forward obstacles at 185°, so we rotated scans by 180°. Odometry logged 0° rotation even while the wheels turned, so we computed yaw directly from wheel angles. Varying beam counts per scan caused Cartographer to discard over 60% of scans, which vanished once we fixed beam count to 240. Finally, manual turns repeatedly overshot, so we restricted teleop mapping to four commands: straight, left 90°, right 90°, and stop.

![[ad-slam.gif|Mapping run after fixes at 4x speed]]

Mapping run repeated after applying all four fixes, played at 4x speed.

The result was dramatic. Loop closure start-point error dropped from 8.8 m to 0.14 m, and the inflated map bounds shrank from 14.6 × 15.5 m to 13.9 × 7.8 m as duplicate walls vanished.

![[ad-fig4-slam.png|Initial SLAM map on the left and fixed map on the right]]

Left: initial map with overlapping walls. Right: map after all four fixes.

#### Separating Localization and Planning Maps

With a clean map, path planning broke next. Planning directly on the original map treated unobserved gray space as free, routing paths outside the lab walls. We built a separate aisle map retaining only cells within 0.5 m of the driven trajectory.

Using that aisle map for localization introduced an unexpected failure: everything outside the aisles appeared as walls, so LiDAR scans matched almost anywhere and AMCL error ballooned to 1.8 m. Splitting the roles fixed it. Localizing on the original map while planning on the aisle map cut position error from 1.8 m to 3 cm with 2° heading error, raising scan match rate from 38% to 86%.

![[ad-fig5-maps.png|Original map for localization on the left and aisle map for planning on the right]]

Left: original map used for localization. Right: narrowed aisle map used for planning.

#### Replacing Nav2 with an Aisle Mover in Narrow Passages

Even after splitting maps, Nav2 frequently failed to plan through narrow desk aisles or stopped 0.31 m short of the goal. We abandoned free-curve navigation and built an aisle mover limited to straight segments and 90° turns.

The logic stays simple and predictable. An A\* search over the aisle map generates paths consisting solely of straight segments and 90° corners, picking the path with the fewest turns. Because every turn injects heading error that compounds over travel distance, minimizing turns directly minimizes drift. During execution, the robot aligns to an axis using AMCL, drives straight to the next corner, repeats, and checks ±15° left and right three times upon arrival.

#### Filter Overconfidence and Duplicate Memories at 5 fps

Opening the November 28 memory file revealed the same objects split across multiple entries. One laptop became several distinct memories from different angles, and a single cup accumulated 223 observations with existence probability 0.9999 and an unrealistically tight 3 mm position standard deviation.

The culprit was Kalman filter overconfidence. Treating nearly identical frames at 5 fps as independent pieces of evidence collapsed position uncertainty $\Sigma$, causing slight observation jitter to register as brand-new objects. Fixing it meant counting independent evidence rather than raw frames. We switched updates to once per 20 cm of robot motion, merged same-label memories within 0.6 m, enforced a 3 cm position standard deviation floor, and relaxed observation noise from 0.03 rad to 0.06 rad in bearing and from 0.02 m to 0.05 m in range. On December 2, two bananas that previously split into 4 memories consolidated cleanly into 2.

![[ad-fig6-dup.png|Duplicate memories before fix on November 28 showing split laptop on the left, and after fix on December 2 showing two bananas on the right]]

Left: November 28 before fixes, showing one laptop split across memories. Right: December 2 after fixes, showing two bananas stored as two memories.

#### File Cache Blocking GPU Memory on an 8 GB Jetson

The most surprising bottleneck was memory. One recognition worker uses roughly 4.65 GB, yet GPU allocation failed 3 of every 4 launches. Oddly, `free` reported 2.0 GB available while the GPU could access only 0.15 GB.

Linux file cache was holding roughly 2.4 GB. Although CPU and GPU share physical RAM on Jetson, the GPU cannot reclaim page cache automatically. Dropping the model file's page cache continuously during loading stabilized launches to 4 consecutive successes and enabled worker restarts without rebooting.

### Experiments

#### Before-and-After Measurements

All five fixes were verified on the physical robot using identical measurement procedures. SLAM scan usage rose from 38% to 100% with zero warnings, and a 90° in-place turn that previously logged 0° registered 90.5°, matching the 88.5° LiDAR reference. Updating the camera focal length $f_x$ from the placeholder 615 to the measured 386.98 eliminated roughly 60% bearing error.

| Measure | Before | After |
| --- | --- | --- |
| Share of scans used by SLAM | 38% | 100%, 0 warnings |
| Odometry for a 90° in-place turn | 0° | 90.5°, 88.5° by LiDAR |
| Start-point error after one loop | 8.8 m | 0.14 m |
| AMCL robot pose | 1.8 m error, 38% scan match | 3 cm, 2°, 86% scan match |
| Camera focal length fx | 615, placeholder, about 60% bearing error | 386.98, measured |
| Recognition worker restart | Reboot required | Succeeds without reboot |

#### Two Full Live Runs

The complete system ran end to end twice, on November 28 and December 2. During the November 28 first full run, all 3 voice questions succeeded with 2 to 3 turns per move and 93 to 112 seconds from query to confirmation.

On December 2, the robot handled voice queries mid-patrol. It visited 13 waypoints connecting the upper and lower aisles, stopping 4 seconds at each to look for "a yellow banana" and "a cup" while querying monitor, router, and switch as confuser labels to discard. Because a lying banana scored below 0.15, the shared detection threshold was lowered to 0.08. When "Where is the banana?" arrived mid-patrol, the robot canceled its patrol goal, switched to search within 1 second, drove to the banana, and confirmed it with existence probability 1.00. Effective detection range was about 1 m for the banana, while a tumbler registered as a cup at 0.5 m with score 0.32.

![[ad-patrol.gif|Memory map during autonomous patrol on December 2]]

Memory map growing live during the December 2 autonomous patrol. Original 10x video played at 4x speed.

#### Four Limitations Revealed in Testing

Four clear limitations remained. Near the map edge around $x = 7$ m, sparse features caused AMCL to lose localization, so that region was excluded from patrol routes. Turning introduced motion blur and false detections, so memory updates paused during rotation and objects were placed near aisles.

False positives were the most visible issue. Monitors were mistaken for laptops, filling most of the 19 laptop memories, and lowering the global detection threshold to 0.08 for the banana produced 5 false detections out of 6 cup memories. Even there, probabilistic memory worked as designed: one-off false detections lingered at $p$ between 0.07 and 0.20, while repeated observations raised the real cup from 0.06 to 0.5 and kept it ranked first.

### Summary

#### Outcomes and Remaining Work

The full pipeline from voice query through candidate ranking, autonomous navigation, and arrival re-check ran end to end in the lab. Open-source models handled recognition and SLAM, while probabilistic memory, the aisle map, the aisle mover, and autonomous patrol were implemented for the lab's constraints. Five core problems out of 39 logged issues were measured identically before and after fixes, moving SLAM start-point error from 8.8 m to 0.14 m, AMCL position error from 1.8 m to 3 cm, duplicate banana memories from 4 to 2, and worker launches to 4 consecutive successes.

Three tasks remain for future iterations. First, split the shared 0.08 detection threshold into per-object thresholds to preserve banana recall while cutting false cup detections. Second, stabilize AMCL near $x = 7$ m to expand patrol coverage. Third, mitigate motion blur or slow rotation so memory updates can stay active while turning.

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
