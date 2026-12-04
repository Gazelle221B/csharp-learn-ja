using UnityEngine;

namespace CSharpLearn.Movement
{
    public class MaterialSelector : MonoBehaviour
    {
        [SerializeField] Material[] materials;
        [SerializeField] MeshRenderer meshRenderer;

        public void Select(int index)
        {
            if (meshRenderer != null && materials != null &&
                index >= 0 && index < materials.Length)
            {
                meshRenderer.sharedMaterial = materials[index];
            }
        }
    }
}
