---
title: "Zero-Shot Arm"
date: 2026-12-14
---
<div class="lang-toggle"><a href="/Work/Manipulation">KR</a></div>

<div class="home-notice"><div class="notice-text">

Under construction.

</div></div>

<div class="en-body" lang="en">

<div class="work-post">

### Overview and Pre-event Setup

#### Attempting Robot Arm Control Without Training

We entered Ralphthon Physical Track 1, Zero Shot Robots, held on December 15. A standard imitation-learning pipeline records dozens of demonstrations and trains a policy before running autonomously, which takes days on a laptop without a GPU. Dream Labs' Dream-1 model skips training entirely: given camera images, current joint states, and a natural-language instruction, it directly outputs the next target joint positions. Two days before the event, we completed hardware bring-up, calibration, WSL2 setup, and camera alignment using an SO-101 pair.

![[ralph-setup.jpg|SO-101 purple follower arm and black leader arm setup]]

The purple arm is the follower executing tasks; the black arm in front is the hand-operated leader.

#### SO-101 Bring-up and 110 Hz Telemetry

Two SO-101 arms were connected to a laptop. Each arm uses one USB serial board and six Feetech STS3215 servos mapped to `shoulder_pan`, `shoulder_lift`, `elbow_flex`, `wrist_flex`, `wrist_roll`, and `gripper` on IDs 1 through 6. The leader runs on `COM4` at 5 V and the follower on `COM5` at 12 V, both at 1 Mbps.

Only one arm appeared at first because the second USB cable belonged to a webcam rather than the arm. Swapping to the right cable brought all 12 servos online at 1 Mbps. To inspect joint health live, we wrote `monitor.py` using `scservo_sdk` `GroupSyncRead` to read 8 bytes from address 56 across all 12 joints, refreshing position 0 to 4095, speed, load, voltage, and temperature at roughly 110 Hz alongside two 640×480 camera streams in one window.

![[ralph-monitor.png|Live telemetry window showing 12 SO-101 joint states and two camera feeds]]

### Calibration and Environment Setup

#### Calibration Trial and Teleoperation Check

Calibration records each joint's `homing_offset` along with physical travel limits `range_min` and `range_max`. To save time on the first attempt, `quick_calib.py` kept the follower EEPROM values and copied those travel ranges onto the leader. Software reported completion, but mismatched leader ranges drove the follower into unintended poses.

![[ralph-teleop-2.gif|Follower arm moving into unintended poses after mismatched first calibration]]

First attempt: mismatched leader travel ranges drive the follower into unintended poses.

Running `lerobot-calibrate` properly on both arms and moving every joint through its physical limits took roughly 1 minute per arm. Launching `lerobot-teleoperate` with `max_relative_target=10` confirmed accurate tracking.

![[ralph-teleop.gif|Normal teleoperation tracking after full recalibration]]

Teleoperation tracking normally after full recalibration.

#### WSL2 Passthrough and Wrist Camera Alignment

Because Dream Labs' runtime requires Ubuntu and Python 3.12, we set up WSL2 Ubuntu on Windows and forwarded the arm and cameras via `usbipd`. The arm appeared at `/dev/ttyACM0` responding across IDs 1 to 6 at 1 Mbps, and the two cameras appeared at `/dev/video0` and `/dev/video2` delivering V4L2 MJPG at 1280×720, roughly 27 fps. Gripper servo ID 6 missed its first `wsl_scan.py` probe right after passthrough and responded normally on retry.

For single-arm control, Dream-1 uses two cameras: a wrist camera observing the fingertips and a table camera overlooking the workspace. The wrist camera must keep both gripper tips inside the frame when fully open and place the fixed jaw centered along the bottom edge; otherwise the model grasps beside the object or pushes it away. Several fine adjustments secured a repeatable view and wrapped up the pre-event session.

![[ralph-wrist.jpg|Wrist camera view showing open gripper tips and target block]]

Wrist camera view with the target block visible beyond the open jaws.

![[ralph-table.jpg|Overhead table camera view of the workspace]]

Overhead table camera view of the workspace.

### Switching to reBot B601-RS On Site

#### Competition Arm and Windows CAN Bring-up

On December 15, the competition arm was a Seeed reBot B601-RS rather than the SO-101 from pre-event setup. It drives seven RobStride motors on IDs 1 through 7, with ID 7 as the gripper, powered by a Mean Well LRS-600-48 supply at 48 V and 12.5 A over a 1 Mbps CAN bus with host ID `0xFD`. A UTC-T01 USB-CAN adapter connected CANH and CANL with 120R termination directly to a Windows 11 laptop.

![[ralph-rebot-wiring.jpg|reBot B601-RS arm during wiring with USB hub, control laptop, and 3D-printed camera mounts]]

reBot B601-RS during wiring. USB hub on the left, control laptop bottom right, and purple 3D-printed camera mounts on the table.

Instead of the standard RealSense cameras, two SO-101 USB cameras were mounted using parts 3D-printed on site, one at the wrist and one overhead, center-cropped to 320×176 at 16:9 for Dream-1. Adding the cameras shifted Windows device indices, requiring reassignment for both views.

