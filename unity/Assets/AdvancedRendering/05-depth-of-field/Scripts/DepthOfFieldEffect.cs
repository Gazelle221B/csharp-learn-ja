// Adapted from Jasper Flick, Catlike Coding Advanced Rendering 5 (Depth of Field). Code license: MIT-0.
using UnityEngine;

namespace CSharpLearn.AdvancedRendering.DepthOfField
{
    // ボケの形（円盤の上に並べる点の数）です。
    public enum BokehKernelSize
    {
        // 真ん中 1 ＋ 内側の輪 5 ＋ 外側の輪 10 ＝ 16 点
        Small = 0,
        // 真ん中 1 ＋ 内側の輪 7 ＋ 外側の輪 14 ＝ 22 点（原文の最後の形）
        Medium = 1,
    }

    // カメラに付けると、DepthOfFieldEffectFeature がそのカメラの画面に Depth of Field（ピントの外のぼけ）を掛けます。
    // 原文の DepthOfFieldEffect は OnRenderImage で絵を加工しました。URP では値をこの部品に置き、加工は Renderer Feature が受け持ちます。
    [RequireComponent(typeof(Camera))]
    public sealed class DepthOfFieldEffect : MonoBehaviour
    {
        public const int MaxKernelSamples = 22;

        // ピントの合う、カメラからの奥行き（ワールドの長さ）です。
        [Range(0.1f, 100f)] public float focusDistance = 10f;
        // ピントの奥行きから、この長さだけ離れると、ぼけが一番大きくなります。
        [Range(0.1f, 10f)] public float focusRange = 3f;
        // 一番大きいぼけの半径です。半分の大きさの画像の画素で数えます。
        [Range(1f, 10f)] public float bokehRadius = 4f;
        public BokehKernelSize kernel = BokehKernelSize.Medium;
        // オンにすると、ぼかした絵の代わりに CoC（ぼけの大きさ）を色で見せます。奥は白、手前は赤です。
        public bool showCoC;

        // 深度（カメラからの奥行き）から、CoC を半径の画素の数で求めます（シェーダーの Circle Of Confusion と同じ式）。
        public static float CircleOfConfusion(float depth, float focusDistance, float focusRange, float bokehRadius) =>
            Mathf.Clamp((depth - focusDistance) / focusRange, -1f, 1f) * bokehRadius;

        // 円盤の上に点を並べます。真ん中に1つ、その外に輪を2つ置き、外側の輪は内側の2倍の数にします。
        // 半径 1 の円の中に収まる位置で、シェーダーが bokehRadius を掛けて画素の長さにします。
        // 原文が Unity の後処理パッケージから写した点の並び（DiskKernels.hlsl）と同じ位置を、この式で作ります。
        public static Vector4[] Kernel(BokehKernelSize size)
        {
            int perRing = size == BokehKernelSize.Small ? 5 : 7;
            const int rings = 2;
            var points = new Vector4[MaxKernelSamples];
            int count = 1;
            points[0] = Vector4.zero;
            for (int ring = 1; ring <= rings; ring++)
            {
                float bias = 1f / perRing;
                float radius = (ring + bias) / (rings + bias);
                int ringCount = ring * perRing;
                for (int i = 0; i < ringCount; i++)
                {
                    float angle = 2f * Mathf.PI * i / ringCount;
                    points[count++] = new Vector4(radius * Mathf.Cos(angle), radius * Mathf.Sin(angle), 0f, 0f);
                }
            }
            return points;
        }

        public static int KernelCount(BokehKernelSize size) => size == BokehKernelSize.Small ? 16 : 22;
    }
}
