using System;
using System.Collections.Generic;
using UnityEngine;
using GP01 = CSharpLearn.GamePatterns.GameLoop;
using GP02 = CSharpLearn.GamePatterns.UpdateMethod;
using GP03 = CSharpLearn.GamePatterns.DoubleBuffer;

namespace UnityVerify
{
    // ゲームプログラミングのパターン(第1〜3回)の撮影です。各回の場面のコンポーネントを Play 中に付け、
    // 決まったフレーム数(ゲーム時間)だけ進めてから Game ビューを撮ります。
    internal static class ScreenshotGamePatterns
    {
        internal static IEnumerable<Screenshot> Plan()
        {
            // 1 フレーム 1/60 秒(速い機械): 青い線(描いた)が緑の点(進めた)より少し多い。
            yield return Shot("01-game-loop/fast-frames", 40, () => Add<GP01.GamePatterns01Scene>("Game Loop"));
            // 1 フレーム 0.1 秒(遅い機械): 青い線 1 本ごとに緑の点が 5 つ。撮影は 1/60 秒ずつ進むので、時間の流れを 6 倍にします。
            yield return Shot("01-game-loop/slow-frames", 10, () =>
            {
                Time.timeScale = 6f;
                Add<GP01.GamePatterns01Scene>("Game Loop");
            }, () => Time.timeScale = 1f);
            yield return Shot("02-update-method/gameplay", 55, () => Add<GP02.FireworksShow>("Fireworks"));
            yield return Shot("03-double-buffer/gameplay", 45, () => Add<GP03.GamePatterns03Scene>("Lamps"));
        }

        static Screenshot Shot(string name, int frames, Action build, Action restore = null) =>
            new Screenshot("game-patterns/" + name, "GameView", 1040, 640, () => { },
                play: true, playFrames: frames, beforePlayFrame: frame =>
                {
                    if (frame == 0) build();
                }, restoreWindow: restore);

        static void Add<T>(string name) where T : Component => new GameObject(name).AddComponent<T>();
    }
}
