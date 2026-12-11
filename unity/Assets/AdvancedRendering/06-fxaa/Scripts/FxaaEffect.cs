// Adapted from Jasper Flick, Catlike Coding Advanced Rendering 6 (FXAA). Code license: MIT-0.
using UnityEngine;

namespace CSharpLearn.AdvancedRendering.Fxaa
{
    // 明るさをどこから読むかです。
    public enum LuminanceMode
    {
        // 先に明るさを求めるパスを1回描き、画像の α に入れておきます（原文の Calculate）。
        Calculate = 0,
        // 緑の値を明るさの代わりに使います。パスが1つ減りますが、緑の少ない境目は見つけにくくなります。
        Green = 1,
    }

    // 確かめるための表示です。Off 以外では、出来上がった絵の代わりに、途中の値を色で見せます。
    public enum FxaaDebugView
    {
        Off = 0,
        // 処理する画素は白、明るさの差が小さくて飛ばす画素は黒です。
        Contrast = 1,
        // 横の縁（上下に混ぜる）は橙、縦の縁（左右に混ぜる）は水色、飛ばす画素は黒です。
        Direction = 2,
        // 最後に混ぜる量（0〜1）を灰色の明るさで見せます。
        BlendFactor = 3,
    }

    // カメラに付けると、FxaaEffectFeature がそのカメラの画面に FXAA を掛けます。
    // 原文の FXAAEffect は、この部品の中の OnRenderImage で絵を加工しました。URP には OnRenderImage がないので、
    // 値はこの部品に置き、加工は Universal Renderer アセットに足した FxaaEffectFeature が受け持ちます（第4・5回と同じ分け方）。
    [RequireComponent(typeof(Camera))]
    public sealed class FxaaEffect : MonoBehaviour
    {
        public LuminanceMode luminanceSource = LuminanceMode.Calculate;
        // 明るさの差がこれより小さい画素は飛ばします（原文と同じ範囲と既定値）。
        [Range(0.0312f, 0.0833f)] public float contrastThreshold = 0.0312f;
        // まわりで一番明るい値にこの割合を掛けた値より差が小さい画素も飛ばします。
        [Range(0.063f, 0.333f)] public float relativeThreshold = 0.063f;
        // 3 × 3 の近所の平均から求める混ぜる量を、どれだけ使うかです（0 なら、縁に沿って端を探す分だけになります）。
        [Range(0f, 1f)] public float subpixelBlending = 1f;
        // オンにすると、縁に沿って端を探す回数を 10 から 4 に減らします（大きい歩幅で早く遠くまで進みます）。
        public bool lowQuality;
        // オンにすると、Linear のプロジェクトでも、色を Gamma の目盛りに直してから明るさを求め、混ぜます。
        public bool gammaBlending;
        public FxaaDebugView debugView;

        // ---- シェーダーと同じ計算です。図とテストで使います ------------------------------------------------

        // 飛ばすかどうかを決める境目です。2つのうち大きいほうを使います。
        public static float Threshold(float highest, float contrastThreshold, float relativeThreshold) =>
            Mathf.Max(contrastThreshold, relativeThreshold * highest);

        // 3 × 3 の近所の明るさ（上 n・右 e・下 s・左 w と斜め4つ）から、近所の平均で混ぜる量を求めます。
        public static float PixelBlendFactor(float m, float n, float e, float s, float w,
            float ne, float nw, float se, float sw, float subpixelBlending)
        {
            float highest = Mathf.Max(m, n, e, s, w);
            float lowest = Mathf.Min(m, n, e, s, w);
            float contrast = highest - lowest;
            if (contrast <= 0f) return 0f;
            float filter = 2f * (n + e + s + w) + ne + nw + se + sw;
            filter *= 1f / 12f;
            filter = Mathf.Abs(filter - m);
            filter = Mathf.Clamp01(filter / contrast);
            float blendFactor = filter * filter * (3f - 2f * filter);
            return blendFactor * blendFactor * subpixelBlending;
        }

        // 縁が横向き（上下の明るさが違う）なら true です。
        public static bool IsHorizontal(float m, float n, float e, float s, float w, float ne, float nw, float se, float sw)
        {
            float horizontal = Mathf.Abs(n + s - 2f * m) * 2f + Mathf.Abs(ne + se - 2f * e) + Mathf.Abs(nw + sw - 2f * w);
            float vertical = Mathf.Abs(e + w - 2f * m) * 2f + Mathf.Abs(ne + nw - 2f * n) + Mathf.Abs(se + sw - 2f * s);
            return horizontal >= vertical;
        }

        // 縁に沿って端を探す歩幅です（原文の EDGE_STEPS）。最後まで端が見つからなければ、Guess 画素先にあると見積もります。
        public static readonly float[] Steps = { 1f, 1.5f, 2f, 2f, 2f, 2f, 2f, 2f, 2f, 4f };
        public const float Guess = 8f;
        public static readonly float[] LowQualitySteps = { 1f, 1.5f, 2f, 4f };
        public const float LowQualityGuess = 12f;

        // 縁に沿って端を探した結果から、混ぜる量を求めます。端に近いほど大きく、両端のまん中では 0 です。
        public static float EdgeBlendFactor(float positiveDistance, float negativeDistance) =>
            0.5f - Mathf.Min(positiveDistance, negativeDistance) / (positiveDistance + negativeDistance);
    }
}
