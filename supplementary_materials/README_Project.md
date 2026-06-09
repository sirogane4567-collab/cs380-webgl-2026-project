# 26' Spring CS380 Project: Virtual Music Stage

## Due: Tuesday, June 9th, 2026 (11:59 PM)

## Contact: cs380_ta@cgv.kaist.ac.kr

# Important Notice

* **No score** will be given for plagiarised work.
* **Do not share** your works online or offline. If it is discovered, they will be regarded as plagiarised works.
    * Do not upload your works on public repositories like GitHub.
    * If you do, you **must** set the proper visibility settings for your project to prevent any plagiarism.

* For any **late submissions**, TAs will deduct 1 point + 0.5 points for every 12 hours. No scores will be given after **3 days**. 

* You may use AI tools (e.g. ChatGPT, Github Copilot) for learning. However,
    * We recommend to finish the assignment on your own. 
    * You must specify which point you struggle on, which tools you use, and what you learn from the response. Check **Report** section for details.

* Please use **Q&A board** for questions regarding project assignment.

# Overview

This is the final assignment of CS380 class.
In this assignment, you may merge your prior works throughout the course and create your own scene based on the proposal.
You will also improve your knowledge and skills that you get in the last assignment and previous lab sessions.

Your scene **must include** :
1) Animated background
2) 3D character(s) on the stage with animation
3) Lighting/Shading effects
4) Camera work

Implement your scene in `modules/project/project.js` by completing the methods in the `ProjectApp` class. You may add extra helper functions, classes, or shaders if necessary. For reference, you can check the demo video on the **KLMS Board**, but please aim to surpass the quality of the example provided.

# Basic Requirements

## 0. Policy

In the project, you will create your own virtual music stage. You are not allowed to use additional graphics libraries such as `three.js`.

You could import **one** type of 3d object for decoration, but it should not replace **2. 3D character**.

## 1. Animated background

You implemented animated background with fractal-like objects in homework #1. This time, you may merge your first assignment to this final project or create a new background. Render your animated canvas on the texture, and use it as your virtual stage background.

## 2. 3D character(s) on the stage with animation

You implemented avatar with adjustable pose in homework #2. Similarly, there should be at least one 3D character in your scene. You may use your avatar from HW#2 or create new models. You should implement at least one performance(animation) for each avatar, with your own creativity. For example, your avatar can dance by swinging their arms, and sing by moving its mouth.

## 3. Lighting/Shading effects

You implemented Lighting(ambient, diffuse, specular) and shading(toon shading) in Lab#6 and Lab#7. Feel free to improve it to make more diverse effects.

## 4. Camera work

Your scene should include interactive camera controls so that users can freely explore the virtual stage.

Possible examples include:

* Orbiting around the stage or the main character
* Free view control to look around the scene from different directions
* Zoom-in and zoom-out control
* Smooth camera movement or view update based on user input

The camera should allow users to observe the stage, character animation, background, and lighting effects from various viewpoints. Students may implement the camera control using mouse dragging, keyboard input, scroll wheel, or any other reasonable interaction method.

Students should describe in the report how the camera is controlled and how it helps present the virtual stage.


## 5. Technical Challenges

Your project will be evaluated based on the **technical complexity and implementation depth** within the field of computer graphics. To achieve a high grade, you should demonstrate significant technical advancement beyond the basic requirements.

The challenges are categorized into four sections:

- Modeling
- Rendering & Shading
- Animation & Interaction
- Camera & Post-processing Effects

Please note that you are **not required** to implement techniques from all four sections. Your grade will be determined by the **overall difficulty and quality** of the features you choose to implement. The following are examples of eligible techniques; you are encouraged to explore and implement methods beyond this list.

## 5.1 Modeling

### 5.1.1 Procedural 3D Modeling

Generating complex geometries (e.g., terrain, plants, or fractals) algorithmically using mathematical functions or noise (e.g., Perlin noise) rather than manual vertex definition.

### 5.1.2 Particle System
Simulating unstructured visual effects such as fire, smoke, rain, or explosions by managing a large collection of small particles with individual life cycles and physical behaviors.

wiki: https://en.wikipedia.org/wiki/Particle_system

opengl resource: https://learnopengl.com/In-Practice/2D-Game/Particles

## 5.2 Rendering & Shading

### 5.2.1 Advanced PBR

Implementing a shading model based on real-world physics. This includes managing material properties such as Metallic, Roughness, and Albedo using the Cook-Torrance BRDF model.

