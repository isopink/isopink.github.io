---
title: "Autonomous Drive 5 : What Remains"
---
<div class="lang-toggle"><a href="/Work/Autonomous-Drive/Autonomous-Drive-5">KR</a></div>

<div class="home-notice"><div class="notice-text">

Under construction.

</div></div>

<p class="series-nav series-prev"><a href="/en/Work/Autonomous-Drive/Autonomous-Drive-4">Previous</a></p>

<div class="en-body" lang="en">

#### From Start to Finish

We got a robot that goes to a remembered spot and checks when asked aloud working from start to finish in a real lab. We used existing recognition models and built the probabilistic memory, aisle map, aisle mover, and autonomous patrol ourselves.

The core idea, existence probability, proved its worth in real runs. Fake memories from false detections stayed at low probability, and real objects observed repeatedly rose to the top. We logged 39 problems during implementation, and for the five core ones, mapping, localization, motion, memory, and compute memory, we measured before and after with the same method to confirm each fix.

#### What Remains

- **Per-object detection thresholds**: Give each object its own threshold to reduce false detections themselves.
- **Localization at the far end of the map**: Stabilize the stretch where AMCL loses its position to widen the patrol range.
- **Observing while turning**: Let the robot remember objects even while turning, removing constraints on where objects can be placed.

#### Sources

References used across the series.

- S. Thrun, W. Burgard, and D. Fox, Probabilistic Robotics. MIT Press, 2005.
- A. Radford et al., "Learning transferable visual models from natural language supervision," in Proc. ICML, 2021.
- M. Minderer et al., "Simple open-vocabulary object detection with vision transformers," in Proc. ECCV, 2022.
- W. Hess, D. Kohler, H. Rapp, and D. Andor, "Real-time loop closure in 2D LIDAR SLAM," in Proc. ICRA, 2016.
- S. Macenski, F. Martín, R. White, and J. Ginés Clavero, "The Marathon 2: A navigation system," in Proc. IROS, 2020.
- A. Radford et al., "Robust speech recognition via large-scale weak supervision," in Proc. ICML, 2023.
- Intelligent Robotics lecture notes, University of Seoul, fall 2026.
- J. M. Correia Marques, A. Zhai, S. Wang, and K. Hauser, "On the overconfidence problem in semantic 3D mapping," in Proc. ICRA, 2024.

</div>

<p class="back-link"><a href="/en/Work/Autonomous-Drive/">Autonomous Drive</a></p>
