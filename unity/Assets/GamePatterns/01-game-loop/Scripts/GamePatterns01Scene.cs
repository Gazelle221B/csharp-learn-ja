using System.Collections.Generic;
using UnityEngine;
using Object = UnityEngine.Object;

namespace CSharpLearn.GamePatterns.GameLoop
{
    // 第1回の場面です。空のゲームオブジェクトにこのコンポーネントを付けて Play を押すと、
    // カメラ・線路・ロボットを作り、FixedUpdate で進めた位置(緑の点)と、Update で描いた位置(青い線)に印を残します。
    // スペースキーで、ロボットを止めたり動かしたりできます。
    public sealed class GamePatterns01Scene : MonoBehaviour
    {
        public const int MaxMarks = 80;
        static readonly Color StepColor = new Color(0.2f, 0.8f, 0.55f);
        static readonly Color DrawColor = new Color(0.35f, 0.6f, 1f);

        [SerializeField] float speed = 6f;

        readonly List<Object> owned = new List<Object>();
        Material stepMaterial, drawMaterial;
        int marks;

        public RailRobot Robot { get; private set; }
        public int StepMarks { get; private set; }
        public int DrawMarks { get; private set; }

        void Awake()
        {
            var cameraObject = new GameObject("Main Camera", typeof(Camera));
            cameraObject.tag = "MainCamera";
            cameraObject.transform.SetParent(transform, false);
            cameraObject.transform.localPosition = new Vector3(4.5f, 0f, -10f);
            var view = cameraObject.GetComponent<Camera>();
            view.orthographic = true;
            view.orthographicSize = 3.2f;
            view.clearFlags = CameraClearFlags.SolidColor;
            view.backgroundColor = new Color(0.07f, 0.08f, 0.12f);

            stepMaterial = Track(NewMaterial(StepColor));
            drawMaterial = Track(NewMaterial(DrawColor));

            // 線路(横に長い箱)です。
            Box("Rail", new Vector3(4.5f, -0.45f, 0f), new Vector3(10f, 0.12f, 0.2f), Track(NewMaterial(new Color(0.55f, 0.55f, 0.6f))));
            GameObject body = Box("Robot", Vector3.zero, new Vector3(0.5f, 0.6f, 0.5f), Track(NewMaterial(new Color(1f, 0.7f, 0.3f))));
            Robot = body.AddComponent<RailRobot>();
            Robot.Speed = speed;
            Robot.Stepped += OnStepped;
            Robot.Drawn += OnDrawn;
        }

        // 進めた位置には、線路の下に緑の点を置きます。
        void OnStepped(float position)
        {
            if (marks >= MaxMarks) return;
            marks++;
            StepMarks++;
            Box("Step", new Vector3(position, -0.9f, 0f), Vector3.one * 0.08f, stepMaterial);
        }

        // 描いた位置には、線路の上に青い線を置きます。
        void OnDrawn(float position)
        {
            if (marks >= MaxMarks) return;
            marks++;
            DrawMarks++;
            Box("Draw", new Vector3(position, 0.75f, 0f), new Vector3(0.025f, 0.5f, 0.05f), drawMaterial);
        }

        GameObject Box(string name, Vector3 position, Vector3 scale, Material material)
        {
            // CreatePrimitive は、箱や球をコードで作る命令です。当たり判定は使わないので外します。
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
            if (Robot != null)
            {
                Robot.Stepped -= OnStepped;
                Robot.Drawn -= OnDrawn;
            }
            foreach (Object item in owned) Destroy(item);
        }
    }
}
