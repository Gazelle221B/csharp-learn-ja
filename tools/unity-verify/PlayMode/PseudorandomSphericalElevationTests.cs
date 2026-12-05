using NUnit.Framework;
using Unity.Mathematics;
using UnityEngine;
using SE = CSharpLearnJa.PseudorandomSurfaces.SphericalElevation;
using Vertex = CSharpLearnJa.PseudorandomSurfaces.SphericalElevation.Meshes.Vertex;

namespace UnityVerify
{
    public class 球面の起伏テスト
    {
        static readonly SE.SpaceTRS Domain = new SE.SpaceTRS {
            scale = new float3(0.8f, 1.1f, 1.3f), rotation = new float3(23f, -17f, 11f),
            translation = new float3(0.13f, 0.29f, -0.17f)
        };

        static void AssertNear(float3 actual, float3 expected, float tolerance = 0.00002f)
        {
            Assert.That(math.cmax(math.abs(actual - expected)), Is.LessThan(tolerance));
        }

        static Mesh Build(float displacement, SE.MeshType shape = SE.MeshType.GeoIcosphere)
        {
            return SE.ProceduralSurface.Build(7, SE.Noise.Settings.Default, Domain,
                displacement, SE.NoiseType.Simplex, 3, meshType: shape);
        }

        static float3 Displaced(float3 direction)
        {
            float height = SE.ProceduralSurface.Evaluate(direction, SE.Noise.Settings.Default,
                Domain, 0.35f, SE.NoiseType.Simplex, 3).v.x;
            return direction * (1f + height);
        }

        [Test]
        public void PS05_球の頂点数と三角形数を保ち半径は一足すノイズになる()
        {
            Mesh original = Build(0f), displaced = Build(0.35f);
            try
            {
                Assert.That(displaced.vertexCount, Is.EqualTo(492));
                Assert.That(displaced.triangles.Length, Is.EqualTo(2940));
                Vector3[] before = original.vertices, after = displaced.vertices;
                for (int i = 0; i < before.Length; i++)
                    AssertNear(after[i], Displaced(before[i]));
            }
            finally { Object.DestroyImmediate(original); Object.DestroyImmediate(displaced); }
        }

        [Test]
        public void PS05_接線のない球の法線は差分で求めた面と直交する()
        {
            Mesh original = Build(0f), displaced = Build(0.35f);
            try
            {
                Vector3[] before = original.vertices, normals = displaced.normals;
                Vector4[] tangents = displaced.tangents;
                const float step = 0.0001f;
                for (int i = 0; i < before.Length; i += 17)
                {
                    float3 p = before[i], normal = normals[i];
                    float3 u = math.normalize(math.cross(p, math.abs(p.y) < 0.9f ? math.up() : math.right()));
                    float3 v = math.cross(p, u);
                    float3 du = (Displaced(math.normalize(p + step * u)) -
                        Displaced(math.normalize(p - step * u))) / (2f * step);
                    float3 dv = (Displaced(math.normalize(p + step * v)) -
                        Displaced(math.normalize(p - step * v))) / (2f * step);
                    Assert.That(math.length(normal), Is.EqualTo(1f).Within(0.00002f));
                    Assert.That(math.abs(math.dot(normal, math.normalize(du))), Is.LessThan(0.006f));
                    Assert.That(math.abs(math.dot(normal, math.normalize(dv))), Is.LessThan(0.006f));
                    Assert.That(math.dot(p, normal), Is.GreaterThan(0f));
                    Assert.That(new Vector3(tangents[i].x, tangents[i].y, tangents[i].z).sqrMagnitude,
                        Is.EqualTo(0f));
                }
            }
            finally { Object.DestroyImmediate(original); Object.DestroyImmediate(displaced); }
        }

