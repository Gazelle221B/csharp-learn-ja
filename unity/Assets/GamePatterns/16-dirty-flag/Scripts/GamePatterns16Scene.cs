using System.Collections.Generic;
using System.Linq;
using UnityEngine;
using UnityEngine.InputSystem;
using Object = UnityEngine.Object;

namespace CSharpLearn.GamePatterns.DirtyFlag
{
    // 第16回の場面です。空のゲームオブジェクトにこのコンポーネントを付けて Play を押すと、
    // カメラと、3 人(あお・あか・きいろ)の点数を表す横向きの棒を作ります。
    // 1・2・3 のキーで点数を足すと、印 dirty を付けます。LateUpdate で印があるときだけ並べ直し、
    // 点数の大きい順に上から棒を置きます。
    public sealed class GamePatterns16Scene : MonoBehaviour
    {
        public const float BaseLength = 0.3f;
        public const float LengthPerPoint = 0.6f;
        public const float RowGap = 1.2f;

        readonly List<Object> owned = new List<Object>();
        readonly List<Racer> racers = new List<Racer>();
        bool dirty = true; // はじめは、まだ並べていない

        public List<Racer> Racers => racers;
        public List<Racer> Order { get; private set; } = new List<Racer>(); // 前に並べた結果
        public int Sorts { get; private set; }
        public bool Dirty => dirty;

        void Awake()
        {
            var cameraObject = new GameObject("Main Camera", typeof(Camera));
            cameraObject.tag = "MainCamera";
            cameraObject.transform.SetParent(transform, false);
            cameraObject.transform.localPosition = new Vector3(2.4f, 0f, -10f);
            var view = cameraObject.GetComponent<Camera>();
            view.orthographic = true;
            view.orthographicSize = 2.4f;
            view.clearFlags = CameraClearFlags.SolidColor;
            view.backgroundColor = new Color(0.08f, 0.1f, 0.25f);

            racers.Add(NewRacer("あお", new Color(0.25f, 0.5f, 1f)));
            racers.Add(NewRacer("あか", new Color(0.95f, 0.3f, 0.3f)));
            racers.Add(NewRacer("きいろ", new Color(1f, 0.85f, 0.2f)));
        }

        void Update()
        {
            Keyboard keyboard = Keyboard.current;
            if (keyboard == null) return;
            if (keyboard[Key.Digit1].wasPressedThisFrame) AddScore(0, 1);
            if (keyboard[Key.Digit2].wasPressedThisFrame) AddScore(1, 1);
            if (keyboard[Key.Digit3].wasPressedThisFrame) AddScore(2, 1);
        }

        // 点数を変えて、印を付けるだけです。並べ直しは、LateUpdate まで待ちます。
        public void AddScore(int index, int points)
        {
            racers[index].Score += points;
            dirty = true;
        }

        // LateUpdate は、そのフレームの全部の Update が終わった後に呼ばれます。印があるときだけ並べ直します。
        void LateUpdate()
        {
            if (!dirty) return;
            Order = racers.OrderByDescending(racer => racer.Score).ToList();
            Sorts++;
            dirty = false;
            for (int rank = 0; rank < Order.Count; rank++)
            {
                Transform bar = Order[rank].Bar;
                float length = BaseLength + Order[rank].Score * LengthPerPoint;
                bar.localScale = new Vector3(length, 0.7f, 0.2f);
                bar.localPosition = new Vector3(length / 2f, RowGap - rank * RowGap, 0f);
            }
        }

        Racer NewRacer(string name, Color color)
        {
            GameObject bar = GameObject.CreatePrimitive(PrimitiveType.Cube);
            bar.name = "Bar " + name;
            bar.transform.SetParent(transform, false);
            Destroy(bar.GetComponent<Collider>());
            var material = new Material(Shader.Find("Universal Render Pipeline/Unlit"));
            material.SetColor("_BaseColor", color);
            owned.Add(material);
            bar.GetComponent<Renderer>().sharedMaterial = material;
            return new Racer(name, bar.transform);
        }

        void OnDestroy()
        {
            foreach (Object item in owned) Destroy(item);
        }
    }

    public sealed class Racer
    {
        public Racer(string name, Transform bar)
        {
            Name = name;
            Bar = bar;
        }

        public string Name { get; }
        public Transform Bar { get; }
        public int Score { get; set; }
    }
}
