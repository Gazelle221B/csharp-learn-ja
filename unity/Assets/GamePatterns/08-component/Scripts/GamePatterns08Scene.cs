using System.Collections.Generic;
using UnityEngine;
using Object = UnityEngine.Object;

namespace CSharpLearn.GamePatterns.Component
{
    // 第8回の場面です。空のゲームオブジェクトにこのコンポーネントを付けて Play を押すと、
    // カメラ・牧場の地面・柵・犬・ヒツジ・子ヒツジを作ります。A と D で犬が歩きます。
    // 犬・ヒツジ・子ヒツジは、どれも同じ Walker を持ち、違う部品を組み合わせて作ります。
    public sealed class GamePatterns08Scene : MonoBehaviour
    {
        readonly List<Object> owned = new List<Object>();

        public GameObject Dog { get; private set; }
        public GameObject Sheep { get; private set; }
        public GameObject Lamb { get; private set; }

        void Awake()
        {
            var cameraObject = new GameObject("Main Camera", typeof(Camera));
            cameraObject.tag = "MainCamera";
            cameraObject.transform.SetParent(transform, false);
            cameraObject.transform.localPosition = new Vector3(3.5f, 0.6f, -10f);
            var view = cameraObject.GetComponent<Camera>();
            view.orthographic = true;
            view.orthographicSize = 2.6f;
            view.clearFlags = CameraClearFlags.SolidColor;
            view.backgroundColor = new Color(0.55f, 0.78f, 0.95f);

            Box("Ground", new Vector3(3.5f, -0.6f, 0f), new Vector3(8f, 0.4f, 1f), new Color(0.35f, 0.65f, 0.3f));
            Box("Fence Left", new Vector3(0f, 0.2f, 0f), new Vector3(0.3f, 1.2f, 1f), new Color(0.55f, 0.4f, 0.25f));
            Box("Fence Right", new Vector3(7f, 0.2f, 0f), new Vector3(0.3f, 1.2f, 1f), new Color(0.55f, 0.4f, 0.25f));

            // 犬: キーで向きを決める部品 + 歩く部品
            Dog = Box("Dog", new Vector3(2f, 0f, 0f), new Vector3(0.6f, 0.6f, 0.6f), new Color(0.6f, 0.35f, 0.15f));
            Dog.AddComponent<KeyWalker>(); // [RequireComponent] で Walker も付く

            // ヒツジ: 自分で向きを決める部品 + 歩く部品 + 鳴く部品
            Sheep = Box("Sheep", new Vector3(4f, 0f, 0f), new Vector3(0.7f, 0.6f, 0.6f), new Color(0.95f, 0.95f, 0.92f));
            Sheep.AddComponent<Pacer>();
            Sheep.AddComponent<Bleat>();

            // 子ヒツジ: ヒツジと同じ部品から、鳴く部品だけを外した物(上の段を歩く)
            Lamb = Box("Lamb", new Vector3(1f, 1.2f, 0f), new Vector3(0.4f, 0.4f, 0.4f), new Color(1f, 0.92f, 0.85f));
            Lamb.AddComponent<Pacer>();
        }

        GameObject Box(string name, Vector3 position, Vector3 scale, Color color)
        {
            GameObject box = GameObject.CreatePrimitive(PrimitiveType.Cube);
            box.name = name;
            box.transform.SetParent(transform, false);
            box.transform.localPosition = position;
            box.transform.localScale = scale;
            Destroy(box.GetComponent<Collider>());
            Material material = NewMaterial(color);
            owned.Add(material);
            box.GetComponent<Renderer>().sharedMaterial = material;
            return box;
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
