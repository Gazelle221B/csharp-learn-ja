using UnityEngine;
using System.Collections.Generic;
using System;

namespace CSharpLearn.HexMap.RegionsAndErosion
{
    [RequireComponent(typeof(MeshFilter), typeof(MeshRenderer))]
    public sealed class HexMesh : MonoBehaviour {

        public bool useCollider, useCellData, useUVCoordinates, useUV2Coordinates;
        public Vector3 CellIndices { get; set; }
        public bool AutoCellWeights { get; set; }
        [NonSerialized] List<Vector3> cellIndices;

        [NonSerialized] List<Vector3> vertices;
        [NonSerialized] List<Color> colors;
        [NonSerialized] List<Vector2> uvs, uv2s;
        [NonSerialized] List<int> triangles;

        Mesh hexMesh;
        public Mesh Mesh => hexMesh;
        MeshCollider meshCollider;

        void Awake()
        {
            hexMesh = new Mesh { name = "Hex Mesh", indexFormat = UnityEngine.Rendering.IndexFormat.UInt32 };
            GetComponent<MeshFilter>().sharedMesh = hexMesh;
        }
        public void Configure(bool collider, bool colors, bool uv)
        {
            useCollider = collider;
            useCellData = colors;
            useUVCoordinates = uv;
            if (useCollider) meshCollider = gameObject.AddComponent<MeshCollider>();
        }

        public void Clear () {
            hexMesh.Clear();
            vertices = ListPool<Vector3>.Get();
            if (useCellData) {
                colors = ListPool<Color>.Get();
            }
            if (useUVCoordinates) {
                uvs = ListPool<Vector2>.Get();
            }
            if (useUV2Coordinates) uv2s = ListPool<Vector2>.Get();
            if (useCellData) cellIndices = ListPool<Vector3>.Get();
            triangles = ListPool<int>.Get();
        }

        public void Apply () {
            hexMesh.SetVertices(vertices);
            ListPool<Vector3>.Add(vertices);
            if (useCellData) {
                hexMesh.SetColors(colors);
                ListPool<Color>.Add(colors);
            }
            if (useUVCoordinates) {
                hexMesh.SetUVs(0, uvs);
                ListPool<Vector2>.Add(uvs);
            }
            if (useUV2Coordinates)
            {
                hexMesh.SetUVs(1, uv2s);
                ListPool<Vector2>.Add(uv2s);
            }
            if (useCellData)
            {
                hexMesh.SetUVs(2, cellIndices);
                ListPool<Vector3>.Add(cellIndices);
            }
            hexMesh.SetTriangles(triangles, 0);
            ListPool<int>.Add(triangles);
            hexMesh.RecalculateNormals();
            hexMesh.RecalculateBounds();
            if (useCollider) {
                meshCollider.sharedMesh = null;
                meshCollider.sharedMesh = hexMesh;
            }
        }

        public void AddTriangle (Vector3 v1, Vector3 v2, Vector3 v3) {
            int vertexIndex = vertices.Count;
            vertices.Add(HexMetrics.Perturb(v1));
            vertices.Add(HexMetrics.Perturb(v2));
            vertices.Add(HexMetrics.Perturb(v3));
            AddCellIndices(vertices.Count - vertexIndex);
            triangles.Add(vertexIndex);
            triangles.Add(vertexIndex + 1);
            triangles.Add(vertexIndex + 2);
        }

        public void AddTriangleUnperturbed (Vector3 v1, Vector3 v2, Vector3 v3) {
            int vertexIndex = vertices.Count;
            vertices.Add(v1);
            vertices.Add(v2);
            vertices.Add(v3);
            AddCellIndices(vertices.Count - vertexIndex);
            triangles.Add(vertexIndex);
            triangles.Add(vertexIndex + 1);
            triangles.Add(vertexIndex + 2);
        }

        public void AddTriangleColor (Color color) {
            colors.Add(color);
            colors.Add(color);
            colors.Add(color);
        }

        public void AddTriangleColor (Color c1, Color c2, Color c3) {
            colors.Add(c1);
            colors.Add(c2);
            colors.Add(c3);
        }

        public void AddTriangleUV (Vector2 uv1, Vector2 uv2, Vector2 uv3) {
            uvs.Add(uv1);
            uvs.Add(uv2);
            uvs.Add(uv3);
        }

