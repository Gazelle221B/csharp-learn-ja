using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UI;
using H = CSharpLearnJa.PseudorandomNoise.Hashing;
using S = CSharpLearnJa.PseudorandomNoise.HashingSpace;
using V = CSharpLearnJa.PseudorandomNoise.ValueNoise;
using P = CSharpLearnJa.PseudorandomNoise.PerlinNoise;
using N = CSharpLearnJa.PseudorandomNoise.NoiseVariants;
using C = CSharpLearnJa.PseudorandomNoise.VoronoiNoise;
using X = CSharpLearnJa.PseudorandomNoise.SimplexNoise;

namespace UnityVerify
{
    internal static class ScreenshotPseudorandomNoise
    {
        private const string Prefix = "pseudorandom-noise/";

        internal static IEnumerable<Screenshot> Plan()
        {
            yield return Shot("01-hashing/hashing", () => Hash(0, 0f));
            yield return Shot("01-hashing/seed-one", () => Hash(1, 0f));
            yield return Shot("01-hashing/displaced", () => Hash(0, 2f));
            yield return Shot("02-hashing-space/hashing-space", () => HashSpace(S.Shape.Plane));
            yield return Shot("02-hashing-space/sphere", () => HashSpace(S.Shape.Sphere));
            yield return Shot("02-hashing-space/torus", () => HashSpace(S.Shape.Torus));
            yield return Shot("03-value-noise/value-noise", () => Value(V.Shape.Plane, 2, 0f));
            yield return Shot("03-value-noise/one-dimensional", () => Value(V.Shape.Plane, 1, 0.2f));
            yield return Shot("03-value-noise/sphere", () => Value(V.Shape.Sphere, 3, 0.1f));
            yield return Shot("03-value-noise/torus", () => Value(V.Shape.Torus, 3, 0.06f));
            yield return Shot("04-perlin-noise/perlin-noise", () => Perlin(P.Shape.Plane, 2, 0f));
            yield return Shot("04-perlin-noise/one-dimensional", () => Perlin(P.Shape.Plane, 1, 0.2f));
            yield return Shot("04-perlin-noise/sphere", () => Perlin(P.Shape.Sphere, 3, 0.1f));
            yield return Shot("04-perlin-noise/torus", () => Perlin(P.Shape.Torus, 3, 0.06f));
            yield return Shot("05-noise-variants/one-octave", () => Variants(1, N.NoiseVisualization.NoiseType.Value));
            yield return Shot("05-noise-variants/three-octaves", () => Variants(3, N.NoiseVisualization.NoiseType.Value));
            yield return Shot("05-noise-variants/turbulence", () => Variants(3, N.NoiseVisualization.NoiseType.PerlinTurbulence));
            yield return Shot("05-noise-variants/tiling", () => Variants(3, N.NoiseVisualization.NoiseType.Value, true));
            yield return Shot("06-voronoi-noise/worley-f1", () => Voronoi(C.NoiseVisualization.NoiseType.VoronoiWorleyF1, "Worley F1"));
            yield return Shot("06-voronoi-noise/worley-f2", () => Voronoi(C.NoiseVisualization.NoiseType.VoronoiWorleyF2, "Worley F2"));
            yield return Shot("06-voronoi-noise/worley-edges", () => Voronoi(C.NoiseVisualization.NoiseType.VoronoiWorleyF2MinusF1, "Worley F2 - F1"));
            yield return Shot("06-voronoi-noise/chebyshev-edges", () => Voronoi(C.NoiseVisualization.NoiseType.VoronoiChebyshevF2MinusF1, "Chebyshev F2 - F1"));
            yield return Shot("07-simplex-noise/simplex-value", () => Simplex(X.NoiseVisualization.NoiseType.SimplexValue, "Simplex Value"));
            yield return Shot("07-simplex-noise/perlin-plane", () => Simplex(X.NoiseVisualization.NoiseType.Perlin, "Perlin"));
            yield return Shot("07-simplex-noise/simplex-plane", () => Simplex(X.NoiseVisualization.NoiseType.Simplex, "Simplex"));
            yield return Shot("07-simplex-noise/simplex-sphere", () => Simplex(X.NoiseVisualization.NoiseType.Simplex, "Simplex", true));
        }

        private static Screenshot Shot(string name, Action prepare) =>
            new Screenshot(Prefix + name, "GameView", 850, 650, prepare, play: true);

        private static void View(bool top, bool torus = false)
        {
            RenderSettings.ambientLight = Color.white * 0.7f;
            ScreenshotScene.Light(new Vector3(35f, -25f, 0f));
            ScreenshotScene.Camera(top ? new Vector3(0f, 2f, -0.001f)
                : torus ? new Vector3(0.9f, 1.1f, -1.4f) : new Vector3(1f, 0.8f, -1.5f),
                Vector3.zero, 0.7f);
        }

        private static Material Material(string shader, string name)
        {
            var material = ScreenshotScene.Material(shader, "PRN" + name);
            material.enableInstancing = true;
            return material;
        }

