---
title: "Autonomous Drive 5 : Summary"
---
<div class="lang-toggle"><a href="/Work/Autonomous-Drive/Autonomous-Drive-5">KR</a></div>

<div class="home-notice"><div class="notice-text">

Under construction.

</div></div>

<p class="series-nav series-prev"><a href="/en/Work/Autonomous-Drive/Autonomous-Drive-4">Previous</a></p>

<div class="en-body" lang="en">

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

References for the whole series.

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
