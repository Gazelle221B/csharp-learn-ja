using UnityEngine;

namespace CSharpLearn.ProceduralMeshes.Lesson01
{
    [RequireComponent(typeof(MeshFilter), typeof(MeshRenderer))]
    public class SimpleProceduralMesh : MonoBehaviour
    {
        Mesh mesh;

        void OnEnable()
        {
            mesh = CreateMesh();
            GetComponent<MeshFilter>().sharedMesh = mesh;
        }

        void OnDisable()
        {
            GetComponent<MeshFilter>().sharedMesh = null;
            if (Application.isPlaying) Destroy(mesh);
            else DestroyImmediate(mesh);
            mesh = null;
        }

        public static Mesh CreateMesh()
        {
            var result = new Mesh { name = "Simple Procedural Mesh" };
            result.vertices = new[] {
                Vector3.zero, Vector3.right, Vector3.up, new Vector3(1f, 1f, 0f)
            };
            result.normals = new[] {
                Vector3.back, Vector3.back, Vector3.back, Vector3.back
            };
            result.tangents = new[] {
                new Vector4(1f, 0f, 0f, -1f), new Vector4(1f, 0f, 0f, -1f),
                new Vector4(1f, 0f, 0f, -1f), new Vector4(1f, 0f, 0f, -1f)
            };
            result.uv = new[] {
                Vector2.zero, Vector2.right, Vector2.up, Vector2.one
            };
            result.triangles = new[] { 0, 2, 1, 1, 2, 3 };
            return result;
        }
    }
}
