// Adapted from Jasper Flick, Catlike Coding Mesh Deformation. Code license: MIT-0.
using UnityEngine;
using UnityEngine.InputSystem;

namespace CSharpLearn.MeshBasics.MeshDeformation
{
    public sealed class MeshDeformerInput : MonoBehaviour
    {
        public float force = 10f;
        public float forceOffset = 0.1f;
        public Camera inputCamera;

        void Update() { HandleInput(); }

        public void HandleInput()
        {
            if (Mouse.current != null && Mouse.current.leftButton.isPressed)
                TryApplyInputAt(Mouse.current.position.ReadValue(), Time.deltaTime);
        }

        public bool TryApplyInputAt(Vector2 screenPosition, float deltaTime)
        {
            Camera camera = inputCamera != null ? inputCamera : Camera.main;
            if (camera == null) return false;
            Ray ray = camera.ScreenPointToRay(screenPosition);
            if (!Physics.Raycast(ray, out RaycastHit hit)) return false;
            MeshDeformer deformer = hit.collider.GetComponent<MeshDeformer>();
            if (deformer == null) return false;
            deformer.AddDeformingForce(hit.point + hit.normal * forceOffset, force, deltaTime);
            return true;
        }
    }
}
