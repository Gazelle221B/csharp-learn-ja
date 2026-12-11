// Adapted from Jasper Flick, Catlike Coding Advanced Rendering 4 (Bloom). Code license: MIT-0.
using UnityEngine;

namespace CSharpLearn.AdvancedRendering.Bloom
{
    // カメラに付けると、BloomEffectFeature がそのカメラの画面に Bloom（明るい所のにじみ）を掛けます。
    // 原文の BloomEffect は、この部品の中の OnRenderImage で絵を加工しました。URP には OnRenderImage がないので、
    // 値はこの部品に置き、加工は Universal Renderer アセットに足した BloomEffectFeature が受け持ちます。
    [RequireComponent(typeof(Camera))]
    public sealed class BloomEffect : MonoBehaviour
    {
        public const int MaxIterations = 16;

        // 何回、半分に縮めるかです。回数が多いほど、にじみが遠くまで届きます。
        [Range(1, MaxIterations)] public int iterations = 4;
        // これより明るい所だけがにじみます。1 なら、HDR でしか作れない「1 より明るい色」だけです。
        [Range(0f, 10f)] public float threshold = 1f;
        // しきい値の手前から、どれだけやわらかくにじませ始めるかです（0 なら、しきい値でぱっと切ります）。
        [Range(0f, 1f)] public float softThreshold = 0.5f;
        // にじみを足す強さです。
        [Range(0f, 10f)] public float intensity = 1f;
        // オンにすると、元の絵を出さずに、にじみだけを見せます。
        public bool debug;

        // シェーダーの _Filter に入れる4つの数です。knee（やわらかさの幅）＝ しきい値 × softThreshold です。
        public static Vector4 FilterVector(float threshold, float softThreshold)
        {
            float knee = threshold * softThreshold;
            Vector4 filter;
            filter.x = threshold;
            filter.y = filter.x - knee;
            filter.z = 2f * knee;
            filter.w = 0.25f / (knee + 0.00001f);
            return filter;
        }

        // 明るさ b のうち、にじみに回す割合です（シェーダーの Prefilter と同じ式）。図とテストで使います。
        public static float Contribution(float brightness, float threshold, float softThreshold)
        {
            Vector4 filter = FilterVector(threshold, softThreshold);
            float soft = Mathf.Clamp(brightness - filter.y, 0f, filter.z);
            soft = soft * soft * filter.w;
            float contribution = Mathf.Max(soft, brightness - filter.x);
            return contribution / Mathf.Max(brightness, 0.00001f);
        }

        // シェーダーに渡す強さです。Linear のカラースペースでは、原文と同じく GammaToLinearSpace で直します
        // （スライダーの 0.5 が、見た目で半分くらいのにじみになるように）。Gamma のときは、そのまま渡します。
        public static float ShaderIntensity(float intensity) =>
            QualitySettings.activeColorSpace == ColorSpace.Linear ? Mathf.GammaToLinearSpace(intensity) : intensity;
    }
}
