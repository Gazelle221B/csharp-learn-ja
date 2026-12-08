// Adapted from Jasper Flick, Catlike Coding Marching Squares 5. Code license: MIT-0.
using UnityEngine;

namespace CSharpLearn.MarchingSquares.BeingColorful
{
    public sealed class MarchingSquares05Scene : MonoBehaviour
    {
        public float mapSize = 2f;
        public int voxelResolution = 10;
        public int chunkResolution = 2;
        [Range(0f, 180f)] public float maxFeatureAngle = 135f;
        [Range(0f, 90f)] public float maxParallelAngle = 5f;
        public float wallDepth = 0.25f;
        public bool populateDemo = true;

        public VoxelMap Map { get; private set; }
        public Camera ViewCamera { get; private set; }
        public Light KeyLight { get; private set; }

        // The last values handed to the map, so edits on either this component or the child map win.
        float forwardedFeatureAngle, forwardedParallelAngle, forwardedWallDepth;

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
            if (!Mathf.Approximately(maxParallelAngle, forwardedParallelAngle))
            {
                Map.SetMaxParallelAngle(maxParallelAngle);
                maxParallelAngle = Map.maxParallelAngle;
                forwardedParallelAngle = maxParallelAngle;
            }
            if (!Mathf.Approximately(wallDepth, forwardedWallDepth))
            {
                Map.SetWallDepth(wallDepth);
                wallDepth = Map.wallDepth;
                forwardedWallDepth = wallDepth;
            }
        }

        public static MarchingSquares05Scene Create(float size = 2f, int voxelResolution = 10,
            int chunkResolution = 2, float maxFeatureAngle = 135f, float maxParallelAngle = 5f,
            float wallDepth = 0.25f, bool populateDemo = true)
        {
            var root = new GameObject("Marching Squares 05");
            root.SetActive(false);
            var scene = root.AddComponent<MarchingSquares05Scene>();
            scene.mapSize = size;
            scene.voxelResolution = voxelResolution;
            scene.chunkResolution = chunkResolution;
            scene.maxFeatureAngle = maxFeatureAngle;
            scene.maxParallelAngle = maxParallelAngle;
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
            // The light comes from the camera side (-Y, -Z): walls facing the camera are bright.
            KeyLight.transform.rotation = Quaternion.Euler(-50f, -25f, 0f);

            var mapObject = new GameObject("Voxel Map");
            mapObject.SetActive(false);
            mapObject.transform.SetParent(transform, false);
            Map = mapObject.AddComponent<VoxelMap>();
            Map.size = mapSize;
            Map.voxelResolution = voxelResolution;
            Map.chunkResolution = chunkResolution;
            Map.maxFeatureAngle = maxFeatureAngle;
            Map.maxParallelAngle = maxParallelAngle;
            Map.wallDepth = wallDepth;
            Map.inputCamera = ViewCamera;
            Map.Initialize();
            // Keep the clamped values, so the root component shows what the map really uses.
            maxFeatureAngle = Map.maxFeatureAngle;
            maxParallelAngle = Map.maxParallelAngle;
            wallDepth = Map.wallDepth;
            forwardedFeatureAngle = maxFeatureAngle;
            forwardedParallelAngle = maxParallelAngle;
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

            // Teal square with a small square courtyard: straight walls and crisp corners.
            Stamp(new VoxelStencil(), 1, s * 0.40f, new Vector2(-0.38f * s, 0.20f * s));
            Stamp(new VoxelStencil(), 0, s * 0.10f, new Vector2(-0.52f * s, 0.34f * s));

            // A coral circle painted over the teal square across the vertical chunk seam:
            // where they touch, the two colors share one edge and no wall.
            Stamp(new VoxelStencilCircle(), 2, s * 0.40f, new Vector2(0.18f * s, 0.24f * s));

            // An emerald square across the horizontal seam overlaps both: three-color junctions.
            Stamp(new VoxelStencil(), 3, s * 0.27f, new Vector2(-0.06f * s, -0.30f * s));

            // A round pond in the coral and a separate emerald island.
            Stamp(new VoxelStencilCircle(), 0, s * 0.13f, new Vector2(0.30f * s, 0.36f * s));
            Stamp(new VoxelStencilCircle(), 3, s * 0.22f, new Vector2(0.58f * s, -0.56f * s));
        }

        void Stamp(VoxelStencil stencil, int fillType, float radius, Vector2 localCenter)
        {
            stencil.Initialize(fillType, radius);
            Map.EditVoxels(new Vector3(localCenter.x, localCenter.y, 0f), stencil);
        }
    }
}
