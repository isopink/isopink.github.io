---
title: "Where Is My Cup"
date: 2026-12-12
description: "A robot that patrols a lab, remembers objects with probability, and drives back to verify them on voice command."
cover: "work-cover-cup-en.png"
---
<div class="lang-toggle"><a href="/Work/Autonomous-Drive">KR</a></div>

<div class="work-progress" aria-hidden="true"></div>

<div class="home-notice"><div class="notice-text">

Under construction.

</div></div>

<div class="en-body" lang="en">

<div class="work-post">

<p class="work-lead">A robot that patrols a lab, remembers objects with probability, and drives back to verify them on voice command.</p>

### Starting a Robot That Finds Lost Cups

#### Where Did I Just Put That Cup?

Forgetting where you just put your cup down happens more often than you think. When picking a topic for our fall 2026 Intelligent Robotics final project, we started from that simple annoyance. The robot patrols the lab on its own, remembers the objects it sees, and when I ask "Where is the cup?" out loud, drives back to check whether it is still there. We started with cups and laptops, then tossed a banana into the mix for the December 2 test.

![[ad-drive.gif|December 2 test run with voice question during patrol and banana re-check, lab view on the left and memory map with path on the right]]

The December 2 run played back at 2x speed. Left is the actual lab; right is the memory map and driven path inside the robot's head.

The moment we set the robot down on the lab floor, three very real constraints tripped us up. The aisles between desks were way tighter than expected, so ROS 2's default Nav2 planner couldn't build paths at all. Our 2D LiDAR only swept a knee-high plane, leaving cups and laptops on desktops completely invisible. And the entire vision and navigation stack had to squeeze onto a single 8 GB Jetson Xavier NX. Everything that followed, from the stacked plates to the custom aisle mover and page-cache eviction, came straight out of those three constraints.

What makes it trickier is that the world refuses to sit still. People move cups, and detection models insist on calling random clutter a cup. Blindly driving to the last place you saw something is a fast way to waste a trip. So **we attached an existence probability $p$ to every single memory.** See it again in the same spot and $p$ goes up; look right at the spot and miss it, and $p$ drops. When a question comes in, we multiply semantic similarity by $p$ and check the most plausible spots first.

#### Three-Tier Hardware Built Around Sensor Heights

We stacked three TurtleBot3 plates. Instead of bolting parts on first and hoping for the best, we fixed the exact heights the two sensors needed to see and built the layers around them. Tier 1 holds the wheels, OpenCR, and battery, with the Jetson Xavier NX tucked right above it.

The real work happens on tiers 2 and 3. The LDS-02 2D LiDAR sits on tier 2 at 0.35 m above the base plate, right at desk-underside height, so desks register cleanly as solid walls without ugly desk-leg exceptions. The D455f depth camera couldn't see tabletops at all from the stock height, so we put it on columns all the way up on tier 3 at 0.815 m off the floor.

![[ad-fig1-robot.jpg|Robot hardware layout showing exploded view, before columns, and after columns]]

From left: exploded view, before adding the columns, and after lifting the camera into a clear view of the desktops.

### Recognition, Memory, and Localization

#### End-to-End Flow from Patrol to Re-check

<div class="theme-figure">
<div class="theme-figure-light">

![[ad-fig2-system-motion-slow-en.webp|Animated system flow from patrol and memory, voice query, candidate ranking, movement, and re-check through a retry loop to finding report]]

</div>
<div class="theme-figure-dark">

![[ad-fig2-system-motion-slow-en-dark.webp|Animated system flow from patrol and memory, voice query, candidate ranking, movement, and re-check through a retry loop to finding report]]

</div>
</div>

Solid boxes are modules we built ourselves; dashed boxes are off-the-shelf models and tools, all running on Ubuntu 20.04, JetPack 5.1.5, ROS 2 Foxy, and Fast DDS. Operation splits cleanly into patrolling before a question and searching after one. While patrolling, NanoOWL and OpenCLIP spot objects and D455f depth turns them into map points saved in probabilistic memory. When a voice question arrives, faster-whisper on a laptop turns it into text and forwards it to the robot. The robot ranks candidates by semantic similarity times existence probability, picks the top 3, localizes with AMCL on the Cartographer map, and drives with the aisle mover. On arrival, it takes another look: report if found, move on if not.

#### ViT-Based NanoOWL and OpenCLIP

