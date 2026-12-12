using System.Collections.Generic;
using UnityEngine;
using UnityEngine.InputSystem;
using Object = UnityEngine.Object;

namespace CSharpLearn.GamePatterns.TypeObject
{
    // 第9回の場面です。空のゲームオブジェクトにこのコンポーネントを付けて Play を押すと、
    // カメラと、ブロックの種類 3 つ、ブロック 4 つ(並び #~@#)を作ります。Space で、残っているいちばん左のブロックに当てます。
    // 種類は、ここでは ScriptableObject.CreateInstance で作りますが、Assets/Create メニューから .asset として作ることもできます。
    public sealed class GamePatterns09Scene : MonoBehaviour
    {
        public const string Layout = "#~@#";

        readonly List<Object> owned = new List<Object>();
        readonly Dictionary<char, BlockKind> kinds = new Dictionary<char, BlockKind>();
        GameObject ball;

        public List<Block> Blocks { get; } = new List<Block>();
        public int Score { get; private set; }
        public BlockKind KindOf(char mark) => kinds[mark];

        void Awake()
        {
            var cameraObject = new GameObject("Main Camera", typeof(Camera));
            cameraObject.tag = "MainCamera";
            cameraObject.transform.SetParent(transform, false);
            cameraObject.transform.localPosition = new Vector3(1.5f, 0.2f, -10f);
            var view = cameraObject.GetComponent<Camera>();
            view.orthographic = true;
            view.orthographicSize = 1.8f;
            view.clearFlags = CameraClearFlags.SolidColor;
            view.backgroundColor = new Color(0.08f, 0.08f, 0.14f);

            kinds['#'] = NewKind("ふつう", new Color(0.75f, 0.75f, 0.78f), 1, 10);
            kinds['~'] = NewKind("氷", new Color(0.55f, 0.9f, 1f), 2, 15);
            kinds['@'] = NewKind("かたい", new Color(0.35f, 0.45f, 0.95f), 3, 30);

            // 種類ごとに材質を 1 つだけ作り、同じ種類のブロックで分け合います。
            var materials = new Dictionary<BlockKind, Material>();
            foreach (BlockKind kind in kinds.Values) materials[kind] = Track(NewMaterial(kind.color));

            for (int i = 0; i < Layout.Length; i++)
            {
                GameObject cube = Cube("Block " + (i + 1), new Vector3(i, 0f, 0f), materials[kinds[Layout[i]]]);
                Block block = cube.AddComponent<Block>();
                block.Setup(kinds[Layout[i]]);
                Blocks.Add(block);
            }
            ball = Cube("Ball", new Vector3(0f, -1.2f, 0f), Track(NewMaterial(new Color(1f, 0.85f, 0.3f))));
            ball.transform.localScale = Vector3.one * 0.25f;
        }

        void Update()
        {
            Keyboard keyboard = Keyboard.current;
            if (keyboard != null && keyboard[Key.Space].wasPressedThisFrame) HitLeftmost();
        }

        // 残っているいちばん左のブロックに当てます。壊れたら、そのブロックの種類の点を足します。
        public void HitLeftmost()
        {
            Block target = Blocks.Find(block => block.Hits > 0);
            if (target == null) return;
            ball.transform.localPosition = new Vector3(target.transform.localPosition.x, -0.6f, 0f);
            if (target.Hit()) Score += target.Kind.points;
        }

        BlockKind NewKind(string name, Color color, int hardness, int points)
        {
            BlockKind kind = ScriptableObject.CreateInstance<BlockKind>();
            kind.name = name;
            kind.displayName = name;
            kind.color = color;
            kind.hardness = hardness;
            kind.points = points;
            return Track(kind);
        }

        GameObject Cube(string name, Vector3 position, Material material)
        {
            GameObject cube = GameObject.CreatePrimitive(PrimitiveType.Cube);
            cube.name = name;
            cube.transform.SetParent(transform, false);
            cube.transform.localPosition = position;
            Destroy(cube.GetComponent<Collider>());
            cube.GetComponent<Renderer>().sharedMaterial = material;
            return cube;
        }

        T Track<T>(T item) where T : Object
        {
            owned.Add(item);
            return item;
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
}
