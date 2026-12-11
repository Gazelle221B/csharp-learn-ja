using System;
using UnityEditor;
using UnityEngine;
using R19 = CSharpLearn.Rendering.GPUInstancing;
using R20 = CSharpLearn.Rendering.Parallax;
using Object = UnityEngine.Object;

namespace UnityVerify
{
    // Rendering series, lessons 19 (GPU instancing) and 20 (parallax).
    // Neither lesson needs baked lighting: each shot builds the lesson's own scene component in play mode.
    // Comparisons put several copies of the scene far apart and give each copy's camera one panel of the screen.
    internal static partial class ScreenshotRendering
    {
        private static readonly Color32 Backdrop = new Color32(26, 36, 51, 255);

        // Clears the whole screen first, so the strips between panels and behind the captions stay dark.
        private static void BackdropCamera()
        {
            var backdrop = new GameObject("Backdrop camera", typeof(Camera)).GetComponent<Camera>();
            backdrop.depth = -100f;
            backdrop.cullingMask = 0;
            backdrop.clearFlags = CameraClearFlags.SolidColor;
            backdrop.backgroundColor = Backdrop;
        }

        private static Rect Panel(int index, int count) =>
            new Rect(index / (float)count + 0.004f, 0.1f, 1f / count - 0.008f, 0.64f);

        // ---- Lesson 19 ----------------------------------------------------------------

        // Builds a lesson 19 scene at position; settings are applied before Awake builds the spheres.
        private static R19.Rendering19Scene InstancingScene(Vector3 position, Action<R19.Rendering19Scene> configure)
        {
            var root = new GameObject("Rendering 19");
            root.SetActive(false);
            root.transform.position = position;
            var scene = root.AddComponent<R19.Rendering19Scene>();
            configure?.Invoke(scene);
            root.SetActive(true);
            return scene;
        }

        private static void InstancingGameplay()
        {
            var scene = InstancingScene(Vector3.zero, null);
            scene.ViewCamera.depth = 0f;
            Caption("GPU INSTANCING  |  1000 SPHERES, ONE MESH, ONE MATERIAL",
                "per-sphere colors from a MaterialPropertyBlock, drawn together by GPU instancing");
            Footer("Rendering19Scene: random positions inside a radius-8 ball, soft shadows on the floor.");
        }

        private static void RenderMeshInstancedShot()
        {
            BackdropCamera();
            var panels = new (string title, string detail, R19.DrawMode mode)[]
            {
                ("GameObjects", "1000 sphere objects, each with a Renderer", R19.DrawMode.GameObjects),
                ("Graphics.RenderMeshInstanced", "no sphere objects: 1000 matrices + colors", R19.DrawMode.RenderMeshInstanced),
            };
            for (int i = 0; i < panels.Length; i++)
            {
                var mode = panels[i].mode;
                var scene = InstancingScene(new Vector3(i * 200f, 0f, 0f), s => s.drawMode = mode);
                scene.ViewCamera.rect = Panel(i, panels.Length);
                if (i > 0) scene.MainLight.enabled = false;
                ScreenLabel(new Vector2((i + 0.5f) / panels.Length, 0.79f), panels[i].title, 17);
                ScreenLabel(new Vector2((i + 0.5f) / panels.Length, 0.14f), panels[i].detail, 15);
            }
            Caption("RENDERMESHINSTANCED  |  THE SAME PICTURE WITHOUT GAMEOBJECTS",
                "the script passes the mesh, the material and one matrix per sphere; shadows are drawn per instance too");
            Footer("Up to 511 instances per call (two matrices each); Rendering19Scene splits larger arrays into several calls.");
        }

        private static void InstancingLodCrossFade()
        {
            BackdropCamera();
            var panels = new (string title, string detail, bool lod)[]
            {
                ("Without LOD Group", "every sphere is drawn, however small", false),
                ("LOD Group per sphere", "small spheres dither away (unity_LODFade per instance)", true),
            };
            for (int i = 0; i < panels.Length; i++)
            {
                bool lod = panels[i].lod;
                var scene = InstancingScene(new Vector3(i * 200f, 0f, 0f), s => s.lodGroups = lod);
                scene.ViewCamera.rect = Panel(i, panels.Length);
                if (i > 0) scene.MainLight.enabled = false;
                ScreenLabel(new Vector2((i + 0.5f) / panels.Length, 0.79f), panels[i].title, 17);
                ScreenLabel(new Vector2((i + 0.5f) / panels.Length, 0.14f), panels[i].detail, 15);
            }
            Caption("LOD CROSS-FADE  |  EACH INSTANCE FADES BY ITS OWN AMOUNT",
                $"one LOD level, culled below {R19.Rendering19Scene.LodCullHeight:P0} of the screen height, Fade Transition Width {R19.Rendering19Scene.LodFadeWidth}");
            Footer("The fade amount is read from the per-instance table, so instanced spheres still fade one by one.");
        }

