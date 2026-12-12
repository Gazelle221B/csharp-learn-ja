using System;
using System.Collections.Generic;
using UnityEngine;

namespace CSharpLearn.GamePatterns.Command
{
    // 区画が横に並んだ花壇です。このページの Garden と同じく、'.' は何もない区画、'r' は赤い花、'y' は黄色い花です。
    // 花壇は「言われたことをする」だけで、どのキーで動くかは知りません(それは GardenInput の仕事です)。
    public sealed class GardenBed : MonoBehaviour
    {
        public const int PlotCount = 6;

        readonly char[] plots = { '.', '.', '.', '.', '.', '.' };
        readonly List<Renderer> flowers = new List<Renderer>();
        Transform gardener;

        public Material RedMaterial { get; set; }
        public Material YellowMaterial { get; set; }
        public char[] Plots => plots;
        public int Position { get; set; }

        // 区画ごとの花の見た目(左から順)と、庭師の見た目を登録します。
        public void AddFlower(Renderer flower) => flowers.Add(flower);
        public void SetGardener(Transform body) => gardener = body;

        public void Move(int step) => Position = Math.Clamp(Position + step, 0, PlotCount - 1);
        public void Plant(char flower) => plots[Position] = flower;

        public string Draw()
        {
            string line = "";
            for (int i = 0; i < plots.Length; i++)
            {
                line += i == Position ? $"[{plots[i]}]" : plots[i].ToString();
            }
            return line;
        }

        void Update()
        {
            // 見た目を、今の Plots と Position に合わせます。
            for (int i = 0; i < flowers.Count && i < plots.Length; i++)
            {
                bool planted = plots[i] != '.';
                flowers[i].gameObject.SetActive(planted);
                if (planted) flowers[i].sharedMaterial = plots[i] == 'r' ? RedMaterial : YellowMaterial;
            }
            if (gardener != null) gardener.localPosition = new Vector3(Position * 1.2f, 1.1f, 0f);
        }
    }
}
