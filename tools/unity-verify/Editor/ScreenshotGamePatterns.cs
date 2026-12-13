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
using GP08 = CSharpLearn.GamePatterns.Component;
using GP09 = CSharpLearn.GamePatterns.TypeObject;
using GP10 = CSharpLearn.GamePatterns.Prototype;
using GP11 = CSharpLearn.GamePatterns.SubclassSandbox;
using GP12 = CSharpLearn.GamePatterns.Bytecode;
using GP13 = CSharpLearn.GamePatterns.Flyweight;
using GP14 = CSharpLearn.GamePatterns.ObjectPool;
using GP15 = CSharpLearn.GamePatterns.DataLocality;
using GP16 = CSharpLearn.GamePatterns.DirtyFlag;
using GP17 = CSharpLearn.GamePatterns.SpatialPartition;
using GP18 = CSharpLearn.GamePatterns.Singleton;
using GP19 = CSharpLearn.GamePatterns.ServiceLocator;

namespace UnityVerify
{
    // ゲームプログラミングのパターン(第1〜19回)の撮影です。各回の場面のコンポーネントを Play 中に付け、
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
            // 犬は止まったまま、ヒツジと子ヒツジが柵の間を歩いている途中(ヒツジは右の柵に当たって縮んだところ)。
            yield return Shot("08-component/gameplay", 62, () => Add<GP08.GamePatterns08Scene>("Ranch"));
            // 4 回当てた後: 左の 2 つ(ふつう・氷)が壊れ、かたいは残り 2 回、右端のふつうは残り 1 回。
            yield return Shot("09-type-object/gameplay", 20, () =>
            {
                GP09.GamePatterns09Scene scene = Add<GP09.GamePatterns09Scene>("Blocks");
                for (int i = 0; i < 4; i++) scene.HitLeftmost();
            });
            // 見本を 4 回写して置いた後: 位置 1・4・6・8 に、大きさ 1・1・3・2。4 つ目だけマフラーが青い。
            yield return Shot("10-prototype/gameplay", 20, () =>
            {
                GP10.GamePatterns10Scene scene = Add<GP10.GamePatterns10Scene>("Park");
                for (int i = 0; i < 4; i++) scene.Stamp();
            });
            // 3 歩進む・回る・赤い光を演じた後: 人形は位置 4 で左を向き、照明が赤い。
            yield return Shot("11-subclass-sandbox/gameplay", 20, () =>
            {
                GP11.GamePatterns11Scene scene = Add<GP11.GamePatterns11Scene>("Puppet");
                scene.Perform(0);
                scene.Perform(1);
                scene.Perform(2);
            });
            // さいころを 3 回振った後: 駒は位置 7(コイン2倍のマス)で、コインは 8 枚。
            yield return Shot("12-bytecode/gameplay", 20, () =>
            {
                GP12.GamePatterns12Scene scene = Add<GP12.GamePatterns12Scene>("Board");
                for (int i = 0; i < 3; i++) scene.Roll();
            });
            // Space を押した後: メダカ 8 匹と金魚 4 匹が泳ぎ、2 匹目のメダカだけが白い(材質は 3 つ)。
            yield return Shot("13-flyweight/gameplay", 20, () => Add<GP13.GamePatterns13Scene>("Tank").MakeSecondMedakaPale());
            // 玉を少しずつ間をあけて 3 つ吹いた後: 3 つの玉が別の高さを上がっている。4 つ目は棚が空かないと吹けない。
            yield return Shot("14-object-pool/gameplay", 20, () =>
            {
                GP14.GamePatterns14Scene scene = Add<GP14.GamePatterns14Scene>("Bubbles");
                scene.Blow();
                scene.Step(0.6f);
                scene.Blow();
                scene.Step(0.6f);
                scene.Blow();
            });
            // 雨粒 48 個が、配列の値に従って 3 つの速さで落ちている途中。
            yield return Shot("15-data-locality/gameplay", 30, () => Add<GP15.GamePatterns15Scene>("Rain"));
            // 1 を 1 回、2 を 2 回、3 を 3 回押したのと同じ点数: 上から きいろ・あか・あお。
            yield return Shot("16-dirty-flag/gameplay", 20, () =>
            {
                GP16.GamePatterns16Scene scene = Add<GP16.GamePatterns16Scene>("Ranking");
                scene.AddScore(0, 1);
                for (int i = 0; i < 2; i++) scene.AddScore(1, 1);
                for (int i = 0; i < 3; i++) scene.AddScore(2, 1);
            });
            // 子どもは (2, 3): 近い 3 羽 (2, 2)・(0, 3)・(3, 4) だけがオレンジ。
            yield return Shot("17-spatial-partition/gameplay", 20, () => Add<GP17.GamePatterns17Scene>("Park"));
            // テント 1 と 3 を予約し、2 冊目の予約帳を 1 回作ろうとした後: テント 1・3 がオレンジ、予約帳の下に赤い印 1 つ。
            yield return Shot("18-singleton/gameplay", 20, () =>
            {
                GP18.GamePatterns18Scene scene = Add<GP18.GamePatterns18Scene>("Camp");
                scene.Reserve(1);
                scene.Reserve(3);
                scene.MakeSecondBook();
            });
            // 本物・代役・本物の順に 3 回鳴らした後、鈴が揺れている途中: 印は緑・灰・緑、スピーカーは緑。
            yield return Shot("19-service-locator/gameplay", 8, () =>
            {
                GP19.GamePatterns19Scene scene = Add<GP19.GamePatterns19Scene>("Bell");
                scene.Ring();
                scene.ToggleMute();
                scene.Ring();
                scene.ToggleMute();
                scene.Ring();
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
