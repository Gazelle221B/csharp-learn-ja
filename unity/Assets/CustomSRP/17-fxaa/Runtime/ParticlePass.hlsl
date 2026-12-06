#ifndef CUSTOM_SRP_PARTICLE_PASS_INCLUDED
#define CUSTOM_SRP_PARTICLE_PASS_INCLUDED
TEXTURE2D(_DistortionMap);
TEXTURE2D(_CameraColorTexture);
TEXTURE2D_FLOAT(_CameraDepthTexture);
SAMPLER(sampler_linear_clamp);
SAMPLER(sampler_point_clamp);
float4x4 _ParticleViewMatrix;
float4 _ParticleDepthParams;
float4 _CameraBufferSize;
float4 _CameraTextureAvailability;

struct ParticleAttributes
{
    float3 positionOS : POSITION;
    float4 color : COLOR;
    #if defined(_FLIPBOOK_BLENDING)
        float4 uv : TEXCOORD0;
        float blend : TEXCOORD1;
    #else
        float2 uv : TEXCOORD0;
    #endif
    UNITY_VERTEX_INPUT_INSTANCE_ID
};
struct ParticleVaryings
{
    float4 positionCS : SV_POSITION;
    float4 uv : TEXCOORD0;
    float blend : TEXCOORD1;
    float4 color : COLOR;
    float eyeDepth : TEXCOORD2;
    UNITY_VERTEX_INPUT_INSTANCE_ID
};
ParticleVaryings ParticleVertex(ParticleAttributes input)
{
    UNITY_SETUP_INSTANCE_ID(input);
    ParticleVaryings output;
    UNITY_TRANSFER_INSTANCE_ID(input, output);
    float4 world = mul(UNITY_MATRIX_M, float4(input.positionOS, 1));
    output.positionCS = mul(unity_MatrixVP, world);
    output.eyeDepth = -mul(_ParticleViewMatrix, world).z;
    float4 st = UNITY_ACCESS_INSTANCED_PROP(UnityPerMaterial, _BaseMap_ST);
    output.uv.xy = input.uv.xy * st.xy + st.zw;
    output.uv.zw = 0;
    output.blend = 0;
    #if defined(_FLIPBOOK_BLENDING)
        output.uv.zw = input.uv.zw * st.xy + st.zw;
        output.blend = input.blend;
    #endif
    output.color = input.color;
    return output;
}
float ParticleBufferEyeDepth(float rawDepth)
{
    #if UNITY_REVERSED_Z
        rawDepth = 1.0 - rawDepth;
    #endif
    float near = _ParticleDepthParams.x;
    float far = _ParticleDepthParams.y;
    if (_ParticleDepthParams.z > 0.5) return lerp(near, far, rawDepth);
    return near * far / (far - rawDepth * (far - near));
}
float4 ParticleFragment(ParticleVaryings input) : SV_TARGET
{
    UNITY_SETUP_INSTANCE_ID(input);
    float4 sample = SAMPLE_TEXTURE2D(_BaseMap, sampler_BaseMap, input.uv.xy);
    #if defined(_FLIPBOOK_BLENDING)
        sample = lerp(sample, SAMPLE_TEXTURE2D(_BaseMap, sampler_BaseMap, input.uv.zw), input.blend);
    #endif
    float4 color = sample * UNITY_ACCESS_INSTANCED_PROP(UnityPerMaterial, _BaseColor);
    #if defined(_VERTEX_COLORS)
        color *= input.color;
    #endif
    #if defined(_NEAR_FADE)
        color.a *= saturate((input.eyeDepth - UNITY_ACCESS_INSTANCED_PROP(UnityPerMaterial, _NearFadeDistance)) /
            max(0.001, UNITY_ACCESS_INSTANCED_PROP(UnityPerMaterial, _NearFadeRange)));
    #endif
    float2 screenUV = input.positionCS.xy * _CameraBufferSize.xy;
    #if defined(_SOFT_PARTICLES)
        if (_CameraTextureAvailability.y > 0.5)
        {
            float rawDepth = SAMPLE_TEXTURE2D_LOD(_CameraDepthTexture, sampler_point_clamp, screenUV, 0).r;
            float delta = ParticleBufferEyeDepth(rawDepth) - input.eyeDepth;
            color.a *= saturate((delta - UNITY_ACCESS_INSTANCED_PROP(UnityPerMaterial, _SoftParticlesDistance)) /
                max(0.001, UNITY_ACCESS_INSTANCED_PROP(UnityPerMaterial, _SoftParticlesRange)));
        }
    #endif
    #if defined(_CLIPPING)
        clip(color.a - UNITY_ACCESS_INSTANCED_PROP(UnityPerMaterial, _Cutoff));
    #endif
    #if defined(_DISTORTION)
        if (_CameraTextureAvailability.x > 0.5)
        {
            float4 distortion = SAMPLE_TEXTURE2D(_DistortionMap, sampler_BaseMap, input.uv.xy);
            #if defined(_FLIPBOOK_BLENDING)
                distortion = lerp(distortion, SAMPLE_TEXTURE2D(_DistortionMap, sampler_BaseMap, input.uv.zw), input.blend);
            #endif
            float2 offset = DecodeNormal(distortion, UNITY_ACCESS_INSTANCED_PROP(UnityPerMaterial, _DistortionStrength)).xy * color.a;
            float3 background = SAMPLE_TEXTURE2D_LOD(_CameraColorTexture, sampler_linear_clamp, screenUV + offset, 0).rgb;
            color.rgb = lerp(background, color.rgb,
                saturate(color.a - UNITY_ACCESS_INSTANCED_PROP(UnityPerMaterial, _DistortionBlend)));
        }
    #endif
    #if defined(_PREMULTIPLY_ALPHA)
        color.rgb *= color.a;
    #endif
    color.a = FinalAlpha(color.a);
    return color;
}
#endif
