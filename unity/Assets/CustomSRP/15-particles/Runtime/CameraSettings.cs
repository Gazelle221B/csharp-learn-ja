using System;
using UnityEngine.Rendering;

namespace CSharpLearn.CustomSRP.Particles
{
    [Serializable]
    public sealed class CameraSettings
    {
        [Serializable]
        public struct FinalBlendMode
        {
            public BlendMode Source, Destination;
        }

        public FinalBlendMode FinalBlend = new() { Source = BlendMode.One, Destination = BlendMode.Zero };
        public bool OverridePostFX;
        public PostFXSettings PostFX;
        public uint RenderingLayerMask = uint.MaxValue;
        public bool MaskLights;
        public bool CopyColor = true;
        public bool CopyDepth = true;
    }
}
