---
title: "Zero-Shot Arm"
date: 2026-12-14
description: "Bringing up two robot arms with zero-shot Dream-1 control, from pre-event calibration to a 92 °C motor scare."
cover: "work-cover-arm-en.png"
---
<div class="lang-toggle"><a href="/Work/Manipulation">KR</a></div>

<div class="work-progress" aria-hidden="true"></div>

<div class="home-notice"><div class="notice-text">

Under construction.

</div></div>

<div class="en-body" lang="en">

<div class="work-post">

<p class="work-lead">Bringing up two robot arms with zero-shot Dream-1 control, from pre-event calibration to a 92 °C motor scare.</p>

### Overview and Pre-event Setup

#### Controlling a Robot Arm Without Training

We signed up for Ralphthon Physical Track 1, Zero Shot Robots, on December 15. Standard imitation learning for robot arms means recording dozens of demonstrations and grinding through days of GPU training before anything moves on its own. Dream Labs' Dream-1 model skips training altogether: feed in camera images, current joint angles, and a natural-language prompt, and it spits out the next target joint positions directly. Whether zero-shot control would actually work felt like a coin toss, so we jumped in and started wrestling with an SO-101 pair two days before the event.

![[ralph-setup.jpg|SO-101 purple follower arm and black leader arm setup]]

The purple arm is the follower doing the work; the black arm in front is the hand-guided leader.

#### SO-101 Bring-up and 110 Hz Telemetry

We plugged two SO-101 arms into a laptop. Each arm has a USB serial board and six Feetech STS3215 servos mapped to `shoulder_pan`, `shoulder_lift`, `elbow_flex`, `wrist_flex`, `wrist_roll`, and `gripper` across IDs 1 to 6. The leader runs on `COM4` at 5 V and the follower on `COM5` at 12 V, both at 1 Mbps.

Only one arm showed up at first, which gave us a brief scare. Tracing the cable revealed that the second USB line belonged to a webcam instead of the arm. Once we swapped in the right cable, all 12 servos responded at 1 Mbps. Wanting real numbers right in front of us, I threw together `monitor.py`: using `scservo_sdk` `GroupSyncRead`, it reads 8 bytes starting at address 56 to refresh position 0 to 4095, speed, load, voltage, and temperature across all 12 joints at roughly 110 Hz alongside both 640×480 camera feeds in one window.

![[ralph-monitor.png|Live telemetry window showing 12 SO-101 joint states and two camera feeds]]

### Calibration and Environment Setup

#### A Shortcut That Backfired

Calibration records each joint's `homing_offset` alongside physical travel limits `range_min` and `range_max`. Trying to save a couple minutes on attempt one, we ran `quick_calib.py` to leave the follower EEPROM untouched and copy its ranges straight onto the leader. The terminal cheerfully printed success, and then mismatched leader ranges twisted the follower into bizarre poses.

![[ralph-teleop-2.gif|Follower arm moving into unintended poses after mismatched first calibration]]

What that shortcut got us: mismatched leader travel ranges twisting the follower into unintended poses.

We went back to doing it properly. Running `lerobot-calibrate` and sweeping every joint by hand to its physical stops took all of 1 minute per arm. When we started `lerobot-teleoperate` with `max_relative_target=10` as a guardrail, the follower finally tracked the leader smoothly.

![[ralph-teleop.gif|Normal teleoperation tracking after full recalibration]]

Normal teleoperation tracking right after proper recalibration.

#### WSL2 Passthrough and the Wrist Camera Angle

Because Dream Labs' tooling demands Ubuntu and Python 3.12, we spun up WSL2 Ubuntu on Windows and passed the arm and cameras through with `usbipd`. Serial came up at `/dev/ttyACM0` answering on IDs 1 to 6 at 1 Mbps, and both cameras came up at `/dev/video0` and `/dev/video2` delivering 1280×720 at about 27 fps. Gripper servo ID 6 stayed silent on the first `wsl_scan.py` run, then woke right up on retry.

