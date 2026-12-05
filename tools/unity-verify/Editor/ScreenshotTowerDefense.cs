using System;
using System.Collections.Generic;
using TMPro;
using UnityEngine;
using B = CSharpLearn.TowerDefense.TheBoard;
using E = CSharpLearn.TowerDefense.Enemies;
using T = CSharpLearn.TowerDefense.Towers;
using Object = UnityEngine.Object;

namespace UnityVerify
{
    internal static class ScreenshotTowerDefense
    {
        internal static IEnumerable<Screenshot> Plan()
        {
            yield return BoardShot("gameplay", 0);
            yield return BoardShot("paths", 1);
            yield return BoardShot("walls", 2);
            yield return BoardShot("destinations", 3);
            yield return EnemyShot("gameplay", 0);
            yield return EnemyShot("spawn-points", 1);
            yield return EnemyShot("turns", 2);
            yield return EnemyShot("varied-enemies", 3);
            yield return TowerShot("gameplay", 0);
            yield return TowerShot("targeting", 1);
            yield return TowerShot("range", 2);
            yield return TowerShot("damage", 3);
        }

        static Screenshot Shot<TGame>(string path, Action<TGame> arrange) where TGame : MonoBehaviour =>
            new Screenshot("tower-defense/" + path, "GameView", 1040, 840,
                () => new GameObject(typeof(TGame).Namespace).AddComponent<TGame>(),
                play: true, playFrames: 5, beforePlayFrame: frame =>
                {
                    if (frame == 0) arrange(Object.FindAnyObjectByType<TGame>());
                });

        static Screenshot BoardShot(string name, int mode) =>
            Shot<B.Game>("01-the-board/" + name, game =>
            {
                int size = mode == 0 ? 9 : 5;
                game.Configure(size, size);
                game.View.SelectedIndex = -1;
                var board = game.Board;
                board.ShowPaths = true;
                if (mode == 0)
                {
                    foreach (int wall in new[] { 11, 20, 29, 38, 42, 51, 60 })
                        Require(game.PerformPrimary(wall), "Wall was rejected.");
                    game.View.SelectedIndex = 47;
                }
                if (mode == 2)
                {
                    Require(game.PerformPrimary(1), "First wall should fit.");
                    Require(!game.PerformPrimary(5), "Second wall should leave tile 0 trapped.");
                    game.View.SelectedIndex = 5;
                }
                if (mode == 3)
                    Require(game.PerformAlternative(24), "Second destination should fit.");
                game.View.Refresh();
                CameraView(game.Camera, Vector3.zero, size * 0.57f, overhead: mode != 0);
            });

        static Screenshot EnemyShot(string name, int mode) =>
            Shot<E.Game>("02-enemies/" + name, game =>
            {
                game.AutomaticUpdate = false;
                game.SpawnSpeed = 0f;
                int size = mode == 0 ? 9 : 5;
                game.Configure(size, size);
                game.View.SelectedIndex = -1;
                game.Board.ShowPaths = true;
                if (mode == 0)
                {
                    foreach (int wall in new[] { 11, 20, 29, 38, 42, 51, 60 })
                        Require(game.PerformPrimary(wall), "Wall was rejected.");
                    for (int i = 0; i < 10; i++)
                    {
                        game.SpawnEnemy();
                        game.Tick(0.7f);
                    }
                }
                else if (mode == 1)
                {
                    Require(game.PerformAlternative(24), "Second spawn point should fit.");
                    foreach (int index in new[] { 0, 24 })
                    {
                        E.Enemy enemy = game.SpawnEnemy();
                        enemy.Initialize(0.9f, 1f, 0f);
                        enemy.SpawnOn(game.Board[index]);
                    }
                }
                else if (mode == 2)
                {
                    Require(game.PerformPrimary(1), "Corner wall should fit.");
                    E.Enemy enemy = game.SpawnEnemy();
                    enemy.Initialize(1f, 1f, 0f);
                    enemy.SpawnOn(game.Board[0]);
                    game.Tick(0.5f + Mathf.PI * 0.125f);
                    Require(enemy.CurrentTile.Index == 5 && enemy.Turning != E.DirectionChange.None,
                        "The enemy should be halfway through the first corner.");
                    E.Enemy following = game.SpawnEnemy();
                    following.Initialize(0.65f, 1f, 0f);
                    following.SpawnOn(game.Board[0]);
                    following.GameUpdate(0.18f);
                }
                else
                {
                    E.Enemy narrow = game.SpawnEnemy();
                    E.Enemy wide = game.SpawnEnemy();
                    narrow.Initialize(0.5f, 0.8f, -0.2f);
                    wide.Initialize(1f, 1.2f, 0.2f);
                    narrow.SpawnOn(game.Board[0]);
                    wide.SpawnOn(game.Board[0]);
                    game.Tick(0.65f);
                }
                game.View.Refresh();
                if (mode >= 2)
                    CameraView(game.Camera, new Vector3(-1.55f, 0f, -1.42f), 1.35f, overhead: mode == 2);
                else
                    CameraView(game.Camera, Vector3.zero, size * 0.57f, overhead: mode == 1);
            });

