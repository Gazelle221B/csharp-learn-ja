using System;
using UnityEngine;
using UnityEngine.Rendering;

namespace CSharpLearn.CustomSRP.Fxaa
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
        public CameraBufferSettings.RenderScaleMode RenderScaleMode;
        [Range(CameraBufferSettings.MinScale, CameraBufferSettings.MaxScale)]
        public float RenderScale = 1f;
        public bool AllowFXAA;
        public bool KeepAlpha;

        public float GetRenderScale(float pipelineScale)
        {
            float scale = RenderScaleMode switch {
                CameraBufferSettings.RenderScaleMode.Override => RenderScale,
                CameraBufferSettings.RenderScaleMode.Multiply => pipelineScale * RenderScale,
                _ => pipelineScale
            };
            return Mathf.Clamp(scale, CameraBufferSettings.MinScale, CameraBufferSettings.MaxScale);
        }
    }
}
