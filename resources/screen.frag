#version 300 es
precision highp float;

in vec2 v_uv;
out vec4 out_color;

uniform sampler2D screenTexture;

void main() {
    out_color = texture(screenTexture, v_uv);
}
