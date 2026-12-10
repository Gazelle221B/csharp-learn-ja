// Adapted from Jasper Flick, Catlike Coding Rendering 13. Code license: MIT-0.
using UnityEngine;

namespace CSharpLearn.Rendering.DeferredShading
{
    // G バッファのどの画面を見るかです。番号は Hidden/Rendering/13 GBuffer View の _Channel と同じです。
    public enum GBufferChannel
    {
        Off = 0,
        // GBuffer0 の RGB：面の色
        Albedo = 1,
        // GBuffer1 の R：反射の割合（金属度から決まる）
        Reflectivity = 2,
        // GBuffer1 の A：遮蔽
        Occlusion = 3,
        // GBuffer2 の RGB：法線（-1〜1 を 0〜1 に直して見せる）
        Normal = 4,
        // GBuffer2 の A：なめらかさ
        Smoothness = 5,
        // GBuffer3 の RGB：光源から直接来ない光と発光
        Indirect = 6,
    }

    // カメラに付けると、GBufferViewFeature がそのカメラの画面を G バッファの1枚に置き換えます。
    // Forward のときは G バッファがないので、何もしません。
    [RequireComponent(typeof(Camera))]
    public sealed class GBufferView : MonoBehaviour
    {
        public GBufferChannel channel = GBufferChannel.Off;
    }
}
