#version 300 es
precision highp float;

#define DIRECTIONAL 0
#define POINT 1
#define SPOTLIGHT 2
#define AMBIENT 3

in vec4 frag_pos;
in vec4 frag_normal;

out vec4 output_color;

uniform mat4 cameraTransform;

uniform vec3 mainColor;

uniform float invertNormal;

struct Light {
    int type;
    bool enabled;
    vec3 pos;
    vec3 dir;
    vec3 illuminance;
    float angle;
    float angleSmoothness;
};

uniform int numLights;
uniform Light lights[10];

void main() {
    mat4 W2C = inverse(cameraTransform);
    vec3 intensity = vec3(0.0, 0.0, 0.0);
    
    vec3 N = normalize(frag_normal.xyz)*invertNormal;
    
    for (int i=0; i<numLights; i++){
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
            float edge2 = lights[i].angle * lights[i].angleSmoothness;
            lightIlluminance *= smoothstep(edge1, edge2, lights[i].angle - angle);
            
        }
        else if (lights[i].type == AMBIENT) {
            // TODO implement ambient light
            intensity += mainColor*lightIlluminance;
            continue;            
        }
        
        // TODO implement diffuse light
        float NdotL = dot(N,L);
        intensity += mainColor*lightIlluminance*max(NdotL,0.0);
        
        vec3 specular = vec3(0.0, 0.0, 0.0);
        if (NdotL > 0.0) {
            // TODO implement specular light 

            vec3 V = normalize(-frag_pos.xyz);
            vec3 R = normalize(-L + 2.0*(dot(L,N))*N);

            specular += mainColor*lightIlluminance*pow(max(dot(V,R),0.0),32.0);  
            intensity += specular;
        }
        
    }
    
    output_color = vec4(intensity, 1.0);
    
    output_color.rgb = pow(output_color.rgb, vec3(1.0 / 2.2));  // Gamma correction
}
