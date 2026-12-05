using System.Collections;
using NUnit.Framework;
using Unity.Collections;
using Unity.Jobs;
using Unity.Mathematics;
using UnityEngine;
using UnityEngine.TestTools;
using M = CSharpLearn.Prototypes.Maze2;

namespace UnityVerify
{
    public class Maze2Tests
    {
        [Test]
        public void Maze04_CoordinatesMatchTheNumberedDiagram()
        {
            var maze = new M.Maze(new int2(4, 3));
            try
            {
                Assert.That(maze.Index(new int2(2, 1)), Is.EqualTo(6));
                Assert.That(maze.Position(6), Is.EqualTo(new Vector3(1, 0, 0)));
                Assert.That(maze.WorldIndex(new Vector3(1.99f, 0, 0.99f)), Is.EqualTo(6));
                Assert.That(maze.WorldIndex(new Vector3(2f, 0, 1f)), Is.EqualTo(11));
            }
            finally { maze.Dispose(); }
        }
        [Test]
        public void Maze04_GenerationIsReproducibleConnectedAndReciprocal()
            => CheckGeneration(0f, 0f, Is.EqualTo(126));

        [Test]
        public void Maze04_GenerationWithExtraPassagesIsReproducibleConnectedAndReciprocal()
            => CheckGeneration(0.5f, 0.25f, Is.GreaterThan(126));

        static void CheckGeneration(float openDeadEnd, float openArbitrary, NUnit.Framework.Constraints.IResolveConstraint expectedEdges)
        {
            var a = new M.Maze(new int2(8, 8));
            var b = new M.Maze(new int2(8, 8));
            try
            {
                var job = new M.GenerateMazeJob
                {
                    Maze = a, Seed = 123, PickLastProbability = 0.5f,
                    OpenDeadEndProbability = openDeadEnd, OpenArbitraryProbability = openArbitrary
                };
                job.Schedule().Complete();
                job.Maze = b;
                job.Schedule().Complete();
                var reached = new System.Collections.Generic.HashSet<int> { 0 };
                var pending = new System.Collections.Generic.Queue<int>();
                pending.Enqueue(0);
                int edges = 0;
                while (pending.Count > 0)
                {
                    int i = pending.Dequeue();
                    Assert.That(a[i], Is.EqualTo(b[i]));
                    for (int d = 0; d < 4; d++)
                    {
                        if ((a[i] & (M.MazeFlags)(1 << d)) == 0) continue;
                        int neighbor = a.Neighbor(i, d);
                        Assert.That(neighbor, Is.InRange(0, 63));
                        Assert.That((a[neighbor] & (M.MazeFlags)(1 << ((d + 2) % 4))) != 0, Is.True);
                        edges++;
                        if (reached.Add(neighbor)) pending.Enqueue(neighbor);
                    }
                }
                Assert.That(reached.Count, Is.EqualTo(64));
                Assert.That(edges, expectedEdges);
            }
            finally { a.Dispose(); b.Dispose(); }
        }
        [Test]
        public void Maze04_DiagonalNeedsAllFourSidesOfTheOpening()
        {
            var maze = new M.Maze(new int2(2, 2));
            try
            {
                maze.Open(0, 0); maze.Open(0, 1); maze.Open(1, 0);
                new M.FindDiagonalPassagesJob { Maze = maze }.Schedule().Complete();
                Assert.That(maze[0] & M.MazeFlags.NE, Is.EqualTo(M.MazeFlags.Empty));
                maze.Open(2, 1);
                new M.FindDiagonalPassagesJob { Maze = maze }.Schedule().Complete();
                Assert.That(maze[0] & M.MazeFlags.NE, Is.EqualTo(M.MazeFlags.NE));
                Assert.That(maze[3] & M.MazeFlags.SW, Is.EqualTo(M.MazeFlags.SW));
            }
            finally { maze.Dispose(); }
        }
        [Test]
        public void Maze04_ScentUsesOldValuesAndDoesNotCrossWalls()
        {
            var maze = new M.Maze(new int2(3, 1));
            var old = new NativeArray<float>(3, Allocator.TempJob);
            var next = new NativeArray<float>(3, Allocator.TempJob);
            try
            {
                maze.Open(0, 1);
                old[0] = 1f;
                new M.DisperseScentJob { Maze = maze, Old = old, Next = next }.ScheduleParallel(3, 1, default).Complete();
                Assert.That(next[0], Is.EqualTo(0.4f).Within(0.000001f));
                Assert.That(next[1], Is.EqualTo(0.1f).Within(0.000001f));
                Assert.That(next[2], Is.EqualTo(0f));
                Assert.That(old[0], Is.EqualTo(1f));
            }
            finally { maze.Dispose(); old.Dispose(); next.Dispose(); }
        }
        [Test]
        public void Maze04_ChaserAndGoalUseTheOriginalTieAndZeroRules()
        {
            var maze = new M.Maze(new int2(3, 3));
            var scent = new NativeArray<float>(9, Allocator.Temp);
            try
            {
                maze[4] = M.MazeFlags.NE | M.MazeFlags.N | M.MazeFlags.E;
                scent[8] = 0.4f; scent[7] = 0.4f; scent[5] = 0.2f;
                Assert.That(M.Agent.SelectTarget(maze, 4, scent, false), Is.EqualTo(8));
                Assert.That(M.Agent.SelectTarget(maze, 4, scent, true), Is.EqualTo(5));
                scent[5] = 0f;
                Assert.That(M.Agent.SelectTarget(maze, 4, scent, true), Is.EqualTo(-1));
            }
            finally { maze.Dispose(); scent.Dispose(); }
        }
        [UnityTest]
        public IEnumerator Maze04_CatchBoundaryWinLossAndRestartAreRealGameStates()
        {
            Assert.That(M.Game.IsCaught(Vector3.zero, new Vector3(1, 10, 0)), Is.False);
            Assert.That(M.Game.IsCaught(Vector3.zero, new Vector3(0.999f, 10, 0)), Is.True);
            var root = new GameObject("Maze test");
            var game = root.AddComponent<M.Game>();
            game.AutomaticUpdate = false;
            game.Size = new int2(4, 4);
            game.StartNewGame();
            int player = game.Layout.WorldIndex(game.Player.position);
            foreach (var agent in game.Agents) agent.StartNewGame(game.Layout, 15);
            game.Agents[0].StartNewGame(game.Layout, player);
            game.Step(0f);
            Assert.That(game.State, Is.EqualTo(M.GameState.Lost));
            Assert.That(game.Message, Does.Contain("RED CAUGHT YOU"));
            game.StartNewGame();
            player = game.Layout.WorldIndex(game.Player.position);
            foreach (var agent in game.Agents) agent.StartNewGame(game.Layout, 15);
            game.Agents[2].StartNewGame(game.Layout, player);
            game.Step(0f);
            Assert.That(game.State, Is.EqualTo(M.GameState.Won));
            Assert.That(game.Message, Does.Contain("YOU CAUGHT YELLOW"));
            game.StartNewGame();
            Assert.That(game.State, Is.EqualTo(M.GameState.Playing));
            Assert.That(game.Trail.Current[0], Is.EqualTo(0f));
            Assert.That(game.Visualization.CellCount, Is.EqualTo(16));
            Object.Destroy(root);
            yield return null;
        }
    }
}
