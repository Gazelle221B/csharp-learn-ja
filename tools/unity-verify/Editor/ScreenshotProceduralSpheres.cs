using System;
using System.Collections.Generic;
using UnityEditor;
using UnityEngine;
using L05 = CSharpLearn.ProceduralMeshes.Lesson05;
using L06 = CSharpLearn.ProceduralMeshes.Lesson06;
using L07 = CSharpLearn.ProceduralMeshes.Lesson07;
using L08 = CSharpLearn.ProceduralMeshes.Lesson08;
using Object = UnityEngine.Object;

namespace UnityVerify
{
    internal static partial class ScreenshotProceduralMeshes
    {
        internal static IEnumerable<Screenshot> PlanSpheres()
        {
            yield return Shot("05-uv-sphere/low-resolution", UVLowResolution);
            yield return Shot("05-uv-sphere/uv-checker", () => UVSurface(false));
            yield return Shot("05-uv-sphere/pole-basis", UVPoleBasis);
            yield return Shot("05-uv-sphere/cube-map", () => UVSurface(true));
            yield return Shot("06-cube-sphere/normalized-projection", () => CubeProjection(true));
            yield return Shot("06-cube-sphere/equalized-projection", () => CubeProjection(false));
            yield return Shot("06-cube-sphere/quad-basis", CubeBasis);
            yield return Shot("07-seamless-cube-sphere/shared-topology", SharedTopology);
            yield return Shot("07-seamless-cube-sphere/position-surface", SharedSurface);
            yield return Shot("07-seamless-cube-sphere/triangle-order", () => SharedOrder(false));
            yield return Shot("07-seamless-cube-sphere/optimized-triangle-order", () => SharedOrder(true));
            yield return Shot("08-octasphere/octahedron", Octahedron);
            yield return Shot("08-octasphere/uv-checker", OctaSurface);
            yield return Shot("08-octasphere/seam-poles", OctaBasis);
        }

        private static void SphereCamera(bool pole = false)
        {
            SetupCamera(pole ? new Vector3(1.4f, 2.5f, -3f) : new Vector3(2.5f, 1.5f, -4f),
                Vector3.zero, 1.45f);
        }

        private static void UVLowResolution()
        {
            var mesh = L05.ProceduralMesh.Build(1);
            SphereCamera();
            Display(mesh, "UVLow", CheckerMaterial(), true);
            VertexMarkers(mesh, false);
            Caption($"Resolution 1   |   {mesh.vertexCount} vertices   |   {mesh.triangles.Length / 3} triangles");
        }

        private static void UVSurface(bool cubeMap)
        {
            var mesh = L05.ProceduralMesh.Build(8);
            SphereCamera(true);
            Display(mesh, cubeMap ? "UVCubeMap" : "UVChecker", cubeMap ? SphereCubeMaterial(false) : CheckerMaterial(), true);
            Caption(cubeMap ? "Cube map   |   direction chooses a face   |   same mesh and camera"
                : "Latitude / longitude UV   |   checker cells narrow toward the poles");
        }

        private static void UVPoleBasis()
        {
            var mesh = L05.ProceduralMesh.Build(2);
            SphereCamera(true);
            Display(mesh, "UVPoleBasis", CheckerMaterial(), true);
            BasisArrows(mesh, true);
            Caption("Poles   |   blue: normal   |   orange: half-column tangents");
        }

        private static void CubeProjection(bool normalized)
        {
            var type = normalized ? L06.ProceduralMesh.MeshType.NormalizedCubeSphere : L06.ProceduralMesh.MeshType.CubeSphere;
            var mesh = L06.ProceduralMesh.Build(4, type);
            SphereCamera();
            Display(mesh, "Cube" + type, CheckerMaterial(), true);
            Caption(normalized ? "Normalized cube   |   Resolution 4   |   compare quad sizes"
                : "Equalized cube   |   Resolution 4   |   compare quad sizes");
        }

        private static void CubeBasis()
        {
            var mesh = L06.ProceduralMesh.Build(2);
            SphereCamera();
            Display(mesh, "CubeBasis", CheckerMaterial(), true);
            BasisArrows(mesh, false);
            Caption("Independent quads   |   blue: quad normal   |   orange: U tangent");
        }

