using System;
using TMPro;
using Unity.Collections;
using Unity.Mathematics;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;
using Object = UnityEngine.Object;

namespace CSharpLearn.Prototypes.Serpensquares
{
    public sealed class GridVisualization : IDisposable
    {
        struct Instance
        {
            public float3 position, scale;
            public float2 direction;
            public float3 color;
        }
        public static readonly Color[] PlayerColors =
        { new Color(1f, 0.12f, 0.12f), new Color(0.1f, 1f, 0.2f),
          new Color(0.2f, 0.4f, 1f), new Color(1f, 0.85f, 0.05f) };
        readonly Game game;
        readonly Transform root;
        readonly Material instancesMaterial, boardMaterial;
        readonly Mesh cubeMesh;
        readonly TextMeshPro[] scores = new TextMeshPro[4];
        readonly TextMeshPro instructions, status;
        NativeList<Instance> instances = new NativeList<Instance>(1024, Allocator.Persistent);
        readonly VolumeProfile profile;
        ComputeBuffer buffer;

        public GridVisualization(Game game)
        {
            this.game = game;
            root = new GameObject("Serpensquares board and display").transform;
            root.SetParent(game.transform, false);
            var cube = GameObject.CreatePrimitive(PrimitiveType.Cube);
            cube.name = "Board";
            cube.transform.SetParent(root, false);
            cube.transform.localPosition = new Vector3(0, -1, 0);
            cube.transform.localScale = new Vector3(64, 1, 36);
            cubeMesh = cube.GetComponent<MeshFilter>().sharedMesh;
            Object.DestroyImmediate(cube.GetComponent<BoxCollider>());
            boardMaterial = new Material(Shader.Find("Universal Render Pipeline/Lit"));
            boardMaterial.SetColor("_BaseColor", new Color(0.025f, 0.045f, 0.075f));
            boardMaterial.SetFloat("_Smoothness", 0f);
            boardMaterial.SetFloat("_SpecularHighlights", 0f);
            cube.GetComponent<MeshRenderer>().sharedMaterial = boardMaterial;
            cube.GetComponent<MeshRenderer>().shadowCastingMode = ShadowCastingMode.Off;
            instancesMaterial = new Material(Resources.Load<Shader>("SerpensquaresInstances"));
            for (int i = 0; i < scores.Length; i++)
            {
                Vector3 position = i switch
                {
                    0 => new Vector3(0, 0, 20), 1 => new Vector3(35, 0, 0),
                    2 => new Vector3(0, 0, -20), _ => new Vector3(-35, 0, 0)
                };
                scores[i] = Text("Score " + (i + 1), position, new Vector2(9, 5), 32);
                scores[i].color = PlayerColors[i];
            }
            instructions = Text("Start instructions", Vector3.zero, new Vector2(54, 21), 25);
            instructions.text = "SERPENSQUARES\n1 - 4 PLAYERS\nGAMEPAD A / B / X / Y\nLEFT / RIGHT TO ROTATE\nSPACE / A TO PLACE";
            status = Text("Turn and result", new Vector3(0, 0, -25), new Vector2(65, 5), 18);
            var camera = Camera.main;
            if (!camera)
            {
                camera = new GameObject("Main Camera").AddComponent<Camera>();
                camera.transform.SetParent(root, false);
                camera.tag = "MainCamera";
                camera.transform.SetPositionAndRotation(new Vector3(0, 80, -12), Quaternion.Euler(81.5f, 0, 0));
                camera.orthographic = true;
                camera.orthographicSize = 29f;
                camera.farClipPlane = 200f;
            }
            camera.clearFlags = CameraClearFlags.SolidColor;
            camera.backgroundColor = new Color(0.012f, 0.018f, 0.03f);
            camera.allowHDR = true;
            camera.GetUniversalAdditionalCameraData().renderPostProcessing = true;
            var light = new GameObject("Directional Light").AddComponent<Light>();
            light.transform.SetParent(root, false);
            light.transform.rotation = Quaternion.Euler(50, -25, 0);
            light.type = LightType.Directional;
            light.intensity = 1f;
            light.shadows = LightShadows.Hard;
            var volume = new GameObject("Bloom and tone mapping").AddComponent<Volume>();
            volume.transform.SetParent(root, false);
            volume.isGlobal = true;
            profile = ScriptableObject.CreateInstance<VolumeProfile>();
            profile.Add<Bloom>(true).intensity.Override(0.35f);
            profile.Add<Tonemapping>(true).mode.Override(TonemappingMode.ACES);
            volume.sharedProfile = profile;
        }

