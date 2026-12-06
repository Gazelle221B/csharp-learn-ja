#ifndef CUSTOM_SRP_GI_INCLUDED
#define CUSTOM_SRP_GI_INCLUDED
#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/EntityLighting.hlsl"
#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/ImageBasedLighting.hlsl"
TEXTURECUBE(unity_SpecCube0);
SAMPLER(samplerunity_SpecCube0);
float3 SampleEnvironment(float3 normalWS, float3 viewDirection, float perceptualRoughness)
{
    float3 direction = reflect(-viewDirection, normalWS);
    float mip = PerceptualRoughnessToMipmapLevel(perceptualRoughness);
    float4 environment = SAMPLE_TEXTURECUBE_LOD(unity_SpecCube0, samplerunity_SpecCube0, direction, mip);
    return DecodeHDREnvironment(environment, unity_SpecCube0_HDR);
}
TEXTURE2D(unity_Lightmap);
SAMPLER(samplerunity_Lightmap);
TEXTURE3D_FLOAT(unity_ProbeVolumeSH);
SAMPLER(samplerunity_ProbeVolumeSH);
float3 SampleBakedGI(float2 lightmapUV, float3 positionWS, float3 normalWS)
{
#if defined(LIGHTMAP_ON)
    // Core RP 17.6 decodes static lightmaps internally, including full-HDR maps.
    return SampleSingleLightmap(TEXTURE2D_ARGS(unity_Lightmap, samplerunity_Lightmap),
        lightmapUV, float4(1, 1, 0, 0), true);
#else
    if (unity_ProbeVolumeParams.x > 0.5)
    {
        return max(0.0, SampleProbeVolumeSH4(
            TEXTURE3D_ARGS(unity_ProbeVolumeSH, samplerunity_ProbeVolumeSH),
            positionWS, normalWS, unity_ProbeVolumeWorldToObject,
            unity_ProbeVolumeParams.y, unity_ProbeVolumeParams.z,
            unity_ProbeVolumeMin.xyz, unity_ProbeVolumeSizeInv.xyz));
    }
    float4 coefficients[7] = {
        unity_SHAr, unity_SHAg, unity_SHAb,
        unity_SHBr, unity_SHBg, unity_SHBb, unity_SHC
    };
    return max(0.0, SampleSH9(coefficients, normalWS));
#endif
}
TEXTURE2D(unity_ShadowMask);
SAMPLER(samplerunity_ShadowMask);
float4 SampleBakedShadows(float2 lightmapUV, float3 positionWS)
{
#if defined(_SHADOW_MASK_ALWAYS) || defined(_SHADOW_MASK_DISTANCE)
    #if defined(LIGHTMAP_ON)
        return SAMPLE_TEXTURE2D(unity_ShadowMask, samplerunity_ShadowMask, lightmapUV);
    #else
        if (unity_ProbeVolumeParams.x > 0.5)
            return SampleProbeOcclusion(
                TEXTURE3D_ARGS(unity_ProbeVolumeSH, samplerunity_ProbeVolumeSH),
                positionWS, unity_ProbeVolumeWorldToObject,
                unity_ProbeVolumeParams.y, unity_ProbeVolumeParams.z,
                unity_ProbeVolumeMin.xyz, unity_ProbeVolumeSizeInv.xyz);
        return unity_ProbesOcclusion;
    #endif
#else
    return 1.0;
#endif
}
#endif
