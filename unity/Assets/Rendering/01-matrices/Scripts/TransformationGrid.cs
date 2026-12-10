// Adapted from Jasper Flick, Catlike Coding Rendering 1. Code license: MIT-0.
using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;

namespace CSharpLearn.Rendering.Matrices
{
    public sealed class TransformationGrid : MonoBehaviour
    {
        // これより遠くへ飛んだ点（z = 0 の近くを透視投影した点など）は描きません。
        const float VisibleLimit = 10000f;
        static readonly int BaseColorId = Shader.PropertyToID("_BaseColor");

        [Min(1)] public int gridResolution = 10;
        public float pointScale = 0.5f;
        // 空のままなら URP/Lit のマテリアルを 1 個作って使います。
        public Material pointMaterial;

        readonly List<Transform> points = new List<Transform>();
        readonly List<MeshRenderer> renderers = new List<MeshRenderer>();
        readonly List<Transformation> transformations = new List<Transformation>();
        Mesh cubeMesh;
        Material ownedMaterial;
        Matrix4x4 combined = Matrix4x4.identity;
        int builtResolution;

        public int PointCount => points.Count;
        public int GridResolution => builtResolution > 0 ? builtResolution : Mathf.Max(1, gridResolution);
        public Matrix4x4 CombinedMatrix => combined;
        public Material OwnedMaterial => ownedMaterial;

        void Awake()
        {
            Refresh();
        }

        void Update()
        {
            Refresh();
        }

        // 点が足りなければ作り直し、行列を作り直して、全部の点を置き直します。
        public void Refresh()
        {
            gridResolution = Mathf.Max(1, gridResolution);
            if (builtResolution != gridResolution) Rebuild();
            UpdateTransformation();

            int resolution = builtResolution;
            int index = 0;
            for (int z = 0; z < resolution; z++)
            {
                for (int y = 0; y < resolution; y++)
                {
                    for (int x = 0; x < resolution; x++, index++)
                    {
                        Place(index, combined.MultiplyPoint(GetCoordinates(x, y, z)));
                    }
                }
            }
        }

        // 付いている順に掛けます。後の行列ほど左側に置くので M = T_n × … × T_1 × T_0 です。
        public void UpdateTransformation()
        {
            GetComponents(transformations);
            combined = Matrix4x4.identity;
            foreach (Transformation transformation in transformations)
            {
                if (transformation.enabled) combined = transformation.Matrix * combined;
            }
        }

        // 格子の中心が原点に来る座標です。間隔は 1 です。
        public Vector3 GetCoordinates(int x, int y, int z)
        {
            float center = (GridResolution - 1) * 0.5f;
            return new Vector3(x - center, y - center, z - center);
        }

        // index = z × 解像度² + y × 解像度 + x
        public Vector3 GetPointLocalPosition(int index) => points[index].localPosition;

        void Place(int index, Vector3 position)
        {
            bool visible = IsVisible(position.x) && IsVisible(position.y) && IsVisible(position.z);
            renderers[index].enabled = visible;
            points[index].localScale = Vector3.one * pointScale;
            if (visible) points[index].localPosition = position;
        }

        // NaN はどの比較も false になるので、ここで一緒に外れます。
        static bool IsVisible(float value) => Mathf.Abs(value) <= VisibleLimit;

        void Rebuild()
        {
            DestroyPoints();
            if (cubeMesh == null) cubeMesh = LoadCubeMesh();
            Material material = pointMaterial != null ? pointMaterial : EnsureOwnedMaterial();

            int resolution = gridResolution;
            builtResolution = resolution;
            var block = new MaterialPropertyBlock();
            for (int z = 0; z < resolution; z++)
            {
                for (int y = 0; y < resolution; y++)
                {
                    for (int x = 0; x < resolution; x++)
                    {
                        var point = new GameObject("Point", typeof(MeshFilter), typeof(MeshRenderer));
                        point.transform.SetParent(transform, false);
                        point.GetComponent<MeshFilter>().sharedMesh = cubeMesh;
                        var meshRenderer = point.GetComponent<MeshRenderer>();
                        meshRenderer.sharedMaterial = material;
                        meshRenderer.shadowCastingMode = ShadowCastingMode.Off;
                        // マテリアルは全員で 1 個。色だけを点ごとに上書きします。
                        block.SetColor(BaseColorId, new Color(
                            Gradient(x, resolution), Gradient(y, resolution), Gradient(z, resolution)));
                        meshRenderer.SetPropertyBlock(block);
                        points.Add(point.transform);
                        renderers.Add(meshRenderer);
                    }
                }
            }
        }

        static float Gradient(int index, int resolution) =>
            resolution > 1 ? 0.1f + 0.9f * index / (resolution - 1) : 0.55f;

        // 組み込みの立方体メッシュは共有物なので、借りるだけで破棄しません。
        static Mesh LoadCubeMesh()
        {
            GameObject temporary = GameObject.CreatePrimitive(PrimitiveType.Cube);
            Mesh mesh = temporary.GetComponent<MeshFilter>().sharedMesh;
            DestroyImmediate(temporary);
            return mesh;
        }

        Material EnsureOwnedMaterial()
        {
            if (ownedMaterial != null) return ownedMaterial;
            Shader shader = Shader.Find("Universal Render Pipeline/Lit");
            if (shader == null)
            {
                throw new InvalidOperationException(
                    "URP/Lit シェーダーが見つかりません。Universal 3D プロジェクトで開いてください。");
            }
            ownedMaterial = new Material(shader) { name = "Grid Point Material" };
            return ownedMaterial;
        }

        void DestroyPoints()
        {
            foreach (Transform point in points)
            {
                if (point == null) continue;
                point.gameObject.SetActive(false);
                Destroy(point.gameObject);
            }
            points.Clear();
            renderers.Clear();
            builtResolution = 0;
        }

        void OnDestroy()
        {
            // 自分で作ったマテリアルだけを破棄します。
            if (ownedMaterial == null) return;
            if (Application.isPlaying) Destroy(ownedMaterial);
            else DestroyImmediate(ownedMaterial);
            ownedMaterial = null;
        }
    }
}
