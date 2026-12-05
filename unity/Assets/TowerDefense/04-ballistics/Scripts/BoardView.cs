using System.Collections.Generic;
using UnityEngine;

namespace CSharpLearn.TowerDefense.Ballistics
{
    public sealed class BoardView : MonoBehaviour
    {
        readonly List<Material> materials = new List<Material>();
        GameBoard board;
        Transform ground, lines, selection;
        Transform[] contents, arrows;
        Tower[] towers;
        public Tower GetTower(int index) => towers[index];
        Material groundMaterial, wallMaterial, destinationMaterial, spawnMaterial, arrowMaterial, lineMaterial;
        public int SelectedIndex { get; set; } = -1;

        Material CreateMaterial(string materialName, Color color)
        {
            var material = new Material(Shader.Find("Universal Render Pipeline/Lit"));
            material.name = materialName;
            material.SetColor("_BaseColor", color);
            material.SetFloat("_Smoothness", 0.1f);
            materials.Add(material);
            return material;
        }

        Transform Cube(string objectName, Transform parent, Vector3 position, Vector3 scale, Material material)
        {
            var item = GameObject.CreatePrimitive(PrimitiveType.Cube);
            item.name = objectName;
            item.transform.SetParent(parent, false);
            item.transform.localPosition = position;
            item.transform.localScale = scale;
            item.GetComponent<MeshRenderer>().sharedMaterial = material;
            DestroyImmediate(item.GetComponent<BoxCollider>());
            return item.transform;
        }

        public void Initialize(GameBoard newBoard)
        {
            Clear();
            board = newBoard;
            groundMaterial = CreateMaterial("Ground", new Color(0.23f, 0.43f, 0.19f));
            wallMaterial = CreateMaterial("Wall", new Color(0.7f, 0.7f, 0.65f));
            destinationMaterial = CreateMaterial("Destination", new Color(0.04f, 0.38f, 0.9f));
            spawnMaterial = CreateMaterial("Spawn point", new Color(1f, 0.42f, 0.04f));
            arrowMaterial = CreateMaterial("Path arrows", new Color(0.94f, 0.9f, 0.59f));
            lineMaterial = CreateMaterial("Grid", new Color(0.09f, 0.19f, 0.08f));
            ground = Cube("Ground", transform, new Vector3(0f, -0.08f, 0f), new Vector3(board.Width, 0.15f, board.Height), groundMaterial);
            // 選択の光線だけは地面と壁の表面に当てます。
            ground.gameObject.AddComponent<BoxCollider>();
            lines = new GameObject("Grid lines").transform;
            lines.SetParent(transform, false);
            for (int x = 0; x <= board.Width; x++)
                Cube("Column", lines, new Vector3(x - board.Width * 0.5f, 0.003f, 0f), new Vector3(0.018f, 0.01f, board.Height), lineMaterial);
            for (int y = 0; y <= board.Height; y++)
                Cube("Row", lines, new Vector3(0f, 0.003f, y - board.Height * 0.5f), new Vector3(board.Width, 0.01f, 0.018f), lineMaterial);
            contents = new Transform[board.Count];
            arrows = new Transform[board.Count];
            towers = new Tower[board.Count];
            for (int i = 0; i < board.Count; i++)
            {
                contents[i] = Cube("Content " + i, transform, board[i].Position, Vector3.one, wallMaterial);
                contents[i].gameObject.AddComponent<BoxCollider>();
                Transform arrow = arrows[i] = new GameObject("Path " + i).transform;
                arrow.SetParent(transform, false);
                arrow.localPosition = board[i].Position + Vector3.up * 0.025f;
                Cube("Shaft", arrow, Vector3.back * 0.07f, new Vector3(0.07f, 0.025f, 0.4f), arrowMaterial);
                var left = Cube("Left head", arrow, new Vector3(-0.075f, 0f, 0.1f), new Vector3(0.055f, 0.025f, 0.24f), arrowMaterial);
                var right = Cube("Right head", arrow, new Vector3(0.075f, 0f, 0.1f), new Vector3(0.055f, 0.025f, 0.24f), arrowMaterial);
                left.localRotation = Quaternion.Euler(0f, 45f, 0f);
                right.localRotation = Quaternion.Euler(0f, -45f, 0f);
            }
            selection = Cube("Selected tile", transform, Vector3.zero, new Vector3(0.9f, 0.012f, 0.9f), CreateMaterial("Selection", new Color(0.8f, 0.66f, 0.18f)));
            Refresh();
        }

        public void Refresh()
        {
            if (board == null) return;
            lines.gameObject.SetActive(board.ShowGrid);
            for (int i = 0; i < board.Count; i++)
            {
                GameTile tile = board[i];
                bool tower = tile.ContentType == GameTileContentType.Tower;
                bool wall = tile.BlocksPath;
                if (towers[i] && (!tower || towers[i].TowerType != tile.TowerType))
                {
                    DestroyImmediate(towers[i].gameObject);
                    towers[i] = null;
                }
                if (tower && !towers[i])
                {
                    var owner = new GameObject("Tower " + i);
                    owner.transform.SetParent(transform, false);
                    owner.transform.localPosition = tile.Position;
                    if (tile.TowerType == TowerType.Mortar)
                    {
                        var mortar = owner.AddComponent<MortarTower>();
                        mortar.Configure();
                        towers[i] = mortar;
                    }
                    else
                    {
                        var laser = owner.AddComponent<LaserTower>();
                        laser.Configure();
                        towers[i] = laser;
                    }
                }
                else if (!tower && towers[i])
                {
                    DestroyImmediate(towers[i].gameObject);
                    towers[i] = null;
                }
                bool destination = tile.ContentType == GameTileContentType.Destination;
                bool spawn = tile.ContentType == GameTileContentType.SpawnPoint;
                contents[i].gameObject.SetActive(wall || destination || spawn);
                contents[i].localPosition = tile.Position + Vector3.up * (wall ? 0.25f : 0.035f);
                contents[i].localScale = wall ? new Vector3(1f, 0.5f, 1f) : new Vector3(0.9f, 0.07f, 0.9f);
                contents[i].GetComponent<MeshRenderer>().sharedMaterial = wall ? wallMaterial : spawn ? spawnMaterial : destinationMaterial;
                arrows[i].gameObject.SetActive(board.ShowPaths && tile.Distance > 0 && tile.HasPath && !wall);
                arrows[i].localRotation = Quaternion.LookRotation(tile.PathDirection);
            }
            bool selected = SelectedIndex >= 0 && SelectedIndex < board.Count;
            selection.gameObject.SetActive(selected);
            if (selected) selection.localPosition = board[SelectedIndex].Position + Vector3.up * 0.013f;
        }

        public void GameUpdate(float deltaTime)
        {
            foreach (Tower tower in towers) if (tower) tower.GameUpdate(deltaTime);
        }

        void Clear()
        {
            for (int i = transform.childCount - 1; i >= 0; i--) DestroyImmediate(transform.GetChild(i).gameObject);
            foreach (Material material in materials) if (material) DestroyImmediate(material);
            materials.Clear();
        }

        void OnDestroy() => Clear();
    }
}
