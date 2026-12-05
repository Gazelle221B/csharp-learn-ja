using System;
using System.Collections.Generic;
using TMPro;
using UnityEngine;
using B = CSharpLearn.TowerDefense.Ballistics;
using S = CSharpLearn.TowerDefense.Scenarios;
using A = CSharpLearn.TowerDefense.Animation;
using Object = UnityEngine.Object;

namespace UnityVerify
{
    internal static class ScreenshotTowerDefenseMore
    {
        static readonly List<Object> captureAssets = new List<Object>();

        internal static IEnumerable<Screenshot> Plan()
        {
            yield return BallisticsShot("gameplay", 0);
            yield return BallisticsShot("trajectory", 1);
            yield return BallisticsShot("explosion", 2);
            yield return BallisticsShot("tower-types", 3);
            yield return ScenarioShot("gameplay", 0);
            yield return ScenarioShot("waves", 1);
            yield return ScenarioShot("victory", 2);
            yield return ScenarioShot("defeat", 3);
            yield return AnimationShot("gameplay", 0);
            yield return AnimationShot("spawning", 1);
            yield return AnimationShot("dying", 2);
            yield return AnimationShot("despawning", 3);
        }

        static Screenshot Shot<TGame>(string path, Action<TGame> arrange) where TGame : MonoBehaviour =>
            new Screenshot("tower-defense/" + path, "GameView", 1040, 840,
                () => new GameObject(typeof(TGame).Namespace).AddComponent<TGame>(),
                play: true, playFrames: 5, beforePlayFrame: frame =>
                {
                    if (frame == 0) arrange(Object.FindAnyObjectByType<TGame>());
                }, restoreWindow: () =>
                {
                    foreach (Object asset in captureAssets) if (asset) Object.DestroyImmediate(asset);
                    captureAssets.Clear();
                });

        static T Asset<T>() where T : ScriptableObject
        {
            T asset = ScriptableObject.CreateInstance<T>();
            captureAssets.Add(asset);
            return asset;
        }

