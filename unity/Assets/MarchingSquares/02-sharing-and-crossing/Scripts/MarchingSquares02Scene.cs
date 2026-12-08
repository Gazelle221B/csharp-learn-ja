// Adapted from Jasper Flick, Catlike Coding Marching Squares 2. Code license: MIT-0.
using UnityEngine;

namespace CSharpLearn.MarchingSquares.SharingAndCrossing
{
    public sealed class MarchingSquares02Scene : MonoBehaviour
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

        public static MarchingSquares02Scene Create(float mapSize = 2f, int voxelResolution = 8,
            int chunkResolution = 2, bool stampInitialPattern = true)
        {
            var root = new GameObject("Marching Squares 02");
            root.SetActive(false);
            var scene = root.AddComponent<MarchingSquares02Scene>();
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
                var mainCircle = new VoxelStencilCircle();
                mainCircle.Initialize(true, mapSize * 0.34f);
                Map.EditVoxels(new Vector3(-0.12f, 0.08f, 0f), mainCircle);

                var lobe = new VoxelStencilCircle();
                lobe.Initialize(true, mapSize * 0.22f);
                Map.EditVoxels(new Vector3(0.38f, -0.24f, 0f), lobe);

                var cutout = new VoxelStencilCircle();
                cutout.Initialize(false, mapSize * 0.14f);
                Map.EditVoxels(new Vector3(-0.16f, 0.12f, 0f), cutout);
            }
        }
    }
}