For single-arm control, Dream-1 relies on a wrist camera and a table camera. Dialing in the wrist camera burned way more time than expected: both gripper tips have to stay inside the frame when wide open, with the fixed jaw anchored dead center along the bottom edge. Slip the jaws just a little off frame and the model grabs air or shoves the block away. After several rounds of micro-adjustments we locked in the view and closed out the pre-event session.

![[ralph-wrist.jpg|Wrist camera view showing open gripper tips and target block]]

Wrist camera view with the target block sitting right between the open jaws.

![[ralph-table.jpg|Overhead table camera view of the workspace]]

Overhead table camera view of the whole workspace.

### Switching to reBot B601-RS On Site

#### Event Day, a Completely Different Arm

When we arrived on December 15, the arm waiting on the desk wasn't the SO-101 we had prepped on. It was a Seeed reBot B601-RS. Seven RobStride motors sit on IDs 1 to 7 with ID 7 driving the gripper, fed by a 48 V, 12.5 A Mean Well LRS-600-48 power supply over a 1 Mbps CAN bus with host ID `0xFD`. We wired CANH and CANL with 120R termination into a UTC-T01 USB-CAN adapter plugged straight into a Windows 11 laptop.

![[ralph-rebot-wiring.jpg|reBot B601-RS arm during wiring with USB hub, control laptop, and 3D-printed camera mounts]]

Wiring the reBot B601-RS on site: USB hub on the left, control laptop bottom right, and purple 3D-printed camera mounts on the table.

Instead of the standard RealSense cameras, we strapped two SO-101 USB cameras onto mounts 3D-printed on site, center-cropped to 320×176 at 16:9 for Dream-1. Windows kept shuffling device indices every time a camera plugged in, so we had to reassign wrist and overhead views more than once.

The official guide assumes Mac with MotorBridge 0.6.1 and PCBUSB 0.13. Our pre-event WSL2 setup was serial-only, so we dropped it and connected the CAN adapter straight to Windows. It first appeared as `XCAN-USB` with a missing-driver error; once we checked that Windows MotorBridge opens `can0` through `PCANBasic.dll` and installed the PEAK driver, it switched to `PCAN-USB` and came alive. Power off showed zero bus errors, and flipping on 48 V returned `7 motor(s) found` with all seven answering. The adapter vanished from Device Manager once when we plugged in a camera, then came back cleanly on reconnect.

#### An Easy Start on the Gripper

Joint tests began with the harmless gripper. Stepping ID 7 from 0 rad in 14 increments of 0.2 rad up to 3.0 rad went smoothly, holding position error within 0.001 rad and peak torque at 0.40. So far, so good.

![[ralph-rebot-grip.jpg|Wrist camera view of gripper travel, 0 rad closed on the left and 3.0 rad open on the right]]

Wrist camera view of gripper travel: 0 rad closed on the left, 3.0 rad open on the right.

### Collision and Overheating

#### Wrist ID 6 Collision

We got complacent on the very next test. Commanding a 360° turn on ID 6 in 90° steps without checking its physical limits first sailed past 1.616 rad, 3.187 rad, and 4.758 rad below torque 0.66, then slammed into the hard stop at 6.184 rad on the way to 6.328 rad, pegging torque at its 14.00 ceiling and aborting. The encoder reading jumped from 6.18 rad to 3.50 rad right after impact, leaving a real risk that our zero pose had shifted. From that moment on, no joint moved until we verified its role and physical range first.

| Target | Reached | Peak torque |
| --- | --- | --- |
| 1.616 rad | 1.616 rad | 0.26 |
| 3.187 rad | 3.187 rad | 0.54 |
| 4.758 rad | 4.757 rad | 0.66 |
| 6.328 rad | 6.184 rad | 14.00, aborted |

Simultaneous motion across IDs 1 to 5, moving 3 s out, holding 1 s, and returning 3 s with limits at torque 8 and 0.08 rad error, passed both +0.1 rad and +0.3 rad within 0.01 rad error. Even standing completely still afterward, though, ID 3 held torque 2.0 and ID 4 held torque 1.6 just fighting gravity.

#### Motor 4 Overheating at 92 °C

