using System.Collections.Generic;
using UnityEngine;
using Object = UnityEngine.Object;

namespace CSharpLearn.GamePatterns.UpdateMethod
{
    // 第2回の場面です。空のゲームオブジェクトにこのコンポーネントを付けて Play を押すと、
    // カメラと地面を作り、決まった間隔でロケットを打ち上げます。
    // 動きはロケット・火花・煙がそれぞれの Update(と LateUpdate)に持っていて、この場面は物を作るだけです。
    public sealed class FireworksShow : MonoBehaviour
    {
        [SerializeField] bool autoLaunch = true;
        [SerializeField] float interval = 0.5f; // 打ち上げる間隔(秒)
        [SerializeField] float[] lanes = { -2f, 0f, 2f };

        readonly List<Object> owned = new List<Object>();
        Material rocketMaterial, sparkMaterial, smokeMaterial;
        float timer;
        int launched;

        public bool AutoLaunch { get => autoLaunch; set => autoLaunch = value; }

        void Awake()
        {
            var cameraObject = new GameObject("Main Camera", typeof(Camera));
            cameraObject.tag = "MainCamera";
            cameraObject.transform.SetParent(transform, false);
            cameraObject.transform.localPosition = new Vector3(0f, 1.8f, -10f);
            var view = cameraObject.GetComponent<Camera>();
            view.orthographic = true;
            view.orthographicSize = 2.6f;
            view.clearFlags = CameraClearFlags.SolidColor;
            view.backgroundColor = new Color(0.04f, 0.05f, 0.1f);

            rocketMaterial = Track(NewMaterial(new Color(1f, 0.75f, 0.3f)));
            sparkMaterial = Track(NewMaterial(new Color(1f, 0.45f, 0.65f)));
            smokeMaterial = Track(NewMaterial(new Color(0.6f, 0.62f, 0.7f)));
            Shape("Ground", PrimitiveType.Cube, new Vector3(0f, -0.35f, 0f), new Vector3(8f, 0.1f, 0.5f), Track(NewMaterial(new Color(0.25f, 0.3f, 0.28f))));
        }

        void Update()
        {
            // 場面にも Update があり、「決まった間隔で打ち上げる」を受け持ちます。
            if (!autoLaunch) return;
            timer -= Time.deltaTime;
            if (timer > 0f) return;
            timer += interval;
            Launch(lanes[launched % lanes.Length]);
            launched++;
        }

        public Rocket Launch(float x)
        {
            GameObject body = Shape("Rocket", PrimitiveType.Cube, new Vector3(x, 0f, 0f), new Vector3(0.18f, 0.4f, 0.18f), rocketMaterial);
            var rocket = body.AddComponent<Rocket>();
            rocket.Show = this;
            GameObject cloud = Shape("Smoke", PrimitiveType.Sphere, new Vector3(x, -0.45f, 0f), Vector3.one * 0.22f, smokeMaterial);
            cloud.AddComponent<Smoke>().Target = body.transform;
            return rocket;
        }

        public Spark AddSpark(Vector3 position, Vector3 direction)
        {
            GameObject body = Shape("Spark", PrimitiveType.Sphere, position, Vector3.one * 0.16f, sparkMaterial);
            var spark = body.AddComponent<Spark>();
            spark.Direction = direction;
            return spark;
        }

        GameObject Shape(string name, PrimitiveType type, Vector3 position, Vector3 scale, Material material)
        {
            // CreatePrimitive は、箱や球をコードで作る命令です。当たり判定は使わないので外します。
            GameObject shape = GameObject.CreatePrimitive(type);
            shape.name = name;
            shape.transform.SetParent(transform, false);
            shape.transform.localPosition = position;
            shape.transform.localScale = scale;
            Destroy(shape.GetComponent<Collider>());
            shape.GetComponent<Renderer>().sharedMaterial = material;
            return shape;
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
