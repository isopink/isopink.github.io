---
title: "Manipulation 2 : reBot B601-RS"
---
<div class="lang-toggle"><a href="/Work/Manipulation/Manipulation-2">KR</a></div>

<div class="home-notice"><div class="notice-text">

Under construction.

</div></div>

<p class="series-nav series-prev"><a href="/en/Work/Manipulation/Manipulation-1">Previous</a></p>

<div class="en-body" lang="en">

#### Overview

Event day log, December 15. The arm used was a Seeed reBot B601-RS, not the SO-101 from the pre-event meeting. This log covers CAN bring-up, joint tests, motor 4 overheating, Dream-1 API integration, the control dashboard, and the final demo.

#### Hardware

| Parameter | Value |
| --- | --- |
| Robot arm | reBot B601-RS |
| Motors | 7 RobStride motors, IDs 1 to 7, ID 7 is the gripper |
| Bus | CAN 1 Mbps, host ID `0xFD` |
| Power | Mean Well LRS-600-48, 48 V, 12.5 A |
| USB-CAN adapter | UTC-T01, CANH and CANL wired, 120R termination |
| Control PC | Windows 11 laptop |

![[ralph-rebot-wiring.jpg|reBot B601-RS arm during wiring with USB hub, control laptop, and 3D-printed camera mounts]]

reBot B601-RS during wiring. USB hub on the left, control laptop at bottom right. The purple parts on the table are 3D-printed camera mounts.

#### Cameras

The standard reBot configuration uses RealSense cameras. Two SO-101 USB cameras were used instead.

| Parameter | Detail |
| --- | --- |
| Cameras | Two SO-101 USB cameras, same model, VID `0C45` |
| Mounts | 3D-printed on site |
| Placement | One on the wrist, one above the workspace |
| Dream-1 input | 320×176, 16:9 center crop |

Windows device indices changed after the cameras were added, so the wrist and overhead camera indices were reassigned.

#### CAN Bring-up

The official guide targets Mac with MotorBridge 0.6.1 and PCBUSB 0.13. The WSL2 environment from the pre-event meeting was built for the SO-101 serial devices, so the CAN adapter was connected directly to Windows.

1. **Adapter detection**: UTC-T01 enumerated as `XCAN-USB`, VID `0C72`, PID `000C`. With no driver installed, the device was in an error state.
2. **Driver**: The Windows build of MotorBridge opens `can0` through `PCANBasic.dll`. After installing the PEAK driver, the device name changed to `PCAN-USB` and its state became normal.
3. **Scan with power off**: No response from IDs 1 to 7, no bus error. PC and adapter segment confirmed working.
4. **Scan with 48 V applied**: `7 motor(s) found`, IDs 1 to 7 each responding once.

After the cameras were connected, the adapter disappeared from the device list. Reconnecting the adapter restored detection.

#### Gripper

Moved ID 7 from 0 rad in 14 steps of 0.2 rad.

| Parameter | Result |
| --- | --- |
| Opening direction | Positive |
| Travel | 0 → 3.0 rad |
| Position error | ≤ 0.001 rad |
| Peak torque | 0.40 |

3.0 rad is the test cap. No end-stop contact was detected.

![[ralph-rebot-grip.jpg|Wrist camera view of gripper travel, 0 rad closed on the left and 3.0 rad open on the right]]

Wrist camera view. Left: 0 rad, closed. Right: 3.0 rad, open.

#### Wrist Collision

Commanded a 360° rotation on ID 6 in 90° segments.

| Target | Reached | Peak torque |
| --- | --- | --- |
| 1.616 rad | 1.616 rad | 0.26 |
| 3.187 rad | 3.187 rad | 0.54 |
| 4.758 rad | 4.757 rad | 0.66 |
| 6.328 rad | 6.184 rad | 14.00, aborted |

- **Symptom**: Torque reached its measurement ceiling at 6.184 rad.
- **Cause**: 360° rotation commanded before the travel range of ID 6 was confirmed.
- **Side effect**: Position reading right after the collision: 6.18 rad → 3.50 rad. The return used this reading, so the reference may no longer match the physical pose.
- **Action**: Procedure changed so that each joint's role and travel range are confirmed before motion.

#### Simultaneous Motion

Applied the same offset to IDs 1 to 5 at once and returned them to the start pose: 3 s out, 1 s hold, 3 s back. Stop conditions: torque above 8 or position error above 0.08 rad.

| ID | Peak torque at +0.1 rad | Peak torque at +0.3 rad |
| --- | --- | --- |
| 1 | 0.38 | 0.52 |
| 2 | 0.76 | 0.82 |
| 3 | 3.17 | 3.26 |
| 4 | 2.56 | 2.88 |
| 5 | 0.55 | 0.64 |

