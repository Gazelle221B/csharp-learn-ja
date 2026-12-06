using UnityEngine;

namespace CSharpLearn.CustomSRP.RenderScale
{
    [DisallowMultipleComponent, RequireComponent(typeof(Camera))]
    public sealed class CustomRenderPipelineCamera : MonoBehaviour
    {
        [SerializeField] CameraSettings settings = new();
        public CameraSettings Settings => settings ??= new CameraSettings();
    }
}
