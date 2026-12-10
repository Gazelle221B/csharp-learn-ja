// Adapted from Jasper Flick, Catlike Coding Rendering 15. Code license: MIT-0.
using UnityEngine;

namespace CSharpLearn.Rendering.DeferredLights
{
    // 主光源（Directional Light）の光を、だれが足すかです。番号は Hidden/Rendering/15 My Deferred Lighting の _Mode と同じです。
    public enum DeferredLightsMode
    {
        // URP の光のパスのまま（自分のパスは何もしない）
        URP = 0,
        // 自分のパスが、G バッファから主光源の光と影を計算して上書きする
        Mine = 1,
        // 自分のパスで、影だけを省く
        MineNoShadows = 2,
        // 自分のパスが、深度から作り直した世界の位置を色にして見せる（位置 ÷ 8 + 0.5）
        WorldPosition = 3,
    }

    // カメラに付けると、MyDeferredLightsFeature がそのカメラだけ、主光源の光を自分で足します。
    // Forward のときは G バッファがないので、何もしません。
    [RequireComponent(typeof(Camera))]
    public sealed class DeferredLightsView : MonoBehaviour
    {
        public DeferredLightsMode mode = DeferredLightsMode.URP;
    }
}
