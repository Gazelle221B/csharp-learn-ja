using UnityEngine;

namespace CSharpLearn.CustomSRP.MultipleCameras
{
    [DisallowMultipleComponent, RequireComponent(typeof(Camera))]
    public sealed class CustomRenderPipelineCamera : MonoBehaviour
    {
        [SerializeField] CameraSettings settings = new();
        public CameraSettings Settings => settings ??= new CameraSettings();
    }
}