        private static void InstancingShaderGui()
        {
            var material = R19.Rendering19Scene.NewMaterial(Shader.Find(R19.Rendering19Scene.ShaderName), "GPU Instancing", Color.white);
            material.enableInstancing = true;
            Selection.activeObject = material;
        }

        // ---- Lesson 20 ----------------------------------------------------------------

        private static R20.Rendering20Scene ParallaxScene(Vector3 position, Action<R20.Rendering20Scene> configure)
        {
            var root = new GameObject("Rendering 20");
            root.SetActive(false);
            root.transform.position = position;
            var scene = root.AddComponent<R20.Rendering20Scene>();
            configure?.Invoke(scene);
            root.SetActive(true);
            return scene;
        }

        private static void ParallaxPanels(string caption, string detail, string footer,
            params (string title, string note, Action<R20.Rendering20Scene> configure)[] panels)
        {
            BackdropCamera();
            for (int i = 0; i < panels.Length; i++)
            {
                var scene = ParallaxScene(new Vector3(i * 100f, 0f, 0f), panels[i].configure);
                scene.ViewCamera.rect = Panel(i, panels.Length);
                if (i > 0) scene.MainLight.enabled = false;
                ScreenLabel(new Vector2((i + 0.5f) / panels.Length, 0.79f), panels[i].title, 17);
                ScreenLabel(new Vector2((i + 0.5f) / panels.Length, 0.14f), panels[i].note, 15);
            }
            Caption(caption, detail);
            Footer(footer);
        }

        private static void ParallaxOffset()
        {
            ParallaxPanels("PARALLAX  |  SHIFTING THE UV MAKES A FLAT QUAD LOOK DEEP",
                "the same quad, albedo, normal map and height map, seen from 30 degrees above",
                "Only the place where the textures are read moves. The quad itself stays flat.",
                ("Normal map only", "strength 0", s => { s.strength = 0f; s.cameraPitch = 30f; }),
                ("Offset", "strength 0.05, bias 0.42", s => { s.strength = 0.05f; s.cameraPitch = 30f; }),
                ("Interpolate", "strength 0.05, 10 steps, bias 0", s =>
                {
                    s.strength = 0.05f;
                    s.cameraPitch = 30f;
                    s.method = R20.ParallaxMethod.Interpolate;
                    s.bias = 0f;
                }));
        }

        private static void ParallaxSteps()
        {
            Action<R20.Rendering20Scene> Grazing(R20.ParallaxMethod method) => s =>
            {
                s.strength = 0.1f;
                s.cameraPitch = 18f;
                s.method = method;
                s.bias = 0f;
                s.steps = 6;
                s.detail = false;
            };
            ParallaxPanels("RAYMARCHING  |  WHAT HAPPENS BETWEEN THE STEPS",
                "strength 0.1, only 6 steps, seen from 18 degrees above (steep slopes show the steps)",
                "Raymarch stops at the first step under the surface; Interpolate and Search refine the last step.",
                ("Raymarch", "visible layers", Grazing(R20.ParallaxMethod.Raymarch)),
                ("Interpolate", "straight line between the last two steps", Grazing(R20.ParallaxMethod.Interpolate)),
                ("Search", "3 halving steps after the march", Grazing(R20.ParallaxMethod.Search)));
        }

        private static void ParallaxUrpLit()
        {
            ParallaxPanels("URP LIT  |  THE SAME OFFSET, BUILT INTO URP",
                "both use strength 0.05: URP Lit Height Map (Scale) and our Offset with bias 0.42",
                "URP Lit only has the one-step offset (ParallaxOffset1Step); raymarching is our own addition.",
                ("Our shader, Offset", "_ParallaxMap, _ParallaxStrength", s =>
                {
                    s.strength = 0.05f;
                    s.cameraPitch = 30f;
                    s.detail = false;
                }),
                ("URP Lit", "_ParallaxMap, _Parallax", s =>
                {
                    s.strength = 0.05f;
                    s.cameraPitch = 30f;
                    s.useUrpLit = true;
                }));
        }

        private static void ParallaxShaderGui()
        {
            var material = R20.Rendering20Scene.NewMaterial(Shader.Find(R20.Rendering20Scene.ShaderName), "Parallax");
            int size = R20.Rendering20Scene.TextureSize;
            material.SetTexture("_MainTex", R20.Rendering20Scene.CreateTileAlbedo(size));
            var heights = R20.Rendering20Scene.CreateHeightTexture(size, R20.Rendering20Scene.TileHeight, "Rendering 20 Heights", true);
            R20.ParallaxKeywords.SetTexture(material, "_NormalMap",
                R20.Rendering20Scene.CreateNormalMapFromHeights(heights, R20.Rendering20Scene.NormalStrength, "Rendering 20 Normals"));
            R20.ParallaxKeywords.SetTexture(material, "_ParallaxMap", heights);
            material.SetFloat(R20.Rendering20Scene.ParallaxStrengthId, 0.05f);
            R20.ParallaxKeywords.SetParallaxMethod(material, R20.ParallaxMethod.Interpolate);
            Selection.activeObject = material;
        }
    }
}
