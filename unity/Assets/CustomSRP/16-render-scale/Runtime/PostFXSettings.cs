using UnityEngine;

namespace CSharpLearn.CustomSRP.RenderScale
{
    [CreateAssetMenu(menuName = "Rendering/Custom SRP/16 Post FX Settings")]
    public sealed class PostFXSettings : ScriptableObject
    {
        public enum BloomMode { Additive, Scattering }
        public enum ToneMappingMode { None, ACES, Neutral, Reinhard }

        [System.Serializable]
        public struct BloomSettings
        {
            public bool IgnoreRenderScale;
            [Range(0, 16)] public int MaxIterations;
            [Min(1)] public int DownscaleLimit;
            [Min(0f)] public float Threshold;
            [Range(0f, 1f)] public float ThresholdKnee;
            [Min(0f)] public float Intensity;
            public bool BicubicUpsampling;
            public bool FadeFireflies;
            public BloomMode Mode;
            [Range(0.05f, 0.95f)] public float Scatter;
        }

        [System.Serializable]
        public struct ColorAdjustmentsSettings
        {
            public float PostExposure;
            [Range(-100f, 100f)] public float Contrast;
            [ColorUsage(false, true)] public Color ColorFilter;
            [Range(-180f, 180f)] public float HueShift;
            [Range(-100f, 100f)] public float Saturation;
        }
        [System.Serializable]
        public struct WhiteBalanceSettings
        {
            [Range(-100f, 100f)] public float Temperature, Tint;
        }
        [System.Serializable]
        public struct SplitToningSettings
        {
            [ColorUsage(false)] public Color Shadows, Highlights;
            [Range(-100f, 100f)] public float Balance;
        }
        [System.Serializable]
        public struct ChannelMixerSettings
        {
            public Vector3 Red, Green, Blue;
        }
        [System.Serializable]
        public struct ShadowsMidtonesHighlightsSettings
        {
            [ColorUsage(false, true)] public Color Shadows, Midtones, Highlights;
            [Range(0f, 2f)] public float ShadowsStart, ShadowsEnd, HighlightsStart, HighlightsEnd;
        }

        public ComputeShader ColorLUTComputeShader;
        [Range(16, 64)] public int ColorLUTResolution = 32;
        public ColorAdjustmentsSettings ColorAdjustments = new() { ColorFilter = Color.white };
        public WhiteBalanceSettings WhiteBalance;
        public SplitToningSettings SplitToning = new() { Shadows = Color.gray, Highlights = Color.gray };
        public ChannelMixerSettings ChannelMixer = new() { Red = Vector3.right, Green = Vector3.up, Blue = Vector3.forward };
        public ShadowsMidtonesHighlightsSettings ShadowsMidtonesHighlights = new() {
            Shadows = Color.white, Midtones = Color.white, Highlights = Color.white,
            ShadowsEnd = 0.3f, HighlightsStart = 0.55f, HighlightsEnd = 1f
        };

        public Shader Shader;
        public ToneMappingMode ToneMapping = ToneMappingMode.Neutral;
        public BloomSettings Bloom = new() {
            MaxIterations = 4, DownscaleLimit = 2, Threshold = 0.6f,
            ThresholdKnee = 0.5f, Intensity = 0.8f, BicubicUpsampling = true, FadeFireflies = true, Mode = BloomMode.Scattering, Scatter = 0.7f
        };

        public static bool AreApplicableTo(Camera camera)
        {
            if (camera.cameraType != CameraType.Game && camera.cameraType != CameraType.SceneView) return false;
#if UNITY_EDITOR
            if (camera.cameraType == CameraType.SceneView && UnityEditor.SceneView.currentDrawingSceneView != null)
                return UnityEditor.SceneView.currentDrawingSceneView.sceneViewState.showImageEffects;
#endif
            return true;
        }

        public static Vector4 GetThresholdVector(BloomSettings bloom)
        {
            float threshold = Mathf.GammaToLinearSpace(Mathf.Max(0f, bloom.Threshold));
            float knee = threshold * Mathf.Clamp01(bloom.ThresholdKnee);
            return new Vector4(threshold, knee - threshold, 2f * knee, 0.25f / (knee + 0.00001f));
        }
    }
}
