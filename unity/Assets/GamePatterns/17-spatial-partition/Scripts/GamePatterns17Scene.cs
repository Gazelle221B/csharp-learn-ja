using System.Collections.Generic;
using System.Linq;
using UnityEngine;
using UnityEngine.InputSystem;
using Object = UnityEngine.Object;

namespace CSharpLearn.GamePatterns.SpatialPartition
{
    // 第17回の場面です。空のゲームオブジェクトにこのコンポーネントを付けて Play を押すと、
    // カメラ、16 × 16 マスの地面、ハト 40 羽、子どもを作ります。ハトの並びは all.cs と同じ公園です。
    // ハトは、4 × 4 マスの区画ごとの一覧(辞書 cells)に入れておきます。
    // 矢印キーで子どもが 1 マス動くたびに、周りの区画だけを調べ、2 マス以内のハトの色を変えます。
    public sealed class GamePatterns17Scene : MonoBehaviour
    {
        public const int Size = 16;
        public const int CellSize = 4;
        public const int Radius = 2;

        public static readonly string[] Park =
        {
            ".h......h.....h.",
            "....h.......h...",
            "..h.....h.......",
            "h.....h....h..h.",
            "...h.......h....",
            ".....h..h.....h.",
            "..h.......h.h...",
            "......h......h..",
            ".h.........h....",
            "....h...h.h.....",
            "..........h...h.",
            "..h....h........",
            ".....h......h..h",
            "h.........h.....",
            "...h....h....h..",
            ".......h......h.",
        };

        readonly List<Object> owned = new List<Object>();
        readonly Dictionary<(int, int), List<Pigeon>> cells = new Dictionary<(int, int), List<Pigeon>>();
        Material calm, flying;
        Transform child;

        public List<Pigeon> Pigeons { get; } = new List<Pigeon>();
        public List<Pigeon> Near { get; private set; } = new List<Pigeon>();
        public int ChildX { get; private set; } = 2;
        public int ChildY { get; private set; } = 3;
        public int Compared { get; private set; } // 最後に探したとき、比べたハトの数
        public int Visited { get; private set; }  // 最後に探したとき、調べた区画の数

        void Awake()
        {
            var cameraObject = new GameObject("Main Camera", typeof(Camera));
            cameraObject.tag = "MainCamera";
            cameraObject.transform.SetParent(transform, false);
            cameraObject.transform.localPosition = new Vector3(7.5f, -7.5f, -10f);
            var view = cameraObject.GetComponent<Camera>();
            view.orthographic = true;
            view.orthographicSize = 8.4f;
            view.clearFlags = CameraClearFlags.SolidColor;
            view.backgroundColor = new Color(0.1f, 0.12f, 0.1f);

            Part("Ground", new Vector3(7.5f, -7.5f, 0.5f), new Vector3(Size, Size, 0.2f), Track(NewMaterial(new Color(0.35f, 0.6f, 0.3f))));
            // 区画の境目の線。4 マスごとなので、3.5・7.5・11.5 の位置に引きます。
            Material line = Track(NewMaterial(new Color(0.15f, 0.3f, 0.15f)));
            for (int i = 1; i < Size / CellSize; i++)
            {
                float at = i * CellSize - 0.5f;
                Part("Line X " + i, new Vector3(at, -7.5f, 0.3f), new Vector3(0.08f, Size, 0.05f), line);
                Part("Line Y " + i, new Vector3(7.5f, -at, 0.3f), new Vector3(Size, 0.08f, 0.05f), line);
            }

            calm = Track(NewMaterial(new Color(0.6f, 0.6f, 0.62f)));
            flying = Track(NewMaterial(new Color(1f, 0.55f, 0.15f)));
            for (int y = 0; y < Size; y++)
            {
                for (int x = 0; x < Size; x++)
                {
                    if (Park[y][x] != 'h') continue;
                    GameObject body = Part("Pigeon " + (Pigeons.Count + 1), new Vector3(x, -y, 0f), new Vector3(0.6f, 0.6f, 0.2f), calm);
                    var pigeon = new Pigeon(x, y, body.GetComponent<Renderer>());
                    Pigeons.Add(pigeon);
                    AddToCell(pigeon);
                }
            }

            child = Part("Child", Vector3.zero, new Vector3(0.8f, 0.8f, 0.2f), Track(NewMaterial(new Color(1f, 0.9f, 0.2f)))).transform;
            MoveChild(0, 0);
        }

