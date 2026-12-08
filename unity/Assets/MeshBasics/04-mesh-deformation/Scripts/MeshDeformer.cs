// Adapted from Jasper Flick, Catlike Coding Mesh Deformation. Code license: MIT-0.
using UnityEngine;

namespace CSharpLearn.MeshBasics.MeshDeformation
{
    [RequireComponent(typeof(CubeSphere), typeof(MeshFilter))]
    public sealed class MeshDeformer : MonoBehaviour
    {
        public float springForce = 20f;
        public float damping = 5f;
        float uniformScale = 1f;
        Mesh deformingMesh;
        Vector3[] originalVertices, displacedVertices, vertexVelocities;

        public Vector3[] OriginalVertices => originalVertices;
        public Vector3[] DisplacedVertices => displacedVertices;
        public Vector3[] VertexVelocities => vertexVelocities;
        public float UniformScale => uniformScale;

        void Start() { EnsureInitialized(); }

        public void EnsureInitialized()
        {
            if (deformingMesh != null) return;
            CubeSphere sphere = GetComponent<CubeSphere>();
            if (sphere.Mesh == null) sphere.Generate();
            deformingMesh = GetComponent<MeshFilter>().mesh;
            deformingMesh.MarkDynamic();
            originalVertices = deformingMesh.vertices;
            displacedVertices = (Vector3[])originalVertices.Clone();
            vertexVelocities = new Vector3[originalVertices.Length];
        }

        public void AddDeformingForce(Vector3 point, float force)
        {
            AddDeformingForce(point, force, Time.deltaTime);
        }

        public void AddDeformingForce(Vector3 point, float force, float deltaTime)
        {
            EnsureInitialized();
            uniformScale = Mathf.Max(Mathf.Abs(transform.localScale.x), 0.0001f);
            point = transform.InverseTransformPoint(point);
            for (int i = 0; i < displacedVertices.Length; i++)
            {
                Vector3 pointToVertex = (displacedVertices[i] - point) * uniformScale;
                float attenuatedForce = force / (1f + pointToVertex.sqrMagnitude);
                vertexVelocities[i] += pointToVertex.normalized * (attenuatedForce * deltaTime);
            }
        }

        void Update() { Step(Time.deltaTime); }

        public void Step(float deltaTime)
        {
            EnsureInitialized();
            uniformScale = Mathf.Max(Mathf.Abs(transform.localScale.x), 0.0001f);
            for (int i = 0; i < displacedVertices.Length; i++)
            {
                Vector3 displacement = (displacedVertices[i] - originalVertices[i]) * uniformScale;
                Vector3 velocity = vertexVelocities[i];
                velocity -= displacement * springForce * deltaTime;
                velocity *= Mathf.Clamp01(1f - damping * deltaTime);
                vertexVelocities[i] = velocity;
                displacedVertices[i] += velocity * (deltaTime / uniformScale);
            }
            deformingMesh.vertices = displacedVertices;
            deformingMesh.RecalculateNormals();
            deformingMesh.RecalculateBounds();
        }

        void OnDestroy()
        {
            if (deformingMesh != null) DestroyImmediate(deformingMesh);
        }
    }
}
