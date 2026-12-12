using System.Collections.Generic;
using UnityEngine;
using UnityEngine.InputSystem;
using Object = UnityEngine.Object;

namespace CSharpLearn.GamePatterns.SubclassSandbox
{
    // 第11回の場面です。空のゲームオブジェクトにこのコンポーネントを付けて Play を押すと、
    // カメラ・7 マスの舞台・からくり人形・照明を作り、人形に芸のコンポーネント 3 つを付けます。
    // 1 で「3 歩進む」、2 で「回る」、3 で「赤い光」を演じます。
    public sealed class GamePatterns11Scene : MonoBehaviour
    {
        readonly List<Object> owned = new List<Object>();

        public PuppetStage Stage { get; private set; }
        public Trick[] Tricks { get; private set; }

        void Awake()
        {
            var cameraObject = new GameObject("Main Camera", typeof(Camera));
            cameraObject.tag = "MainCamera";
            cameraObject.transform.SetParent(transform, false);
            cameraObject.transform.localPosition = new Vector3(3f, 1f, -10f);
            var view = cameraObject.GetComponent<Camera>();
            view.orthographic = true;
            view.orthographicSize = 2.4f;
            view.clearFlags = CameraClearFlags.SolidColor;
            view.backgroundColor = new Color(0.1f, 0.06f, 0.1f);

            Stage = gameObject.AddComponent<PuppetStage>();
            Material boards = Track(NewMaterial(new Color(0.55f, 0.35f, 0.2f)));
            Material boardsDark = Track(NewMaterial(new Color(0.45f, 0.28f, 0.15f)));
            for (int x = 0; x < PuppetStage.Size; x++)
            {
                Part(transform, new Vector3(x, -0.6f, 0f), new Vector3(0.95f, 0.2f, 1f), x % 2 == 0 ? boards : boardsDark).name = "Board " + x;
            }

            // 人形: 体と、向きが分かる鼻。鼻は体の右側(+X)に付けるので、左を向くと左に出ます。
            var puppet = new GameObject("Puppet");
            puppet.transform.SetParent(transform, false);
            Part(puppet.transform, new Vector3(0f, 0f, 0f), new Vector3(0.5f, 0.9f, 0.4f), Track(NewMaterial(new Color(0.95f, 0.85f, 0.55f)))).name = "Body";
            Part(puppet.transform, new Vector3(0.3f, 0.25f, 0f), new Vector3(0.2f, 0.12f, 0.12f), Track(NewMaterial(new Color(0.9f, 0.4f, 0.3f)))).name = "Nose";
            Stage.Puppet = puppet.transform;

            // 照明: 舞台の上の板。色で、今の照明を見せます。
            GameObject lamp = Part(transform, new Vector3(3f, 2.6f, 0f), new Vector3(2.5f, 0.3f, 0.5f), Track(NewMaterial(Color.white)));
            lamp.name = "Lamp";
            Stage.Lamp = lamp.GetComponent<Renderer>();
            Stage.Show();

            // 芸は、基底クラス Trick の型の配列にまとめて持ちます。
            Tricks = new Trick[] { puppet.AddComponent<WalkThree>(), puppet.AddComponent<Spin>(), puppet.AddComponent<Spotlight>() };
        }

        void Update()
        {
            Keyboard keyboard = Keyboard.current;
            if (keyboard == null) return;
            if (keyboard[Key.Digit1].wasPressedThisFrame) Perform(0);
            if (keyboard[Key.Digit2].wasPressedThisFrame) Perform(1);
            if (keyboard[Key.Digit3].wasPressedThisFrame) Perform(2);
        }

        // 付けた順の index 番目の芸を演じます(0 = 3 歩進む、1 = 回る、2 = 赤い光)。
        public void Perform(int index) => Tricks[index].Run(Stage);

        GameObject Part(Transform parent, Vector3 position, Vector3 scale, Material material)
        {
            GameObject part = GameObject.CreatePrimitive(PrimitiveType.Cube);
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