That static load set up the scariest moment of the day. Mid-measurement with torque active, **motor 4 climbed all the way to 92 °C.** Back then our dashboard only watched torque and position error, with temperature completely unmonitored. Dropping torque cold risked slamming the heavy arm straight onto the desk, so we froze testing immediately and locked out both hold release and restarts. After getting burned once, we added temperature thresholds at 60 °C caution and 70 °C warning, and temperatures settled quietly around 31 to 33 °C afterward.

![[ralph-rebot-j4-heat.jpg|Overheating warning screen showing J4 motor at 92 degrees Celsius with torque on]]

The overheating warning screen captured in the moment: J4 sitting at 92 °C with torque still engaged.

### Dream-1 Integration and Dashboard

#### API Setup and Browser Control Station

<div class="theme-figure">
<div class="theme-figure-light">

![[arm-fig-dream1-motion-en.webp|Animated Dream-1 control loop from 320x176 dual camera input through 48x7 trajectory chunk output to 50 Hz dashboard safety limits]]

</div>
<div class="theme-figure-dark">

![[arm-fig-dream1-motion-en-dark.webp|Animated Dream-1 control loop from 320x176 dual camera input through 48x7 trajectory chunk output to 50 Hz dashboard safety limits]]

</div>
</div>

Once the hardware calmed down, we hooked up Dream-1. Using the library's `seeed_faas` configuration for reBot B601-DM let the client compute inverse kinematics from end-effector poses to joint angles. The catch was that the base model assumes a bimanual YAM setup, so we mapped our single arm to the right side and padded the missing left arm with its rest pose and a black frame. Passing the reBot config cleared the missing `embodiment` error, swapping `state.right_gripper` for `state.right_grip` resolved key rejection, and adding up to 3 automatic retries carried us past two SSL drops caused by the server closing idle sessions after roughly 10 seconds.

The first preview took 83 seconds total: 75 seconds for policy startup and IK compilation plus 8.5 seconds for the request. Each response returned 48 rows, 1.6 seconds of trajectory across six joints and the gripper, and row 1 matched our live pose cleanly. One more quirk popped up between variants: `seeed_faas` targets the DM model where positive directions on IDs 2 and 3 should be blocked, yet our RS unit moved +0.3 rad with zero trouble, so we inverted signs on joints 2 and 3 to `-1`. Unfortunately, time ran out before we could verify joints 1, 4, 5, and 6.

To keep manual control and Dream-1 runs under one roof, I wrote `station.py`, a single-process browser dashboard polling CAN, cameras, and Dream-1 at 50 Hz. It caps joint speed at 0.5 rad/s and gripper speed at 1.0 rad/s, auto-holds on torque or 0.25 rad error limits, bounds Dream-1 motion to ±0.6 rad around the start pose, and listens for Space-key emergency stop. Execution stays locked until joint directions, torque, and the overhead camera are confirmed, while URDF forward kinematics plots live side and top views. When an inverse-kinematics `SVD did not converge` error struck mid-run, the dashboard caught it and held the arm safely in place.

![[ralph-rebot-desk.jpg|Control laptop and reBot B601-RS workspace]]

The control laptop running the dashboard beside the reBot B601-RS rig.

### Final Demo and Retrospective

#### Grasp Failure and What Comes Next

![[ralph-rebot-final.gif|Final demo at 4x speed showing failed grasp of the blue block]]

The final demo played back at 4x speed.

To be blunt, the final demo failed. Instead of dipping from its folded pose down toward the blue block on the desk, the arm unfolded upward and drifted away from it. We never proved the root cause beyond doubt, though unverified signs on joints 1, 4, 5, and 6 sit at the top of the suspect list.

If we take another swing at it, the order is obvious: verify that dashboard temperature warnings actually trigger automatic hold, check directions for joints 1, 4, 5, and 6 alongside inspecting ID 6, and move straight to WSL2 Ubuntu 22.04 since `dreamcli` is Linux-only anyway, starting cleanly from `dreamcli setup`.

### References

- Dream Labs, "Dream-1 Documentation," docs.dreamlabs.ai, 2026.
- Seeed Studio, "reBot B601-RS Getting Started," wiki.seeedstudio.com, 2026.

</div>

</div>

<p class="back-link"><a href="/en/Work/">Work</a></p>