        static Screenshot TowerShot(string name, int mode) =>
            Shot<T.Game>("03-towers/" + name, game =>
            {
                game.AutomaticUpdate = false;
                game.SpawnSpeed = 0f;
                int size = mode == 0 ? 9 : 5;
                game.Configure(size, size);
                game.View.SelectedIndex = -1;
                game.Board.ShowPaths = true;
                if (mode == 0)
                {
                    foreach (int wall in new[] { 11, 20, 29, 38, 42, 51, 60 })
                        Require(game.PerformPrimary(wall), "Wall was rejected.");
                    foreach (int tower in new[] { 2, 10, 31, 48 })
                        Require(game.PerformPrimary(tower, true), "Tower was rejected.");
                    for (int i = 0; i < 11; i++)
                    {
                        game.SpawnEnemy();
                        game.Tick(0.65f);
                    }
                    CameraView(game.Camera, Vector3.zero, size * 0.57f, overhead: false);
                    return;
                }
                int firstTower = mode == 2 ? 7 : 1;
                Require(game.PerformPrimary(firstTower, true), "Main tower should fit.");
                if (mode == 3)
                    Require(game.PerformPrimary(10, true), "Second tower should fit.");
                T.Tower main = game.View.GetTower(firstTower);
                T.Enemy enemy = game.SpawnEnemy();
                enemy.Initialize(1f, 1f, 0f);
                enemy.SpawnOn(game.Board[0]);
                if (mode == 2)
                {
                    // 塔の真横に敵の中心と当たり判定の端を並べます。
                    Vector3 origin = game.Board[firstTower].Position;
                    enemy.transform.position = origin + Vector3.left * 1.6f;
                    Physics.SyncTransforms();
                    main.GameUpdate(0f);
                    Require(main.Target == enemy.Target, "The target's edge should reach the range.");
                    CameraView(game.Camera, origin, 2.16f, overhead: true);
                    DrawCircle(new Vector3(origin.x, 0.15f, origin.z), main.TargetingRange, new Color(1f, 0.86f, 0.17f));
                    Vector3 target = enemy.Target.Position;
                    DrawCircle(new Vector3(target.x, 0.56f, target.z), 0.125f * enemy.Scale, Color.white);
                    Label(game.Camera, origin + new Vector3(0.5f, 0.2f, -1.8f), "RANGE 1.50");
                    Label(game.Camera, origin + new Vector3(-0.55f, 0.2f, 1.75f), "CENTER DISTANCE 1.60");
                }
                else if (mode == 3)
                {
                    T.Tower second = game.View.GetTower(10);
                    second.Configure(1.5f, 20f);
                    main.Configure(1.5f, 20f);
                    game.Tick(0.75f);
                    Require(main.Target && second.Target, "Both towers should be firing.");
                    CameraView(game.Camera, enemy.Target.Position, 2.0f, overhead: false);
                    Label(game.Camera, game.Camera.ViewportToWorldPoint(new Vector3(0.5f, 0.12f, 5f)),
                        FormattableString.Invariant($"HP 100 TO {enemy.Health:0}"));
                }
                else
                {
                    game.Tick(0.62f);
                    Require(main.Target == enemy.Target, "The first tower should be tracking.");
                    CameraView(game.Camera, new Vector3(-1.45f, 0f, -1.38f), 1.55f, overhead: false);
                }
            });

        static void CameraView(Camera camera, Vector3 center, float size, bool overhead)
        {
            camera.transform.position = center + (overhead ? Vector3.up * 15f : new Vector3(1.8f, 13f, -8f));
            camera.transform.rotation = overhead
                ? Quaternion.Euler(90f, 0f, 0f)
                : Quaternion.LookRotation(center - camera.transform.position);
            camera.orthographicSize = size;
        }

        static void DrawCircle(Vector3 center, float radius, Color color)
        {
            var line = new GameObject("Range guide").AddComponent<LineRenderer>();
            line.material = new Material(Shader.Find("Universal Render Pipeline/Unlit"));
            line.material.SetColor("_BaseColor", color);
            line.widthMultiplier = 0.028f;
            line.loop = true;
            line.positionCount = 96;
            for (int i = 0; i < line.positionCount; i++)
            {
                float angle = i * (2f * Mathf.PI / line.positionCount);
                line.SetPosition(i, center + new Vector3(Mathf.Sin(angle), 0f, Mathf.Cos(angle)) * radius);
            }
        }

        static void Label(Camera camera, Vector3 position, string value)
        {
            var text = new GameObject("Capture annotation", typeof(TextMeshPro)).GetComponent<TextMeshPro>();
            text.text = value;
            text.rectTransform.sizeDelta = new Vector2(6f, 0.7f);
            text.fontSize = 2.1f;
            text.alignment = TextAlignmentOptions.Center;
            text.color = Color.white;
            text.transform.SetPositionAndRotation(position, camera.transform.rotation);
        }

        static void Require(bool condition, string explanation)
        {
            if (!condition) throw new InvalidOperationException(explanation);
        }
    }
}
