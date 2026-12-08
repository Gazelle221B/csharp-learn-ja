// Adapted from Jasper Flick, Catlike Coding Marching Squares 4. Code license: MIT-0.
using UnityEngine;

namespace CSharpLearn.MarchingSquares.ErectingWalls
{
    public sealed class MarchingSquares04Scene : MonoBehaviour
    {
        public float mapSize = 2f;
        public int voxelResolution = 10;
        public int chunkResolution = 2;
        [Range(0f, 180f)] public float maxFeatureAngle = 135f;
        public float wallDepth = 0.25f;
        public bool populateDemo = true;

        public VoxelMap Map { get; private set; }
        public Camera ViewCamera { get; private set; }
        public Light KeyLight { get; private set; }

        // The last values handed to the map, so edits on either this component or the child map win.
        float forwardedFeatureAngle, forwardedWallDepth;

        void Awake()
        {
            Build();
        }

        void Update()
        {
            // Forward Inspector edits on this root component to the child map during Play mode.
            if (Map == null) return;
            if (!Mathf.Approximately(maxFeatureAngle, forwardedFeatureAngle))
            {
                Map.SetMaxFeatureAngle(maxFeatureAngle);
                maxFeatureAngle = Map.maxFeatureAngle;
                forwardedFeatureAngle = maxFeatureAngle;
            }
            if (!Mathf.Approximately(wallDepth, forwardedWallDepth))
            {
                Map.SetWallDepth(wallDepth);
                wallDepth = Map.wallDepth;
                forwardedWallDepth = wallDepth;
            }
        }

        public static MarchingSquares04Scene Create(float size = 2f, int voxelResolution = 10,
            int chunkResolution = 2, float maxFeatureAngle = 135f, float wallDepth = 0.25f, bool populateDemo = true)
        {
            var root = new GameObject("Marching Squares 04");
            root.SetActive(false);
            var scene = root.AddComponent<MarchingSquares04Scene>();
            scene.mapSize = size;
            scene.voxelResolution = voxelResolution;
            scene.chunkResolution = chunkResolution;
            scene.maxFeatureAngle = maxFeatureAngle;
            scene.wallDepth = wallDepth;
            scene.populateDemo = populateDemo;
            scene.Build();
            root.SetActive(true);
            return scene;
        }

        public void Build()
        {
            if (Map != null) return;

            // An angled perspective view: the top surface faces -Z, the walls reach back into +Z.
            var cameraObject = new GameObject("Main Camera", typeof(Camera));
            cameraObject.tag = "MainCamera";
            cameraObject.transform.SetParent(transform, false);
            ViewCamera = cameraObject.GetComponent<Camera>();
            Vector3 eye = new Vector3(0.48f, -1.05f, -2.25f) * (mapSize * 0.5f);
            Vector3 target = new Vector3(0f, -0.05f, 0.10f) * (mapSize * 0.5f);
            ViewCamera.transform.SetPositionAndRotation(eye, Quaternion.LookRotation(target - eye, Vector3.up));
            ViewCamera.orthographic = false;
            ViewCamera.fieldOfView = 42f;
            ViewCamera.nearClipPlane = 0.05f;
            ViewCamera.farClipPlane = 50f;
            ViewCamera.clearFlags = CameraClearFlags.SolidColor;
            ViewCamera.backgroundColor = new Color32(26, 36, 51, 255);

            var lightObject = new GameObject("Directional Light", typeof(Light));
            lightObject.transform.SetParent(transform, false);
            KeyLight = lightObject.GetComponent<Light>();
            KeyLight.type = LightType.Directional;
            KeyLight.intensity = 1.35f;
            KeyLight.shadows = LightShadows.None;
            // The light comes from the camera side (-Y, -Z) and slightly from +X: walls facing -Y are bright,
            // walls facing +X stay dimmer, so a split-normal corner shows a crisp change in brightness.
            KeyLight.transform.rotation = Quaternion.Euler(-50f, -25f, 0f);

            var mapObject = new GameObject("Voxel Map");
            mapObject.SetActive(false);
            mapObject.transform.SetParent(transform, false);
            Map = mapObject.AddComponent<VoxelMap>();
            Map.size = mapSize;
            Map.voxelResolution = voxelResolution;
            Map.chunkResolution = chunkResolution;
            Map.maxFeatureAngle = maxFeatureAngle;
            Map.wallDepth = wallDepth;
            Map.inputCamera = ViewCamera;
            Map.Initialize();
            forwardedFeatureAngle = maxFeatureAngle;
            forwardedWallDepth = wallDepth;
            mapObject.SetActive(true);

            if (populateDemo)
            {
                PopulateDemo();
            }
        }

        void PopulateDemo()
        {
            float s = mapSize * 0.5f;

            // A square island with a square courtyard: straight walls and split-normal corners.
            Stamp(new VoxelStencil(), true, s * 0.32f, new Vector2(-0.44f * s, 0.30f * s));
            Stamp(new VoxelStencil(), false, s * 0.12f, new Vector2(-0.45f * s, 0.31f * s));

            // A round island with a round pond: smooth walls with interpolated normals.
            Stamp(new VoxelStencilCircle(), true, s * 0.36f, new Vector2(0.40f * s, -0.30f * s));
            Stamp(new VoxelStencilCircle(), false, s * 0.14f, new Vector2(0.42f * s, -0.28f * s));

            // A square bitten by a circle across the chunk seams: straight, curved and creased walls.
            Stamp(new VoxelStencil(), true, s * 0.21f, new Vector2(0.03f * s, 0.43f * s));
            Stamp(new VoxelStencilCircle(), false, s * 0.15f, new Vector2(0.21f * s, 0.61f * s));
        }

        void Stamp(VoxelStencil stencil, bool fill, float radius, Vector2 localCenter)
        {
            stencil.Initialize(fill, radius);
            Map.EditVoxels(new Vector3(localCenter.x, localCenter.y, 0f), stencil);
        }
    }
}