        static Screenshot BallisticsShot(string name, int mode) =>
            Shot<B.Game>("04-ballistics/" + name, game =>
            {
                game.AutomaticUpdate = false;
                game.SpawnSpeed = 0f;
                game.Configure(mode == 0 ? 9 : 7, mode == 0 ? 9 : 5);
                game.View.SelectedIndex = -1;
                game.Board.ShowPaths = mode == 0;
                if (mode == 0)
                {
                    foreach (int wall in new[] { 11, 20, 29, 38, 42, 51, 60 })
                        Require(game.PerformPrimary(wall), "The gameplay wall must fit.");
                    game.SelectedTowerType = B.TowerType.Mortar;
                    foreach (int tower in new[] { 2, 31 })
                        Require(game.PerformPrimary(tower, true), "The gameplay mortar must fit.");
                    game.SelectedTowerType = B.TowerType.Laser;
                    Require(game.PerformPrimary(48, true), "The gameplay laser must fit.");
                    for (int i = 0; i < 10; i++)
                    {
                        game.SpawnEnemy();
                        for (int step = 0; step < 30; step++) game.Tick(0.02f);
                    }
                    CameraView(game.Camera, Vector3.zero, 5.2f);
                }
                else if (mode == 1)
                {
                    Vector3 launch = new Vector3(-2f, 1f, 0f), target = new Vector3(1f, 0f, 0f);
                    float speed = B.MortarTower.CalculateLaunchSpeed(3.5f, launch.y);
                    Require(B.MortarTower.TryGetLaunch(launch, target, speed, out Vector3 velocity, out float flight),
                        "The worked trajectory must be reachable.");
                    var points = new Vector3[65];
                    for (int i = 0; i < points.Length; i++)
                    {
                        float time = flight * i / (points.Length - 1);
                        points[i] = B.Shell.PositionAt(launch, velocity, time);
                    }
                    Line(points, new Color(1f, 0.84f, 0.16f), 0.035f);
                    B.Shell shell = B.Game.SpawnShell();
                    shell.Initialize(launch, target, velocity, 1.5f, 15f);
                    shell.GameUpdate(flight * 0.45f);
                    Circle(target + Vector3.up * 0.04f, 0.25f, Color.white);
                    CameraView(game.Camera, new Vector3(-0.5f, 1f, 0f), 3.3f,
                        offset: new Vector3(0f, 3f, -12f));
                    Caption(game.Camera, 0.87f, FormattableString.Invariant($"DISTANCE 3.00 / HEIGHT 1.00 / SPEED {speed:0.00}"));
                    float angle = Mathf.Atan2(velocity.y, new Vector2(velocity.x, velocity.z).magnitude) * Mathf.Rad2Deg;
                    Caption(game.Camera, 0.14f, FormattableString.Invariant($"ANGLE {angle:0.00} / FLIGHT {flight:0.000} s"));
                }
                else if (mode == 2)
                {
                    Vector3 impact = Vector3.zero;
                    B.Enemy inside = game.SpawnEnemy(), outside = game.SpawnEnemy();
                    inside.Initialize(1f, 1f, 0f);
                    outside.Initialize(1f, 1f, 0f);
                    inside.SpawnOn(game.Board[0]);
                    outside.SpawnOn(game.Board[0]);
                    inside.transform.position = Vector3.left * 1.60f;
                    outside.transform.position = Vector3.right * 1.65f;
                    Physics.SyncTransforms();
                    B.Explosion explosion = B.Game.SpawnExplosion();
                    explosion.Initialize(impact, 1.5f, 15f);
                    explosion.GameUpdate(0.25f);
                    Require(inside.Health < 100f && Mathf.Approximately(outside.Health, 100f),
                        "Only the enemy inside the blast boundary must take damage.");
                    Circle(impact + Vector3.up * 0.07f, 1.5f, new Color(1f, 0.7f, 0.16f));
                    Circle(inside.Target.Position + Vector3.up * 0.28f, 0.125f, Color.white);
                    Circle(outside.Target.Position + Vector3.up * 0.28f, 0.125f, Color.white);
                    CameraView(game.Camera, Vector3.zero, 2.8f, overhead: true);
                    Caption(game.Camera, 0.88f, "BLAST RADIUS 1.50 / DAMAGE 15");
                    Caption(game.Camera, 0.14f, FormattableString.Invariant($"LEFT HP {inside.Health:0} / RIGHT HP {outside.Health:0}"));
                }
                else
                {
                    game.SelectedTowerType = B.TowerType.Laser;
                    Require(game.PerformPrimary(9, true), "The comparison laser must fit.");
                    game.SelectedTowerType = B.TowerType.Mortar;
                    Require(game.PerformPrimary(11, true), "The comparison mortar must fit.");
                    B.Enemy enemy = game.SpawnEnemy();
                    enemy.Initialize(1f, 1f, 0f);
                    enemy.transform.position = new Vector3(-0.5f, 0f, 0f);
                    Physics.SyncTransforms();
                    game.View.GameUpdate(0.2f);
                    ((B.MortarTower)game.View.GetTower(11)).Launch(enemy.Target);
                    game.NonEnemies.GameUpdate(0.25f);
                    CameraView(game.Camera, new Vector3(0f, 0.3f, -0.6f), 2.5f);
                    Caption(game.Camera, 0.86f, "LASER / MORTAR");
                    Caption(game.Camera, 0.14f, "CONTINUOUS BEAM / INDEPENDENT SHELL");
                }
                game.View.Refresh();
            });

