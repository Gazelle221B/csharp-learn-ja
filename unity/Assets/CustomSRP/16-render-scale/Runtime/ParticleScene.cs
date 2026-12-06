using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;

namespace CSharpLearn.CustomSRP.RenderScale
{
    // 粒の位置と寿命を固定し、開き直しても同じ条件で見比べます。
    public static class ParticleScene
    {
        public static void Build(Transform parent, int presentation, List<Material> materials, List<Texture2D> textures)
        {
            Texture2D disc = MakeTexture(false);
            Texture2D atlas = MakeTexture(true);
            Texture2D vectors = MakeDistortion();
            textures.Add(disc);
            textures.Add(atlas);
            textures.Add(vectors);
            for (int side = 0; side < 2; side++)
            {
                float x = side == 0 ? -2.3f : 2.3f;
                var material = new Material(Shader.Find("Custom SRP/16 Particles/Unlit")) { name = "Particle comparison " + side };
                materials.Add(material);
                material.enableInstancing = false;
                material.SetTexture("_BaseMap", presentation == 1 ? atlas : disc);
                material.SetColor("_BaseColor", new Color(0.75f, 0.92f, 1f, 0.85f));
                material.EnableKeyword("_VERTEX_COLORS");
                material.SetFloat("_VertexColors", 1);
                if (presentation == 0 || presentation == 2 && side == 1)
                {
                    material.EnableKeyword("_SOFT_PARTICLES");
                    material.SetFloat("_SoftParticles", 1);
                    material.SetFloat("_SoftParticlesRange", 1.5f);
                }
                if (presentation == 0)
                {
                    material.EnableKeyword("_NEAR_FADE");
                    material.SetFloat("_NearFade", 1);
                }
                if (presentation == 1 && side == 1)
                {
                    material.EnableKeyword("_FLIPBOOK_BLENDING");
                    material.SetFloat("_FlipbookBlending", 1);
                }
                if (presentation == 3 && side == 1)
                {
                    material.EnableKeyword("_DISTORTION");
                    material.SetFloat("_Distortion", 1);
                    material.SetTexture("_DistortionMap", vectors);
                    material.SetFloat("_DistortionStrength", 0.16f);
                    material.SetFloat("_DistortionBlend", 1);
                }
                MakeParticles(parent, x, presentation, side, material);
            }
        }

        static void MakeParticles(Transform parent, float x, int presentation, int side, Material material)
        {
            var owner = new GameObject(side == 0 ? "Original particles" : "Blended particles");
            owner.transform.SetParent(parent, false);
            var system = owner.AddComponent<ParticleSystem>();
            var main = system.main;
            main.playOnAwake = false;
            main.loop = false;
            main.startSpeed = 0;
            main.startLifetime = 20;
            main.maxParticles = 80;
            main.simulationSpace = ParticleSystemSimulationSpace.Local;
            var emission = system.emission;
            emission.enabled = false;
            var shape = system.shape;
            shape.enabled = false;
            var renderer = system.GetComponent<ParticleSystemRenderer>();
            renderer.sharedMaterial = material;
            renderer.sortMode = ParticleSystemSortMode.Distance;
            renderer.maxParticleSize = 1;
            renderer.shadowCastingMode = ShadowCastingMode.Off;
            renderer.receiveShadows = false;
            var streams = new List<ParticleSystemVertexStream> {
                ParticleSystemVertexStream.Position, ParticleSystemVertexStream.Color, ParticleSystemVertexStream.UV
            };
            if (material.IsKeywordEnabled("_FLIPBOOK_BLENDING"))
            {
                streams.Add(ParticleSystemVertexStream.UV2);
                streams.Add(ParticleSystemVertexStream.AnimBlend);
            }
            renderer.SetActiveVertexStreams(streams);
            if (presentation == 1)
            {
                var sheet = system.textureSheetAnimation;
                sheet.enabled = true;
                sheet.numTilesX = 2;
                sheet.numTilesY = 2;
                sheet.frameOverTime = new ParticleSystem.MinMaxCurve(0.375f);
            }
            int count = presentation == 1 ? 9 : 42;
            var particles = new ParticleSystem.Particle[count];
            for (int i = 0; i < count; i++)
            {
                float column = i % 6;
                float row = i / 6;
                float y = 0.3f + row * 0.49f;
                float dx = Mathf.Sin(i * 2.7f) * 0.38f + (column - 2.5f) * 0.38f;
                if (presentation == 1)
                {
                    dx = (i % 3 - 1) * 1.15f;
                    y = 0.7f + (i / 3) * 1.05f;
                }
                particles[i] = new ParticleSystem.Particle {
                    position = new Vector3(x + dx, y, 0.7f + Mathf.Sin(i * 1.7f) * 0.6f),
                    startColor = presentation == 0 ? Color.Lerp(new Color(0.2f, 0.8f, 1f, 0.75f), new Color(1f, 0.55f, 0.2f, 0.7f), (i % 7) / 6f) : Color.white,
                    startSize = presentation == 1 ? 1.2f : 1.5f,
                    startLifetime = 20, remainingLifetime = 13,
                    rotation = presentation == 1 ? 0 : i * 37
                };
            }
            system.Stop(true, ParticleSystemStopBehavior.StopEmittingAndClear);
            system.SetParticles(particles, particles.Length);
            system.Pause();
        }

        static Texture2D MakeTexture(bool atlas)
        {
            int size = atlas ? 128 : 64;
            var texture = new Texture2D(size, size, TextureFormat.RGBA32, false, true) {
                name = atlas ? "Four-frame cloud atlas" : "Soft particle disc", wrapMode = TextureWrapMode.Clamp
            };
            int tile = atlas ? size / 2 : size;
            for (int y = 0; y < size; y++)
                for (int x = 0; x < size; x++)
                {
                    float u = (x % tile + 0.5f) / tile * 2 - 1;
                    float v = (y % tile + 0.5f) / tile * 2 - 1;
                    float radius = Mathf.Sqrt(u * u + v * v);
                    float alpha = Mathf.SmoothStep(0, 1, Mathf.Clamp01((1 - radius) * 1.8f));
                    int frame = x / tile + 2 * (y / tile);
                    float shade = atlas ? 0.65f + 0.35f * Mathf.Sin(u * 5 + v * 4 + frame * 2) : 1;
                    Color tint = atlas ? (frame % 2 == 0 ? new Color(0.2f, 0.65f, 1f) : new Color(1f, 0.4f, 0.15f)) : Color.white;
                    texture.SetPixel(x, y, new Color(tint.r * shade, tint.g * shade, tint.b * shade, alpha));
                }
            texture.Apply();
            return texture;
        }

        static Texture2D MakeDistortion()
        {
            var texture = new Texture2D(64, 64, TextureFormat.RGBA32, false, true) { name = "Radial distortion vectors", wrapMode = TextureWrapMode.Clamp };
            for (int y = 0; y < 64; y++)
                for (int x = 0; x < 64; x++)
                {
                    float u = (x + 0.5f) / 32f - 1;
                    float v = (y + 0.5f) / 32f - 1;
                    float strength = Mathf.Clamp01(1 - u * u - v * v);
                    float r = 0.5f + u * strength * 0.5f;
                    float g = 0.5f + v * strength * 0.5f;
                    // 法線画像の赤または透明度を読む方式の両方で同じ向きにします。
                    texture.SetPixel(x, y, new Color(r, g, 1, 1));
                }
            texture.Apply();
            return texture;
        }
    }
}
