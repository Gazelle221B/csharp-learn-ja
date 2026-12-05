using System.Collections.Generic;
using UnityEngine;
using Unity.Mathematics;
using M = CSharpLearn.Prototypes.Maze2;

namespace UnityVerify
{
    internal static class ScreenshotMaze2
    {
        internal static IEnumerable<Screenshot> Plan()
        {
            yield return Shot("gameplay", 0);
            yield return Shot("maze-layout", 1);
            yield return Shot("scent-trail", 2);
            yield return Shot("caught-yellow", 3);
        }
        static Screenshot Shot(string name, int mode) => new Screenshot(
            "prototypes/04-maze-2/" + name, "GameView", 1000, 740, () =>
            {
                var game = new GameObject("Maze 2").AddComponent<M.Game>();
                game.AutomaticUpdate = false;
                game.Size = new int2(12, 12);
                game.Seed = 123;
            }, play: true, playFrames: 6, beforePlayFrame: frame =>
            {
                if (frame != 0) return;
                var game = Object.FindFirstObjectByType<M.Game>();
                game.StartNewGame();
                if (mode == 3)
                {
                    int player = game.Layout.WorldIndex(game.Player.position);
                    foreach (var agent in game.Agents) agent.StartNewGame(game.Layout, game.Layout.Length - 1);
                    game.Agents[2].StartNewGame(game.Layout, player);
                    game.Step(0f);
                    return;
                }
                if (mode == 0)
                {
                    int cell = 0;
                    int step = game.Layout.Size.x;
                    while (cell < game.Layout.Length - 3 * step)
                    {
                        if ((game.Layout[cell] & M.MazeFlags.N) != 0
                            && (game.Layout[cell + step] & M.MazeFlags.N) != 0
                            && (game.Layout[cell + 2 * step] & M.MazeFlags.N) != 0) break;
                        cell++;
                    }
                    game.TeleportPlayer(cell, 0f);
                    game.Agents[0].StartNewGame(game.Layout, cell + 3 * step);
                    game.Agents[1].StartNewGame(game.Layout, game.Layout.Length - 1);
                    game.Agents[2].StartNewGame(game.Layout, game.Layout.Length - 2);
                }
                else
                {
                    game.Visualization.ShowCeiling = false;
                    game.Visualization.Visualize(game.Layout);
                    game.Eye.transform.SetParent(null, true);
                    game.Eye.transform.position = new Vector3(0, 34, -15);
                    game.Eye.transform.LookAt(Vector3.zero);
                    game.Eye.orthographic = true;
                    game.Eye.orthographicSize = 13.3f;
                    RenderSettings.ambientIntensity = 0.35f;
                    RenderSettings.ambientLight = new Color(0.18f, 0.22f, 0.27f);
                    var sun = ScreenshotScene.Light(new Vector3(60, -30, 0));
                    sun.intensity = 0.6f;
                    foreach (var lamp in Object.FindObjectsByType<Light>(FindObjectsSortMode.None))
                        if (lamp.type == LightType.Point) lamp.intensity = 0.25f;
                    if (mode == 2)
                    {
                        // 完成版の拡散結果を色へ変え、壁を越えない広がりを見せます。
                        for (int i = 0; i < 90; i++) game.Trail.Disperse(game.Layout, 0, 0.1f);
                        for (int i = 0; i < game.Layout.Length; i++)
                        {
                            float value = game.Trail.Current[i];
                            if (value < 0.0001f) continue;
                            var marker = GameObject.CreatePrimitive(PrimitiveType.Cube);
                            marker.name = "Scent " + value;
                            marker.transform.position = game.Layout.Position(i, 0.08f);
                            marker.transform.localScale = new Vector3(0.7f, 0.08f, 0.7f);
                            var material = new Material(Shader.Find("Universal Render Pipeline/Unlit"));
                            material.SetColor("_BaseColor", Color.Lerp(new Color(0.12f, 0.25f, 0.42f), Color.yellow, Mathf.Pow(value, 0.2f)));
                            marker.GetComponent<Renderer>().sharedMaterial = material;
                        }
                        game.Eye.orthographicSize = 10.2f;
                        game.Eye.transform.position = new Vector3(-6, 24, -13);
                        game.Eye.transform.LookAt(new Vector3(-6, 0, -6));
                        var source = new GameObject("Scent source", typeof(TMPro.TextMeshPro)).GetComponent<TMPro.TextMeshPro>();
                        source.text = "SOURCE = 1";
                        source.fontSize = 3.2f;
                        source.alignment = TMPro.TextAlignmentOptions.Center;
                        source.rectTransform.sizeDelta = new Vector2(7, 1);
                        source.transform.position = game.Layout.Position(0, 1.2f) + new Vector3(1f, 0f, -1f);
                        source.transform.rotation = game.Eye.transform.rotation;
                        source.color = new Color(1f, 0.86f, 0.2f);
                    }
                }
            });
    }
}
