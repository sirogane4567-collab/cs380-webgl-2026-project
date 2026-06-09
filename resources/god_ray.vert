#version 300 es
layout(location = 0) in vec3 in_pos;
layout(location = 1) in vec2 in_uv; 

out vec2 uv;

void main() {
    uv = in_pos.xy * 0.5 + 0.5;
    gl_Position = vec4(in_pos.x, in_pos.y, 0.0, 1.0);
}