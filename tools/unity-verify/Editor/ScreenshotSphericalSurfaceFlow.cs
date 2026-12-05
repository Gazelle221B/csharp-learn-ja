using System;
using System.Collections.Generic;
using Unity.Mathematics;
using UnityEditor;
using UnityEngine;
using F = CSharpLearnJa.PseudorandomSurfaces.SurfaceFlow;
using S = CSharpLearnJa.PseudorandomSurfaces.SphericalElevation;

namespace UnityVerify
{
    internal static class ScreenshotSphericalSurfaceFlow
    {
        const string SpherePath = "pseudorandom-surfaces/05-spherical-elevation/";
        const string FlowPath = "pseudorandom-surfaces/06-surface-flow/";
        static readonly Color Gold = new Color32(255, 192, 79, 255);
        static readonly Color Blue = new Color32(114, 215, 255, 255);
        static readonly Color FlowGuide = new Color32(116, 161, 255, 255);

        internal static IEnumerable<Screenshot> Plan()
        {
            yield return Shot(SpherePath + "radius-colors", () => Sphere("Radius", colors: true));
            yield return Shot(SpherePath + "radial-normals", () => Sphere("Radial", radialNormals: true));
            yield return Shot(SpherePath + "analytical-normals", () => Sphere("Analytical"));
            yield return Shot(SpherePath + "cube-tangents", () => Sphere("Tangents", tangents: true));
            yield return FlowShot("plane-sticking", false, false, 24, 86, 0.042f, contact: true);
            yield return FlowShot("plane-downhill", false, false, 62, 260, 0.034f);
            yield return FlowShot("plane-curl", false, true, 62, 260, 0.034f);
            yield return FlowShot("sphere-curl", true, true, 62, 450, 0.052f);
        }

        static Screenshot Shot(string path, Action prepare) =>
            new Screenshot(path, "GameView", 850, 650, prepare, play: true);

        static Screenshot FlowShot(string name, bool sphere, bool curl, int frames, int count, float size,
            bool contact = false) => new Screenshot(FlowPath + name, "GameView", 850, 650,
                () => Flow(sphere, curl, contact), play: true, playFrames: frames, beforePlayFrame: frame =>
                {
                    if (frame != 0) return;
                    var particles = UnityEngine.Object.FindFirstObjectByType<F.ProceduralSurface>().FlowSystem;
                    particles.Stop(false, ParticleSystemStopBehavior.StopEmittingAndClear);
                    // A sparse view keeps the slope and individual particles legible in print.
                    var main = particles.main;
                    main.maxParticles = count;
                    main.startSize = size;
                });

        static Camera Stage(bool sphere, bool top = false)
        {
            RenderSettings.ambientLight = Color.white * 0.42f;
            ScreenshotScene.Light(new Vector3(43f, -33f, 0f));
            return ScreenshotScene.Camera(
                top ? new Vector3(0.16f, 2f, -0.25f) : new Vector3(1.25f, 0.95f, -2.7f),
                Vector3.up * 0.035f, sphere ? 1.49f : top ? 0.82f : 0.72f);
        }

        static Material SurfaceMaterial(bool colorRadius)
        {
            var material = colorRadius
                ? ScreenshotScene.Material("CSharpLearn/PseudorandomSurfaces/SphericalElevation/Displacement", "PS05RadiusColor")
                : ScreenshotScene.Material("Universal Render Pipeline/Lit", "PSLaterSurface");
            if (colorRadius)
            {
                material.SetFloat("_IsPlane", 0f);
                material.SetFloat("_DisplacementScale", 4f);
            }
            else
            {
                material.SetColor("_BaseColor", new Color32(93, 173, 164, 255));
                material.SetFloat("_Smoothness", 0.14f);
            }
            return material;
        }

        static void Sphere(string name, bool colors = false, bool radialNormals = false, bool tangents = false)
        {
            Camera camera = Stage(true);
            var settings = S.Noise.Settings.Default;
            settings.frequency = 3;
            var mesh = S.ProceduralSurface.Build(24, settings, new S.SpaceTRS { scale = 1f },
                0.36f, S.NoiseType.Simplex, dimensions: 3,
                meshType: tangents ? S.MeshType.CubeSphere : S.MeshType.GeoIcosphere);
            var vertices = mesh.vertices;
            if (radialNormals) mesh.normals = Array.ConvertAll(vertices, point => point.normalized);
            var path = ScreenshotScene.Generated + "/PS05" + name + ".asset";
            if (AssetDatabase.LoadAssetAtPath<Mesh>(path)) AssetDatabase.DeleteAsset(path);
            AssetDatabase.CreateAsset(mesh, path);
            var item = new GameObject(name, typeof(MeshFilter), typeof(MeshRenderer));
            item.GetComponent<MeshFilter>().sharedMesh = mesh;
            item.GetComponent<MeshRenderer>().sharedMaterial = SurfaceMaterial(colors);

            if (!colors)
            {
                var normals = mesh.normals;
                var tangentVectors = mesh.tangents;
                var forward = camera.transform.position.normalized;
                var seen = new List<Vector3>();
                for (int i = 0; i < vertices.Length; i++)
                {
                    var point = vertices[i];
                    if (Vector3.Dot(point.normalized, forward) < 0.3f || seen.Exists(p => (p - point).sqrMagnitude < 0.13f))
                        continue;
                    seen.Add(point);
                    if (tangents)
                    {
                        var tangent = (Vector3)tangentVectors[i];
                        // Raise the guide slightly so it stays readable above the triangles.
                        Arrow(camera, point + normals[i] * 0.018f, tangent * 0.13f, Blue, 0.007f);
                    }
                    Arrow(camera, point, normals[i] * 0.17f, Gold, 0.007f);
                }
            }
            Caption(colors ? "Color = radius − 1" : tangents ? "Cube sphere: normals / tangents"
                : radialNormals ? "Same surface: radial normals" : "Same surface: analytical normals");
            AssetDatabase.SaveAssets();
        }

