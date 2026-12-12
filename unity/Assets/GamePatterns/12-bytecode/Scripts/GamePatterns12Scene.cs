using System.Collections.Generic;
using UnityEngine;
using UnityEngine.InputSystem;
using Object = UnityEngine.Object;

namespace CSharpLearn.GamePatterns.Bytecode
{
    // 第12回の場面です。空のゲームオブジェクトにこのコンポーネントを付けて Play を押すと、
    // カメラ・10 マスのすごろくの盤・駒・コインの棒を作ります。位置 2・4・7 のマスには、命令の文字(SquareProgram)を置きます。
    // Space でさいころを振ります(目は 2・2・1・3 に決めてあります)。止まったマスに命令があれば、機械で動かします。
    public sealed class GamePatterns12Scene : MonoBehaviour
    {
        public const int Goal = 9;
        public static readonly int[] Dice = { 2, 2, 1, 3 };

        readonly List<Object> owned = new List<Object>();
        readonly Machine machine = new Machine();
        Transform token, coinBar;
        int rolls;

        public Dictionary<int, SquareProgram> Squares { get; } = new Dictionary<int, SquareProgram>();
        public Player Player { get; } = new Player { Coins = 1 };
        public string LastResult { get; private set; } = "";

        void Awake()
        {
            var cameraObject = new GameObject("Main Camera", typeof(Camera));
            cameraObject.tag = "MainCamera";
            cameraObject.transform.SetParent(transform, false);
            cameraObject.transform.localPosition = new Vector3(4.5f, 1.2f, -10f);
            var view = cameraObject.GetComponent<Camera>();
            view.orthographic = true;
            view.orthographicSize = 2.9f;
            view.clearFlags = CameraClearFlags.SolidColor;
            view.backgroundColor = new Color(0.12f, 0.16f, 0.12f);

            Squares[2] = NewProgram("コイン+3", "コイン\n積む 3\n足す\nコインにする");
            Squares[4] = NewProgram("2 マス進む", "積む 2\n進む");
            Squares[7] = NewProgram("コイン2倍", "コイン\n積む 2\nかける\nコインにする");

            Material plain = Track(NewMaterial(new Color(0.85f, 0.82f, 0.7f)));
            Material special = Track(NewMaterial(new Color(0.95f, 0.65f, 0.25f)));
            Material goal = Track(NewMaterial(new Color(0.4f, 0.8f, 0.45f)));
            for (int x = 0; x <= Goal; x++)
            {
                Material material = x == Goal ? goal : Squares.ContainsKey(x) ? special : plain;
                Part(new Vector3(x, 0f, 0f), new Vector3(0.9f, 0.2f, 0.9f), material).name = "Square " + x;
            }
            token = Part(new Vector3(0f, 0.45f, 0f), new Vector3(0.45f, 0.7f, 0.45f), Track(NewMaterial(new Color(0.25f, 0.45f, 0.95f)))).transform;
            token.name = "Token";
            coinBar = Part(new Vector3(0f, 2.6f, 0f), Vector3.one, Track(NewMaterial(new Color(1f, 0.85f, 0.25f)))).transform;
            coinBar.name = "Coins";
            Show();
        }

        void Update()
        {
            Keyboard keyboard = Keyboard.current;
            if (keyboard != null && keyboard[Key.Space].wasPressedThisFrame) Roll();
        }

        // さいころを振って進み、止まったマスに命令があれば、文字を数の並びに直して動かします。
        public void Roll()
        {
            if (rolls >= Dice.Length || Player.Position >= Goal) return;
            Player.Position = Mathf.Min(Goal, Player.Position + Dice[rolls]);
            rolls++;
            LastResult = "";
            if (Squares.TryGetValue(Player.Position, out SquareProgram program))
            {
                List<int> code = machine.Assemble(program.source);
                LastResult = machine.Error != "" ? machine.Error : machine.Run(code, Player);
            }
            Show();
        }

        // 駒は今の位置に、コインの棒は、コイン 1 枚を 0.4 の長さで描きます。
        void Show()
        {
            token.localPosition = new Vector3(Mathf.Clamp(Player.Position, 0, Goal), 0.45f, 0f);
            float width = 0.4f * Mathf.Max(Player.Coins, 0);
            coinBar.localPosition = new Vector3(width / 2f, 2.6f, 0f);
            coinBar.localScale = new Vector3(Mathf.Max(width, 0.01f), 0.35f, 0.3f);
        }

        SquareProgram NewProgram(string label, string source)
        {
            SquareProgram program = ScriptableObject.CreateInstance<SquareProgram>();
            program.name = label;
            program.label = label;
            program.source = source;
            owned.Add(program);
            return program;
        }

        GameObject Part(Vector3 position, Vector3 scale, Material material)
        {
            GameObject part = GameObject.CreatePrimitive(PrimitiveType.Cube);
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
}
