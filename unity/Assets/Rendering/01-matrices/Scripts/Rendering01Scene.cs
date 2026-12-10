// Adapted from Jasper Flick, Catlike Coding Rendering 1. Code license: MIT-0.
using System;
using UnityEngine;

namespace CSharpLearn.Rendering.Matrices
{
    // 空のゲームオブジェクトに付けて Play を押すと、格子・変換・カメラ・光をそろえます。
    public sealed class Rendering01Scene : MonoBehaviour
    {
        [Min(1)] public int gridResolution = 10;
        public bool usePerspective = true;
        public bool includeCameraTransform;

        public TransformationGrid Grid { get; private set; }
        public ScaleTransformation Scale { get; private set; }
        public RotationTransformation Rotation { get; private set; }
        public PositionTransformation Position { get; private set; }
        public CameraTransformation Projection { get; private set; }
        public Camera ViewCamera { get; private set; }
        public Light KeyLight { get; private set; }
        public Material PointMaterial { get; private set; }

        void Awake()
        {
            Build();
        }

        public static Rendering01Scene Create(int gridResolution = 10, bool usePerspective = true,
            bool includeCameraTransform = false)
        {
            var root = new GameObject("Rendering 01");
            root.SetActive(false);
            var scene = root.AddComponent<Rendering01Scene>();
            scene.gridResolution = gridResolution;
            scene.usePerspective = usePerspective;
            scene.includeCameraTransform = includeCameraTransform;
            scene.Build();
            root.SetActive(true);
            return scene;
        }

        public void Build()
        {
            if (Grid != null) return;

            var cameraObject = new GameObject("Main Camera", typeof(Camera));
            cameraObject.tag = "MainCamera";
            cameraObject.transform.SetParent(transform, false);
            // z がマイナスの側から +Z の方向を見ます。
            cameraObject.transform.localPosition = new Vector3(0f, 0f, -12f);
            ViewCamera = cameraObject.GetComponent<Camera>();
            ViewCamera.orthographic = false;
            ViewCamera.fieldOfView = 40f;
            ViewCamera.clearFlags = CameraClearFlags.SolidColor;
            ViewCamera.backgroundColor = new Color32(26, 36, 51, 255);

            var lightObject = new GameObject("Directional Light", typeof(Light));
            lightObject.transform.SetParent(transform, false);
            lightObject.transform.localRotation = Quaternion.Euler(40f, -25f, 0f);
            KeyLight = lightObject.GetComponent<Light>();
            KeyLight.type = LightType.Directional;
            KeyLight.intensity = 1.3f;
            KeyLight.shadows = LightShadows.None;

            var gridObject = new GameObject("Transformation Grid");
            gridObject.SetActive(false);
            gridObject.transform.SetParent(transform, false);
            Grid = gridObject.AddComponent<TransformationGrid>();
            Grid.gridResolution = Mathf.Max(1, gridResolution);
            Grid.pointScale = 0.25f;
            Grid.pointMaterial = CreatePointMaterial();

            // 付けた順に掛かります: 拡大縮小 → 回転 → 平行移動 → カメラ投影。
            Scale = gridObject.AddComponent<ScaleTransformation>();
            Scale.scale = new Vector3(0.6f, 0.6f, 0.6f);
            Rotation = gridObject.AddComponent<RotationTransformation>();
            Rotation.rotation = new Vector3(25f, -35f, 0f);
            Position = gridObject.AddComponent<PositionTransformation>();
            // 透視投影を試せるように、全部の点を z > 0 の側へ送っておきます。
            Position.position = new Vector3(0f, 0f, 8f);
            Projection = gridObject.AddComponent<CameraTransformation>();
            Projection.focalLength = 7f;
            Projection.perspective = usePerspective;
            Projection.enabled = includeCameraTransform;

            gridObject.SetActive(true);
            Grid.Refresh();
        }

        Material CreatePointMaterial()
        {
            Shader shader = Shader.Find("Universal Render Pipeline/Lit");
            if (shader == null)
            {
                throw new InvalidOperationException(
                    "URP/Lit シェーダーが見つかりません。Universal 3D プロジェクトで開いてください。");
            }
            PointMaterial = new Material(shader) { name = "Rendering 01 Point Material" };
            return PointMaterial;
        }

        void OnDestroy()
        {
            // このシーンが作ったマテリアルを、このシーンが破棄します。
            if (PointMaterial == null) return;
            if (Application.isPlaying) Destroy(PointMaterial);
            else DestroyImmediate(PointMaterial);
        }
    }
}