For detection, we used NanoOWL, a ViT-based open-vocabulary detector with an OWL-ViT B/32 backbone optimized with TensorRT for real-time execution on Jetson Xavier NX. It slices each image into patch tokens, encodes them with a Vision Transformer, and matches them against text prompt embeddings to predict bounding boxes. Not being locked to fixed classes was a huge relief. When we added a banana on December 2, we didn't retrain anything; we just handed it a new prompt and it found the banana right away.

Each detected crop goes through OpenCLIP ViT-B-32 to become a 512-dimensional vector in memory. When a voice query arrives, visit priority multiplies the cosine similarity between query text vector $q$ and stored feature vector $f_k$ by existence probability $p_k$.

$$\text{score}_k = \frac{q \cdot f_k}{\|q\|\|f_k\|} \cdot p_k$$

On the real robot, detection plus feature extraction took 130 ms on average and 158 ms at worst.

<div class="theme-figure">
<div class="theme-figure-light">

![[ad-fig-nanoowl-v2-en.png|ViT-based NanoOWL patch-to-text similarity matrix, confuser box exclusion, and 512-dimensional feature storage diagram]]

</div>
<div class="theme-figure-dark">

![[ad-fig-nanoowl-v2-en-dark.png|ViT-based NanoOWL patch-to-text similarity matrix, confuser box exclusion, and 512-dimensional feature storage diagram]]

</div>
</div>

#### Turning a Single Pixel into a Map Coordinate

<div class="theme-figure">
<div class="theme-figure-light">

![[ad-fig-coord-motion-slow-en.webp|Animated coordinate transform from pixel coordinates u, v and depth Z through camera intrinsics inverse, mounting pose B, and robot pose A to map coordinates]]

</div>
<div class="theme-figure-dark">

![[ad-fig-coord-motion-slow-en-dark.webp|Animated coordinate transform from pixel coordinates u, v and depth Z through camera intrinsics inverse, mounting pose B, and robot pose A to map coordinates]]

</div>
</div>

A bounding box on the screen doesn't tell the wheels where to go. Pixel coordinates $u, v$ and depth $Z$ have to go through three transforms to land on the map. The inverse camera intrinsic matrix $K$ lifts the pixel into 3D camera coordinates, the mounting transform $B$ shifts it into the robot frame, and AMCL's current robot pose $A$ drops it into the global map frame.

#### Probabilistic Memory with Kalman and Bayes Filters

Every memory stores three things: a 512-dimensional CLIP vector for what it is, a position $\mu$ with uncertainty covariance $\Sigma$ for where it is, and an existence probability $p$ for how sure we are.

Assuming objects mostly stay put, position updates follow the stationary Kalman filter with the identity transition matrix. Whenever a new observation $z_t$ arrives with measurement noise covariance $Q_t$, we compute the Kalman gain $K_t$ and update both mean and covariance.

$$K_t = \Sigma_{t-1}(\Sigma_{t-1} + Q_t)^{-1}$$

$$\mu_t = \mu_{t-1} + K_t(z_t - \mu_{t-1}), \qquad \Sigma_t = (I - K_t)\Sigma_{t-1}$$

Existence probability $p$ runs as a binary Bayes filter in log-odds form $l_t = \ln \frac{p_t}{1 - p_t}$.

$$l_t = l_{t-1} + \ln \frac{P(z_t \mid m)}{P(z_t \mid \neg m)}, \qquad p_t = \frac{1}{1 + e^{-l_t}}$$

We assumed detection probability 0.8 when an object is actually there and false-positive probability 0.1 when it isn't. That works out to $+2.08$ added to log-odds whenever we spot it, and $-1.50$ subtracted whenever it's missing inside our field of view. Even a strong similarity score drifts downward if we haven't seen the object lately, cutting down wasted trips to old spots.

<div class="theme-figure">
<div class="theme-figure-light">

![[ad-fig-kalman-v2-en.webp|Animated stationary Kalman covariance fusion, binary Bayes log-odds sigmoid update, and 3 cm standard deviation floor]]

</div>
<div class="theme-figure-dark">

![[ad-fig-kalman-v2-en-dark.webp|Animated stationary Kalman covariance fusion, binary Bayes log-odds sigmoid update, and 3 cm standard deviation floor]]

</div>
</div>

