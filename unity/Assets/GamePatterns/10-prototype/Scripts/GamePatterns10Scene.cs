using System.Collections.Generic;
using UnityEngine;
using UnityEngine.InputSystem;
using Object = UnityEngine.Object;

namespace CSharpLearn.GamePatterns.Prototype
{
    // 第10回の場面です。空のゲームオブジェクトにこのコンポーネントを付けて Play を押すと、
    // カメラと、雪だるまの見本(プロトタイプ)を作ります。見本は SetActive(false) で隠しておきます。
    // Space を押すたびに、見本を Instantiate で写して公園に置き、写しごとに位置と大きさを変えます。
    // 4 つ目の写しだけは、マフラーの材質を Renderer.material で自分専用にして、色を変えます。
    public sealed class GamePatterns10Scene : MonoBehaviour
    {
        // 置く位置と大きさ(第10回の C# の例 prototype.cs と同じ並び)。
        public static readonly int[] Positions = { 1, 4, 6, 8 };
        public static readonly int[] Sizes = { 1, 1, 3, 2 };

        readonly List<Object> owned = new List<Object>();

        public GameObject Template { get; private set; }
        public Renderer TemplateScarf { get; private set; }
        public List<GameObject> Copies { get; } = new List<GameObject>();

        void Awake()
        {
            var cameraObject = new GameObject("Main Camera", typeof(Camera));
            cameraObject.tag = "MainCamera";
            cameraObject.transform.SetParent(transform, false);
            cameraObject.transform.localPosition = new Vector3(4.5f, 1.3f, -10f);
            var view = cameraObject.GetComponent<Camera>();
            view.orthographic = true;
            view.orthographicSize = 2.9f;
            view.clearFlags = CameraClearFlags.SolidColor;
            view.backgroundColor = new Color(0.2f, 0.25f, 0.4f);

            Material ground = Track(NewMaterial(new Color(0.93f, 0.95f, 1f)));
            GameObject floor = Part(transform, PrimitiveType.Cube, new Vector3(4.5f, -0.15f, 0f), new Vector3(10f, 0.3f, 1f), ground);
            floor.name = "Snow Ground";

            // 見本: 体・頭・マフラー。大きさ 1 のとき、高さはおよそ 1.6 です。
            Template = new GameObject("Snowman Template");
            Template.transform.SetParent(transform, false);
            Material snow = Track(NewMaterial(Color.white));
            Part(Template.transform, PrimitiveType.Sphere, new Vector3(0f, 0.45f, 0f), Vector3.one * 0.9f, snow).name = "Body";
            Part(Template.transform, PrimitiveType.Sphere, new Vector3(0f, 1.2f, 0f), Vector3.one * 0.6f, snow).name = "Head";
            GameObject scarf = Part(Template.transform, PrimitiveType.Cube, new Vector3(0f, 0.92f, -0.3f), new Vector3(0.65f, 0.14f, 0.2f),
                Track(NewMaterial(new Color(0.9f, 0.2f, 0.2f))));
            scarf.name = "Scarf";
            TemplateScarf = scarf.GetComponent<Renderer>();
            Template.SetActive(false); // 見本は画面に出さない
        }

        void Update()
        {
            Keyboard keyboard = Keyboard.current;
            if (keyboard != null && keyboard[Key.Space].wasPressedThisFrame) Stamp();
        }

        // 見本を写して置きます。写した後で、写しの位置と大きさだけを変えます。
        public GameObject Stamp()
        {
            int index = Copies.Count;
            if (index >= Positions.Length) return null;
            GameObject copy = Instantiate(Template, transform);
            copy.name = "Snowman " + (index + 1);
            copy.transform.localPosition = new Vector3(Positions[index], 0f, 0f);
            copy.transform.localScale = Vector3.one * (0.5f + 0.25f * Sizes[index]);
            copy.SetActive(true);
            if (index == 3)
            {
                // Renderer.material は、その写し専用の材質を作って返します(ほかの写しと見本は変わりません)。
                Renderer scarf = copy.transform.Find("Scarf").GetComponent<Renderer>();
                scarf.material.SetColor("_BaseColor", new Color(0.2f, 0.45f, 0.95f));
                owned.Add(scarf.material);
            }
            Copies.Add(copy);
            return copy;
        }

        GameObject Part(Transform parent, PrimitiveType type, Vector3 position, Vector3 scale, Material material)
        {
            GameObject part = GameObject.CreatePrimitive(type);
            part.transform.SetParent(parent, false);
            part.transform.localPosition = position;
            part.transform.localScale = scale;
            Destroy(part.GetComponent<Collider>());
            part.GetComponent<Renderer>().sharedMaterial = material;
            return part;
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
