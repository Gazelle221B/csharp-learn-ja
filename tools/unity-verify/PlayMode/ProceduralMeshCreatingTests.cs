using System;
using System.Collections.Generic;
using CSharpLearn.ProceduralMeshes.Lesson01;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.Rendering;
using Object = UnityEngine.Object;

namespace UnityVerify
{
    public class ProceduralMeshCreatingTests
    {
        readonly List<Mesh> meshes = new List<Mesh>();

        [TearDown]
        public void ReleaseMeshes()
        {
            foreach (Mesh mesh in meshes) Object.DestroyImmediate(mesh);
            meshes.Clear();
        }

        Mesh[] CreateAll()
        {
            var created = new[] {
                SimpleProceduralMesh.CreateMesh(),
                AdvancedMultiStreamProceduralMesh.CreateMesh(),
                AdvancedSingleStreamProceduralMesh.CreateMesh()
            };
            meshes.AddRange(created);
            return created;
        }

        [Test]
        public void Meshes01_AllApisCreateFourSharedVerticesAndExactIndices()
        {
            foreach (Mesh mesh in CreateAll())
            {
                Assert.That(mesh.vertexCount, Is.EqualTo(4), mesh.name);
                Assert.That(mesh.vertices, Is.EqualTo(new[] {
                    Vector3.zero, Vector3.right, Vector3.up,
                    new Vector3(1f, 1f, 0f)
                }), mesh.name);
                Assert.That(mesh.triangles, Is.EqualTo(new[] { 0, 2, 1, 1, 2, 3 }), mesh.name);
            }
        }

        [Test]
        public void Meshes01_BothTriangleWindingsFaceNegativeZ()
        {
            foreach (Mesh mesh in CreateAll())
            {
                Vector3[] positions = mesh.vertices;
                int[] indices = mesh.triangles;
                for (int i = 0; i < indices.Length; i += 3)
                {
                    Vector3 a = positions[indices[i]];
                    Vector3 b = positions[indices[i + 1]];
                    Vector3 c = positions[indices[i + 2]];
                    Assert.That(Vector3.Cross(b - a, c - a), Is.EqualTo(Vector3.back), mesh.name);
                }
            }
        }

        [Test]
        public void Meshes01_NormalsTangentsAndUvsMatchTheSurface()
        {
            foreach (Mesh mesh in CreateAll())
            {
                Assert.That(mesh.uv, Is.EqualTo(new[] {
                    Vector2.zero, Vector2.right, Vector2.up, Vector2.one
                }), mesh.name);
                Assert.That(mesh.normals.Length, Is.EqualTo(4), mesh.name);
                Assert.That(mesh.tangents.Length, Is.EqualTo(4), mesh.name);
                for (int i = 0; i < 4; i++)
                {
                    Assert.That(mesh.normals[i], Is.EqualTo(Vector3.back), mesh.name);
                    Assert.That(mesh.tangents[i], Is.EqualTo(new Vector4(1f, 0f, 0f, -1f)), mesh.name);
                }
            }
        }

        [Test]
        public void Meshes01_BoundsAndSubmeshEncloseExactlyTheUnitQuad()
        {
            var expected = new Bounds(new Vector3(0.5f, 0.5f, 0f), new Vector3(1f, 1f, 0f));
            foreach (Mesh mesh in CreateAll())
            {
                Assert.That(mesh.bounds, Is.EqualTo(expected), mesh.name);
                Assert.That(mesh.subMeshCount, Is.EqualTo(1), mesh.name);
                SubMeshDescriptor submesh = mesh.GetSubMesh(0);
                Assert.That(submesh.indexStart, Is.Zero, mesh.name);
                Assert.That(submesh.indexCount, Is.EqualTo(6), mesh.name);
                Assert.That(submesh.vertexCount, Is.EqualTo(4), mesh.name);
                Assert.That(submesh.bounds, Is.EqualTo(expected), mesh.name);
            }
        }

        [Test]
        public void Meshes01_AdvancedLayoutsRetainHalfPrecisionAndDistinctStreams()
        {
            Mesh[] created = CreateAll();
            Assert.That(created[0].GetVertexAttributeFormat(VertexAttribute.Tangent),
                Is.EqualTo(VertexAttributeFormat.Float32));
            Assert.That(created[1].vertexBufferCount, Is.EqualTo(4));
            Assert.That(created[1].GetVertexBufferStride(0), Is.EqualTo(12));
            Assert.That(created[1].GetVertexBufferStride(1), Is.EqualTo(12));
            Assert.That(created[1].GetVertexBufferStride(2), Is.EqualTo(8));
            Assert.That(created[1].GetVertexBufferStride(3), Is.EqualTo(4));
            Assert.That(created[2].vertexBufferCount, Is.EqualTo(1));
            Assert.That(created[2].GetVertexBufferStride(0), Is.EqualTo(36));
            for (int i = 1; i < created.Length; i++)
            {
                Assert.That(created[i].indexFormat, Is.EqualTo(IndexFormat.UInt16));
                Assert.That(created[i].GetVertexAttributeFormat(VertexAttribute.Tangent),
                    Is.EqualTo(VertexAttributeFormat.Float16));
                Assert.That(created[i].GetVertexAttributeFormat(VertexAttribute.TexCoord0),
                    Is.EqualTo(VertexAttributeFormat.Float16));
            }
        }

        [Test]
        public void Meshes01_ComponentsBuildThroughEnableAndReleaseThroughDisable()
        {
            Type[] types = {
                typeof(SimpleProceduralMesh), typeof(AdvancedMultiStreamProceduralMesh),
                typeof(AdvancedSingleStreamProceduralMesh)
            };
            foreach (Type type in types)
            {
                var instance = new GameObject(type.Name);
                try
                {
                    var component = (MonoBehaviour)instance.AddComponent(type);
                    MeshFilter filter = instance.GetComponent<MeshFilter>();
                    Assert.That(filter.sharedMesh.vertexCount, Is.EqualTo(4), type.Name);
                    component.enabled = false;
                    Assert.That(filter.sharedMesh, Is.Null, type.Name);
                    component.enabled = true;
                    Assert.That(filter.sharedMesh.triangles,
                        Is.EqualTo(new[] { 0, 2, 1, 1, 2, 3 }), type.Name);
                }
                finally { Object.DestroyImmediate(instance); }
            }
        }
    }
}
