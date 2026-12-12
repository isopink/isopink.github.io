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

We stacked TurtleBot3 plates three tiers high. The order was backwards: sensor heights first, everything else fitted around them.

The LiDAR sits on the middle tier, 0.35 m above the base plate, deliberately level with the desk undersides. To the robot, **a desk simply looks like a wall.** There was no need to work out how to handle the gaps between desk legs, and a good deal of code disappeared with it.

The camera was the problem. Mounted at the default height, the D455f depth camera cannot see the desktops, and a robot that looks for cups but cannot see desktops is not much use. We put columns between the tiers and raised it to 0.815 m above the floor.

Everything else went low. The wheels, OpenCR, and battery are on the first tier, and the Jetson Xavier NX is tucked into the gap between the first and second tiers.

![[ad-fig1-robot.jpg]]

From left: exploded view, before the columns, after.

#### Patrol, Listen, Go Find

The robot's job splits in two: patrol before a question, search after one.

We borrowed the recognition models and mapping tools. The probabilistic memory, aisle map, autonomous patrol, and aisle mover we built ourselves.

![[ad-fig2-system.png]]

Solid lines are what we built; dashed lines are what we borrowed.

1. **Remember while patrolling**: Moving along the aisles, it recognizes objects with NanoOWL and CLIP, locates them with D455f depth, and stores them in memory.
2. **Voice question**: faster-whisper on a laptop turns speech into text and hands it to the robot.
3. **Rank candidates**: Semantic similarity times existence probability sets the order, and the top three are chosen.
4. **Move**: It localizes with AMCL on a map built with Cartographer and drives to each candidate with the aisle mover.
5. **Re-check**: On arrival it looks again. Found, it reports; not found, it moves on.

Underneath are Ubuntu 20.04, JetPack 5.1.5, ROS 2 Foxy, and Fast DDS. Recognition runs NanoOWL, based on OWL-ViT B/32, and OpenCLIP ViT-B-32 on TensorRT. Sensors use librealsense and the LDS-02 driver; mapping and localization use Cartographer and AMCL from Nav2. faster-whisper runs on a laptop, and the rest is PyTorch, NumPy, and OpenCV.

#### From a Sighting to a Point

When the camera catches an object, the pixel coordinates u, v of the detection box and the depth Z become one point on the map. The inverse of the camera intrinsic matrix K gives camera coordinates, the camera mounting pose B gives robot coordinates, and the AMCL pose A gives map coordinates. Three hops and it is done.

Each memory holds three things.

| Item | Stored value | Update |
| --- | --- | --- |
| What | CLIP image feature, a 512-dimensional vector | Compared directly with the question text's feature |
| Where | Position μ and uncertainty Σ | Merged with a Kalman filter at each sighting. Σ shrinks with more sightings |
| How sure | Existence probability p, stored as log-odds | Bayes filter. +2.08 when seen, −1.50 when in view but not seen |

#### +2.08 and −1.50

The numbers come from the detection model.

We set the chance of catching an object that is there to 0.8, and of catching one that is not to 0.1. Each sighting then raises the log-odds by the natural log of 0.8/0.1, which is +2.08. Missing it where it should be visible lowers them by the natural log of 0.2/0.9, which is −1.50.

When a question arrives, each memory is ranked by its semantic similarity to the question times this probability, and the robot visits the top three.

The point is this: **a spot that has not been seen lately drops back, however similar it looks.** If someone has moved the cup, the robot is less likely to waste a trip to the empty old spot.

![[ad-fig3-memory.jpg]]

On the left, the depth camera catching objects; on the right, the memory map from the November 28 run. Each point carries its existence probability p, and the orange line is the path drawn by the aisle mover.

That was the design. Once it went onto the real robot, 39 problems poured out.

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
