using System.Collections;
using NUnit.Framework;
using Unity.Collections;
using Unity.Jobs;
using UnityEngine;
using UnityEngine.TestTools;
using CSharpLearnJa.PseudorandomNoise.Hashing;

namespace UnityVerify
{
    public class PseudorandomHashTests
    {
        [Test]
        public void PN01_既知の種と座標から固定のハッシュが出る()
        {
            uint zero = SmallXXHash.Seed(0).Eat(0).Eat(0);
            uint negative = SmallXXHash.Seed(0).Eat(-1).Eat(2);
            Assert.That(zero, Is.EqualTo(2783098233u));
            Assert.That(negative, Is.EqualTo(2583579069u));
            Assert.That(negative & 255u, Is.EqualTo(189u));
            Assert.That((negative >> 8) & 255u, Is.EqualTo(73u));
            Assert.That((negative >> 16) & 255u, Is.EqualTo(254u));
            Assert.That(negative >> 24, Is.EqualTo(153u));
        }

        [Test]
        public void PN01_種を変えると同じ座標でも値が変わる()
        {
            uint first = SmallXXHash.Seed(0).Eat(-1).Eat(2);
            uint second = SmallXXHash.Seed(1).Eat(-1).Eat(2);
            Assert.That(second, Is.EqualTo(4124741654u));
            Assert.That(second, Is.Not.EqualTo(first));
        }

        [Test]
        public void PN01_途中のハッシュは元の値を変えずに分岐できる()
        {
            SmallXXHash common = SmallXXHash.Seed(0).Eat(-1);
            uint first = common.Eat(2);
            uint other = common.Eat(3);
            uint repeated = common.Eat(2);
            Assert.That(first, Is.EqualTo(2583579069u));
            Assert.That(repeated, Is.EqualTo(first));
            Assert.That(other, Is.Not.EqualTo(first));
        }

        [Test]
        public void PN01_一バイトの入力は専用の回転手順を使う()
        {
            uint hash = SmallXXHash.Seed(-1).Eat((byte)255);
            Assert.That(hash, Is.EqualTo(2197015718u));
            uint integerHash = SmallXXHash.Seed(-1).Eat(255);
            Assert.That(hash, Is.Not.EqualTo(integerHash));
        }

        [Test]
        public void PN01_解像度41と397で行の先頭をずらさず計算する()
        {
            const int resolution = 41;
            using var hashes = new NativeArray<uint>(resolution * resolution, Allocator.TempJob);
            new HashVisualization.HashJob
            {
                hashes = hashes,
                resolution = resolution,
                invResolution = 1f / resolution,
                hash = SmallXXHash.Seed(0)
            }.ScheduleParallel(hashes.Length, resolution, default).Complete();
            for (int z = 0; z < resolution; z++)
            {
                for (int x = 0; x < resolution; x++)
                {
                    uint expected = SmallXXHash.Seed(0).Eat(x - 20).Eat(z - 20);
                    Assert.That(hashes[z * resolution + x], Is.EqualTo(expected));
                }
            }
            // x=-1、z=2 は線形番号 22*41+19 に置かれる。
            Assert.That(hashes[921], Is.EqualTo(2583579069u));

            // 小さい補正値では、積の丸め方によって 393 行目が 392 行目に入る。
            const int largeResolution = 397;
            const int row = 393;
            using var largeHashes = new NativeArray<uint>(largeResolution * largeResolution, Allocator.Temp);
            new HashVisualization.HashJob {
                hashes = largeHashes, resolution = largeResolution,
                invResolution = 1f / largeResolution, hash = SmallXXHash.Seed(0)
            }.Execute(row * largeResolution);
            uint rowStart = SmallXXHash.Seed(0).Eat(-largeResolution / 2).Eat(row - largeResolution / 2);
            Assert.That(largeHashes[row * largeResolution], Is.EqualTo(rowStart));
        }

        [UnityTest]
        public IEnumerator PN01_通常の有効化と再設定で配列を作り直し破棄できる()
        {
            var target = new GameObject("Hash lifecycle");
            try
            {
                target.SetActive(false);
                var visualization = target.AddComponent<HashVisualization>();
                visualization.Configure(null, null, 4, 0, 1f);
                target.SetActive(true);
                yield return null;
                Assert.That(visualization.Hashes.Length, Is.EqualTo(16));
                Assert.That(visualization.Hashes[10], Is.EqualTo(2783098233u));
                visualization.Configure(null, null, 5, 1, -2f);
                Assert.That(visualization.Hashes.Length, Is.EqualTo(25));
                Assert.That(visualization.Seed, Is.EqualTo(1));
                Assert.That(visualization.VerticalOffset, Is.EqualTo(-2f));
                uint center = SmallXXHash.Seed(1).Eat(0).Eat(0);
                Assert.That(visualization.Hashes[12], Is.EqualTo(center));
                target.SetActive(false);
                target.SetActive(true);
                Assert.That(visualization.Hashes[12], Is.EqualTo(center));
            }
            finally
            {
                Object.DestroyImmediate(target);
            }
        }
    }
}
