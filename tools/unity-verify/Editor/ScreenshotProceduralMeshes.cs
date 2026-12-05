using System;
using System.Collections.Generic;
using UnityEditor;
using UnityEngine;
using UnityEngine.UI;
using L01 = CSharpLearn.ProceduralMeshes.Lesson01;
using L02 = CSharpLearn.ProceduralMeshes.Lesson02;
using L03 = CSharpLearn.ProceduralMeshes.Lesson03;
using L04 = CSharpLearn.ProceduralMeshes.Lesson04;
using Object = UnityEngine.Object;

namespace UnityVerify
{
    internal static partial class ScreenshotProceduralMeshes
    {
        private const string Prefix = "procedural-meshes/";

        internal static IEnumerable<Screenshot> Plan()
        {
            yield return Shot("01-creating-a-mesh/triangle", () => Intro(true, false));
            yield return Shot("01-creating-a-mesh/quad-uv", () => Intro(false, false));
            yield return Shot("01-creating-a-mesh/normals-tangents", () => Intro(false, true));
            yield return Shot("02-square-grid/single-quad", () => Square(1));
            yield return Shot("02-square-grid/grid-resolution", () => Square(4));
            yield return new Screenshot(Prefix + "02-square-grid/vertex-streams", "InspectorWindow", 700, 540,
                VertexStreams);
            yield return Shot("03-modified-grid/independent-uv", () => Modified(false, 4, false));
            yield return Shot("03-modified-grid/shared-uv", () => Modified(true, 4, false));
            yield return Shot("03-modified-grid/ripple-low", () => Modified(true, 10, true));
            yield return Shot("03-modified-grid/ripple-smooth", () => Modified(true, 50, true));
            yield return Shot("04-triangle-grid/triangle-grid", () => Triangle(L04.ProceduralMesh.MeshType.SharedTriangleGrid));
            yield return Shot("04-triangle-grid/pointy-hexagons", () => Triangle(L04.ProceduralMesh.MeshType.PointyHexagonGrid));
            yield return Shot("04-triangle-grid/flat-hexagons", () => Triangle(L04.ProceduralMesh.MeshType.FlatHexagonGrid));
        }

        private static Screenshot Shot(string name, Action prepare) =>
            new Screenshot(Prefix + name, "GameView", 850, 560, prepare, play: true);

        private static void Intro(bool triangle, bool basis)
        {
            var mesh = L01.AdvancedSingleStreamProceduralMesh.CreateMesh();
            if (triangle) mesh.triangles = new[] { 0, 2, 1 };
            var target = new Vector3(0.5f, 0.5f, 0f);
            SetupCamera(basis ? new Vector3(1.6f, 1.15f, -2.4f) : new Vector3(0.5f, 0.5f, -3f), target, 0.88f);
            Display(mesh, "Intro", CheckerMaterial(), true);
            if (basis)
            {
                foreach (var vertex in mesh.vertices)
                {
                    Arrow(vertex, vertex + Vector3.back * 0.3f, new Color32(83, 200, 255, 255), "Normal -Z");
                    Arrow(vertex, vertex + Vector3.right * 0.24f, new Color32(255, 170, 69, 255), "Tangent +X");
                }
            }
            Caption(triangle ? "3 vertices referenced   |   triangle 0, 2, 1"
                : basis ? "Blue: normal -Z     Orange: tangent +X     tangent.w = -1"
                : "4 vertices   |   2 triangles   |   UV (0,0) to (1,1)");
        }

        private static void Square(int resolution)
        {
            var mesh = L02.ProceduralMesh.Build(resolution);
            SetupCamera(new Vector3(0.7f, 1.6f, -1.5f), Vector3.zero, 0.81f);
            Display(mesh, "Square" + resolution, CheckerMaterial(), true);
            Caption($"Resolution {resolution}   |   {mesh.vertexCount} vertices   |   {mesh.triangles.Length / 3} triangles");
        }

        private static void VertexStreams()
        {
            var mesh = L02.ProceduralMesh.Build(4, L02.ProceduralMesh.MeshType.SquareGrid, true);
            Persist(mesh, "MultiStream");
            Selection.activeObject = mesh;
        }

        private static void Modified(bool shared, int resolution, bool ripple)
        {
            var type = shared ? L03.ProceduralMesh.MeshType.SharedSquareGrid : L03.ProceduralMesh.MeshType.SquareGrid;
            var mesh = L03.ProceduralMesh.Build(resolution, type);
            SetupCamera(ripple ? new Vector3(0.9f, 0.85f, -1.4f) : new Vector3(0f, 2f, -0.01f), Vector3.zero, 0.8f);
            var material = ripple ? RippleMaterial("ProceduralMeshes/ModifiedGrid/Ripple URP", "ModifiedRipple") : CheckerMaterial();
            Display(mesh, "Modified" + shared + resolution, material, !ripple);
            Caption(ripple ? $"Shared grid   |   Resolution {resolution}   |   GPU ripple + analytical normals"
                : $"{(shared ? "Shared" : "Independent")} grid   |   {mesh.vertexCount} vertices   |   UV checker");
        }

        private static void Triangle(L04.ProceduralMesh.MeshType type)
        {
            var mesh = L04.ProceduralMesh.Build(4, type);
            SetupCamera(new Vector3(0f, 2f, -0.01f), Vector3.zero, 0.85f);
            Display(mesh, "Triangle" + type, CheckerMaterial(), true);
            Caption($"{type}   |   {mesh.vertexCount} vertices   |   {mesh.triangles.Length / 3} triangles");
        }