<div class="bayes-lab" data-l="0" data-n="0" data-hist="0.50"><div class="bayes-lab-head"><span class="bayes-lab-title">Interactive Log-Odds Update</span></div><div class="bayes-lab-readout"><div class="bayes-lab-stat"><span>log-odds l<sub>t</sub></span><strong data-out="l">0.00</strong></div><div class="bayes-lab-stat"><span>probability p<sub>t</sub></span><strong data-out="p">0.500</strong></div><div class="bayes-lab-stat"><span>updates</span><strong data-out="n">0</strong></div></div><div class="bayes-lab-bar" aria-hidden="true"><div class="bayes-lab-fill" style="width:50%"></div></div><div class="bayes-lab-actions"><button type="button" onclick="var r=this.closest('.bayes-lab'),l=parseFloat(r.dataset.l)+(2.08),n=parseInt(r.dataset.n,10)+1,p=1/(1+Math.exp(-l)),h=(r.dataset.hist+' → '+p.toFixed(2)).split(' → ').slice(-6).join(' → ');r.dataset.l=l.toFixed(4);r.dataset.n=n;r.dataset.hist=h;r.querySelector('[data-out=l]').textContent=(l>=0?'+':'')+l.toFixed(2);r.querySelector('[data-out=p]').textContent=p.toFixed(3);r.querySelector('[data-out=n]').textContent=n;r.querySelector('.bayes-lab-fill').style.width=(p*100).toFixed(1)+'%';r.querySelector('[data-out=h]').textContent=h;">Observe +2.08</button><button type="button" onclick="var r=this.closest('.bayes-lab'),l=parseFloat(r.dataset.l)+(-1.5),n=parseInt(r.dataset.n,10)+1,p=1/(1+Math.exp(-l)),h=(r.dataset.hist+' → '+p.toFixed(2)).split(' → ').slice(-6).join(' → ');r.dataset.l=l.toFixed(4);r.dataset.n=n;r.dataset.hist=h;r.querySelector('[data-out=l]').textContent=(l>=0?'+':'')+l.toFixed(2);r.querySelector('[data-out=p]').textContent=p.toFixed(3);r.querySelector('[data-out=n]').textContent=n;r.querySelector('.bayes-lab-fill').style.width=(p*100).toFixed(1)+'%';r.querySelector('[data-out=h]').textContent=h;">Missed −1.50</button><button type="button" class="is-reset" onclick="var r=this.closest('.bayes-lab');r.dataset.l='0';r.dataset.n='0';r.dataset.hist='0.50';r.querySelector('[data-out=l]').textContent='0.00';r.querySelector('[data-out=p]').textContent='0.500';r.querySelector('[data-out=n]').textContent='0';r.querySelector('.bayes-lab-fill').style.width='50%';r.querySelector('[data-out=h]').textContent='0.50';">Reset</button></div><div class="bayes-lab-trail" data-out="h">0.50</div></div>

![[ad-fig3-memory.jpg|Depth camera detections on the left and November 28 memory map with aisle mover path on the right]]

Left: live depth camera detections. Right: the memory map built on November 28. Each dot carries its existence probability $p$, and the orange line traces the aisle mover's path.

#### Cartographer Graph SLAM and Particle Filter

We built the prior map offline with Cartographer, a 2D Graph SLAM system. The front end matches consecutive LiDAR scans into local submaps to lay down trajectory nodes, and the back end minimizes nonlinear least-squares error across loop-closure constraints to pull accumulated drift back into line all at once.

$$x^* = \arg\min_{x} \sum_{(i,j) \in \mathcal{C}} e_{ij}(x_i, x_j)^{\top} \Omega_{ij} e_{ij}(x_i, x_j)$$

Here $x_i$ and $x_j$ are trajectory node poses, $\mathcal{C}$ is the set of constraint pairs, $e_{ij}$ is the registration error, and $\Omega_{ij}$ is the information matrix.

<div class="theme-figure">
<div class="theme-figure-light">

![[ad-fig-graphslam-v2-en.png|Comparison of Cartographer 2D pose graph before optimization with 8.8 m drift and after loop closure at 0.14 m]]

</div>
<div class="theme-figure-dark">

![[ad-fig-graphslam-v2-en-dark.png|Comparison of Cartographer 2D pose graph before optimization with 8.8 m drift and after loop closure at 0.14 m]]

</div>
</div>

