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

The robot is built from TurtleBot3 plates stacked in three tiers. We fixed the heights of the two sensors first and fitted everything else around them.

The LiDAR sits on the middle tier, 0.35 m above the base plate. The intent was to have its scan plane pass through the height of the desk undersides so that desks appear as walls, which cut out a lot of complicated desk-handling code. The D455f depth camera could not see the desktops from its default height, so we raised it on columns between tiers to 0.815 m above the floor. The wheels, OpenCR, and battery sit on the first tier, and the Jetson Xavier NX fits in the space between the first and second tiers.

![[ad-fig1-robot.jpg]]

From left: an exploded view of the robot, before adding the columns, and after.

#### Patrol, Listen, Go Find

Operation splits into a patrol phase before a question and a search phase after it. We used existing recognition models and mapping tools, and built the probabilistic memory, aisle map, autonomous patrol, and aisle mover ourselves.

![[ad-fig2-system.png]]

Solid boxes are parts we implemented; dashed boxes are existing models and tools.

1. **Remember while patrolling**: Moving along the aisles, the robot recognizes objects with NanoOWL and CLIP, locates them using D455f depth, and stores them in the probabilistic memory.
2. **Voice question**: faster-whisper on a laptop turns speech into text and sends it to the robot.
3. **Rank candidates**: Candidates are ranked by semantic similarity times existence probability, and the top three are chosen.
4. **Move**: The robot localizes with AMCL on a map built with Cartographer and drives to each candidate using the aisle map and aisle mover.
5. **Re-check**: On arrival it recognizes again. If it finds the object it reports; if not, it moves on to the next candidate.

The platform is Ubuntu 20.04, JetPack 5.1.5, ROS 2 Foxy, and Fast DDS. For recognition we ran NanoOWL, based on OWL-ViT B/32, and OpenCLIP ViT-B-32 with TensorRT. Sensors were handled with librealsense and the LDS-02 driver, mapping and localization with Cartographer and AMCL from Nav2. Speech recognition with faster-whisper ran on a laptop, and we also used PyTorch, NumPy, and OpenCV.

#### Turning a Sighting into a Point on the Map

When the camera detects an object, the pixel coordinates u, v of the detection box and the depth Z become a single point on the map. The inverse of the camera intrinsic matrix K gives camera coordinates, the camera mounting pose B gives robot coordinates, and the robot pose A estimated by AMCL gives map coordinates, in that order.

Each memory created this way stores three things.

| Item | Stored value | Update |
| --- | --- | --- |
| What | CLIP image feature, a 512-dimensional vector | Compared directly with the question text's feature |
| Where | Position μ and uncertainty Σ | Merged with a Kalman filter at each sighting. Σ shrinks with more sightings |
| How sure | Existence probability p, stored as log-odds | Bayes filter. +2.08 when seen, −1.50 when in view but not seen |

#### +2.08 and −1.50

The update values come from the detection model. We set the probability of detecting an object that is present to 0.8 and of detecting one that is absent to 0.1. Each sighting then raises the log-odds by the natural log of 0.8/0.1, or +2.08. When the object is in view but not seen, the log-odds fall by the natural log of 0.2/0.9, or −1.50.

When a question arrives, each memory is ranked by its semantic similarity to the question multiplied by its existence probability, and the top three are visited in order. A spot that has not been seen recently drops in rank even with high similarity, so the robot is less likely to visit the old spot of an object that has been moved.

![[ad-fig3-memory.jpg]]

On the left, object detection on the depth camera feed; on the right, the memory map from the November 28 run. Each memory shows its existence probability p, and the orange line is the path made by the aisle mover.

That was the design. Once it went onto the real robot, 39 problems came up. The next part is the record of them.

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
