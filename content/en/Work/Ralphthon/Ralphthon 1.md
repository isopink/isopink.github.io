---
title: "Ralphthon 1 : Connecting Two Arms"
---
<div class="lang-toggle"><a href="/Work/Ralphthon/Ralphthon-1">KR</a></div>

<div class="home-notice"><div class="notice-text">

Under construction.

</div></div>

<div class="en-body" lang="en">

#### Ralphthon

On December 15, I am competing in Ralphthon Physical. It is a hackathon where people only decide what to build, and coding agents do the building.

We are in Track 1. The task is to move a real robot arm with Dream Labs' robot model, Dream-1. The track is called **Zero Shot Robots**, which means putting a robot to work without teaching it anything first. I wondered whether that could really work.

Two days before the event, the team met for a pre-meeting.

![[ralph-setup.jpg]]

The purple arm does the work. The black arm in front is the one a person holds and steers.

#### A Webcam Is Not an Arm

I plugged two SO-101 arms into the laptop, and only one showed up. The cable I had plugged in as the second arm was a webcam cable.. Only after I used the cable coming out of the board did it show up.

Robot arms come in pairs: a leader that a person moves, and a follower that copies it. They look alike, so I read the servo voltages. One side ran at 5 V, the other at 12 V. The side doing the heavy lifting should be 12 V, so that one is the follower.

I was curious about the joint values, so I opened a monitor window too. All twelve joints across both arms update more than a hundred times a second.

![[ralph-monitor.png]]

#### Calibration

Calibration tells the robot where the middle and both ends of each joint are. It felt tedious, so I tried skipping it. The follower still held values from an earlier calibration, and the leader had no end values, so I borrowed the follower's. The program said it was done, but **when I moved it, it was not even close.**

![[ralph-teleop-2.gif]]

Lift the black arm, and the purple arm moves somewhere else entirely.

In the end I redid both arms from scratch. Turning each joint slowly from one end to the other takes about a minute, and trying to save that minute cost more time.

Once I redid it, it worked right away. Grab the black arm and move it, and the purple arm follows exactly.

![[ralph-teleop.gif]]

#### Skipping the Training

Normally you record a person steering the arm dozens of times and train a model on it before the robot can move on its own. But this laptop has no GPU. Training alone would take days.

Dream-1 skips that step. Send it camera images, the joint state, and a sentence like "pick up the red block," and it returns the next motion. It is said to work even on tasks it has never seen, but I do not know yet whether it really does.

#### Ubuntu Inside Windows

Reading the docs, I found that the tool that runs the robot works only on Ubuntu. This laptop runs Windows. Luckily, Ubuntu was already installed in WSL, so I used a tool that hands USB devices over and moved the arm and cameras to the Ubuntu side. Right after the handover, one gripper servo did not answer and gave me a scare, but when I asked again it was fine.

With a single arm, you need two cameras. One goes on the gripper to watch the fingertips, and the other looks down on the table. I lost count of how many times I remounted the wrist camera. The jaw tips need to sit at the bottom center of the frame for it to grasp objects properly.

![[ralph-wrist.jpg]]

The world through the wrist camera: blocks beyond the open jaws.

![[ralph-table.jpg]]

The arms are connected, the follower copies the leader, and two cameras watch the same scene. Handing the arm to Dream-1 for the first time is a story for event day.

#### Behind the Scenes

The truth is, event day is also the day of my physics final. It is supposed to be the subject of how all things work, yet this week I only studied how a robot arm works..

I am going in after a night of cramming.

</div>

<p class="back-link"><a href="/en/Work/Ralphthon/">Ralphthon</a></p>
