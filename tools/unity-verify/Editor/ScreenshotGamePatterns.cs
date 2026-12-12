using System;
using System.Collections.Generic;
using UnityEngine;
using GP01 = CSharpLearn.GamePatterns.GameLoop;
using GP02 = CSharpLearn.GamePatterns.UpdateMethod;
using GP03 = CSharpLearn.GamePatterns.DoubleBuffer;
using GP04 = CSharpLearn.GamePatterns.Command;
using GP05 = CSharpLearn.GamePatterns.State;
using GP06 = CSharpLearn.GamePatterns.Observer;
using GP07 = CSharpLearn.GamePatterns.EventQueue;

namespace UnityVerify
{
    // ゲームプログラミングのパターン(第1〜7回)の撮影です。各回の場面のコンポーネントを Play 中に付け、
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
            // 赤・右・右・黄・右・赤 の命令をしてから、最後の赤を取り消す: 花壇は r.y[.].. になる。
            yield return Shot("04-command/gameplay", 20, () =>
            {
                GP04.GardenInput input = Add<GP04.GamePatterns04Scene>("Garden").Controller;
                input.Run(new GP04.PlantCommand('r'));
                input.Run(new GP04.MoveCommand(1));
                input.Run(new GP04.MoveCommand(1));
                input.Run(new GP04.PlantCommand('y'));
                input.Run(new GP04.MoveCommand(1));
                input.Run(new GP04.PlantCommand('r'));
                input.Undo();
            });
            // 飛んでいる様子: プロペラが回り、電池が減っていく。
            yield return Shot("05-state/flying", 40, () => Add<GP05.GamePatterns05Scene>("Drone").Drone.Handle('u'));
            // 充電の様子: 入るときに線がつながり、電池が増えていく。
            yield return Shot("05-state/charging", 40, () => Add<GP05.GamePatterns05Scene>("Drone").Drone.Handle('c'));
            // フナ・コイ・アユを釣った後: 図鑑の棚に 3 つ、コイ(55cm)で明かりが点いている。
            yield return Shot("06-observer/gameplay", 20, () =>
            {
                GP06.FishingRod rod = Add<GP06.GamePatterns06Scene>("Fishing").Rod;
                for (int i = 0; i < 3; i++) rod.CatchNext();
            });
            // 宝箱 1 つ・コイン 4 つ・レベル 1 つを同じフレームに積み、1 フレームに 1 個ずつ出した後。
            yield return Shot("07-event-queue/gameplay", 20, () =>
            {
                GP07.NoticeQueue queue = Add<GP07.GamePatterns07Scene>("Notices").Queue;
                queue.MaxPerFrame = 1;
                queue.Send(GP07.GamePatterns07Scene.Treasure);
                for (int i = 0; i < 4; i++) queue.Send(GP07.GamePatterns07Scene.Coin);
                queue.Send(GP07.GamePatterns07Scene.Level);
            });
        }

        static Screenshot Shot(string name, int frames, Action build, Action restore = null) =>
            new Screenshot("game-patterns/" + name, "GameView", 1040, 640, () => { },
                play: true, playFrames: frames, beforePlayFrame: frame =>
                {
                    if (frame == 0) build();
                }, restoreWindow: restore);

        static T Add<T>(string name) where T : Component => new GameObject(name).AddComponent<T>();
    }
}
