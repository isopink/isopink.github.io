---
title: "Autonomous Drive 2 : A Design That Starts from Sensor Height"
---
<div class="lang-toggle"><a href="/Work/Autonomous-Drive/Autonomous-Drive-2">KR</a></div>

<div class="home-notice"><div class="notice-text">

Under construction.

</div></div>

<p class="series-nav series-prev"><a href="/en/Work/Autonomous-Drive/Autonomous-Drive-1">Previous</a></p>

<div class="en-body" lang="en">

#### A Three-Tier Robot

We stacked three TurtleBot3 plates to build the chassis. Rather than assembling the frame first and attaching sensors afterward, we fixed the sensor heights first and arranged everything else around them.

The LiDAR sits in the center of the second tier, 0.35 m above the base plate, aligned with the lower panels of the lab desks. From the robot's perspective, each desk reads as a clean wall. Eliminating the need to reason about spaces between desk legs simplified the navigation code considerably.

The camera was the harder problem. Mounted at the default height, the D455f depth camera cannot see onto the desks. A robot meant to find cups has to see tabletops, so we added standoffs between tiers to raise the camera to 0.815 m above the floor.

Everything else went below. The wheels, OpenCR, and battery sit on the first tier, while the Jetson Xavier NX fits in the space between the first and second tiers.

![[ad-fig1-robot.jpg]]

From left to right: exploded view, before adding the standoffs, and after raising the camera.

#### Patrol, Listen, and Search

The robot's operation divides into two phases: patrolling before a query arrives, and searching once one is received.

We relied on existing open-source tools for perception and mapping, and built the probabilistic memory, corridor map, autonomous patrol, and corridor navigator ourselves.

![[ad-fig2-system.png]]

Solid lines indicate modules we built; dashed lines indicate off-the-shelf components.

1. **Patrol and remember**: While patrolling the aisles, NanoOWL and CLIP identify objects, and depth from the D455f places them into memory.
2. **Voice query**: faster-whisper on a laptop transcribes the spoken question and sends it to the robot.
3. **Candidate ranking**: Each memory is scored by multiplying its semantic similarity by its presence probability, and the top three candidates are selected.
4. **Navigation**: Using AMCL to localize on a Cartographer map, the corridor navigator drives to each candidate location.
5. **Re-verification**: Upon arrival, the robot inspects the spot again, reporting back if the object is found or moving on to the next candidate if not.

The stack runs on Ubuntu 20.04, JetPack 5.1.5, ROS 2 Foxy, and Fast DDS. For perception, OWL-ViT B/32-based NanoOWL and OpenCLIP ViT-B-32 run under TensorRT. Sensors use librealsense and the LDS-02 driver; mapping and localization use Cartographer and Nav2's AMCL. faster-whisper runs on the laptop, with the remaining logic written in PyTorch, NumPy, and OpenCV.

#### From Detection to a Single Point

When the camera detects an object, the bounding-box pixel coordinates u and v together with depth Z are projected onto a single point on the map. The inverse camera intrinsics K map the pixel into camera coordinates, the mounting transform B moves it into the robot frame, and the robot pose A estimated by AMCL places it on the map.

Each memory entry stores three fields.

| Field | Stored Value | Update Rule |
| --- | --- | --- |
| What | CLIP image embedding, 512-dimensional vector | Compared directly against the query text embedding |
| Where | Position μ and uncertainty Σ | Merged via a Kalman filter on each observation; Σ shrinks with repeated views |
| Confidence | Presence probability p, stored as log-odds | Bayes filter: +2.08 when seen, −1.50 when absent in view |

#### +2.08 and −1.50

Those two numbers come directly from the detector's assumed accuracy.

We set the true-positive detection rate to 0.8 and the false-positive rate to 0.1. Each positive observation therefore adds the natural log of 0.8/0.1, or +2.08, to the log-odds. When an expected object is missing from view, the log-odds drop by the natural log of 0.2/0.9, or −1.50.

When a query arrives, each memory is ranked by the product of its semantic similarity and this presence probability, and the robot visits the top three in order.

The key effect is that even a visually plausible match naturally falls down the list if it has not been seen recently. When someone moves a cup elsewhere, the robot is far less likely to waste a trip checking an empty old spot first.

![[ad-fig3-memory.jpg]]

Left: depth-camera detection view. Right: memory map accumulated during the November 28 run. Each point carries its presence probability p, and the orange line traces the path planned by the corridor navigator.

That was the design on paper. Deploying it onto the physical robot surfaced 39 issues in turn.

#### References

- S. Thrun, W. Burgard, and D. Fox, Probabilistic Robotics. MIT Press, 2005.
- A. Radford et al., "Learning transferable visual models from natural language supervision," in Proc. ICML, 2021.
- M. Minderer et al., "Simple open-vocabulary object detection with vision transformers," in Proc. ECCV, 2022.
- W. Hess, D. Kohler, H. Rapp, and D. Andor, "Real-time loop closure in 2D LIDAR SLAM," in Proc. ICRA, 2016.
- S. Macenski, F. Martín, R. White, and J. Ginés Clavero, "The Marathon 2: A navigation system," in Proc. IROS, 2020.
- A. Radford et al., "Robust speech recognition via large-scale weak supervision," in Proc. ICML, 2023.
- Intelligent Robotics Lecture Notes, University of Seoul, Fall 2026.

</div>

<div class="back-link back-link-row"><a href="/en/Work/Autonomous-Drive/">Autonomous Drive</a><a class="series-next" href="/en/Work/Autonomous-Drive/Autonomous-Drive-3">Next</a></div>
