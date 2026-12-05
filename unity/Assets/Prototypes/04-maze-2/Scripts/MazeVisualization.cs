using System.Collections.Generic;
using UnityEngine;

namespace CSharpLearn.Prototypes.Maze2
{
    public sealed class MazeVisualization : MonoBehaviour
    {
        readonly List<GameObject> cells = new List<GameObject>();
        Material material;
        public bool ShowCeiling = true;
        public int CellCount => cells.Count;
        public void Visualize(Maze maze)
        {
            if (!material)
            {
                material = new Material(Shader.Find("Universal Render Pipeline/Lit"));
                material.SetColor("_BaseColor", new Color(0.72f, 0.74f, 0.76f));
                material.SetFloat("_Smoothness", 0f);
                material.SetFloat("_SpecularHighlights", 0f);
                material.SetFloat("_EnvironmentReflections", 0f);
            }
            for (int i = 0; i < maze.Length; i++)
            {
                GameObject root;
                if (i < cells.Count) root = cells[i];
                else { root = new GameObject("Cell " + i); root.transform.SetParent(transform); cells.Add(root); }
                root.SetActive(true);
                root.transform.localPosition = maze.Position(i);
                int part = 0;
                Cube(root, part++, new Vector3(0, -0.05f, 0), new Vector3(2f, 0.1f, 2f));
                if (ShowCeiling) Cube(root, part++, new Vector3(0, 2.05f, 0), new Vector3(2f, 0.1f, 2f));
                MazeFlags flags = maze[i];
                for (int d = 0; d < 4; d++)
                {
                    if ((flags & (MazeFlags)(1 << d)) != 0) continue;
                    var p = d == 0 ? new Vector3(0, 1, 0.875f) : d == 1 ? new Vector3(0.875f, 1, 0)
                        : d == 2 ? new Vector3(0, 1, -0.875f) : new Vector3(-0.875f, 1, 0);
                    Cube(root, part++, p, d % 2 == 0 ? new Vector3(2f, 2f, 0.25f) : new Vector3(0.25f, 2f, 2f));
                }
                for (int d = 0; d < 4; d++)
                {
                    if ((flags & (MazeFlags)(16 << d)) != 0) continue;
                    float x = d < 2 ? 0.875f : -0.875f;
                    float z = d == 0 || d == 3 ? 0.875f : -0.875f;
                    Cube(root, part++, new Vector3(x, 1f, z), new Vector3(0.25f, 2f, 0.25f));
                }
                for (int k = part; k < root.transform.childCount; k++) root.transform.GetChild(k).gameObject.SetActive(false);
            }
            for (int i = maze.Length; i < cells.Count; i++) cells[i].SetActive(false);
        }
        void Cube(GameObject parent, int index, Vector3 position, Vector3 scale)
        {
            GameObject cube;
            if (index < parent.transform.childCount) cube = parent.transform.GetChild(index).gameObject;
            else { cube = GameObject.CreatePrimitive(PrimitiveType.Cube); cube.transform.SetParent(parent.transform); }
            cube.SetActive(true);
            cube.transform.localPosition = position;
            cube.transform.localScale = scale;
            cube.GetComponent<Renderer>().sharedMaterial = material;
        }
        public void Recycle() { foreach (var cell in cells) cell.SetActive(false); }
        void OnDestroy() { if (material) Destroy(material); }
    }
}
