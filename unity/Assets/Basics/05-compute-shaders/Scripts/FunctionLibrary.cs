using System;
using UnityEngine;

namespace CatlikeBasics.ComputeShaders
{
    // 第 3 回の FunctionLibrary のうち、この回で CPU 側に残す部分。
    // 関数の計算そのものは GPU (FunctionLibraryGPU.compute) が行う。
    public static class FunctionLibrary
    {
        // 並び順は FunctionLibraryGPU.compute の #pragma kernel の並びと一致させる
        public enum FunctionName { Wave, MultiWave, Ripple, Sphere, Torus }

        static readonly int functionCount = Enum.GetValues(typeof(FunctionName)).Length;

        public static int FunctionCount => functionCount;

        public static FunctionName GetNextFunctionName(FunctionName name) =>
            (int)name < functionCount - 1 ? name + 1 : 0;

        public static FunctionName GetRandomFunctionNameOtherThan(FunctionName name)
        {
            // 0 以上 functionCount 未満。自分自身を除くので 1 から始める
            var choice = (FunctionName)UnityEngine.Random.Range(1, functionCount);
            return choice == name ? 0 : choice;
        }
    }
}
