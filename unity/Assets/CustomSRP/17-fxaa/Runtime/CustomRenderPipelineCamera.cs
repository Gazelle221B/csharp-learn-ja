using UnityEngine;

namespace CSharpLearn.CustomSRP.Fxaa
{
    [DisallowMultipleComponent, RequireComponent(typeof(Camera))]
    public sealed class CustomRenderPipelineCamera : MonoBehaviour
    {
        [SerializeField] CameraSettings settings = new();
        public CameraSettings Settings => settings ??= new CameraSettings();
    }
}