No stop condition triggered in either test; position error stayed within 0.01 rad. Holding torque after return: 2.0 on ID 3, 1.6 on ID 4. These two joints carry the arm's weight.

#### Motor 4 Overheating

- **Symptom**: ID 4 motor temperature of 92 °C during joint range measurement, with torque on and the pose held.
- **Related values**: ID 4 holds 1.6 torque even when stationary. While torque is on, it carries the arm's weight continuously.
- **Action**: Range measurement stopped. Because cutting torque could drop the arm, releasing the hold and restarting were prohibited.
- **Root cause**: The dashboard's automatic hold conditions at the time were torque and position error only. Temperature was not monitored.

![[ralph-rebot-j4-heat.jpg|Overheating warning screen showing J4 motor at 92 degrees Celsius with torque on]]

Overheating warning screen. J4 motor at 92 °C, torque on.

After the overheating, a per-joint temperature display was added to the dashboard, with thresholds of 60 °C caution and 70 °C high-temperature warning. Motor temperatures afterward were 31 to 33 °C.

#### Dream-1 Integration

The Dream Labs library includes a reBot B601-DM configuration, `seeed_faas`. With it, the client computes inverse kinematics to convert tool poses into joint angles.

| Issue | Action |
| --- | --- |
| Base model assumes a bimanual YAM | Single arm sent as the right arm; left filled with its rest pose and a black frame |
| Missing `embodiment` error | Passed the library's reBot configuration |
| Gripper key rejected | `state.right_grip` instead of `state.right_gripper`, 0 closed to 1 open |
| Intermittent SSL disconnects | Automatic retry, up to 3 times |

SSL disconnects occurred twice. The server closes a session after about 10 s without requests. The client reused the closed connection, so the first request afterward failed.

| Parameter | Value |
| --- | --- |
| Response shape | 48 rows × 7, six joints plus gripper |
| Motion per response | 1.6 s |
| Policy startup | 40.6 to 75 s, IK compilation |
| Single request | 7.0 to 8.5 s |

The first preview took 83 s: 75 s policy startup and 8.5 s request. Its first row matched the measured pose, validating the state conversion.

#### Joint Directions

`seeed_faas` is defined for the DM model. Joint directions may differ on the RS model.

| Joint | DM range | RS test result | Sign |
| --- | --- | --- | --- |
| 2 | -2.97 to 0 rad | Moved +0.3 rad normally | -1 |
| 3 | -3.14 to 0 rad | Moved +0.3 rad normally | -1 |
| 1, 4, 5, 6 | | Unverified | Undetermined |

On the DM model, the positive direction of IDs 2 and 3 should be blocked. On the RS model both moved positive normally, so their signs were inverted.

#### Dashboard

Wrote `station.py`, a browser dashboard for manual control and Dream-1 execution. A single process manages the CAN bus, the cameras, and the Dream-1 client.

| Feature | Detail |
| --- | --- |
| Control rate | 50 Hz |
| Speed limit | 0.5 rad/s per joint, 1.0 rad/s gripper |
| Automatic hold | Holds the current pose on torque over threshold or position error over 0.25 rad |
| Dream-1 motion bound | ±0.6 rad from the pose at run start |
| Run lock | Disabled until joint directions are verified, torque is on, and the overhead camera is connected |
| Pose view | Side and top views from URDF forward kinematics |
| Emergency stop | Space key |

![[ralph-rebot-desk.jpg|Control laptop and reBot B601-RS workspace]]

Control laptop and reBot workspace.

During a Dream-1 run, the inverse kinematics step raised `SVD did not converge`. The dashboard switched to holding its pose.

#### Final Demo

![[ralph-rebot-final.gif|Final demo at 4x speed showing failed grasp of the blue block]]

Final demo, 4× speed.

- **Result**: Failed. The arm unfolded upward from its folded pose and moved away from the blue block on the table. Grasp failed.
- **Cause**: Unconfirmed. Directions of joints 1, 4, 5, and 6 were unverified.

#### Next Steps

1. Verify that temperature warnings trigger the automatic hold.
2. Verify the directions of joints 1, 4, 5, and 6; inspect ID 6.
3. `dreamcli` is Linux-only: move the environment to WSL2 Ubuntu 22.04 and restart from `dreamcli setup`.

#### References

- Dream Labs, "Dream-1 Documentation," docs.dreamlabs.ai, 2026.
- Seeed Studio, "reBot B601-RS Getting Started," wiki.seeedstudio.com, 2026.

</div>

<p class="back-link"><a href="/en/Work/Manipulation/">Manipulation</a></p>
