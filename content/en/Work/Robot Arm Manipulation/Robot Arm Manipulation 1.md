---
title: "Robot Arm Manipulation 1 : Setup"
---
<div class="lang-toggle"><a href="/Work/Robot-Arm-Manipulation/Robot-Arm-Manipulation-1">KR</a></div>

<div class="home-notice"><div class="notice-text">

Under construction.

</div></div>

<div class="en-body" lang="en">

#### The Event and the Track

On December 15, I am joining Ralphthon Physical, a hackathon where humans decide what to build and coding agents handle the implementation.

Our team is entering Track 1, Zero Shot Robots, which uses Dream Labs' robotics model Dream-1 to control physical robot arms. The point of the track is to run tasks directly without training a separate policy for each robot.

Two days before the event, we held a pre-meeting to inspect the hardware. This post documents that preparation.

![[ralph-setup.jpg]]

The pre-meeting workbench. The purple arm is the follower that executes tasks, and the black arm in front is the leader operated by hand.

#### Hardware Setup

We connected two SO-101 robot arms to a laptop. Each arm carries one USB serial board and six servos, and all twelve servos responded cleanly at 1 Mbps. Only one arm showed up at first; the second cable we had plugged in turned out to be a webcam cable rather than the arm.

We told the leader and follower apart by servo voltage. One ran at 5 V and the other at 12 V, with the load-bearing follower on 12 V.

To inspect joint states in real time, we built a small monitor window that refreshes the position, load, temperature, and voltage of all twelve joints at roughly 110 Hz.

![[ralph-monitor.png]]

#### Calibration

Calibration records the zero reference and travel range of each joint. At first we tried skipping it, keeping the previous values stored on the follower servos and copying the follower's ranges onto the uncalibrated leader.

The software accepted the calibration as complete, but the physical motion did not match at all.

![[ralph-teleop-2.gif]]

With the leader's travel range mismatched, the follower moves into unintended poses.

We recalibrated both arms from scratch. Slowly moving each joint to both ends of its range took little more than a minute per arm, and teleoperation worked cleanly right afterward.

![[ralph-teleop.gif]]

#### Dream-1 Instead of Training

The usual workflow is to record dozens of human teleoperation demonstrations, train a policy on them, and then run autonomously. Our laptop has no GPU, so training alone would take days.

Dream-1 skips that stage. Given camera feeds, joint states, and a natural-language task instruction, it returns the next joint targets directly. It is designed to operate even on unfamiliar tasks and scenes.

#### Runtime Environment

Dream Labs' robot runtime requires Ubuntu and Python 3.12. Because our laptop runs Windows, we set up Ubuntu under WSL2 and passed the arms and cameras through via usbipd. The arm registered as a serial device, and both cameras streamed at 1280×720 and roughly 27 frames per second. The gripper servo failed to respond once right after connection, but all six came back cleanly on retry.

#### Camera Placement

For single-arm operation, Dream-1 needs two cameras: a wrist camera mounted on the gripper to see the fingertips, and a table camera overlooking the full workspace from above.

The wrist camera must frame both gripper tips when open, with the fixed jaw centered along the bottom edge. If the jaws fall out of frame, the model tends to grasp beside the object or push it away. After several rounds of adjustment, we settled on a stable angle.

![[ralph-wrist.jpg]]

Wrist camera view, showing the target block past the open gripper jaws.

![[ralph-table.jpg]]

#### Next Steps

Hardware connection, calibration, teleoperation, and camera placement are done. What remains is configuring Dream-1, running a dry run without moving the arm, and attempting the first autonomous execution. We will pick up there on the day of the event.

#### Behind the Scenes

The hackathon falls on the same day as my physics final exam. I will finish the event and head straight to the exam hall.

</div>

<p class="back-link"><a href="/en/Work/Robot-Arm-Manipulation/">Robot Arm Manipulation</a></p>