### 5.2.2 Bump / Normal Mapping
We already offered the code for computing tangent in 'modules/cs380/mesh.js'. If you build your mesh with the function buildMesh(mesh, data, **buildTangent = true**), tangent information is also saved to your mesh. Exploit tangent values, you can generate bump map. Please refer to your textbook 387 page for the implementation.

Reference: textbook 387p.

wiki: https://en.wikipedia.org/wiki/Bump_mapping#Methods

### 5.2.3 Image-based Lighting

Using environment maps (e.g., HDR cubemaps) to provide realistic ambient lighting and reflections that match the surroundings.

### 5.2.4 Shadow map with directional light

Implementing dynamic shadows using a depth buffer from the light's perspective.
Reference: textbook 300p.

### 5.2.5 Screen space ambient occlusion

Calculating local occlusion to add soft shadows in crevices and corners, significantly improving the perception of 3D depth.

wiki: https://en.wikipedia.org/wiki/Screen_space_ambient_occlusion

opengl resource: https://learnopengl.com/Advanced-Lighting/SSAO

### 5.2.6 Screen space reflection

Simulating real-time reflections by ray-marching in screen space using the depth buffer and color buffer.
https://lettier.github.io/3d-game-shaders-for-beginners/screen-space-reflection.html

## 5.3 Animation & Interaction

### 5.3.1 Keyframe Animation with Interpolation
Defines several key poses over time and smoothly interpolates the intermediate motion.

wiki: https://en.wikipedia.org/wiki/Key_frame

wiki: https://en.wikipedia.org/wiki/Slerp

### 5.3.2 Inverse Kinematics
Computes joint rotations automatically so that an end-effector reaches a user-specified target.

wiki: https://en.wikipedia.org/wiki/Inverse_kinematics

wiki: https://en.wikipedia.org/wiki/Cyclic_coordinate_descent

## 5.4 Camera & Post-processing Effects

### 5.4.1 Fish-eye

Simulating a wide-angle lens effect by applying curvilinear distortion to the final render.
wiki: https://en.wikipedia.org/wiki/Fisheye_lens#Mapping_function
### 5.4.2 Chromatic aberration

Mimicking lens artifacts where colors (RGB) fail to focus at the same point, creating a "color bleeding" effect at the edges of the frame.
wiki: https://en.wikipedia.org/wiki/Chromatic_aberration

### 5.4.3 Depth of field
Simulating the focus of a real camera lens by blurring objects that are outside the focal distance.

Reference: textbook 404p.

wiki: https://en.wikipedia.org/wiki/Depth_of_field

### 5.4.4 Motion blur

Adding visual streaks to fast-moving objects or during rapid camera movement to enhance the sense of speed and smoothness.
Reference: textbook 404p.

wiki: https://en.wikipedia.org/wiki/Motion_blur#Computer_graphics




## Grading Criteria

| Specification                           | Point |
|-----------------------------------------|-------|
| 0. Basic Requirements                   | 4     |
| 1. Technical challenges                 | 5     |
| 2. Completeness                         | 3     |
| 3. Creativity                           | 3     |
| 4. Report                               | 5     |
| Total                                   | 20    |


# Submission

## Code
 
 Compress your project directory including your report, using the provided Python script `archive.py`.
 Running `python3 archive.py [Student ID]` will generate a submission file.
 TAs will run your code *as-is* using Mozilla Firefox, so please double-check that your submission file runs correctly before submitting.

 **Format**: Only .zip format is allowed for submission.

## Recording

Create a video presentation of your project (up to 1 minute) featuring your character, animations, and camera work. Ensure the video highlights your intended scenes, as it will be used for your final presentation.

**Format**: Any video format (e.g. `.mp4`, `.mov`, `.webm`) is allowed.


## Report
 
Explain the overall concept of your scene and how you implemented each requirement.
 TAs will *only* grade the features described in your report. If a feature in the report does not work in the code, then no points will be given for that feature. Your report should be **at most 10 pages**, and you should include images of the expected results of your implementation.

> The report deadline is Friday, June 12th.


 **Format**: Only `.pdf` formats are allowed.
 Both Korean and English are acceptable.

 Below is the suggested format of your Report: (example)

 1. Concept of My Assignment
 2. Implementation
    1. Background
    2. My Characters
    3. Animation
    4. Camera Work
    5. Technical Challenges
3. Discussion
4. Use of AI
    1. Tools I used
    2. Parts where I struggled
    3. What I learned

 