        private static void Hash(int seed, float offset)
        {
            View(offset == 0f);
            var item = new GameObject("Hash Visualization").AddComponent<H.HashVisualization>();
            item.Configure(ScreenshotScene.PrimitiveMesh(PrimitiveType.Cube),
                Material("PseudorandomNoise/Hashing/Hash GPU", "Hashing"), 32, seed, offset);
            Caption($"Small xxHash   |   seed {seed}   |   resolution 32   |   displacement {offset}");
        }

        private static void HashSpace(S.Shape shape)
        {
            View(shape == S.Shape.Plane, shape == S.Shape.Torus);
            var item = new GameObject("Hash Space Visualization").AddComponent<S.HashVisualization>();
            var domain = new S.SpaceTRS { scale = 8f };
            if (shape == S.Shape.Torus) domain.rotation = new Vector3(25f, 35f, 10f);
            item.Configure(ScreenshotScene.PrimitiveMesh(PrimitiveType.Cube),
                Material("PseudorandomNoise/Hashing Space", "HashingSpace"), 128, 0, shape, domain, 0.04f);
            Caption($"{shape}   |   3D coordinate hash   |   domain scale 8   |   four samples per job");
        }

        private static void Value(V.Shape shape, int dimensions, float offset)
        {
            View(shape == V.Shape.Plane && offset == 0f, shape == V.Shape.Torus);
            var item = new GameObject("Value Noise Visualization").AddComponent<V.NoiseVisualization>();
            item.Configure(ScreenshotScene.PrimitiveMesh(PrimitiveType.Cube),
                Material("PseudorandomNoise/Value Noise", "ValueNoise"), 128, shape, offset);
            item.ConfigureNoise(0, dimensions, new V.SpaceTRS { scale = 8f });
            Caption($"{dimensions}D Value noise   |   {shape}   |   scale 8   |   red < 0, gray > 0");
        }

        private static void Perlin(P.Shape shape, int dimensions, float offset)
        {
            View(shape == P.Shape.Plane && offset == 0f, shape == P.Shape.Torus);
            var item = new GameObject("Perlin Noise Visualization").AddComponent<P.NoiseVisualization>();
            item.Configure(ScreenshotScene.PrimitiveMesh(PrimitiveType.Cube),
                Material("PseudorandomNoise/Perlin Noise", "PerlinNoise"), 128, shape, offset);
            item.ConfigureNoise(0, dimensions, new P.SpaceTRS { scale = 8f });
            Caption($"{dimensions}D Perlin noise   |   {shape}   |   scale 8   |   red < 0, gray > 0");
        }

        private static void Variants(int octaves, N.NoiseVisualization.NoiseType type, bool tiled = false)
        {
            View(tiled);
            var item = new GameObject("Noise Variants").AddComponent<N.NoiseVisualization>();
            item.Configure(ScreenshotScene.PrimitiveMesh(PrimitiveType.Cube),
                Material("PseudorandomNoise/Noise Variants", "NoiseVariants"), 160, N.Shape.Plane, tiled ? 0f : 0.17f);
            var settings = N.Noise.Settings.Default;
            settings.octaves = octaves;
            item.ConfigureNoise(settings, 2, new N.SpaceTRS { scale = tiled ? 2f : 1f }, type, tiled);
            Caption(tiled ? "Tiled value noise   |   2 x 2 repetitions"
                : $"2D {type}   |   {octaves} octave(s)   |   frequency 4");
        }

        private static void Voronoi(C.NoiseVisualization.NoiseType type, string label)
        {
            View(true);
            var item = new GameObject("Voronoi Noise").AddComponent<C.NoiseVisualization>();
            item.Configure(ScreenshotScene.PrimitiveMesh(PrimitiveType.Cube),
                Material("PseudorandomNoise/Voronoi Noise", "VoronoiNoise"), 160, C.Shape.Plane, 0f);
            var settings = C.Noise.Settings.Default;
            settings.frequency = 6;
            item.ConfigureNoise(settings, 2, new C.SpaceTRS { scale = 1f }, type);
            Caption($"2D {label}   |   seed 0   |   frequency 6");
        }

        private static void Simplex(X.NoiseVisualization.NoiseType type, string label, bool sphere = false)
        {
            View(!sphere);
            var item = new GameObject("Simplex Noise").AddComponent<X.NoiseVisualization>();
            item.Configure(ScreenshotScene.PrimitiveMesh(PrimitiveType.Cube),
                Material("PseudorandomNoise/Simplex Noise", "SimplexNoise"), 160,
                sphere ? X.Shape.Sphere : X.Shape.Plane, sphere ? 0.1f : 0f);
            var settings = X.Noise.Settings.Default;
            settings.frequency = 8;
            item.ConfigureNoise(settings, sphere ? 3 : 2, new X.SpaceTRS { scale = 1f }, type);
            Caption($"{(sphere ? 3 : 2)}D {label}   |   seed 0   |   frequency 8");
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
            text.fontSize = 18;
            text.color = Color.white;
            text.alignment = TextAnchor.UpperCenter;
            text.text = value;
        }
    }
}
