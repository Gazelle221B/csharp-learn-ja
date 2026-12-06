#ifndef CUSTOM_SRP_LOD_INCLUDED
#define CUSTOM_SRP_LOD_INCLUDED
void ClipLOD(float2 positionCS, float fade)
{
#if defined(LOD_FADE_CROSSFADE)
    float dither = InterleavedGradientNoise(positionCS, 0);
    clip(fade + (fade < 0.0 ? dither : -dither));
#endif
}
#endif
