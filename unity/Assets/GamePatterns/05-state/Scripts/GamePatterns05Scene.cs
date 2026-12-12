using System.Collections.Generic;
using UnityEngine;
using Object = UnityEngine.Object;

namespace CSharpLearn.GamePatterns.State
{
    // 第5回の場面です。空のゲームオブジェクトにこのコンポーネントを付けて Play を押すと、
    // カメラ・発着台・ドローン・充電の線と、10 マスの電池の目盛りを作ります。
    // キーは Drone を見てください(U・L・C・P)。
    public sealed class GamePatterns05Scene : MonoBehaviour
    {
        public const int MeterCells = 10;

        readonly List<Object> owned = new List<Object>();
        readonly List<Renderer> cells = new List<Renderer>();
        Material fullMaterial, emptyMaterial, lowMaterial;

        public Drone Drone { get; private set; }
        public int LitCells { get; private set; }

        void Awake()
        {
            var cameraObject = new GameObject("Main Camera", typeof(Camera));
            cameraObject.tag = "MainCamera";
            cameraObject.transform.SetParent(transform, false);
            cameraObject.transform.localPosition = new Vector3(0f, 0.6f, -10f);
            var view = cameraObject.GetComponent<Camera>();
            view.orthographic = true;
            view.orthographicSize = 2.4f;
            view.clearFlags = CameraClearFlags.SolidColor;
            view.backgroundColor = new Color(0.07f, 0.08f, 0.12f);

            fullMaterial = Track(NewMaterial(new Color(0.3f, 0.85f, 0.5f)));
            lowMaterial = Track(NewMaterial(new Color(1f, 0.6f, 0.2f)));
            emptyMaterial = Track(NewMaterial(new Color(0.22f, 0.24f, 0.3f)));

            // 発着台と、充電器(右の箱)です。
            Box("Pad", transform, new Vector3(0f, -0.45f, 0f), new Vector3(2.2f, 0.15f, 1f), Track(NewMaterial(new Color(0.5f, 0.52f, 0.58f))));
            Box("Charger", transform, new Vector3(2.4f, -0.1f, 0f), new Vector3(0.5f, 0.6f, 0.5f), Track(NewMaterial(new Color(0.35f, 0.6f, 1f))));
            GameObject cable = Box("Cable", transform, new Vector3(1.2f, -0.2f, 0f), new Vector3(1.9f, 0.06f, 0.06f), Track(NewMaterial(new Color(0.35f, 0.6f, 1f))));
            cable.SetActive(false);

            var droneObject = new GameObject("Drone");
            droneObject.transform.SetParent(transform, false);
            Drone = droneObject.AddComponent<Drone>();
            GameObject body = Box("Body", droneObject.transform, Vector3.zero, new Vector3(0.9f, 0.3f, 0.6f), Track(NewMaterial(new Color(0.9f, 0.92f, 0.95f))));
            GameObject propeller = Box("Propeller", body.transform, new Vector3(0f, 0.9f, 0f), new Vector3(1.8f, 0.25f, 0.2f), Track(NewMaterial(new Color(1f, 0.85f, 0.25f))));
            Drone.Body = body.transform;
            Drone.PropellerBar = propeller.transform;
            Drone.CableObject = cable;

            // 電池の目盛り(左から 1 マス = 10)です。
            for (int i = 0; i < MeterCells; i++)
            {
                GameObject cell = Box("Cell", transform, new Vector3(-2.7f + i * 0.6f, -1.5f, 0f), new Vector3(0.5f, 0.3f, 0.2f), emptyMaterial);
                cells.Add(cell.GetComponent<Renderer>());
            }
        }

        // ドローンが動いた後に、電池の目盛りを塗ります。残り 20 以下は橙色にします。
        void LateUpdate()
        {
            LitCells = Mathf.CeilToInt(Drone.Battery / 10f);
            Material lit = Drone.Battery <= 20f ? lowMaterial : fullMaterial;
            for (int i = 0; i < cells.Count; i++) cells[i].sharedMaterial = i < LitCells ? lit : emptyMaterial;
        }

        GameObject Box(string name, Transform parent, Vector3 position, Vector3 scale, Material material)
        {
            GameObject box = GameObject.CreatePrimitive(PrimitiveType.Cube);
            box.name = name;
            box.transform.SetParent(parent, false);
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
