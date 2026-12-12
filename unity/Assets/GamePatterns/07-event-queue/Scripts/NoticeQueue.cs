using System;
using System.Collections.Generic;
using UnityEngine;

namespace CSharpLearn.GamePatterns.EventQueue
{
    // お知らせです。待っている間に数を書き換えられるように、クラス(参照型)にします。
    public sealed class Notice
    {
        public Notice(string text) => Text = text;
        public string Text { get; }
        public int Count { get; set; } = 1;
    }

    // お知らせの待ち行列です。Send は積むだけで、すぐには出しません。
    // Update で、1 フレームに MaxPerFrame 個まで取り出して出します。同じお知らせが待っていれば、数をまとめます。
    public sealed class NoticeQueue : MonoBehaviour
    {
        [SerializeField] int maxPerFrame = 1;

        readonly Queue<Notice> waiting = new Queue<Notice>();

        public int MaxPerFrame { get => maxPerFrame; set => maxPerFrame = value; }
        public int WaitingCount => waiting.Count;
        public int Frames { get; private set; }

        // 出したお知らせと、何フレーム目に出したかを知らせます(場面が見た目を作るのに使います)。
        public event Action<Notice, int> Shown;

        public void Send(string text)
        {
            foreach (Notice notice in waiting)
            {
                if (notice.Text == text)
                {
                    notice.Count++;
                    return;
                }
            }
            waiting.Enqueue(new Notice(text));
        }

        void Update()
        {
            Frames++;
            // 出している途中に新しく列に足された物は、次のフレームに回します。先に数を決めておくのはそのためです。
            // (まだ待っている同じお知らせの数を増やしただけなら、その数はこのフレームに一緒に出ます。)
            int count = Math.Min(waiting.Count, maxPerFrame);
            for (int i = 0; i < count; i++)
            {
                Shown?.Invoke(waiting.Dequeue(), Frames);
            }
        }
    }
}