        private static void SharedTopology()
        {
            var mesh = L07.ProceduralMesh.Build(2);
            SphereCamera();
            SphereDisplay(mesh, "SharedTopology", SphereCubeMaterial(true), true);
            VertexMarkers(mesh, false);
            Caption($"Resolution 2   |   {mesh.vertexCount} shared vertices   |   {mesh.triangles.Length / 3} triangles");
        }

        private static void SharedSurface()
        {
            var mesh = L07.ProceduralMesh.Build(8);
            SphereCamera();
            SphereDisplay(mesh, "SharedSurface", SphereCubeMaterial(true), false);
            Caption("Position-only stream   |   normal and cube-map direction from position");
        }

        private static void SharedOrder(bool optimized)
        {
            var optimization = optimized ? L07.ProceduralMesh.MeshOptimizationMode.ReorderIndices
                : L07.ProceduralMesh.MeshOptimizationMode.Nothing;
            var mesh = L07.ProceduralMesh.Build(3, optimization);
            SphereCamera();
            DrawOrder(mesh, optimized ? "SharedOptimizedOrder" : "SharedOrder");
            Caption(optimized ? "ReorderIndices   |   triangle order: blue to yellow   |   same geometry"
                : "Original indices   |   triangle order: blue to yellow   |   same geometry");
        }

        private static void Octahedron()
        {
            var mesh = L08.ProceduralMesh.Build(1);
            SphereCamera();
            Display(mesh, "Octahedron", CheckerMaterial(), true);
            VertexMarkers(mesh, false);
            Caption($"Resolution 1   |   {mesh.vertexCount} vertices   |   8 triangles   |   duplicated poles and seam");
        }

        private static void OctaSurface()
        {
            var mesh = L08.ProceduralMesh.Build(8);
            SphereCamera(true);
            Display(mesh, "OctaSurface", CheckerMaterial(), true);
            Caption("Resolution 8   |   four rhombuses   |   normalized onto the sphere");
        }

        private static void OctaBasis()
        {
            var mesh = L08.ProceduralMesh.Build(2);
            SphereCamera(true);
            Display(mesh, "OctaBasis", CheckerMaterial(), true);
            VertexMarkers(mesh, true);
            BasisArrows(mesh, true);
            Caption("Poles and UV seam   |   blue: normal   |   orange: tangent");
        }

        private static Material SphereCubeMaterial(bool positionOnly)
        {
            var shader = positionOnly ? "ProceduralMeshes/SeamlessCubeSphere/Position URP"
                : "ProceduralMeshes/UVSphere/Cube Map URP";
            var material = ScreenshotScene.Material(shader, positionOnly ? "PMPositionCube" : "PMUVCube");
            material.SetTexture(positionOnly ? "_CubeMap" : "_BaseMap", SphereCubeTexture());
            if (positionOnly)
            {
                material.SetColor("_BaseColor", Color.white);
                material.SetFloat("_UseCubeMap", 1f);
                material.EnableKeyword("_CUBE_MAP");
            }
            return material;
        }

        private static Cubemap SphereCubeTexture()
        {
            var path = ScreenshotScene.Generated + "/PMSphereCube.asset";
            var texture = AssetDatabase.LoadAssetAtPath<Cubemap>(path);
            if (texture) return texture;
            texture = new Cubemap(64, TextureFormat.RGBA32, false)
            {
                name = "Direction Checker Cube Map",
                filterMode = FilterMode.Point,
                wrapMode = TextureWrapMode.Clamp
            };
            for (var face = 0; face < 6; face++)
            {
                for (var y = 0; y < 64; y++)
                {
                    for (var x = 0; x < 64; x++)
                    {
                        bool alternate = ((x / 8 + y / 8) & 1) == 0;
                        var color = alternate ? new Color32(231, 221, 188, 255) : new Color32(57, 123, 153, 255);
                        if (x < 2 || y < 2) color = new Color32(247, 123, 85, 255);
                        texture.SetPixel((CubemapFace)face, x, y, color);
                    }
                }
            }
            texture.Apply();
            AssetDatabase.CreateAsset(texture, path);
            return texture;
        }

