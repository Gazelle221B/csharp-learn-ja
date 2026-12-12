using System;
using UnityEngine;
using UnityEngine.InputSystem;

namespace CSharpLearn.GamePatterns.Observer
{
    // 釣れた魚です。名前と大きさ(cm)を持ちます。
    public readonly struct Fish
    {
        public Fish(string name, int size)
        {
            Name = name;
            Size = size;
        }

        public string Name { get; }
        public int Size { get; }
    }

    // 竿です。釣れたことを Caught で知らせるだけで、誰が聞いているかは知りません。
    // Space を押すと、決まった順番の次の魚が釣れます。
    public sealed class FishingRod : MonoBehaviour
    {
        static readonly Fish[] Pond =
        {
            new Fish("フナ", 20), new Fish("コイ", 55), new Fish("アユ", 25), new Fish("フナ", 18), new Fish("コイ", 60),
        };

        int next;

        public event Action<Fish> Caught;
        public int Catches { get; private set; }

        public void Catch(Fish fish)
        {
            Catches++;
            // 一覧の全員が終わるまで、ここから先へは進みません。
            Caught?.Invoke(fish);
        }

        public void CatchNext()
        {
            Catch(Pond[next]);
            next = (next + 1) % Pond.Length;
        }

        void Update()
        {
            Keyboard keyboard = Keyboard.current;
            if (keyboard != null && keyboard.spaceKey.wasPressedThisFrame) CatchNext();
        }
    }
}