Once map $m$ is ready, AMCL takes over online localization with a particle filter that approximates the pose posterior over $x_t$ using $J$ weighted particles $\{x_t^{[i]}, w_t^{[i]}\}_{i=1}^{J}$. Odometry $u_t$ scatters particles via $x_t^{[i]} \sim p(x_t \mid u_t, x_{t-1}^{[i]})$, scan-to-map likelihood with the current LiDAR scan $z_t$ weights them as $w_t^{[i]} \propto p(z_t \mid x_t^{[i]}, m)$, and low-variance resampling draws the next generation at $1/J$ intervals. If the robot ever loses track of where it is entirely, our MCL global relocalization scatters particles uniformly across the full map and recovers pose in about 9 seconds.

<div class="theme-figure">
<div class="theme-figure-light">

![[ad-fig-amcl-v2-en.webp|Animated AMCL particle weight update from 240-beam LiDAR scan and low-variance 1/J resampling ruler]]

</div>
<div class="theme-figure-dark">

![[ad-fig-amcl-v2-en-dark.webp|Animated AMCL particle weight update from 240-beam LiDAR scan and low-variance 1/J resampling ruler]]

</div>
</div>

### 39 Bugs the Real Robot Threw at Us

#### The SLAM Map That Drifted by 8.8 m

Code that looked totally reasonable in simulation started breaking the minute we put it on the physical robot on November 20. By the first full run on November 28, our issue log hit exactly 39 entries: 21 software, 7 network and tooling, 6 hardware, and 5 middleware. Eleven of those blew up on November 27 alone, the day before everything finally clicked.

The map broke first. Our very first lab map looked unusable, with walls stacked across multiple angles and an 8.8 m error right after closing a single loop. Reading through the logs revealed four separate bugs piled on top of each other. The LiDAR was mounted backwards, putting objects in front of us at 185°. Odometry logged 0° rotation even while the wheels clearly spun. Varying beam counts made Cartographer toss out over 60% of scans. And manual turning kept overshooting, smearing the walls further.

We knocked them down one by one: rotate scans 180°, compute yaw directly from wheel angles, lock beam count to 240, and restrict manual mapping controls to four buttons: straight, left 90°, right 90°, and stop.

![[ad-slam.gif|Mapping run after fixes at 4x speed]]

The mapping run redone after fixing all four bugs, played at 4x speed.

It showed up immediately. Start-point error dropped from **8.8 m to 0.14 m**, and the map bounds snapped down from an inflated 14.6 × 15.5 m to a clean 13.9 × 7.8 m.

![[ad-fig4-slam.png|Initial SLAM map on the left and fixed map on the right]]

Left: the initial overlapping mess. Right: the clean map after fixing all four causes.

#### Why We Split One Map in Two

Right after the map straightened out, path planning started misbehaving. Given the raw map, the planner treated unscanned gray space as free and drew paths straight through the outer lab walls. We carved out a separate aisle map that kept only cells within 0.5 m of our driven trajectory and blocked everything else.

Then we made the mistake of feeding that aisle map to localization too. Because everything outside the aisles looked like a wall, scans matched almost anywhere and AMCL position error jumped to 1.8 m. Splitting the roles solved it cleanly: localize on the original map with real walls, plan on the safe aisle map. Position error plunged from **1.8 m to 3 cm and 2° heading**, and scan match rate climbed from 38% to 86%.

![[ad-fig5-maps.png|Original map for localization on the left and aisle map for planning on the right]]

Left: original map for localization. Right: narrowed aisle map for planning.

#### Ditching Nav2 for a Custom Aisle Mover

Even with split maps, Nav2 kept choking in the narrow desk aisles, either failing to plan at all or stopping 0.31 m short of the goal. There was no good reason to keep fighting a general-purpose curve planner. Our lab aisles meet at right angles, so we wrote a dead-simple aisle mover that only goes straight and turns 90°.

Over the aisle map, an A\* search generates Manhattan-style paths and picks the one with the **fewest turns**. Every turn adds heading error that compounds with distance afterward, so turning less literally means drifting less. While driving, it aligns to an axis with AMCL, goes straight to the next corner, repeats, and sweeps ±15° left and right three times on arrival to confirm the object.

### Filter Overconfidence and the 8 GB Memory Wall

#### Filter Overconfidence from 5 fps Frames

Checking the November 28 memory file gave us a good laugh-cry moment. A single laptop had splintered into multiple separate memories across viewing angles, and one cup racked up 223 observations with existence probability 0.9999 and a wildly unrealistic 3 mm position standard deviation.