        static Screenshot ScenarioShot(string name, int mode) =>
            Shot<S.Game>("05-scenarios/" + name, game =>
            {
                game.AutomaticUpdate = false;
                game.Configure(mode >= 2 ? 5 : 9, mode >= 2 ? 5 : 9);
                var wave = Asset<S.EnemyWave>();
                wave.Configure(new S.EnemySpawnSequence(null, S.EnemyType.Small, mode >= 2 ? 1 : 4, 0.6f),
                    new S.EnemySpawnSequence(null, S.EnemyType.Medium, mode >= 2 ? 1 : 3, 0.8f),
                    new S.EnemySpawnSequence(null, S.EnemyType.Large, mode >= 2 ? 1 : 2, 1f));
                var scenario = Asset<S.GameScenario>();
                scenario.Configure(new[] { wave }, cycles: 1);
                game.ConfigureScenario(scenario);
                game.View.SelectedIndex = -1;
                game.Board.ShowPaths = true;
                if (mode < 2)
                {
                    foreach (int wall in new[] { 11, 20, 29, 38, 42, 51, 60 })
                        Require(game.PerformPrimary(wall), "The scenario wall must fit.");
                    if (mode == 0)
                    {
                        game.SelectedTowerType = S.TowerType.Mortar;
                        Require(game.PerformPrimary(31, true), "The scenario mortar must fit.");
                        game.SelectedTowerType = S.TowerType.Laser;
                        Require(game.PerformPrimary(48, true), "The scenario laser must fit.");
                    }
                    for (int step = 0; step < 260; step++) game.Tick(0.02f);
                    Require(game.Enemies.Count > 0, "The scenario must show live enemies.");
                    CameraView(game.Camera, Vector3.zero, 5.3f);
                    Caption(game.Camera, 0.88f, mode == 1 ? "4 SMALL / 3 MEDIUM / 2 LARGE" : "WAVES + TOWERS");
                    Caption(game.Camera, 0.12f, FormattableString.Invariant($"HEALTH {game.PlayerHealth} / WAVE {game.ScenarioState.WaveIndex + 1}"));
                }
                else
                {
                    game.StartingPlayerHealth = mode == 3 ? 1 : 10;
                    game.ResetGame();
                    if (mode == 2)
                    {
                        game.SelectedTowerType = S.TowerType.Laser;
                        Require(game.PerformPrimary(6, true), "The victory setup tower must fit.");
                        for (int step = 0; step < 400 && game.LastOutcome == S.GameOutcome.None; step++)
                        {
                            game.Tick(0.02f);
                            for (int i = 0; i < game.Enemies.Count; i++) game.Enemies[i].ApplyDamage(10000f);
                        }
                        Require(game.LastOutcome == S.GameOutcome.Victory, "The last wave must end in victory.");
                        Require(game.View.GetTower(6) == null, "The victory reset must remove the old tower.");
                        CameraView(game.Camera, Vector3.zero, 3.3f);
                        Caption(game.Camera, 0.84f, "VICTORY / ALL WAVES CLEARED");
                        Caption(game.Camera, 0.16f, FormattableString.Invariant($"NEW GAME / HEALTH {game.PlayerHealth} / WAVE 1"));
                    }
                    else
                    {
                        game.SelectedTowerType = S.TowerType.Laser;
                        Require(game.PerformPrimary(24, true), "The defeat setup tower must fit.");
                        for (int step = 0; step < 1000 && game.PlayerHealth > 0; step++) game.Tick(0.02f);
                        Require(game.PlayerHealth == 0 && game.LastOutcome == S.GameOutcome.None,
                            "The last health point must be lost one update before defeat.");
                        Circle(Vector3.up * 0.06f, 0.64f, new Color(1f, 0.45f, 0.15f));
                        CameraView(game.Camera, Vector3.zero, 3.3f, overhead: true);
                        Caption(game.Camera, 0.84f, "LAST BREACH / HEALTH 1 TO 0");
                        Caption(game.Camera, 0.16f, "NEXT UPDATE: DEFEAT");
                    }
                    game.View.SelectedIndex = -1;
                }
                game.View.Refresh();
            });