        private static void SphereDisplay(Mesh mesh, string name, Material material, bool wire)
        {
            Persist(mesh, name);
            var item = new GameObject(name, typeof(MeshFilter), typeof(MeshRenderer));
            item.GetComponent<MeshFilter>().sharedMesh = mesh;
            item.GetComponent<MeshRenderer>().sharedMaterial = material;
            if (wire) SphereWire(mesh);
        }

        private static void SphereWire(Mesh mesh)
        {
            var vertices = mesh.vertices;
            var indices = mesh.triangles;
            var edges = new HashSet<(int, int)>();
            for (var i = 0; i < indices.Length; i += 3)
            {
                for (var side = 0; side < 3; side++)
                {
                    int a = indices[i + side], b = indices[i + (side + 1) % 3];
                    if (!edges.Add((Math.Min(a, b), Math.Max(a, b)))) continue;
                    Line(vertices[a] * 1.004f, vertices[b] * 1.004f,
                        new Color32(19, 30, 43, 255), 0.007f, "Shared Triangle Edge");
                }
            }
        }

        private static void VertexMarkers(Mesh mesh, bool seamOnly)
        {
            var material = ScreenshotScene.Material("Universal Render Pipeline/Unlit", "PMSphereVertex");
            material.SetColor("_BaseColor", new Color32(112, 228, 246, 255));
            var unique = new HashSet<Vector3>();
            foreach (var vertex in mesh.vertices)
            {
                if (seamOnly && Mathf.Abs(vertex.x) > 0.001f) continue;
                if (!unique.Add(vertex)) continue;
                var point = GameObject.CreatePrimitive(PrimitiveType.Sphere);
                point.name = "Vertex Position";
                point.transform.position = vertex * 1.01f;
                point.transform.localScale = Vector3.one * 0.045f;
                Object.DestroyImmediate(point.GetComponent<Collider>());
                point.GetComponent<MeshRenderer>().sharedMaterial = material;
            }
        }

        private static void BasisArrows(Mesh mesh, bool polesOnly)
        {
            var positions = mesh.vertices;
            var normals = mesh.normals;
            var tangents = mesh.tangents;
            var cameraDirection = Camera.main.transform.position.normalized;
            for (var i = 0; i < positions.Length; i++)
            {
                if (polesOnly && Mathf.Abs(positions[i].y) < 0.999f) continue;
                if (!polesOnly && (i % 4 != 0 || Vector3.Dot(positions[i], cameraDirection) < 0.25f)) continue;
                var start = positions[i] * 1.01f;
                Arrow(start, start + normals[i] * 0.24f, new Color32(83, 200, 255, 255), "Normal");
                Arrow(start, start + (Vector3)tangents[i] * 0.24f, new Color32(255, 170, 69, 255), "Tangent");
            }
        }

        private static void DrawOrder(Mesh mesh, string name)
        {
            var indices = mesh.triangles;
            const int bandCount = 12;
            var materials = new Material[bandCount];
            mesh.subMeshCount = bandCount;
            int triangleCount = indices.Length / 3;
            for (var band = 0; band < bandCount; band++)
            {
                int first = triangleCount * band / bandCount;
                int end = triangleCount * (band + 1) / bandCount;
                var bandIndices = new int[(end - first) * 3];
                Array.Copy(indices, first * 3, bandIndices, 0, bandIndices.Length);
                mesh.SetTriangles(bandIndices, band, false);
                var color = Color.Lerp(new Color32(47, 121, 218, 255), new Color32(255, 215, 82, 255),
                    (float)band / (bandCount - 1));
                var material = ScreenshotScene.Material("Universal Render Pipeline/Unlit", "PMTriangleOrder" + band);
                material.SetColor("_BaseColor", color);
                materials[band] = material;
            }
            Persist(mesh, name);
            var item = new GameObject(name, typeof(MeshFilter), typeof(MeshRenderer));
            item.GetComponent<MeshFilter>().sharedMesh = mesh;
            item.GetComponent<MeshRenderer>().sharedMaterials = materials;
            SphereWire(mesh);
        }
    }
}
