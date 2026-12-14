---
title: "Autonomous Drive 5 : What Remains"
---
<div class="lang-toggle"><a href="/Work/Autonomous-Drive/Autonomous-Drive-5">KR</a></div>

<div class="home-notice"><div class="notice-text">

Under construction.

</div></div>

<p class="series-nav series-prev"><a href="/en/Work/Autonomous-Drive/Autonomous-Drive-4">Previous</a></p>

<div class="en-body" lang="en">

#### Start to Finish

A robot that responds to spoken queries by returning to remembered locations and verifying objects ran end to end in a real lab environment.

We built on existing open-source tools for perception and mapping, and implemented the probabilistic memory, corridor map, corridor navigator, and autonomous patrol ourselves.

The presence probability at the center of the design worked in practice. False memories created by misdetections remained at low probability, while real objects seen across multiple passes rose to first place.

Over the course of development, we logged 39 issues across mapping, localization, navigation, memory, and GPU allocation. For the five largest, we measured before and after under identical conditions to confirm the improvements.

#### What Remains

- **Per-class detection thresholds**: Setting separate thresholds per object class to reduce false positives at the source.
- **Localization at the map boundary**: Addressing the region where AMCL loses its pose to expand patrol coverage.
- **Observations during rotation**: Enabling reliable updates while turning so object placement is no longer constrained to the aisles.

#### References

Sources referenced across the series.

- S. Thrun, W. Burgard, and D. Fox, Probabilistic Robotics. MIT Press, 2005.
- A. Radford et al., "Learning transferable visual models from natural language supervision," in Proc. ICML, 2021.
- M. Minderer et al., "Simple open-vocabulary object detection with vision transformers," in Proc. ECCV, 2022.
- W. Hess, D. Kohler, H. Rapp, and D. Andor, "Real-time loop closure in 2D LIDAR SLAM," in Proc. ICRA, 2016.
- S. Macenski, F. Martín, R. White, and J. Ginés Clavero, "The Marathon 2: A navigation system," in Proc. IROS, 2020.
- A. Radford et al., "Robust speech recognition via large-scale weak supervision," in Proc. ICML, 2023.
- Intelligent Robotics Lecture Notes, University of Seoul, Fall 2026.
- J. M. Correia Marques, A. Zhai, S. Wang, and K. Hauser, "On the overconfidence problem in semantic 3D mapping," in Proc. ICRA, 2024.

</div>

<p class="back-link"><a href="/en/Work/Autonomous-Drive/">Autonomous Drive</a></p>
