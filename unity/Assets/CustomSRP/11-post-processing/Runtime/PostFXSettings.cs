using UnityEngine;

namespace CSharpLearn.CustomSRP.PostProcessing
{
    [CreateAssetMenu(menuName = "Rendering/Custom SRP/11 Post FX Settings")]
    public sealed class PostFXSettings : ScriptableObject
    {
        [System.Serializable]
        public struct BloomSettings
        {
            [Range(0, 16)] public int MaxIterations;
            [Min(1)] public int DownscaleLimit;
            [Min(0f)] public float Threshold;
            [Range(0f, 1f)] public float ThresholdKnee;
            [Min(0f)] public float Intensity;
            public bool BicubicUpsampling;
        }

        public Shader Shader;
        public BloomSettings Bloom = new() {
            MaxIterations = 4, DownscaleLimit = 2, Threshold = 0.6f,
            ThresholdKnee = 0.5f, Intensity = 0.8f, BicubicUpsampling = true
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