        static void Flow(bool sphere, bool curl, bool contact = false)
        {
            Camera camera = Stage(sphere, top: !sphere && !contact);
            var settings = F.Noise.Settings.Default;
            settings.frequency = 3;
            var item = new GameObject("Flow Surface");
            var surface = item.AddComponent<F.ProceduralSurface>();
            surface.Resolution = 48;
            surface.NoiseSettings = settings;
            surface.Displacement = sphere ? 0.29f : 0.25f;
            surface.Type = F.NoiseType.Simplex;
            surface.Dimensions = sphere ? 3 : 2;
            surface.Shape = sphere ? F.MeshType.GeoIcosphere : F.MeshType.SharedSquareGrid;
            surface.Flow = curl ? F.FlowMode.Curl : F.FlowMode.Downhill;
            item.GetComponent<MeshRenderer>().sharedMaterial = SurfaceMaterial(false);
            var particles = item.GetComponent<ParticleSystem>();
            particles.useAutoRandomSeed = false;
            particles.randomSeed = 42;

            if (!sphere)
            {
                var xs = contact ? new[] { -0.35f, -0.11f, 0.14f, 0.36f } : new[] { -0.36f, -0.18f, 0f, 0.18f, 0.36f };
                var zs = contact ? new[] { -0.37f, 0.23f } : xs;
                foreach (float x in xs)
                foreach (float z in zs)
                {
                    var p = new float4x3(x, 0f, z);
                    var sample = F.ProceduralSurface.Evaluate(new float3(x, 0f, z), settings, surface.Domain,
                        surface.Displacement, surface.Type, surface.Dimensions);
                    var result = F.FlowJob<F.Noise.Simplex2D<F.Noise.Simplex>>.ApplyNoise(p, sample, true, curl);
                    if (contact)
                    {
                        var start = new Vector3(x, sample.v.x, z);
                        Arrow(camera, start, Vector3.up * (result.Positions.c1.x - start.y), Blue, 0.006f);
                        continue;
                    }
                    var velocity = new Vector3(result.Velocities.c0.x, 0f, result.Velocities.c2.x);
                    if (velocity.sqrMagnitude > 0.025f)
                        Arrow(camera, new Vector3(x, result.Positions.c1.x + 0.038f, z),
                            Vector3.ClampMagnitude(velocity * 0.16f, 0.14f), FlowGuide, 0.006f);
                }
            }
            Caption(sphere ? "Sphere curl: particles follow the surface"
                : contact ? "The particle centers sit above the sampled height"
                : curl ? "Curl: velocity along a contour" : "Downhill: velocity toward the valleys");
            AssetDatabase.SaveAssets();
        }

        static void Arrow(Camera camera, Vector3 start, Vector3 vector, Color color, float width)
        {
            var end = start + vector;
            var back = -vector.normalized * Mathf.Min(vector.magnitude * 0.4f, 0.03f);
            var side = Vector3.Cross(vector, camera.transform.forward).normalized * back.magnitude * 0.48f;
            var line = new GameObject("Direction Guide").AddComponent<LineRenderer>();
            line.positionCount = 5;
            line.SetPositions(new[] { start, end, end + back + side, end, end + back - side });
            line.widthMultiplier = width;
            var material = ScreenshotScene.Material("Universal Render Pipeline/Unlit", "PSGuide" + ColorUtility.ToHtmlStringRGB(color));
            material.SetColor("_BaseColor", color);
            line.sharedMaterial = material;
        }

        static void Caption(string caption)
        {
            var canvas = new GameObject("Capture Caption").AddComponent<Canvas>();
            canvas.renderMode = RenderMode.ScreenSpaceOverlay;
            var label = new GameObject("Caption", typeof(RectTransform), typeof(UnityEngine.UI.Text));
            label.transform.SetParent(canvas.transform, false);
            var rect = label.GetComponent<RectTransform>();
            rect.anchorMin = new Vector2(0f, 1f);
            rect.anchorMax = Vector2.one;
            rect.pivot = new Vector2(0.5f, 1f);
            rect.anchoredPosition = new Vector2(0f, -14f);
            rect.sizeDelta = new Vector2(-24f, 40f);
            var text = label.GetComponent<UnityEngine.UI.Text>();
            text.text = caption;
            text.font = Resources.GetBuiltinResource<Font>("LegacyRuntime.ttf");
            text.fontSize = 18;
            text.alignment = TextAnchor.UpperCenter;
            text.color = Color.white;
        }
    }
}