        [Test]
        public void PS05_図解の半径と傾きから位置と単位法線と接線が求まる()
        {
            var vertex = new Vertex { position = new float3(0f, 1f, 0f),
                tangent = new float4(1f, 0f, 0f, -1f) };
            SE.SurfaceJob<SE.Noise.Simplex3D<SE.Noise.Simplex>>.SetSphereVertex(
                ref vertex, 0.25f, new float3(0.375f, 0.75f, 0.5f));
            AssertNear(vertex.position, new float3(0f, 1.25f, 0f));
            AssertNear(vertex.normal, new float3(-0.2683282f, 0.8944272f, -0.3577709f));
            AssertNear(vertex.tangent.xyz, new float3(0.9578263f, 0.2873479f, 0f));
            Assert.That(math.dot(vertex.normal, vertex.tangent.xyz), Is.EqualTo(0f).Within(0.00002f));
            Assert.That(vertex.tangent.w, Is.EqualTo(-1f));
            vertex.position = new float3(0.6f, 0.8f, 0f);
            SE.SurfaceJob<SE.Noise.Simplex3D<SE.Noise.Simplex>>.SetSphereVertex(ref vertex, 0.25f, 0f);
            AssertNear(vertex.position, new float3(0.75f, 1f, 0f));
        }

        [Test]
        public void PS05_元の接線のY成分を保ち半径零でも有限な向きになる()
        {
            var vertex = new Vertex { position = new float3(1f, 0f, 0f),
                tangent = new float4(0f, 1f, 0f, -1f) };
            SE.SurfaceJob<SE.Noise.Simplex3D<SE.Noise.Simplex>>.SetSphereVertex(
                ref vertex, 0.25f, new float3(0.5f, 0.75f, -0.25f));
            AssertNear(vertex.tangent.xyz, math.normalize(new float3(0.6f, 1f, 0f)));
            Assert.That(math.dot(vertex.normal, vertex.tangent.xyz), Is.EqualTo(0f).Within(0.00002f));
            vertex.position = new float3(1f, 0f, 0f);
            SE.SurfaceJob<SE.Noise.Simplex3D<SE.Noise.Simplex>>.SetSphereVertex(ref vertex, -1f, 0f);
            AssertNear(vertex.position, 0f);
            AssertNear(vertex.normal, new float3(1f, 0f, 0f));
        }

        [Test]
        public void PS05_全種類の球は単位法線と全頂点を含む境界を持つ()
        {
            for (SE.MeshType shape = SE.MeshType.CubeSphere; shape <= SE.MeshType.UVSphere; shape++)
            {
                Mesh mesh = Build(-0.55f, shape);
                try
                {
                    Bounds bounds = mesh.bounds;
                    bounds.Expand(0.00002f);
                    foreach (Vector3 p in mesh.vertices)
                        Assert.That(bounds.Contains(p), Is.True, shape + " " + p);
                    foreach (Vector3 n in mesh.normals)
                        Assert.That(n.magnitude, Is.EqualTo(1f).Within(0.00003f), shape.ToString());
                }
                finally { Object.DestroyImmediate(mesh); }
            }
        }

        [Test]
        public void PS05_平面の高さと法線を保ち面ごとの色の設定を共有材質から分離する()
        {
            var gameObject = new GameObject("Spherical elevation test");
            try
            {
                var surface = gameObject.AddComponent<SE.ProceduralSurface>();
                surface.Resolution = 3;
                surface.Domain = Domain;
                surface.Type = SE.NoiseType.Simplex;
                surface.Dimensions = 3;
                surface.Displacement = 0.35f;
                surface.GenerateMesh();
                Vector3[] points = surface.Mesh.vertices, normals = surface.Mesh.normals;
                for (int i = 0; i < points.Length; i++)
                {
                    SE.Noise.Sample4 sample = SE.ProceduralSurface.Evaluate(
                        new float3(points[i].x, 0f, points[i].z), SE.Noise.Settings.Default,
                        Domain, 0.35f, SE.NoiseType.Simplex, 3);
                    Assert.That(points[i].y, Is.EqualTo(sample.v.x).Within(0.00002f));
                    AssertNear(normals[i], math.normalize(new float3(-sample.dx.x, 1f, -sample.dz.x)));
                }
                var properties = new MaterialPropertyBlock();
                gameObject.GetComponent<MeshRenderer>().GetPropertyBlock(properties);
                Assert.That(properties.GetFloat("_IsPlane"), Is.EqualTo(1f));
                surface.Shape = SE.MeshType.GeoIcosphere;
                surface.GenerateMesh();
                gameObject.GetComponent<MeshRenderer>().GetPropertyBlock(properties);
                Assert.That(properties.GetFloat("_IsPlane"), Is.EqualTo(0f));
            }
            finally { Object.DestroyImmediate(gameObject); }
        }
    }
}
