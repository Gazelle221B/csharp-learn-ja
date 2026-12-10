// Adapted from Jasper Flick, Catlike Coding Rendering 6. Code license: MIT-0.
using UnityEngine;

namespace CSharpLearn.Rendering.Bumpiness
{
    // 選んだメッシュの頂点ごとに、法線（青）・接線（赤）・従法線（緑）を Scene ビューへ線で描きます。
    [RequireComponent(typeof(MeshFilter))]
    public sealed class TangentSpaceVisualizer : MonoBehaviour
    {
        public struct TangentFrame
        {
            public Vector3 Normal;
            public Vector3 Tangent;
            public Vector3 Binormal;

            public TangentFrame(Vector3 normal, Vector3 tangent, Vector3 binormal)
            {
                Normal = normal;
                Tangent = tangent;
                Binormal = binormal;
            }
        }

        // 線を面から少し浮かせる距離と、線の長さです。
        public float offset = 0.01f;
        public float scale = 0.1f;

        // シェーダーの GetOddNegativeScale() と同じ値です。拡大縮小の符号を掛け合わせて負なら −1。
        public static float OddNegativeScale(Transform target)
        {
            Vector3 s = target.lossyScale;
            return s.x * s.y * s.z < 0f ? -1f : 1f;
        }

        // シェーダーと同じ手順で、ワールド空間の (N, T, B) を求めます。
        public static TangentFrame ComputeTangentFrame(Vector3 objectNormal, Vector4 objectTangent,
            Matrix4x4 localToWorld, float oddNegativeScale)
        {
            // 法線は逆行列の転置で、接線は位置と同じ行列で移します（第4回と同じ）。
            Vector3 normal = localToWorld.inverse.transpose.MultiplyVector(objectNormal).normalized;
            Vector3 tangent = localToWorld.MultiplyVector(new Vector3(objectTangent.x, objectTangent.y, objectTangent.z)).normalized;
            Vector3 binormal = Vector3.Cross(normal, tangent) * (objectTangent.w * oddNegativeScale);
            return new TangentFrame(normal, tangent, binormal);
        }

        void OnDrawGizmosSelected()
        {
            Mesh mesh = GetComponent<MeshFilter>().sharedMesh;
            if (mesh == null) return;
            Vector3[] vertices = mesh.vertices;
            Vector3[] normals = mesh.normals;
            Vector4[] tangents = mesh.tangents;
            if (normals.Length != vertices.Length || tangents.Length != vertices.Length) return;
            Matrix4x4 localToWorld = transform.localToWorldMatrix;
            float sign = OddNegativeScale(transform);
            for (int i = 0; i < vertices.Length; i++)
            {
                TangentFrame frame = ComputeTangentFrame(normals[i], tangents[i], localToWorld, sign);
                Vector3 position = transform.TransformPoint(vertices[i]) + frame.Normal * offset;
                Gizmos.color = Color.blue;
                Gizmos.DrawLine(position, position + frame.Normal * scale);
                Gizmos.color = Color.red;
                Gizmos.DrawLine(position, position + frame.Tangent * scale);
                Gizmos.color = Color.green;
                Gizmos.DrawLine(position, position + frame.Binormal * scale);
            }
        }
    }
}
