using System.Collections.Generic;
using UnityEngine;
using Object = UnityEngine.Object;

namespace CSharpLearn.GamePatterns.Command
{
    // 第4回の場面です。空のゲームオブジェクトにこのコンポーネントを付けて Play を押すと、
    // カメラと 6 つの区画、庭師(白い箱)を作ります。
    // A・D で左右に動き、R で赤、Y で黄色の花を植えます。Z で取り消し、X でやり直します。
    public sealed class GamePatterns04Scene : MonoBehaviour
    {
        readonly List<Object> owned = new List<Object>();

        public GardenBed Garden { get; private set; }
        public GardenInput Controller { get; private set; }

        void Awake()
        {
            var cameraObject = new GameObject("Main Camera", typeof(Camera));
            cameraObject.tag = "MainCamera";
            cameraObject.transform.SetParent(transform, false);
            cameraObject.transform.localPosition = new Vector3(3f, 0.6f, -10f);
            var view = cameraObject.GetComponent<Camera>();
            view.orthographic = true;
            view.orthographicSize = 2.6f;
            view.clearFlags = CameraClearFlags.SolidColor;
            view.backgroundColor = new Color(0.07f, 0.08f, 0.12f);

            Garden = gameObject.AddComponent<GardenBed>();
            Garden.RedMaterial = Track(NewMaterial(new Color(0.95f, 0.3f, 0.3f)));
            Garden.YellowMaterial = Track(NewMaterial(new Color(1f, 0.85f, 0.25f)));
            Material soil = Track(NewMaterial(new Color(0.45f, 0.3f, 0.2f)));
            for (int i = 0; i < GardenBed.PlotCount; i++)
            {
                // 区画(茶色の箱)と、その上の花(はじめは隠しておく)です。
                Box("Plot", new Vector3(i * 1.2f, -0.3f, 0f), new Vector3(1f, 0.3f, 0.6f), soil);
                GameObject flower = Box("Flower", new Vector3(i * 1.2f, 0.25f, 0f), new Vector3(0.45f, 0.45f, 0.45f), Garden.RedMaterial);
                flower.SetActive(false);
                Garden.AddFlower(flower.GetComponent<Renderer>());
            }
            GameObject gardener = Box("Gardener", new Vector3(0f, 1.1f, 0f), new Vector3(0.5f, 0.5f, 0.5f), Track(NewMaterial(new Color(0.9f, 0.92f, 0.95f))));
            Garden.SetGardener(gardener.transform);

            Controller = gameObject.AddComponent<GardenInput>();
            Controller.Garden = Garden;
        }

        GameObject Box(string name, Vector3 position, Vector3 scale, Material material)
        {
            GameObject box = GameObject.CreatePrimitive(PrimitiveType.Cube);
            box.name = name;
            box.transform.SetParent(transform, false);
            box.transform.localPosition = position;
            box.transform.localScale = scale;
            Destroy(box.GetComponent<Collider>());
            box.GetComponent<Renderer>().sharedMaterial = material;
            return box;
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
}
