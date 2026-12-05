using System;
using System.Collections;
using NUnit.Framework;
using Unity.Mathematics;
using UnityEngine;
using UnityEngine.TestTools;
using SE = CSharpLearnJa.PseudorandomSurfaces.SurfaceElevation;
using PN = CSharpLearnJa.PseudorandomNoise.SimplexNoise;
using Object = UnityEngine.Object;

namespace UnityVerify
{
    public class ノイズで面を持ち上げるテスト
    {
        static SE.SpaceTRS Identity => new SE.SpaceTRS { scale = new float3(1f) };

        [Test]
        public void PS01_共有格子の頂点数と三角形数が解像度に合う()
        {
            Mesh mesh = SE.ProceduralSurface.Build(7, SE.Noise.Settings.Default, Identity);
            try
            {
                Assert.That(mesh.vertexCount, Is.EqualTo(64));
                Assert.That(mesh.triangles.Length, Is.EqualTo(294));
                Vector3[] vertices = mesh.vertices;
                int[] triangles = mesh.triangles;
                for (int i = 0; i < triangles.Length; i += 3)
                {
                    Vector3 a = vertices[triangles[i]], b = vertices[triangles[i + 1]], c = vertices[triangles[i + 2]];
                    Assert.That(Vector3.Cross(b - a, c - a).y, Is.GreaterThan(0f));
                }
            }
            finally { Object.DestroyImmediate(mesh); }
        }

        [Test]
        public void PS01_頂点の高さは前シリーズのパーリンノイズと振幅の積になる()
        {
            SE.Noise.Settings settings = SE.Noise.Settings.Default;
            settings.seed = 7;
            settings.frequency = 3;
            settings.octaves = 3;
            settings.persistence = 0.4f;
            var domain = new SE.SpaceTRS
            {
                translation = new float3(0.17f, -0.23f, 0.31f),
                rotation = new float3(19f, 27f, -11f), scale = new float3(1.3f, 0.7f, 1.9f)
            };
            Mesh mesh = SE.ProceduralSurface.Build(8, settings, domain, -0.4f);
            try
            {
                PN.Noise.Settings previousSettings = PN.Noise.Settings.Default;
                previousSettings.seed = settings.seed;
                previousSettings.frequency = settings.frequency;
                previousSettings.octaves = settings.octaves;
                previousSettings.lacunarity = settings.lacunarity;
                previousSettings.persistence = settings.persistence;
                float3x4 matrix = domain.Matrix;
                foreach (Vector3 vertex in mesh.vertices)
                {
                    float3 point = matrix.c0 * vertex.x + matrix.c2 * vertex.z + matrix.c3;
                    float expected = -0.4f * PN.Noise.GetFractalNoise<PN.Noise.Lattice2D<PN.Noise.LatticeNormal, PN.Noise.Perlin>>(
                        new float4x3(point.x, point.y, point.z), previousSettings).x;
                    Assert.That(vertex.y, Is.EqualTo(expected).Within(0.000006f));
                }
            }
            finally { Object.DestroyImmediate(mesh); }
        }

        [Test]
        public void PS01_図解の三点の高さが固定値になる()
        {
            SE.Noise.Settings settings = SE.Noise.Settings.Default;
            settings.frequency = 1;
            Assert.That(SE.ProceduralSurface.Evaluate(new float3(-0.5f, 0f, 0f), settings, Identity, 0.4f),
                Is.EqualTo(-0.1289412f).Within(0.000002f));
            Assert.That(SE.ProceduralSurface.Evaluate(new float3(0f), settings, Identity, 0.4f), Is.EqualTo(0f));
            Assert.That(SE.ProceduralSurface.Evaluate(new float3(0.5f, 0f, 0f), settings, Identity, 0.4f),
                Is.EqualTo(-0.0835188f).Within(0.000002f));
        }

        [Test]
        public void PS01_負の振幅でも境界はすべての持ち上げた頂点を含む()
        {
            Mesh mesh = SE.ProceduralSurface.Build(17, SE.Noise.Settings.Default, Identity, -0.8f);
            try
            {
                Bounds bounds = mesh.bounds;
                bounds.Expand(0.00001f);
                foreach (Vector3 vertex in mesh.vertices)
                    Assert.That(bounds.Contains(vertex), Is.True, vertex.ToString());
                Assert.That(mesh.GetSubMesh(0).bounds, Is.EqualTo(mesh.bounds));
            }
            finally { Object.DestroyImmediate(mesh); }
        }

        [UnityTest]
        public IEnumerator PS01_コンポーネントの再生成で新しいメッシュへ交換する()
        {
            var target = new GameObject("PS01 surface");
            try
            {
                SE.ProceduralSurface surface = target.AddComponent<SE.ProceduralSurface>();
                surface.Resolution = 4;
                surface.GenerateMesh();
                Mesh previous = surface.Mesh;
                Assert.That(previous.vertexCount, Is.EqualTo(25));
                surface.Resolution = 7;
                surface.GenerateMesh();
                Assert.That(surface.Mesh.vertexCount, Is.EqualTo(64));
                Assert.That(target.GetComponent<MeshFilter>().sharedMesh, Is.SameAs(surface.Mesh));
                yield return null;
                Assert.That(previous == null, Is.True);
            }
            finally { Object.DestroyImmediate(target); }
        }

        [Test]
        public void PS01_解像度零をメッシュの確保前に断る()
        {
            Assert.Throws<ArgumentOutOfRangeException>(() => SE.ProceduralSurface.Build(0, SE.Noise.Settings.Default, Identity));
        }
    }
}
