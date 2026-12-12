using System.Collections.Generic;
using UnityEngine;
using Object = UnityEngine.Object;

namespace CSharpLearn.GamePatterns.DoubleBuffer
{
    // 第3回の場面です。空のゲームオブジェクトにこのコンポーネントを付けて Play を押すと、
    // 電飾の列を 2 本作ります。上は二重バッファーで進める列、下は 1 つの配列のまま書き換える列です。
    public sealed class GamePatterns03Scene : MonoBehaviour
    {
        [SerializeField] int count = 9;
        [SerializeField] float interval = 0.25f;

        readonly List<Object> owned = new List<Object>();

        public LampStrip Buffered { get; private set; }
        public LampStrip OneArray { get; private set; }

        void Awake()
        {
            var cameraObject = new GameObject("Main Camera", typeof(Camera));
            cameraObject.tag = "MainCamera";
            cameraObject.transform.SetParent(transform, false);
            cameraObject.transform.localPosition = new Vector3((count - 1) * 0.5f, 0f, -10f);
            var view = cameraObject.GetComponent<Camera>();
            view.orthographic = true;
            view.orthographicSize = 2.8f;
            view.clearFlags = CameraClearFlags.SolidColor;
            view.backgroundColor = new Color(0.06f, 0.06f, 0.1f);

            Material on = Track(NewMaterial(new Color(1f, 0.82f, 0.35f)));
            Material off = Track(NewMaterial(new Color(0.2f, 0.21f, 0.28f)));
            Buffered = Strip("Buffered Strip", 0.8f, false, on, off);
            OneArray = Strip("One Array Strip", -0.8f, true, on, off);
        }

        LampStrip Strip(string name, float y, bool inPlace, Material on, Material off)
        {
            var stripObject = new GameObject(name);
            stripObject.transform.SetParent(transform, false);
            stripObject.transform.localPosition = new Vector3(0f, y, 0f);
            // 動いていない(非アクティブの)物に付けると、Awake は SetActive(true) まで待ちます。
            // その間に電球の数や間隔を決めておき、Awake で配列を作らせます。
            stripObject.SetActive(false);
            var strip = stripObject.AddComponent<LampStrip>();
            strip.Count = count;
            strip.InPlace = inPlace;
            strip.Interval = interval;
            strip.OnMaterial = on;
            strip.OffMaterial = off;
            for (int i = 0; i < count; i++)
            {
                // CreatePrimitive は、箱や球をコードで作る命令です。当たり判定は使わないので外します。
                GameObject lamp = GameObject.CreatePrimitive(PrimitiveType.Sphere);
                lamp.name = "Lamp " + i;
                lamp.transform.SetParent(stripObject.transform, false);
                lamp.transform.localPosition = new Vector3(i, 0f, 0f);
                lamp.transform.localScale = Vector3.one * 0.7f;
                Destroy(lamp.GetComponent<Collider>());
                strip.AddLamp(lamp.GetComponent<Renderer>());
            }
            stripObject.SetActive(true);
            strip.Draw();
            return strip;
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
