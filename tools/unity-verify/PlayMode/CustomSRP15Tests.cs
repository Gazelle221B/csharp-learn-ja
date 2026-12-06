using System.Collections;
using System.Collections.Generic;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.TestTools;
using S = CSharpLearn.CustomSRP.Particles;

namespace UnityVerify
{
    public sealed class CustomSRP15Tests : CustomSRPRenderingFixture
    {
        protected override RenderPipelineAsset CreatePipeline() => ScriptableObject.CreateInstance<S.CustomRenderPipelineAsset>();
        protected override string ShaderName => "Custom SRP/15 Particles/Unlit";

        Mesh ParticleMesh(MeshRenderer renderer)
        {
            var mesh = Track(Object.Instantiate(renderer.GetComponent<MeshFilter>().sharedMesh));
            renderer.GetComponent<MeshFilter>().sharedMesh = mesh;
            return mesh;
        }

        Material Particle(Color color)
        {
            Material material = Material(color);
            Transparent(material);
            return material;
        }

        [UnityTest]
        public IEnumerator CustomSRP15_粒の頂点色を白い材質へ掛ける()
        {
            Material particle = Particle(Color.white);
            particle.EnableKeyword("_VERTEX_COLORS");
            var renderer = Quad(Color.white, material: particle);
            Mesh mesh = ParticleMesh(renderer);
            var green = new Color(0.1f, 0.7f, 0.2f);
            mesh.colors = new[] { green, green, green, green };
            yield return Frames();
            AssertColor(Pixel(), green);
        }

        [UnityTest]
        public IEnumerator CustomSRP15_二枚の絵を四分の一の割合で混ぜる()
        {
            Material particle = Particle(Color.white);
            particle.EnableKeyword("_FLIPBOOK_BLENDING");
            var atlas = Track(new Texture2D(2, 1, TextureFormat.RGBA32, false, true));
            atlas.filterMode = FilterMode.Point;
            atlas.SetPixels(new[] { Color.red, Color.blue });
            atlas.Apply();
            particle.SetTexture("_BaseMap", atlas);
            var quad = Quad(Color.white, material: particle);
            Mesh mesh = ParticleMesh(quad);
            mesh.SetUVs(0, new List<Vector4> {
                new(.25f, .5f, .75f, .5f), new(.25f, .5f, .75f, .5f),
                new(.25f, .5f, .75f, .5f), new(.25f, .5f, .75f, .5f)
            });
            mesh.SetUVs(1, new List<Vector2> {
                new(.25f, 0f), new(.25f, 0f), new(.25f, 0f), new(.25f, 0f)
            });
            yield return Frames();
            AssertColor(Pixel(), new Color(.75f, 0f, .25f));

            quad.enabled = false;
            var system = Track(new GameObject("Real flipbook particle")).AddComponent<ParticleSystem>();
            system.gameObject.layer = 30;
            system.Stop(true, ParticleSystemStopBehavior.StopEmittingAndClear);
            var main = system.main;
            main.playOnAwake = false;
            main.startLifetime = 10f;
            main.startSpeed = 0f;
            main.startSize = 3f;
            main.startColor = Color.white;
            main.simulationSpace = ParticleSystemSimulationSpace.World;
            var emission = system.emission;
            emission.enabled = false;
            var animation = system.textureSheetAnimation;
            animation.enabled = true;
            animation.numTilesX = 2;
            animation.numTilesY = 1;
            animation.frameOverTime = new ParticleSystem.MinMaxCurve(.125f);
            var renderer = system.GetComponent<ParticleSystemRenderer>();
            renderer.sharedMaterial = particle;
            renderer.SetActiveVertexStreams(new List<ParticleSystemVertexStream> {
                ParticleSystemVertexStream.Position, ParticleSystemVertexStream.Color,
                ParticleSystemVertexStream.UV, ParticleSystemVertexStream.UV2,
                ParticleSystemVertexStream.AnimBlend
            });
            system.Emit(new ParticleSystem.EmitParams {
                position = Vector3.zero, velocity = Vector3.zero, startLifetime = 10f,
                startSize = 3f, startColor = Color.white, applyShapeToPosition = false
            }, 1);
            system.Pause(true);
            yield return Frames();
            AssertColor(Pixel(), new Color(.75f, 0f, .25f));
        }

        [UnityTest]
        public IEnumerator CustomSRP15_目から半メートルの粒は距離で半分に薄まる()
        {
            Material particle = Particle(Color.red);
            particle.EnableKeyword("_NEAR_FADE");
            particle.SetFloat("_NearFadeDistance", 0f);
            particle.SetFloat("_NearFadeRange", 1f);
            Quad(Color.white, -4.5f, particle);
            yield return Frames();
            AssertColor(Pixel(), new Color(.5f, 0f, 0f));
        }

        [UnityTest]
        public IEnumerator CustomSRP15_壁まで四分の一メートルの粒は深さで薄まる()
        {
            Quad(Color.red, material: Material(Color.red, "Custom SRP/15 Unlit"));
            Material particle = Particle(Color.blue);
            particle.EnableKeyword("_SOFT_PARTICLES");
            particle.SetFloat("_SoftParticlesDistance", 0f);
            particle.SetFloat("_SoftParticlesRange", 1f);
            Quad(Color.white, -.25f, particle);
            yield return Frames();
            AssertColor(Pixel(), new Color(.75f, 0f, .25f), .04f);
        }

        [UnityTest]
        public IEnumerator CustomSRP15_ゆがみは保存した不透明な絵の右側を読む()
        {
            Quad(Color.red, material: Material(Color.red, "Custom SRP/15 Unlit"));
            var right = Quad(Color.green, -.1f, Material(Color.green, "Custom SRP/15 Unlit"));
            right.transform.position += new Vector3(1.25f, 0f, 0f);
            right.transform.localScale = new Vector3(1.5f, 3f, 1f);
            Material particle = Particle(Color.blue);
            var normal = Track(new Texture2D(1, 1, TextureFormat.RGBA32, false, true));
            normal.SetPixel(0, 0, new Color(1f, .5f, 1f, 1f));
            normal.Apply();
            particle.SetTexture("_DistortionMap", normal);
            particle.SetFloat("_DistortionStrength", .25f);
            particle.SetFloat("_DistortionBlend", 1f);
            Quad(Color.white, -1f, particle);
            yield return Frames();
            AssertColor(Pixel(), Color.blue);
            particle.EnableKeyword("_DISTORTION");
            yield return Frames();
            AssertColor(Pixel(), Color.green);
        }

        [UnityTest]
        public IEnumerator CustomSRP15_深さの写しを使った後に元のURPで描ける()
        {
            Quad(Color.red, material: Material(Color.red, "Custom SRP/15 Unlit"));
            Material particle = Particle(Color.blue);
            particle.EnableKeyword("_SOFT_PARTICLES");
            particle.SetFloat("_SoftParticlesDistance", 0f);
            particle.SetFloat("_SoftParticlesRange", 1f);
            Quad(Color.white, -.5f, particle);
            yield return Frames();
            AssertColor(Pixel(), new Color(.5f, 0f, .5f), .04f);
            RestorePipeline();
            Quad(Color.green, -2f, Material(Color.green, "Universal Render Pipeline/Unlit"));
            yield return Frames();
            Assert.That(GraphicsSettings.currentRenderPipeline,
                Is.InstanceOf<UnityEngine.Rendering.Universal.UniversalRenderPipelineAsset>());
            AssertColor(Pixel(), Color.green);
        }
    }
}
