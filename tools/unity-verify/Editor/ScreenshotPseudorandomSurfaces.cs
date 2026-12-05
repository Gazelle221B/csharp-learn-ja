using System;
using System.Collections.Generic;
using UnityEditor;
using UnityEngine;
using UnityEngine.UI;
using E = CSharpLearnJa.PseudorandomSurfaces.SurfaceElevation;
using S = CSharpLearnJa.PseudorandomSurfaces.SimplexDerivatives;
using P = CSharpLearnJa.PseudorandomSurfaces.PerlinDerivatives;
using V = CSharpLearnJa.PseudorandomSurfaces.VoronoiDerivatives;

namespace UnityVerify
{
    internal static class ScreenshotPseudorandomSurfaces
    {
        private const string Prefix = "pseudorandom-surfaces/";

        internal static IEnumerable<Screenshot> Plan()
        {
            yield return Shot("01-surface-elevation/flat-grid", () => Elevation(0f, false, 1, true));
            yield return Shot("01-surface-elevation/elevated", () => Elevation(0.3f, false, 1, true));
            yield return Shot("01-surface-elevation/recalculated-normals", () => Elevation(0.3f, true, 1, false));
            yield return Shot("01-surface-elevation/fractal", () => Elevation(0.3f, true, 3, false));
            yield return Shot("02-simplex-derivatives/simplex-value", () => Simplex(S.NoiseType.SimplexValue, false, false));
            yield return Shot("02-simplex-derivatives/analytic-normals", () => Simplex(S.NoiseType.Simplex, false, true));
            yield return Shot("02-simplex-derivatives/rotated-domain", () => Simplex(S.NoiseType.Simplex, true, false));
            yield return Shot("02-simplex-derivatives/smooth-turbulence", () => Simplex(S.NoiseType.SimplexSmoothTurbulence, false, false));
            yield return Shot("03-perlin-derivatives/value", () => Perlin(P.NoiseType.PerlinValue, false));
            yield return Shot("03-perlin-derivatives/perlin", () => Perlin(P.NoiseType.Perlin, false));
            yield return Shot("03-perlin-derivatives/rotated-domain", () => Perlin(P.NoiseType.Perlin, true));
            yield return Shot("03-perlin-derivatives/turbulence", () => Perlin(P.NoiseType.PerlinSmoothTurbulence, false));
            yield return Shot("04-voronoi-derivatives/worley", () => Voronoi(V.NoiseType.VoronoiWorleyF1));
            yield return Shot("04-voronoi-derivatives/f2-minus-f1", () => Voronoi(V.NoiseType.VoronoiWorleyF2MinusF1));
            yield return Shot("04-voronoi-derivatives/chebyshev", () => Voronoi(V.NoiseType.VoronoiChebyshevF1));
            yield return Shot("04-voronoi-derivatives/smooth-worley", () => Voronoi(V.NoiseType.VoronoiWorleySmoothPoly));
        }

        private static Screenshot Shot(string name, Action prepare) =>
            new Screenshot(Prefix + name, "GameView", 850, 650, prepare, play: true);

        private static void Elevation(float displacement, bool recalculate, int octaves, bool wire)
        {
            var settings = E.Noise.Settings.Default;
            settings.frequency = 3;
            settings.octaves = octaves;
            var mesh = E.ProceduralSurface.Build(wire ? 12 : 48, settings,
                new E.SpaceTRS { scale = 1f }, displacement,
                recalculateNormals: recalculate, recalculateTangents: recalculate,
                meshType: octaves > 1 ? E.MeshType.Icosphere : E.MeshType.SharedSquareGrid);
            Display(mesh, "Elevation" + displacement + recalculate + octaves, wire, false,
                heightColors: displacement != 0f, wide: octaves > 1);
            Caption($"Height = noise x {displacement}   |   {octaves} octave(s)   |   {(octaves > 1 ? "flattened icosphere" : recalculate ? "normals recalculated" : "normals up")}");
        }

        private static void Simplex(S.NoiseType noise, bool rotated, bool normals)
        {
            var settings = S.Noise.Settings.Default;
            settings.frequency = 3;
            var domain = new S.SpaceTRS { scale = 1f, rotation = rotated ? new Vector3(20f, 35f, 15f) : Vector3.zero };
            var mesh = S.ProceduralSurface.Build(48, settings, domain, 0.3f, noise);
            Display(mesh, "Simplex" + noise + rotated, false, normals);
            Caption($"{noise}   |   analytical normals   |   domain {(rotated ? "rotated 20, 35, 15" : "identity")}");
        }

