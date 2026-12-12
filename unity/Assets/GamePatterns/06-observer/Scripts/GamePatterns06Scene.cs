using System.Collections.Generic;
using UnityEngine;
using UnityEngine.InputSystem;
using Object = UnityEngine.Object;

namespace CSharpLearn.GamePatterns.Observer
{
    // 第6回の場面です。空のゲームオブジェクトにこのコンポーネントを付けて Play を押すと、
    // カメラ・水面・竿と、竿の知らせを聞く 2 つ(図鑑の棚・大物の明かり)を作ります。
    // Space で釣り、M で大物の明かりを止めたり動かしたりします(止めている間は、知らせを聞きません)。
    public sealed class GamePatterns06Scene : MonoBehaviour
    {
        readonly List<Object> owned = new List<Object>();

        public FishingRod Rod { get; private set; }
        public FishBookShelf Shelf { get; private set; }
        public BigCatchLamp Lamp { get; private set; }

        void Awake()
        {
            var cameraObject = new GameObject("Main Camera", typeof(Camera));
            cameraObject.tag = "MainCamera";
            cameraObject.transform.SetParent(transform, false);
            cameraObject.transform.localPosition = new Vector3(0.8f, 0.4f, -10f);
            var view = cameraObject.GetComponent<Camera>();
            view.orthographic = true;
            view.orthographicSize = 2.4f;
            view.clearFlags = CameraClearFlags.SolidColor;
            view.backgroundColor = new Color(0.07f, 0.08f, 0.12f);

            Box("Water", new Vector3(-1.6f, -1.2f, 0f), new Vector3(3.4f, 0.5f, 1f), Track(NewMaterial(new Color(0.2f, 0.45f, 0.8f))));
            GameObject rodObject = Box("Rod", new Vector3(-1.4f, 0.4f, 0f), new Vector3(0.12f, 2.6f, 0.12f), Track(NewMaterial(new Color(0.75f, 0.55f, 0.35f))));
            rodObject.transform.localRotation = Quaternion.Euler(0f, 0f, 35f);
            Rod = rodObject.AddComponent<FishingRod>();

            // 竿を渡してから OnEnable で登録させるために、いったん動いていない状態で作ります。
            var shelfObject = new GameObject("Fish Book");
            shelfObject.SetActive(false);
            shelfObject.transform.SetParent(transform, false);
            shelfObject.transform.localPosition = new Vector3(1.4f, 0.9f, 0f);
            Shelf = shelfObject.AddComponent<FishBookShelf>();
            Shelf.Rod = Rod;
            Shelf.BoxMaterial = Track(NewMaterial(new Color(0.3f, 0.85f, 0.5f)));
            shelfObject.SetActive(true);

            GameObject bulb = Box("Big Catch Lamp", new Vector3(2.4f, -0.6f, 0f), new Vector3(0.7f, 0.7f, 0.7f), null);
            bulb.SetActive(false);
            Lamp = bulb.AddComponent<BigCatchLamp>();
            Lamp.Rod = Rod;
            Lamp.Bulb = bulb.GetComponent<Renderer>();
            Lamp.OnMaterial = Track(NewMaterial(new Color(1f, 0.85f, 0.25f)));
            Lamp.OffMaterial = Track(NewMaterial(new Color(0.25f, 0.27f, 0.33f)));
            Lamp.Bulb.sharedMaterial = Lamp.OffMaterial;
            bulb.SetActive(true);
        }

        void Update()
        {
            Keyboard keyboard = Keyboard.current;
            if (keyboard != null && keyboard[Key.M].wasPressedThisFrame) Lamp.enabled = !Lamp.enabled;
        }

        GameObject Box(string name, Vector3 position, Vector3 scale, Material material)
        {
            GameObject box = GameObject.CreatePrimitive(PrimitiveType.Cube);
            box.name = name;
            box.transform.SetParent(transform, false);
            box.transform.localPosition = position;
            box.transform.localScale = scale;
            Destroy(box.GetComponent<Collider>());
            if (material != null) box.GetComponent<Renderer>().sharedMaterial = material;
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
