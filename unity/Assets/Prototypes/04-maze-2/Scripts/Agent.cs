using Unity.Collections;
using UnityEngine;

namespace CSharpLearn.Prototypes.Maze2
{
    public sealed class Agent : MonoBehaviour
    {
        public bool IsGoal;
        public float Speed = 1f;
        public string TriggerMessage;
        int targetIndex;
        Vector3 target;
        Maze maze;
        public void StartNewGame(Maze layout, int index)
        {
            maze = layout;
            targetIndex = index;
            target = transform.position = maze.Position(index, 1f);
            gameObject.SetActive(true);
            var particles = GetComponent<ParticleSystem>();
            if (particles) particles.Clear();
        }
        public static int SelectTarget(Maze maze, int index, NativeArray<float> scent, bool goal)
        {
            int selected = -1;
            float best = goal ? float.MaxValue : 0f;
            var flags = maze[index];
            // 同点なら先に調べた方向を残し、原文の斜め優先を保ちます。
            int[] offsets = { maze.Size.x + 1, maze.Size.x - 1, 1 - maze.Size.x,
                -maze.Size.x - 1, 1, -1, maze.Size.x, -maze.Size.x };
            MazeFlags[] passages = { MazeFlags.NE, MazeFlags.NW, MazeFlags.SE, MazeFlags.SW,
                MazeFlags.E, MazeFlags.W, MazeFlags.N, MazeFlags.S };
            for (int d = 0; d < offsets.Length; d++)
            {
                if ((flags & passages[d]) == 0) continue;
                int neighbor = index + offsets[d];
                float value = scent[neighbor];
                if (goal ? value < best : value > best) { selected = neighbor; best = value; }
            }
            // 原文の終了条件を保ち、最小の匂いが0ならゴールも待ちます。
            return best > 0f && selected >= 0 ? selected : -1;
        }
        public Vector3 Move(NativeArray<float> scent, float deltaTime)
        {
            Vector3 p = transform.position;
            float movement = Speed * deltaTime;
            float distance = Vector3.Distance(p, target);
            while (movement > distance)
            {
                p = target;
                int next = SelectTarget(maze, targetIndex, scent, IsGoal);
                if (next < 0) return transform.position = p;
                targetIndex = next;
                target = maze.Position(next, 1f);
                movement -= distance;
                distance = Vector3.Distance(p, target);
            }
            return transform.position = Vector3.MoveTowards(p, target, movement);
        }
    }
}
