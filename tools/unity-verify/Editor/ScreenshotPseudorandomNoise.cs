using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UI;
using H = CSharpLearnJa.PseudorandomNoise.Hashing;
using S = CSharpLearnJa.PseudorandomNoise.HashingSpace;
using V = CSharpLearnJa.PseudorandomNoise.ValueNoise;
using P = CSharpLearnJa.PseudorandomNoise.PerlinNoise;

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
