#ifndef CUSTOM_SRP_GI_INCLUDED
#define CUSTOM_SRP_GI_INCLUDED
#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/EntityLighting.hlsl"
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
#endif