        public void AddQuad (Vector3 v1, Vector3 v2, Vector3 v3, Vector3 v4) {
            int vertexIndex = vertices.Count;
            vertices.Add(HexMetrics.Perturb(v1));
            vertices.Add(HexMetrics.Perturb(v2));
            vertices.Add(HexMetrics.Perturb(v3));
            vertices.Add(HexMetrics.Perturb(v4));
            AddCellIndices(vertices.Count - vertexIndex);
            triangles.Add(vertexIndex);
            triangles.Add(vertexIndex + 2);
            triangles.Add(vertexIndex + 1);
            triangles.Add(vertexIndex + 1);
            triangles.Add(vertexIndex + 2);
            triangles.Add(vertexIndex + 3);
        }

        public void AddQuadColor (Color color) {
            colors.Add(color);
            colors.Add(color);
            colors.Add(color);
            colors.Add(color);
        }

        public void AddQuadColor (Color c1, Color c2) {
            colors.Add(c1);
            colors.Add(c1);
            colors.Add(c2);
            colors.Add(c2);
        }

        public void AddQuadColor (Color c1, Color c2, Color c3, Color c4) {
            colors.Add(c1);
            colors.Add(c2);
            colors.Add(c3);
            colors.Add(c4);
        }

        public void AddQuadUV (Vector2 uv1, Vector2 uv2, Vector2 uv3, Vector2 uv4) {
            uvs.Add(uv1);
            uvs.Add(uv2);
            uvs.Add(uv3);
            uvs.Add(uv4);
        }

        public void AddQuadUV (float uMin, float uMax, float vMin, float vMax) {
            uvs.Add(new Vector2(uMin, vMin));
            uvs.Add(new Vector2(uMax, vMin));
            uvs.Add(new Vector2(uMin, vMax));
            uvs.Add(new Vector2(uMax, vMax));
        }
        public void AddTriangleUV2(Vector2 a, Vector2 b, Vector2 c)
        {
            uv2s.Add(a);
            uv2s.Add(b);
            uv2s.Add(c);
        }
        public void AddQuadUV2(Vector2 a, Vector2 b, Vector2 c, Vector2 d)
        {
            uv2s.Add(a);
            uv2s.Add(b);
            uv2s.Add(c);
            uv2s.Add(d);
        }
        public void AddQuadUnperturbed(Vector3 a, Vector3 b, Vector3 c, Vector3 d)
        {
            int index = vertices.Count;
            vertices.Add(a);
            vertices.Add(b);
            vertices.Add(c);
            vertices.Add(d);
            AddCellIndices(vertices.Count - index);
            triangles.Add(index);
            triangles.Add(index + 2);
            triangles.Add(index + 1);
            triangles.Add(index + 1);
            triangles.Add(index + 2);
            triangles.Add(index + 3);
        }
        void AddCellIndices(int count)
        {
            if (!useCellData) return;
            for (int i = 0; i < count; i++)
            {
                cellIndices.Add(CellIndices);
                if (AutoCellWeights) colors.Add(Color.red);
            }
        }
        public void AddTriangleCellData(Vector3 indices, Color a, Color b, Color c)
        {
            for (int i = cellIndices.Count - 3; i < cellIndices.Count; i++) cellIndices[i] = indices;
            colors[colors.Count - 3] = a;
            colors[colors.Count - 2] = b;
            colors[colors.Count - 1] = c;
        }
        public void AddTriangleCellData(Vector3 indices, Color weights) => AddTriangleCellData(indices, weights, weights, weights);
        public void AddQuadCellData(Vector3 indices, Color a, Color b, Color c, Color d)
        {
            for (int i = cellIndices.Count - 4; i < cellIndices.Count; i++) cellIndices[i] = indices;
            colors[colors.Count - 4] = a;
            colors[colors.Count - 3] = b;
            colors[colors.Count - 2] = c;
            colors[colors.Count - 1] = d;
        }
        public void AddQuadCellData(Vector3 indices, Color a, Color b) => AddQuadCellData(indices, a, a, b, b);
        void OnDestroy()
        {
            if (hexMesh != null) Destroy(hexMesh);
        }
    }

}