        private static void SetupCamera(Vector3 position, Vector3 target, float size)
        {
            RenderSettings.ambientLight = Color.white * 0.65f;
            ScreenshotScene.Light(new Vector3(45f, -35f, 0f));
            ScreenshotScene.Camera(position, target, size);
        }

        private static Material CheckerMaterial()
        {
            var material = ScreenshotScene.Material("Universal Render Pipeline/Lit", "PMChecker");
            material.SetColor("_BaseColor", Color.white);
            material.SetFloat("_Smoothness", 0.2f);
            material.SetTexture("_BaseMap", CheckerTexture());
            return material;
        }

        private static Texture2D CheckerTexture()
        {
            var path = ScreenshotScene.Generated + "/PMChecker.asset";
            var texture = AssetDatabase.LoadAssetAtPath<Texture2D>(path);
            if (texture) return texture;
            texture = new Texture2D(128, 128, TextureFormat.RGBA32, false);
            texture.name = "UV Checker";
            texture.filterMode = FilterMode.Point;
            texture.wrapMode = TextureWrapMode.Repeat;
            for (var y = 0; y < texture.height; y++)
            {
                for (var x = 0; x < texture.width; x++)
                {
                    bool alternate = ((x / 16 + y / 16) & 1) == 0;
                    var color = alternate ? new Color32(231, 221, 188, 255) : new Color32(57, 123, 153, 255);
                    if (x < 4) color = new Color32(247, 123, 85, 255);
                    if (y < 4) color = new Color32(105, 212, 140, 255);
                    texture.SetPixel(x, y, color);
                }
            }
            texture.Apply();
            AssetDatabase.CreateAsset(texture, path);
            return texture;
        }

        private static Material RippleMaterial(string shaderName, string assetName)
        {
            var material = ScreenshotScene.Material(shaderName, "PM" + assetName);
            material.SetTexture("_BaseMap", CheckerTexture());
            material.EnableKeyword("_RIPPLE");
            material.SetVector("_RippleOrigin", new Vector4(-1f, 0f, 1f, 0f));
            material.SetFloat("_RipplePeriod", 3f);
            material.SetFloat("_RippleSpeed", 0.1f);
            material.SetFloat("_RippleAmplitude", 0.1f);
            material.SetFloat("_RippleTime", 0.8f);
            return material;
        }

        private static void Display(Mesh mesh, string name, Material material, bool wire)
        {
            Persist(mesh, name);
            var item = new GameObject(name, typeof(MeshFilter), typeof(MeshRenderer));
            item.GetComponent<MeshFilter>().sharedMesh = mesh;
            item.GetComponent<MeshRenderer>().sharedMaterial = material;
            if (!wire) return;
            var vertices = mesh.vertices;
            var indices = mesh.triangles;
            var normals = mesh.normals;
            var edges = new HashSet<(int, int)>();
            for (var i = 0; i < indices.Length; i += 3)
            {
                for (var side = 0; side < 3; side++)
                {
                    int a = indices[i + side], b = indices[i + (side + 1) % 3];
                    var edge = (Math.Min(a, b), Math.Max(a, b));
                    if (!edges.Add(edge)) continue;
                    Line(vertices[a] + normals[a] * 0.003f, vertices[b] + normals[b] * 0.003f,
                        new Color32(19, 30, 43, 255), 0.007f, "Triangle Edge");
                }
            }
        }

        private static void Persist(Mesh mesh, string name)
        {
            var path = ScreenshotScene.Generated + "/PM" + name + ".asset";
            var existing = AssetDatabase.LoadAssetAtPath<Mesh>(path);
            if (existing) AssetDatabase.DeleteAsset(path);
            AssetDatabase.CreateAsset(mesh, path);
            AssetDatabase.SaveAssets();
        }

        private static void Arrow(Vector3 start, Vector3 end, Color color, string name)
        {
            Line(start, end, color, 0.012f, name);
            var direction = (end - start).normalized;
            var sideways = Vector3.Cross(direction, Vector3.up).normalized * 0.04f;
            if (sideways.sqrMagnitude < 0.0001f) sideways = Vector3.right * 0.04f;
            Line(end, end - direction * 0.07f + sideways, color, 0.012f, name);
            Line(end, end - direction * 0.07f - sideways, color, 0.012f, name);
        }

        private static void Line(Vector3 start, Vector3 end, Color color, float width, string name)
        {
            var line = new GameObject(name).AddComponent<LineRenderer>();
            line.positionCount = 2;
            line.SetPositions(new[] { start, end });
            line.widthMultiplier = width;
            var material = ScreenshotScene.Material("Universal Render Pipeline/Unlit", "PMLine" + ColorUtility.ToHtmlStringRGB(color));
            material.SetColor("_BaseColor", color);
            line.sharedMaterial = material;
            line.numCapVertices = 2;
        }

        private static void Caption(string value)
        {
            var canvas = new GameObject("Capture Caption", typeof(Canvas)).GetComponent<Canvas>();
            canvas.renderMode = RenderMode.ScreenSpaceOverlay;
            var item = new GameObject("Caption", typeof(RectTransform), typeof(Text));
            item.transform.SetParent(canvas.transform, false);
            var rect = item.GetComponent<RectTransform>();
            rect.anchorMin = new Vector2(0f, 1f);
            rect.anchorMax = Vector2.one;
            rect.pivot = new Vector2(0.5f, 1f);
            rect.anchoredPosition = new Vector2(0f, -14f);
            rect.sizeDelta = new Vector2(-30f, 35f);
            var text = item.GetComponent<Text>();
            text.font = Resources.GetBuiltinResource<Font>("LegacyRuntime.ttf");
            text.fontSize = 19;
            text.color = Color.white;
            text.alignment = TextAnchor.UpperCenter;
            text.text = value;
        }
    }
}
