using System.Collections.Generic;
using UnityEngine;
using Object = UnityEngine.Object;

namespace CSharpLearn.GamePatterns.DataLocality
{
    // 第15回の場面です。空のゲームオブジェクトにこのコンポーネントを付けて Play を押すと、
    // カメラと地面と、雨粒 48 個を作ります。
    // 雨粒の値(高さ Y と速さ Speed)は、struct の配列 drops にすき間なく並べます。
    // Update では、まず配列の値を 1 つのループで順に更新し、その後でゲームオブジェクトの位置に書き写します。
    public sealed class GamePatterns15Scene : MonoBehaviour
    {
        public const int Count = 48;
        public const float Ground = -2f;
        public const float Top = 2.4f;
        public const float Spacing = 0.16f;

        readonly List<Object> owned = new List<Object>();

        // 毎フレーム読む値だけを並べた配列です。
        readonly Drop[] drops = new Drop[Count];
        public Drop[] Drops => drops;
        public Transform[] Views { get; } = new Transform[Count];

        void Awake()
        {
            var cameraObject = new GameObject("Main Camera", typeof(Camera));
            cameraObject.tag = "MainCamera";
            cameraObject.transform.SetParent(transform, false);
            cameraObject.transform.localPosition = new Vector3((Count - 1) * Spacing / 2f, 0.2f, -10f);
            var view = cameraObject.GetComponent<Camera>();
            view.orthographic = true;
            view.orthographicSize = 2.6f;
            view.clearFlags = CameraClearFlags.SolidColor;
            view.backgroundColor = new Color(0.22f, 0.24f, 0.28f);

            GameObject ground = GameObject.CreatePrimitive(PrimitiveType.Cube);
            ground.name = "Ground";
            ground.transform.SetParent(transform, false);
            ground.transform.localPosition = new Vector3((Count - 1) * Spacing / 2f, Ground - 0.25f, 0f);
            ground.transform.localScale = new Vector3(Count * Spacing + 0.4f, 0.5f, 0.5f);
            Destroy(ground.GetComponent<Collider>());
            ground.GetComponent<Renderer>().sharedMaterial = Track(NewMaterial(new Color(0.12f, 0.15f, 0.12f)));

            Material water = Track(NewMaterial(new Color(0.55f, 0.8f, 1f)));
            for (int i = 0; i < Count; i++)
            {
                // 速さは 1・2・3 のくり返し。はじめの高さは、ばらばらになるように決めます。
                drops[i] = new Drop { Y = Ground + (i * 7 % 11) * 0.4f, Speed = 1 + i % 3 };
                GameObject drop = GameObject.CreatePrimitive(PrimitiveType.Cube);
                drop.name = "Drop " + (i + 1);
                drop.transform.SetParent(transform, false);
                drop.transform.localScale = new Vector3(0.06f, 0.3f, 0.06f);
                Destroy(drop.GetComponent<Collider>());
                drop.GetComponent<Renderer>().sharedMaterial = water;
                Views[i] = drop.transform;
            }
            WriteViews();
        }

        void Update()
        {
            Fall(Time.deltaTime);
            WriteViews();
        }

        // 配列の値だけを、0 番から順に更新します。地面より下に行ったら、上へ戻します。
        public void Fall(float seconds)
        {
            for (int i = 0; i < drops.Length; i++)
            {
                drops[i].Y -= drops[i].Speed * seconds; // 配列の中に直接書く
                if (drops[i].Y < Ground) drops[i].Y += Top - Ground;
            }
        }

        // 配列の値を、見た目のゲームオブジェクトの位置に書き写します。
        public void WriteViews()
        {
            for (int i = 0; i < Count; i++) Views[i].localPosition = new Vector3(i * Spacing, drops[i].Y, 0f);
        }

        Material Track(Material material)
        {
            owned.Add(material);
            return material;
        }

        public static Material NewMaterial(Color color)
        {
            var material = new Material(Shader.Find("Universal Render Pipeline/Unlit"));
            material.SetColor("_BaseColor", color);
            return material;
        }

        void OnDestroy()
        {
            foreach (Object item in owned) Destroy(item);
        }
    }

    // 雨粒の値。毎フレーム使う 2 つだけを持ちます。
    public struct Drop
    {
        public float Y;
        public float Speed;
    }
}
