---
title: "Autonomous Drive 2 : Design"
---
<div class="lang-toggle"><a href="/Work/Autonomous-Drive/Autonomous-Drive-2">KR</a></div>

<div class="home-notice"><div class="notice-text">

Under construction.

</div></div>

<p class="series-nav series-prev"><a href="/en/Work/Autonomous-Drive/Autonomous-Drive-1">Previous</a></p>

<div class="en-body" lang="en">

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

![[ad-fig2-system-v2-en.png|End-to-end system flow diagram for the autonomous object-memory robot]]

</div>
<div class="theme-figure-dark">

![[ad-fig2-system-v2-en-dark.png|End-to-end system flow diagram for the autonomous object-memory robot]]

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

#### Coordinate Transform

<div class="theme-figure">
<div class="theme-figure-light">

![[ad-fig-coord-en.png|Coordinate transform from detected pixel coordinates through camera and robot frames to map coordinates]]

</div>
<div class="theme-figure-dark">

![[ad-fig-coord-en-dark.png|Coordinate transform from detected pixel coordinates through camera and robot frames to map coordinates]]

</div>
</div>

Pixel coordinates u, v of the detection box and depth Z become one point in map coordinates.

1. Inverse of the camera intrinsic matrix K → camera coordinates
2. Camera mounting pose B → robot coordinates
3. AMCL robot pose A → map coordinates

#### Probabilistic Memory

| Item | Stored value | Update |
| --- | --- | --- |
| What | CLIP image feature, 512-dimensional vector | Compared with the question text feature |
| Where | Position μ, uncertainty Σ | Kalman filter at each observation; Σ shrinks with repeated observation |
| How sure | Existence probability p, stored as log-odds | Bayes filter. Observed +2.08, in view but missed −1.50 |

The update values come from the detector model.

- Detection probability 0.8 when present, 0.1 when absent.
- Observed: ln 0.8/0.1 = +2.08.
- In view but missed: ln 0.2/0.9 = −1.50.

Locations not observed recently drop in rank even with high similarity. Fewer visits to the former location of a moved object.

![[ad-fig3-memory.jpg|Depth camera detections on the left and November 28 memory map with aisle mover path on the right]]

Left: depth camera detections. Right: memory map from the November 28 run. Each point shows existence probability p; the orange line is the aisle mover path.

#### Sources

- S. Thrun, W. Burgard, and D. Fox, Probabilistic Robotics. MIT Press, 2005.
- A. Radford et al., "Learning transferable visual models from natural language supervision," in Proc. ICML, 2021.
- M. Minderer et al., "Simple open-vocabulary object detection with vision transformers," in Proc. ECCV, 2022.
- W. Hess, D. Kohler, H. Rapp, and D. Andor, "Real-time loop closure in 2D LIDAR SLAM," in Proc. ICRA, 2016.
- S. Macenski, F. Martín, R. White, and J. Ginés Clavero, "The Marathon 2: A navigation system," in Proc. IROS, 2020.
- A. Radford et al., "Robust speech recognition via large-scale weak supervision," in Proc. ICML, 2023.
- Intelligent Robotics lecture notes, University of Seoul, fall 2026.

</div>

<div class="back-link back-link-row"><a href="/en/Work/Autonomous-Drive/">Autonomous Drive</a><a class="series-next" href="/en/Work/Autonomous-Drive/Autonomous-Drive-3">Next</a></div>