        void Update()
        {
            Keyboard keyboard = Keyboard.current;
            if (keyboard == null) return;
            if (keyboard[Key.LeftArrow].wasPressedThisFrame) MoveChild(-1, 0);
            if (keyboard[Key.RightArrow].wasPressedThisFrame) MoveChild(1, 0);
            if (keyboard[Key.UpArrow].wasPressedThisFrame) MoveChild(0, -1);   // 公園の上は y が小さい
            if (keyboard[Key.DownArrow].wasPressedThisFrame) MoveChild(0, 1);
        }

        // マスの位置から区画の番号を出します。0〜3 が区画 0、4〜7 が区画 1……
        public static int CellOf(int position) => position / CellSize;

        void AddToCell(Pigeon pigeon)
        {
            (int, int) key = (CellOf(pigeon.X), CellOf(pigeon.Y));
            if (!cells.ContainsKey(key)) cells[key] = new List<Pigeon>();
            cells[key].Add(pigeon);
        }

        // 子どもを動かして(公園の外へは出ません)、近いハトを探し直し、色を付け替えます。
        public void MoveChild(int dx, int dy)
        {
            ChildX = Mathf.Clamp(ChildX + dx, 0, Size - 1);
            ChildY = Mathf.Clamp(ChildY + dy, 0, Size - 1);
            child.localPosition = new Vector3(ChildX, -ChildY, -0.1f);
            Near = FindNear(ChildX, ChildY);
            foreach (Pigeon pigeon in Pigeons) pigeon.Renderer.sharedMaterial = Near.Contains(pigeon) ? flying : calm;
        }

        // 子どもの周りの四角(x - 2, y - 2 から x + 2, y + 2)に重なる区画だけを調べます。
        public List<Pigeon> FindNear(int x, int y)
        {
            var near = new List<Pigeon>();
            Visited = 0;
            Compared = 0;
            for (int cy = CellOf(Mathf.Max(0, y - Radius)); cy <= CellOf(Mathf.Min(Size - 1, y + Radius)); cy++)
            {
                for (int cx = CellOf(Mathf.Max(0, x - Radius)); cx <= CellOf(Mathf.Min(Size - 1, x + Radius)); cx++)
                {
                    Visited++;
                    if (!cells.TryGetValue((cx, cy), out List<Pigeon> list)) continue;
                    foreach (Pigeon pigeon in list)
                    {
                        Compared++;
                        if (pigeon.IsNear(x, y, Radius)) near.Add(pigeon);
                    }
                }
            }
            // 上の行から、同じ行は左から並べます(all.cs と同じ順)
            return near.OrderBy(pigeon => pigeon.Y).ThenBy(pigeon => pigeon.X).ToList();
        }

        GameObject Part(string name, Vector3 position, Vector3 scale, Material material)
        {
            GameObject part = GameObject.CreatePrimitive(PrimitiveType.Cube);
            part.name = name;
            part.transform.SetParent(transform, false);
            part.transform.localPosition = position;
            part.transform.localScale = scale;
            Destroy(part.GetComponent<Collider>());
            part.GetComponent<Renderer>().sharedMaterial = material;
            return part;
        }

        Material Track(Material material)
        {
            owned.Add(material);
            return material;
        }

        public static Material NewMaterial(Color color)
        {
            var material = new Material(Shader.Find("Universal Render Pipeline/Unlit"));
            material.SetColor("_BaseColor", color);
            return material;
        }

        void OnDestroy()
        {
            foreach (Object item in owned) Destroy(item);
        }
    }

    public sealed class Pigeon
    {
        public Pigeon(int x, int y, Renderer renderer)
        {
            X = x;
            Y = y;
            Renderer = renderer;
        }

        public int X { get; }
        public int Y { get; }
        public Renderer Renderer { get; }

        public bool IsNear(int x, int y, int radius) =>
            (X - x) * (X - x) + (Y - y) * (Y - y) <= radius * radius;
    }
}
