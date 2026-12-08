// Adapted from Jasper Flick, Catlike Coding Marching Squares 3. Code license: MIT-0.
using UnityEngine;

namespace CSharpLearn.MarchingSquares.StayingSharp
{
    public sealed class MarchingSquares03Scene : MonoBehaviour
    {
        public float mapSize = 2f;
        public int voxelResolution = 10;
        public int chunkResolution = 2;
        [Range(0f, 180f)] public float maxFeatureAngle = 135f;
        public bool populateDemo = true;

        public VoxelMap Map { get; private set; }
        public Camera ViewCamera { get; private set; }

        // The last value handed to the map, so edits on either this component or the child map win.
        float forwardedFeatureAngle;

        void Awake()
        {
            Build();
        }

        void Update()
        {
            // Forward an Inspector edit on this root component to the child map during Play mode.
            if (Map == null) return;
            if (!Mathf.Approximately(maxFeatureAngle, forwardedFeatureAngle))
            {
                Map.SetMaxFeatureAngle(maxFeatureAngle);
                maxFeatureAngle = Map.maxFeatureAngle;
                forwardedFeatureAngle = maxFeatureAngle;
            }
        }

        public static MarchingSquares03Scene Create(float size = 2f, int voxelResolution = 10,
            int chunkResolution = 2, float maxFeatureAngle = 135f, bool populateDemo = true)
        {
            var root = new GameObject("Marching Squares 03");
            root.SetActive(false);
            var scene = root.AddComponent<MarchingSquares03Scene>();
            scene.mapSize = size;
            scene.voxelResolution = voxelResolution;
            scene.chunkResolution = chunkResolution;
            scene.maxFeatureAngle = maxFeatureAngle;
            scene.populateDemo = populateDemo;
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
            Map.maxFeatureAngle = maxFeatureAngle;
            Map.inputCamera = ViewCamera;
            Map.Initialize();
            forwardedFeatureAngle = maxFeatureAngle;
            mapObject.SetActive(true);

            if (populateDemo)
            {
                PopulateDemo();
            }
        }

        void PopulateDemo()
        {
            float s = mapSize * 0.5f;

            // Two overlapping squares straddle both chunk seams and keep their right-angle corners.
            Stamp(new VoxelStencil(), true, s * 0.30f, new Vector2(-0.46f * s, 0.36f * s));
            Stamp(new VoxelStencil(), true, s * 0.21f, new Vector2(-0.13f * s, 0.07f * s));

            // A square hole inside the first square produces four sharp inner corners.
            Stamp(new VoxelStencil(), false, s * 0.11f, new Vector2(-0.47f * s, 0.37f * s));

            // A smooth circle with a circular hole stays round.
            Stamp(new VoxelStencilCircle(), true, s * 0.33f, new Vector2(0.43f * s, -0.39f * s));
            Stamp(new VoxelStencilCircle(), false, s * 0.13f, new Vector2(0.45f * s, -0.37f * s));

            // A square bitten by a circle: a sharp crease where the straight edge meets the arc.
            Stamp(new VoxelStencil(), true, s * 0.22f, new Vector2(0.47f * s, 0.49f * s));
            Stamp(new VoxelStencilCircle(), false, s * 0.17f, new Vector2(0.67f * s, 0.69f * s));
        }

        void Stamp(VoxelStencil stencil, bool fill, float radius, Vector2 localCenter)
        {
            stencil.Initialize(fill, radius);
            Map.EditVoxels(new Vector3(localCenter.x, localCenter.y, 0f), stencil);
        }
    }
}