        static Screenshot AnimationShot(string name, int mode) =>
            Shot<A.Game>("06-animation/" + name, game =>
            {
                game.AutomaticUpdate = false;
                game.Configure(9, 5);
                game.View.SelectedIndex = -1;
                game.Board.ShowPaths = true;
                if (mode == 0)
                {
                    foreach (int wall in new[] { 10, 19, 28 })
                        Require(game.PerformPrimary(wall), "The animated route wall must fit.");
                    game.SelectedTowerType = A.TowerType.Mortar;
                    Require(game.PerformPrimary(13, true), "The animation mortar must fit.");
                    game.SelectedTowerType = A.TowerType.Laser;
                    Require(game.PerformPrimary(23, true), "The animation laser must fit.");
                    for (int i = 0; i < 7; i++)
                    {
                        A.Enemy enemy = game.SpawnEnemy(type: (A.EnemyType)(i % 3));
                        enemy.Initialize(0.7f + i * 0.045f, 1f, 0f);
                        enemy.SpawnOn(game.Board[0]);
                        Advance(enemy, i == 0 ? 0.38f : 0.7f + i * 0.56f);
                        Require(enemy.CurrentAnimation == (i == 0 ? A.EnemyAnimator.Clip.Intro : A.EnemyAnimator.Clip.Move) &&
                            enemy.AnimatedModel.localScale.x > 0.1f, "Each pose must be visible in the intended animation state.");
                    }
                    Physics.SyncTransforms();
                    game.View.GameUpdate(0.05f);
                    CameraView(game.Camera, new Vector3(-0.4f, 0.1f, 0f), 3.5f);
                    Caption(game.Camera, 0.88f, "INTRO / MOVE / TURN");
                }
                else
                {
                    float[] times = mode == 1 ? new[] { 0.1f, 0.25f, 0.45f } : new[] { 0.1f, 0.5f, 0.85f };
                    for (int i = 0; i < times.Length; i++)
                    {
                        A.Enemy enemy = game.SpawnEnemy();
                        enemy.Initialize(1f, 1f, 0f);
                        enemy.SpawnOn(game.Board[0]);
                        if (mode == 2)
                        {
                            Advance(enemy, 0.8f);
                            enemy.ApplyDamage(10000f);
                            enemy.GameUpdate(0f);
                        }
                        else if (mode == 3)
                        {
                            Advance(enemy, 0.8f);
                            enemy.SpawnOn(game.Board[game.Board.Count / 2 - 1]);
                            for (int step = 0; step < 200 && enemy.CurrentAnimation != A.EnemyAnimator.Clip.Outro; step++)
                                enemy.GameUpdate(0.01f);
                            Require(enemy.CurrentAnimation == A.EnemyAnimator.Clip.Outro, "An arriving enemy must play its outro.");
                        }
                        Advance(enemy, times[i]);
                        enemy.transform.position = new Vector3(-2.5f + 2.5f * i, 0f, 0f);
                        var expected = mode == 1 ? A.EnemyAnimator.Clip.Intro : mode == 2 ? A.EnemyAnimator.Clip.Dying : A.EnemyAnimator.Clip.Outro;
                        Require(enemy.CurrentAnimation == expected, "The capture must retain its intended animation state.");
                    }
                    CameraView(game.Camera, new Vector3(0f, 0.6f, 0.3f), 3.4f,
                        offset: new Vector3(0f, 7f, -12f));
                    Caption(game.Camera, 0.88f, mode == 1 ? "INTRO / GROW INTO THE BOARD" : mode == 2 ? "DYING / TARGET DISABLED" : "OUTRO / ARRIVE THEN DISAPPEAR");
                    Caption(game.Camera, 0.15f, mode == 1 ? "0.10 s / 0.25 s / 0.45 s" : "0.10 s / 0.50 s / 0.85 s");
                }
                game.View.Refresh();
            });

        static void CameraView(Camera camera, Vector3 center, float size, bool overhead = false, Vector3? offset = null)
        {
            camera.transform.position = center + (overhead ? Vector3.up * 15f : offset ?? new Vector3(1.8f, 13f, -8f));
            camera.transform.rotation = overhead ? Quaternion.Euler(90f, 0f, 0f)
                : Quaternion.LookRotation(center - camera.transform.position);
            camera.orthographicSize = size;
        }

        static void Advance(A.Enemy enemy, float seconds)
        {
            int steps = Mathf.CeilToInt(seconds / 0.01f);
            for (int i = 0; i < steps; i++) enemy.GameUpdate(seconds / steps);
            enemy.Animation.GameUpdate(0f);
        }

        static void Caption(Camera camera, float y, string value)
        {
            var text = new GameObject("Capture annotation", typeof(TextMeshPro)).GetComponent<TextMeshPro>();
            text.text = value;
            text.rectTransform.sizeDelta = new Vector2(camera.orthographicSize * 2.3f, 0.7f);
            text.fontSize = camera.orthographicSize * 0.45f;
            text.alignment = TextAlignmentOptions.Center;
            text.color = Color.white;
            text.transform.SetPositionAndRotation(camera.ViewportToWorldPoint(new Vector3(0.5f, y, 3f)), camera.transform.rotation);
        }

        static void Circle(Vector3 center, float radius, Color color)
        {
            var points = new Vector3[97];
            for (int i = 0; i < points.Length; i++)
            {
                float angle = i * (2f * Mathf.PI / (points.Length - 1));
                points[i] = center + new Vector3(Mathf.Sin(angle), 0f, Mathf.Cos(angle)) * radius;
            }
            Line(points, color, 0.028f);
        }

        static void Line(Vector3[] points, Color color, float width)
        {
            var line = new GameObject("Capture geometry guide").AddComponent<LineRenderer>();
            var material = new Material(Shader.Find("Universal Render Pipeline/Unlit"));
            captureAssets.Add(material);
            material.SetColor("_BaseColor", color);
            line.sharedMaterial = material;
            line.widthMultiplier = width;
            line.positionCount = points.Length;
            line.SetPositions(points);
        }

        static void Require(bool condition, string explanation)
        {
            if (!condition) throw new InvalidOperationException(explanation);
        }
    }
}