While the official guide targets Mac with MotorBridge 0.6.1 and PCBUSB 0.13, our existing WSL2 environment was tailored for SO-101 serial devices, so we wired the CAN adapter straight to Windows. UTC-T01 initially appeared as `XCAN-USB` in an error state without drivers. Installing the PEAK driver for `PCANBasic.dll` switched it to `PCAN-USB` in normal state. A power-off scan confirmed zero bus errors, and applying 48 V returned `7 motor(s) found` across IDs 1 through 7. The adapter dropped from the device list once after plugging in the cameras and recovered on reconnect.

#### Gripper Opening Test

Joint testing started with the gripper. Stepping ID 7 from 0 rad by 0.2 rad across 14 steps reached 3.0 rad with position error within 0.001 rad and peak torque 0.40. 3.0 rad was the test cap with no end-stop contact detected.

![[ralph-rebot-grip.jpg|Wrist camera view of gripper travel, 0 rad closed on the left and 3.0 rad open on the right]]

Wrist camera view of gripper travel: 0 rad closed on the left, 3.0 rad open on the right.

### Collision and Overheating

#### Wrist ID 6 Collision

The wrist test produced the first incident. Commanding a 360° rotation on ID 6 in 90° steps before checking its physical travel limits cleared 1.616 rad, 3.187 rad, and 4.758 rad below torque 0.66, then hit a hard stop at 6.184 rad on the way to 6.328 rad, spiking torque to its 14.00 ceiling and aborting. The reported angle jumped from 6.18 rad to 3.50 rad right after impact, risking a shifted reference pose, so we changed procedure to verify each joint's role and travel range before motion.

| Target | Reached | Peak torque |
| --- | --- | --- |
| 1.616 rad | 1.616 rad | 0.26 |
| 3.187 rad | 3.187 rad | 0.54 |
| 4.758 rad | 4.757 rad | 0.66 |
| 6.328 rad | 6.184 rad | 14.00, aborted |

Simultaneous motion on IDs 1 through 5 used 3 s out, 1 s hold, and 3 s back with stop limits at torque 8 and 0.08 rad error across +0.1 rad and +0.3 rad offsets. Both passed within 0.01 rad error, though stationary holding torque remained 2.0 on ID 3 and 1.6 on ID 4 to support the arm's weight.

#### Motor 4 Overheating at 92 °C

That holding load triggered the second incident. During range measurement with torque active, motor 4 climbed to 92 °C. Because the dashboard monitored only torque and position error at the time, temperature was unchecked. Cutting torque blindly risked dropping the arm, so we halted measurement and prohibited releasing the hold or restarting. We then added dashboard temperature alerts at 60 °C caution and 70 °C warning, after which motor temperatures stayed between 31 and 33 °C.

![[ralph-rebot-j4-heat.jpg|Overheating warning screen showing J4 motor at 92 degrees Celsius with torque on]]

Overheating warning screen showing J4 at 92 °C with torque active.

### Dream-1 Integration and Dashboard

#### API Setup and Browser Control Station

With the hardware stabilized, we connected Dream-1 using the library's `seeed_faas` configuration for client-side inverse kinematics. Because the base model expects a bimanual YAM setup, our single arm mapped to the right arm while the left filled with its rest pose and a black frame. Passing the reBot configuration resolved missing `embodiment` errors, switching `state.right_gripper` to `state.right_grip` on a 0-to-1 scale fixed key rejection, and adding up to 3 automatic retries absorbed two SSL disconnects caused by the server closing idle sessions after roughly 10 seconds.

The first preview took 83 seconds total: 75 seconds for policy startup and IK compilation plus 8.5 seconds for the request itself. Each response delivered 48 rows covering 1.6 seconds across six joints and the gripper, and row 1 matched the measured pose. Because `seeed_faas` targets the DM variant, IDs 2 and 3 should have been blocked in the positive direction; on the RS unit both moved +0.3 rad normally, so we inverted their signs to `-1`. Time ran out before we could verify signs for joints 1, 4, 5, and 6.

We built `station.py`, a single-process browser dashboard running CAN, cameras, and the Dream-1 client at 50 Hz. It enforced speed limits of 0.5 rad/s per joint and 1.0 rad/s on the gripper, auto-hold above torque limits or 0.25 rad error, ±0.6 rad bounds from the starting pose, and Space-key emergency stop, while locking execution until joint directions, torque, and the overhead camera were ready and plotting side and top poses from URDF forward kinematics. When an inverse-kinematics `SVD did not converge` error appeared mid-run, the dashboard safely switched to hold.

![[ralph-rebot-desk.jpg|Control laptop and reBot B601-RS workspace]]

Control laptop running the dashboard beside the reBot B601-RS workspace.

### Final Demo and Retrospective

#### Grasp Failure and Remaining Work

![[ralph-rebot-final.gif|Final demo at 4x speed showing failed grasp of the blue block]]

Final demo played back at 4x speed.

The final demo failed to grasp the block. From its folded starting pose, the arm extended upward away from the blue block on the table. While unconfirmed, unverified sign conventions on joints 1, 4, 5, and 6 remain the most likely cause.

Three steps come next: verifying that high-temperature warnings trigger automatic hold, confirming directions for joints 1, 4, 5, and 6 while inspecting ID 6, and moving execution to WSL2 Ubuntu 22.04 because `dreamcli` is Linux-only.

### References

- Dream Labs, "Dream-1 Documentation," docs.dreamlabs.ai, 2026.
- Seeed Studio, "reBot B601-RS Getting Started," wiki.seeedstudio.com, 2026.

</div>

</div>

<p class="back-link"><a href="/en/Work/">Work</a></p>
