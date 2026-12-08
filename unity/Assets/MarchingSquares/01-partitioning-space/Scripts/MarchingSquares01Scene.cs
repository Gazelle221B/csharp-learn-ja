// Adapted from Jasper Flick, Catlike Coding Marching Squares. Code license: MIT-0.
using UnityEngine;

namespace CSharpLearn.MarchingSquares.PartitioningSpace
{
    public sealed class MarchingSquares01Scene : MonoBehaviour
    {
        public float mapSize = 2f;
        public int voxelResolution = 8;
        public int chunkResolution = 2;
        public bool stampInitialPattern = true;

        public VoxelMap Map { get; private set; }
        public Camera ViewCamera { get; private set; }

        void Awake()
        {
            Build();
        }

        public static MarchingSquares01Scene Create(float mapSize = 2f, int voxelResolution = 8,
            int chunkResolution = 2, bool stampInitialPattern = true)
        {
            var root = new GameObject("Marching Squares 01");
            root.SetActive(false);
            var scene = root.AddComponent<MarchingSquares01Scene>();
            scene.mapSize = mapSize;
            scene.voxelResolution = voxelResolution;
            scene.chunkResolution = chunkResolution;
            scene.stampInitialPattern = stampInitialPattern;
            scene.Build();
            root.SetActive(true);
            return scene;
        }

        public void Build()
        {
            if (Map != null) return;

            var cameraObject = new GameObject("Main Camera", typeof(Camera));
            cameraObject.tag = "MainCamera";
            cameraObject.transform.SetParent(transform, false);
            ViewCamera = cameraObject.GetComponent<Camera>();
            ViewCamera.transform.position = new Vector3(0f, 0f, -10f);
            ViewCamera.transform.rotation = Quaternion.identity;
            ViewCamera.orthographic = true;
            ViewCamera.orthographicSize = mapSize * 0.65f;
            ViewCamera.clearFlags = CameraClearFlags.SolidColor;
            ViewCamera.backgroundColor = new Color32(26, 36, 51, 255);

            var lightObject = new GameObject("Directional Light", typeof(Light));
            lightObject.transform.SetParent(transform, false);
            Light light = lightObject.GetComponent<Light>();
            light.type = LightType.Directional;
            light.intensity = 1.3f;
            light.shadows = LightShadows.None;
            light.transform.rotation = Quaternion.Euler(20f, -20f, 0f);

            var mapObject = new GameObject("Voxel Map");
            mapObject.SetActive(false);
            mapObject.transform.SetParent(transform, false);
            Map = mapObject.AddComponent<VoxelMap>();
            Map.size = mapSize;
            Map.voxelResolution = voxelResolution;
            Map.chunkResolution = chunkResolution;
            Map.inputCamera = ViewCamera;
            Map.Initialize();
            mapObject.SetActive(true);

            if (stampInitialPattern)
            {
                var circle = new VoxelStencilCircle();
                circle.Initialize(true, Mathf.Max(2, voxelResolution / 2));
                Map.EditVoxels(new Vector3(-0.18f, 0.12f, 0f), circle);

                var square = new VoxelStencil();
                square.Initialize(true, Mathf.Max(1, voxelResolution / 4));
                Map.EditVoxels(new Vector3(0.42f, -0.32f, 0f), square);

                var hole = new VoxelStencilCircle();
                hole.Initialize(false, Mathf.Max(1, voxelResolution / 5));
                Map.EditVoxels(new Vector3(-0.18f, 0.12f, 0f), hole);
            }
        }
    }
}
