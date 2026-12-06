using System;
using UnityEngine;

namespace CSharpLearn.CustomSRP.Fxaa
{
    [Serializable]
    public struct FXAASettings
    {
        public enum QualityPreset { Low, Medium, High }

        public bool Enabled;
        [Range(0.0312f, 0.0833f)] public float FixedThreshold;
        [Range(0.063f, 0.333f)] public float RelativeThreshold;
        [Range(0f, 1f)] public float SubpixelBlending;
        public QualityPreset Quality;

        public static FXAASettings Default => new() {
            FixedThreshold = 0.0833f,
            RelativeThreshold = 0.166f,
            SubpixelBlending = 0.75f,
            Quality = QualityPreset.Medium
        };
    }
}
