#version 300 es
precision highp float;

in vec2 uv;
out vec4 out_color;

uniform mat4 inverseProjection;
uniform mat4 cameraTransform;

uniform vec3 lightPosWorld;
uniform vec3 lightDirWorld;  // direction cone opens toward
uniform float lightAngle;    // half-angle in radians
uniform vec3 lightColor;

const int   NUM_STEPS = 80;
const float DENSITY   = 0.07;

uniform vec3 roomMin;
uniform vec3 roomMax;

vec2 rayAABB(vec3 origin, vec3 dir) {
    vec3 invDir = 1.0 / dir;
    vec3 t0 = (roomMin - origin) * invDir;
    vec3 t1 = (roomMax - origin) * invDir;
    vec3 tNear = min(t0, t1);
    vec3 tFar  = max(t0, t1);
    float tMin = max(max(tNear.x, tNear.y), tNear.z);
    float tMax = min(min(tFar.x,  tFar.y),  tFar.z);
    return vec2(tMin, tMax);
}

void main() {
    vec2 ndc = uv * 2.0 - 1.0;
    vec4 viewPosH = inverseProjection * vec4(ndc, -1.0, 1.0);
    vec3 viewDir  = normalize(viewPosH.xyz / viewPosH.w);
    vec3 worldDir = normalize((cameraTransform * vec4(viewDir, 0.0)).xyz);
    vec3 camPos   = (cameraTransform * vec4(0.0, 0.0, 0.0, 1.0)).xyz;

    vec2 tBounds = rayAABB(camPos, worldDir);
    if (tBounds.y < tBounds.x || tBounds.y < 0.0) {
        out_color = vec4(0.0);
        return;
    }
    float tMin = max(tBounds.x, 0.0);
    float tMax = tBounds.y;

    float stepSize     = (tMax - tMin) / float(NUM_STEPS);
    float cosHalfAngle = cos(lightAngle);
    float accumulation = 0.0;

    for (int i = 0; i < NUM_STEPS; i++) {
        vec3 pos   = camPos + worldDir * (tMin + (float(i) + 0.5) * stepSize);
        vec3 toPos = pos - lightPosWorld;
        float dist = length(toPos);
        if (dist < 0.001) continue;

        float cosA = dot(toPos / dist, lightDirWorld);
        if (cosA > cosHalfAngle) {
            float distFalloff = 1.0 / (1.0 + dist * dist * 0.04);
            float edgeFade = smoothstep(cosHalfAngle, mix(cosHalfAngle, 1.0, 0.4), cosA);
            accumulation += DENSITY * distFalloff * edgeFade * stepSize;
        }
    }

    accumulation = clamp(accumulation, 0.0, 1.0);
    out_color = vec4(lightColor * accumulation, accumulation);
}