        private static void Perlin(P.NoiseType noise, bool rotated)
        {
            var settings = P.Noise.Settings.Default;
            settings.frequency = 4;
            var domain = new P.SpaceTRS { scale = 1f, rotation = rotated ? new Vector3(20f, 35f, 15f) : Vector3.zero };
            var mesh = P.ProceduralSurface.Build(48, settings, domain, 0.3f, noise);
            Display(mesh, "Perlin" + noise + rotated, false, false);
            Caption($"{noise}   |   value + slopes   |   frequency 4   |   domain {(rotated ? "rotated" : "identity")}");
        }

        private static void Voronoi(V.NoiseType noise)
        {
            var settings = V.Noise.Settings.Default;
            settings.frequency = 4;
            var mesh = V.ProceduralSurface.Build(48, settings, new V.SpaceTRS { scale = 1f }, 0.25f, noise);
            Display(mesh, noise.ToString(), false, false);
            Caption($"{noise.ToString().Replace("Voronoi", "")}   |   analytical distance slopes   |   frequency 4");
        }

        private static void Display(Mesh mesh, string name, bool wire, bool showNormals,
            bool heightColors = false, bool wide = false)
        {
            RenderSettings.ambientLight = Color.white * 0.4f;
            ScreenshotScene.Light(new Vector3(42f, -35f, 0f));
            ScreenshotScene.Camera(new Vector3(1.1f, 0.85f, -1.35f), new Vector3(0f, 0.04f, 0f), wide ? 1.15f : 0.73f);
            var path = ScreenshotScene.Generated + "/PS" + name + ".asset";
            if (AssetDatabase.LoadAssetAtPath<Mesh>(path)) AssetDatabase.DeleteAsset(path);
            AssetDatabase.CreateAsset(mesh, path);
            var item = new GameObject(name, typeof(MeshFilter), typeof(MeshRenderer));
            item.GetComponent<MeshFilter>().sharedMesh = mesh;
            var material = ScreenshotScene.Material(heightColors
                ? "CSharpLearn/PseudorandomSurfaces/SurfaceElevation/Displacement"
                : "Universal Render Pipeline/Lit", heightColors ? "PSHeight" : "PSSurface");
            if (heightColors) material.SetFloat("_DisplacementScale", 3.3f);
            else
            {
                material.SetColor("_BaseColor", new Color32(129, 204, 188, 255));
                material.SetFloat("_Smoothness", 0.18f);
            }
            item.GetComponent<MeshRenderer>().sharedMaterial = material;
            var vertices = mesh.vertices;
            if (wire)
            {
                var triangles = mesh.triangles;
                var edges = new HashSet<(int, int)>();
                for (var i = 0; i < triangles.Length; i += 3)
                {
                    for (var side = 0; side < 3; side++)
                    {
                        int a = triangles[i + side], b = triangles[i + (side + 1) % 3];
                        if (!edges.Add((Math.Min(a, b), Math.Max(a, b)))) continue;
                        Line(vertices[a] + Vector3.up * 0.002f, vertices[b] + Vector3.up * 0.002f,
                            new Color32(25, 47, 62, 255), 0.002f);
                    }
                }
            }
            if (showNormals)
            {
                var normals = mesh.normals;
                var row = Mathf.RoundToInt(Mathf.Sqrt(vertices.Length));
                for (var z = 4; z < row - 4; z += 8)
                {
                    for (var x = 4; x < row - 4; x += 8)
                    {
                        var index = z * row + x;
                        var start = vertices[index];
                        var end = start + normals[index] * 0.085f;
                        var color = new Color32(255, 186, 80, 255);
                        Line(start, end, color, 0.003f);
                        var side = Vector3.Cross(normals[index], Vector3.forward).normalized * 0.012f;
                        Line(end, end - normals[index] * 0.02f + side, color, 0.003f);
                        Line(end, end - normals[index] * 0.02f - side, color, 0.003f);
                    }
                }
            }
            AssetDatabase.SaveAssets();
        }

        private static void Line(Vector3 start, Vector3 end, Color color, float width)
        {
            var line = new GameObject("Surface Guide").AddComponent<LineRenderer>();
            line.positionCount = 2;
            line.SetPositions(new[] { start, end });
            line.widthMultiplier = width;
            var material = ScreenshotScene.Material("Universal Render Pipeline/Unlit", "PSLine" + ColorUtility.ToHtmlStringRGB(color));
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
            rect.sizeDelta = new Vector2(-30f, 45f);
            var text = item.GetComponent<Text>();
            text.font = Resources.GetBuiltinResource<Font>("LegacyRuntime.ttf");
            text.fontSize = 18;
            text.color = Color.white;
            text.alignment = TextAnchor.UpperCenter;
            text.text = value;
        }
    }
}
