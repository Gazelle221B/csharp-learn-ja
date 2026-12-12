using System.Collections.Generic;
using UnityEngine;

namespace CSharpLearn.GamePatterns.DoubleBuffer
{
    // 電飾の列です。決まりは「両隣のうち、どちらか一方だけが点いていたら点く」。
    // current(今の様子)だけを読み、next(次の様子)にだけ書いて、全員分を書き終えたら 2 つを入れ替えます。
    // inPlace をオンにすると、比べるために 1 つの配列のまま左から書き換えます(正しくない進み方)。
    public sealed class LampStrip : MonoBehaviour
    {
        [SerializeField] int count = 9;
        [SerializeField] float interval = 0.25f; // 1 歩の間隔(秒)
        [SerializeField] bool inPlace;

        bool[] current;
        bool[] next;
        readonly List<Renderer> lamps = new List<Renderer>();
        float timer;

        public Material OnMaterial { get; set; }
        public Material OffMaterial { get; set; }
        public int Count { get => count; set => count = value; }
        public bool InPlace { get => inPlace; set => inPlace = value; }
        public float Interval { get => interval; set => interval = value; }
        public int Steps { get; private set; }
        public IReadOnlyList<bool> Current => current;
        // テストで、入れ替えた後にどちらの配列を指しているかを確かめるために見せます。
        public bool[] CurrentBuffer => current;
        public bool[] NextBuffer => next;
        public IReadOnlyList<Renderer> Lamps => lamps;

        void Awake()
        {
            current = new bool[count];
            next = new bool[count];
            current[count / 2] = true; // 真ん中の 1 つだけ点けて始める
        }

        // 電球の見た目(Renderer)を、左から順に登録します。
        public void AddLamp(Renderer lamp) => lamps.Add(lamp);

        void Update()
        {
            // 決まった間隔ごとに 1 歩進めます(第1回の、時間を貯めて進めるやり方です)。
            timer += Time.deltaTime;
            while (timer >= interval)
            {
                Step();
                timer -= interval;
            }
            Draw();
        }

        public void Step()
        {
            Steps++;
            if (inPlace)
            {
                for (int i = 0; i < count; i++)
                {
                    bool left = i > 0 && current[i - 1]; // もう書き換えた後の値を読んでしまう
                    bool right = i < count - 1 && current[i + 1];
                    current[i] = left != right;
                }
                return;
            }
            for (int i = 0; i < count; i++)
            {
                bool left = i > 0 && current[i - 1];
                bool right = i < count - 1 && current[i + 1];
                next[i] = left != right;
            }
            (current, next) = (next, current);
        }

        public void Draw()
        {
            for (int i = 0; i < lamps.Count && i < count; i++)
            {
                lamps[i].sharedMaterial = current[i] ? OnMaterial : OffMaterial;
            }
        }
    }
}
