#version 300 es
precision highp float;

#define DIRECTIONAL 0
#define POINT       1
#define SPOTLIGHT   2
#define AMBIENT     3

in vec4 frag_pos;
in vec4 frag_normal;

out vec4 output_color;

uniform mat4  cameraTransform;
uniform vec3  mainColor;
uniform float invertNormal;
uniform float roughness;   // 0 = Lambertian, 1 = fully matte/carpet

struct Light {
    int   type;
    bool  enabled;
    vec3  pos;
    vec3  dir;
    vec3  illuminance;
    float angle;
    float angleSmoothness;
};

uniform int   numLights;
uniform Light lights[10];

// ── Oren-Nayar diffuse BRDF ──────────────────────────────────────────────────
// Returns the diffuse reflectance factor (replaces NdotL in Lambertian).
// N, L, V must be normalised camera-space vectors.
float orenNayar(vec3 N, vec3 L, vec3 V) {
    float sigma2 = roughness * roughness;
    float A = 1.0 - 0.5 * sigma2 / (sigma2 + 0.33);
    float B = 0.45 * sigma2 / (sigma2 + 0.09);

    float NdotL = max(dot(N, L), 0.0);
    float NdotV = max(dot(N, V), 0.0);

    // Azimuthal difference term: cos(φ_r - φ_i)
    // Project L and V onto the tangent plane perpendicular to N
    vec3 L_perp = L - N * NdotL;
    vec3 V_perp = V - N * NdotV;
    float lenL = length(L_perp);
    float lenV = length(V_perp);
    float cosDeltaPhi = (lenL > 1e-4 && lenV > 1e-4)
        ? max(dot(L_perp / lenL, V_perp / lenV), 0.0)
        : 0.0;

    // α = max(θ_i, θ_r),  β = min(θ_i, θ_r)
    float theta_i = acos(clamp(NdotL, 0.0, 1.0));
    float theta_r = acos(clamp(NdotV, 0.0, 1.0));
    float alpha   = max(theta_i, theta_r);
    float beta    = min(theta_i, theta_r);

    return NdotL * (A + B * cosDeltaPhi * sin(alpha) * tan(beta));
}
// ─────────────────────────────────────────────────────────────────────────────

void main() {
    mat4 W2C = inverse(cameraTransform);
    vec3 intensity = vec3(0.0);

    vec3 N = normalize(frag_normal.xyz) * invertNormal;
    vec3 V = normalize(-frag_pos.xyz);  // camera-space view direction

    for (int i = 0; i < numLights; i++) {
        if (!lights[i].enabled) continue;

        vec3 lightIlluminance = lights[i].illuminance;
        vec3 lightPos = (W2C * vec4(lights[i].pos, 1)).xyz;
        vec3 L = vec3(0);

        if (lights[i].type == DIRECTIONAL) {
            L = normalize((W2C * vec4(-lights[i].dir, 0)).xyz);
        }
        else if (lights[i].type == POINT) {
            L = lightPos - frag_pos.xyz;
            lightIlluminance /= pow(length(L), 2.0);
            L = normalize(L);
        }
        else if (lights[i].type == SPOTLIGHT) {
            vec3 lightCenterDir = normalize((W2C * vec4(-lights[i].dir, 0)).xyz);
            L = lightPos - frag_pos.xyz;
            lightIlluminance /= pow(length(L), 2.0);
            L = normalize(L);
            float angle = acos(dot(L, lightCenterDir));
            float edge1 = -lights[i].angle * lights[i].angleSmoothness;
            float edge2 =  lights[i].angle * lights[i].angleSmoothness;
            lightIlluminance *= smoothstep(edge1, edge2, lights[i].angle - angle);
        }
        else if (lights[i].type == AMBIENT) {
            intensity += mainColor * lightIlluminance;
            continue;
        }

        // Oren-Nayar diffuse — no specular term (matte material)
        float diff = orenNayar(N, L, V);
        intensity += mainColor * lightIlluminance * diff;
    }

    output_color = vec4(intensity, 1.0);
    output_color.rgb = pow(output_color.rgb, vec3(1.0 / 2.2));  // gamma correction
}