It was textbook **filter overconfidence**. Shoving nearly identical 5 fps frames into the Kalman filter as independent observations crushed covariance $\Sigma$ way too tight, so a couple centimeters of jitter looked like a brand-new object. What matters isn't raw frame count; it's independent evidence. We switched to updating probability once per 20 cm of robot motion, merging same-label memories within 0.6 m, clamping position standard deviation to at least 3 cm, and widening observation noise from 0.03 to 0.06 rad in bearing and 0.02 to 0.05 m in range. On December 2, two bananas that used to split into 4 memories settled cleanly into 2.

![[ad-fig6-dup.png|Duplicate memories before fix on November 28 showing split laptop on the left, and after fix on December 2 showing two bananas on the right]]

Left: November 28 before fixes. Right: December 2 after fixes, with two bananas stored neatly as two memories.

#### The Linux Page Cache Blocking Our GPU

The most frustratingly simple bottleneck was memory. One recognition worker needed roughly 4.65 GB, yet 3 out of every 4 launches died on GPU memory allocation. Even weirder, `free` showed 2.0 GB available while the GPU could only touch 0.15 GB.

Linux page cache was hoarding around 2.4 GB. On Jetson, CPU and GPU share physical RAM, but unlike the CPU, the GPU cannot evict page cache to reclaim memory. Continuously dropping the model file's page cache as we loaded it pushed launches to 4 consecutive successes and let us restart workers without rebooting.

### Two End-to-End Runs and Remaining Limits

#### Before-and-After Numbers

Once the five fixes were in, we measured everything again the exact same way on the real robot. SLAM scan usage went from 38% to 100% with zero warnings, and a 90° in-place turn that previously logged 0° read 90.5°, right next to the 88.5° LiDAR reference. Replacing the placeholder camera focal length $f_x = 615$ with the measured 386.98 wiped out roughly 60% bearing error.

| Measure | Before | After |
| --- | --- | --- |
| Share of scans used by SLAM | 38% | 100%, 0 warnings |
| Odometry for a 90° in-place turn | 0° | 90.5°, 88.5° by LiDAR |
| Start-point error after one loop | 8.8 m | 0.14 m |
| AMCL robot pose | 1.8 m error, 38% scan match | 3 cm, 2°, 86% scan match |
| Camera focal length fx | 615, placeholder, about 60% bearing error | 386.98, measured |
| Recognition worker restart | Reboot required | Succeeds without reboot |

The whole pipeline ran end to end twice: on November 28 and December 2. On November 28 we asked three voice questions, and with 2 to 3 turns per trip the robot found every target in 93 to 112 seconds.

On December 2 we interrupted an autonomous patrol with a voice query. The robot cycled through 13 waypoints linking the upper and lower aisles, pausing 4 seconds at each to look for "a yellow banana" and "a cup" while querying monitor, router, and switch as confusers to filter out. Because a lying banana scored under 0.15, we lowered the global detection threshold to 0.08. When "Where is the banana?" hit mid-patrol, the robot canceled patrol within 1 second, switched to search, rolled right up to the banana, and confirmed it at existence probability 1.00. Effective range was about 1 m for the banana, while a tumbler got tagged as a cup at 0.5 m with score 0.32.

![[ad-patrol.gif|Memory map during autonomous patrol on December 2]]

The memory map filling up live during the December 2 autonomous patrol. Original 10x video played at 4x speed.

#### Limitations and Next Steps

Even after two working demos, the rough edges were hard to miss. Near the edge of the map around $x = 7$ m, bland geometry caused AMCL to lose localization often enough that we kept that stretch out of the patrol loop. Turning blurred the camera feed and spiked false detections, so we paused memory updates during rotation and left objects close to the aisles.

False positives bothered us most. Monitors kept masquerading as laptops, filling most of our 19 laptop memories, and dropping the shared threshold to 0.08 for the banana turned 5 of 6 cup memories into false hits. Still, that messy cup table ended up **proving why probabilistic memory works**: passing false hits lingered around $p$ between 0.07 and 0.20, while repeated sightings lifted the real cup from 0.06 to 0.5 and kept it ranked first.

We ended up with a robot that runs end to end in the lab, from voice question through candidate ranking, autonomous navigation, and arrival re-check. If we push this further, the next steps are clear: split the shared 0.08 threshold per object to cut false cup hits without losing the banana, stabilize AMCL near $x = 7$ m, and fix turning motion blur so objects can sit anywhere.

### Sources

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
