using UnityEngine;

namespace CatlikeBasics.ComputeShaders
{
    public class GPUGraph : MonoBehaviour
    {
        const int maxResolution = 1000;

        [SerializeField, Range(10, maxResolution)]
        int resolution = 10;

        [SerializeField]
        FunctionLibrary.FunctionName function = default;

        public enum TransitionMode { Cycle, Random }

        [SerializeField]
        TransitionMode transitionMode = TransitionMode.Cycle;

        [SerializeField, Min(0f)]
        float functionDuration = 1f, transitionDuration = 1f;

        [SerializeField]
        ComputeShader computeShader = default;

        [SerializeField]
        Material material = default;

        [SerializeField]
        Mesh mesh = default;

        static readonly int
            positionsId = Shader.PropertyToID("_Positions"),
            resolutionId = Shader.PropertyToID("_Resolution"),
            stepId = Shader.PropertyToID("_Step"),
            timeId = Shader.PropertyToID("_Time"),
            transitionProgressId = Shader.PropertyToID("_TransitionProgress");

        ComputeBuffer positionsBuffer;
        MaterialPropertyBlock propertyBlock;

        float duration;
        bool transitioning;
        FunctionLibrary.FunctionName transitionFunction;

        void OnEnable()
        {
            // 最大解像度ぶんを 1 度だけ確保する。float3 なので 1 要素 3 * 4 バイト
            positionsBuffer = new ComputeBuffer(maxResolution * maxResolution, 3 * 4);
            propertyBlock = new MaterialPropertyBlock();
        }

        void OnDisable()
        {
            positionsBuffer.Release();
            positionsBuffer = null;
        }

        void Update()
        {
            duration += Time.deltaTime;
            if (transitioning)
            {
                if (duration >= transitionDuration)
                {
                    duration -= transitionDuration;
                    transitioning = false;
                }
            }
            else if (duration >= functionDuration)
            {
                duration -= functionDuration;
                transitioning = true;
                transitionFunction = function;
                PickNextFunction();
            }

            UpdateFunctionOnGPU();
        }

        void PickNextFunction()
        {
            function = transitionMode == TransitionMode.Cycle ?
                FunctionLibrary.GetNextFunctionName(function) :
                FunctionLibrary.GetRandomFunctionNameOtherThan(function);
        }

        void UpdateFunctionOnGPU()
        {
            float step = 2f / resolution;
            computeShader.SetInt(resolutionId, resolution);
            computeShader.SetFloat(stepId, step);
            computeShader.SetFloat(timeId, Time.time);
            if (transitioning)
            {
                computeShader.SetFloat(
                    transitionProgressId,
                    Mathf.SmoothStep(0f, 1f, duration / transitionDuration)
                );
            }

            // カーネルは「移行元 * 関数の数 + 移行先」の順に並べてある。
            // 移行していないときは移行元 = 移行先として、対角線上の単独カーネルを使う
            var kernelIndex =
                (int)function +
                (int)(transitioning ? transitionFunction : function) *
                FunctionLibrary.FunctionCount;
            computeShader.SetBuffer(kernelIndex, positionsId, positionsBuffer);

            // 8 x 8 スレッドで 1 グループ。端数が出ても足りるように切り上げる
            int groups = Mathf.CeilToInt(resolution / 8f);
            computeShader.Dispatch(kernelIndex, groups, groups, 1);

            propertyBlock.SetBuffer(positionsId, positionsBuffer);
            propertyBlock.SetFloat(stepId, step);

            // 描画対象は GameObject ではないので、カリング用の範囲を自分で渡す
            var bounds = new Bounds(Vector3.zero, Vector3.one * (2f + 2f / resolution));
            var renderParams = new RenderParams(material)
            {
                worldBounds = bounds,
                matProps = propertyBlock
            };
            Graphics.RenderMeshPrimitives(renderParams, mesh, 0, resolution * resolution);
        }
    }
}