        TextMeshPro Text(string name, Vector3 position, Vector2 size, float fontSize)
        {
            var text = new GameObject(name).AddComponent<TextMeshPro>();
            text.transform.SetParent(root, false);
            text.transform.localPosition = position;
            text.transform.localRotation = Quaternion.Euler(90f, 0f, 0f);
            text.rectTransform.sizeDelta = size;
            text.fontSize = fontSize;
            text.enableAutoSizing = true;
            text.fontSizeMin = 9;
            text.fontSizeMax = fontSize;
            text.alignment = TextAlignmentOptions.Center;
            return text;
        }

        void Add(float3 position, float3 scale, float2 direction, Color color)
        {
            Color linear = color.linear;
            instances.Add(new Instance
            {
                position = position, scale = scale, direction = direction,
                color = new float3(linear.r, linear.g, linear.b)
            });
        }

        public void Draw()
        {
            instances.Clear();
            Grid grid = game.Board;
            var current = game.IsPlaying ? game.GetPlayer(game.CurrentPlayerIndex).Position : default;
            for (int row = 0; row < grid.Rows; row++) for (int col = 0; col < grid.Columns; col++)
            {
                var p = new Grid.Position(row, col, 0);
                if (!grid.IsTileCreated(p)) continue;
                float2 center = grid.GetTileCenter(p);
                for (int i = 0; i < 4; i++)
                {
                    Grid.Connection c = grid.GetConnection(p, i);
                    Color bridgeColor = c.visited ? PlayerColors[c.owner] : Color.white;
                    float2 a = center + Grid.AnchorOffsets[c.a], b = center + Grid.AnchorOffsets[c.b];
                    float2 line = b - a;
                    float length = math.length(line);
                    float2 middle = (a + b) * 0.5f;
                    Add(new float3(middle.x, Grid.BridgeHeight(i), middle.y), new float3(0.5f, 0.1f, length), line / length, bridgeColor);
                    for (int end = 0; end < 2; end++)
                    {
                        int anchor = end == 0 ? c.a : c.b;
                        float2 point = center + Grid.AnchorOffsets[anchor];
                        Color color = c.visited ? PlayerColors[c.owner] : Color.gray;
                        if (game.IsPlaying && row == current.row && col == current.column && anchor == current.anchor)
                            color = PlayerColors[game.CurrentPlayerIndex] * 3f;
                        Add(new float3(point.x, 0, point.y), new float3(0.7f, 1f, 0.7f), new float2(0, 1), color);
                    }
                }
            }
            for (int i = 0; i < game.ActivePlayerCount; i++)
            {
                var walkers = game.GetPlayer(i).Path.Walkers;
                for (int j = 0; j < walkers.Length; j++)
                    Add(walkers[j].position, new float3(0.3f, 0.05f, 0.3f), walkers[j].direction, PlayerColors[i] * 4f);
            }
            if (instances.Length > 0)
            {
                if (buffer == null || buffer.count < instances.Length)
                {
                    buffer?.Release();
                    buffer = new ComputeBuffer(Mathf.NextPowerOfTwo(instances.Length), 44);
                    instancesMaterial.SetBuffer("_Instances", buffer);
                }
                buffer.SetData(instances.AsArray());
                var parameters = new RenderParams(instancesMaterial)
                {
                    worldBounds = new Bounds(Vector3.zero, new Vector3(80, 8, 60)),
                    shadowCastingMode = ShadowCastingMode.Off
                };
                Graphics.RenderMeshPrimitives(parameters, cubeMesh, 0, instances.Length);
            }
            foreach (TextMeshPro score in scores) score.gameObject.SetActive(false);
            for (int i = 0; i < game.ActivePlayerCount; i++)
            {
                int direction = i == 1 && game.ActivePlayerCount == 2 ? 2 : i;
                scores[direction].gameObject.SetActive(true);
                scores[direction].color = PlayerColors[i];
                scores[direction].text = game.GetPlayer(i).Score.ToString();
            }
            instructions.gameObject.SetActive(game.ActivePlayerCount == 0);
            status.text = game.IsPlaying ? "PLAYER " + (game.CurrentPlayerIndex + 1) + "  |  ROTATE THEN PLACE"
                : game.ActivePlayerCount > 0 ? "ALL PATHS STOPPED  |  1 - 4 / A B X Y TO RESTART" : string.Empty;
        }

        public void Dispose()
        {
            buffer?.Release();
            if (instances.IsCreated) instances.Dispose();
            Object.Destroy(instancesMaterial);
            Object.Destroy(boardMaterial);
            foreach (var setting in profile.components) Object.Destroy(setting);
            Object.Destroy(profile);
            if (root) Object.Destroy(root.gameObject);
        }
    }
}
