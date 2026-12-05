using System;
using System.Collections.Generic;
using UnityEngine;

namespace CSharpLearn.TowerDefense.Ballistics
{
    public sealed class GameBoard
    {
        readonly GameTile[] tiles;
        readonly Queue<GameTile> frontier = new Queue<GameTile>();
        readonly List<GameTile> spawnPoints = new List<GameTile>();
        public int SpawnPointCount => spawnPoints.Count;
        public GameTile GetSpawnPoint(int index) => spawnPoints[index];
        public int Width { get; }
        public int Height { get; }
        public int Count => tiles.Length;
        public GameTile this[int index] => tiles[index];
        public bool ShowPaths { get; set; }
        public bool ShowGrid { get; set; } = true;

        public GameBoard(int width, int height)
        {
            if (width < 2 || height < 2) throw new ArgumentOutOfRangeException(nameof(width), "Use at least two rows and columns.");
            Width = width;
            Height = height;
            tiles = new GameTile[width * height];
            for (int y = 0, i = 0; y < height; y++)
                for (int x = 0; x < width; x++, i++)
                {
                    var tile = tiles[i] = new GameTile(i, x, y, width, height);
                    if (x > 0)
                    {
                        tile.West = tiles[i - 1];
                        tile.West.East = tile;
                    }
                    if (y > 0)
                    {
                        tile.South = tiles[i - width];
                        tile.South.North = tile;
                    }
                }
            Reset();
        }

        public GameTile GetTile(int x, int y) => x >= 0 && x < Width && y >= 0 && y < Height ? tiles[x + y * Width] : null;

        public GameTile GetTile(Ray ray)
        {
            var plane = new Plane(Vector3.up, Vector3.zero);
            if (!plane.Raycast(ray, out float distance)) return null;
            Vector3 point = ray.GetPoint(distance);
            return GetTile(Mathf.FloorToInt(point.x + Width * 0.5f), Mathf.FloorToInt(point.z + Height * 0.5f));
        }

        public void Reset()
        {
            spawnPoints.Clear();
            foreach (GameTile tile in tiles) tile.ContentType = GameTileContentType.Empty;
            tiles[tiles.Length / 2].ContentType = GameTileContentType.Destination;
            tiles[0].ContentType = GameTileContentType.SpawnPoint;
            spawnPoints.Add(tiles[0]);
            FindPaths();
        }

        public bool ToggleSpawnPoint(int index) => index >= 0 && index < Count && ToggleSpawnPoint(tiles[index]);

        public bool ToggleSpawnPoint(GameTile tile)
        {
            if (tile == null) return false;
            if (tile.ContentType == GameTileContentType.SpawnPoint && spawnPoints.Count > 1)
            {
                spawnPoints.Remove(tile);
                tile.ContentType = GameTileContentType.Empty;
                return true;
            }
            if (tile.ContentType != GameTileContentType.Empty) return false;
            tile.ContentType = GameTileContentType.SpawnPoint;
            spawnPoints.Add(tile);
            return true;
        }

        public bool ToggleWall(int index) => index >= 0 && index < Count && ToggleWall(tiles[index]);
        public bool ToggleDestination(int index) => index >= 0 && index < Count && ToggleDestination(tiles[index]);
        public bool ToggleTower(int index, TowerType type = TowerType.Laser) =>
            index >= 0 && index < Count && ToggleTower(tiles[index], type);
        public bool ToggleTower(GameTile tile, TowerType type = TowerType.Laser)
        {
            if (tile == null) return false;
            if (tile.ContentType == GameTileContentType.Tower)
            {
                if (tile.TowerType == type) return ChangeContent(tile, GameTileContentType.Empty);
                tile.TowerType = type;
                return true;
            }
            if (tile.ContentType == GameTileContentType.Wall)
            {
                tile.ContentType = GameTileContentType.Tower;
                tile.TowerType = type;
                return true;
            }
            if (tile.ContentType != GameTileContentType.Empty || !ChangeContent(tile, GameTileContentType.Tower)) return false;
            tile.TowerType = type;
            return true;
        }

        public bool ToggleWall(GameTile tile)
        {
            if (tile == null) return false;
            if (tile.ContentType == GameTileContentType.Wall) return ChangeContent(tile, GameTileContentType.Empty);
            return tile.ContentType == GameTileContentType.Empty && ChangeContent(tile, GameTileContentType.Wall);
        }

        public bool ToggleDestination(GameTile tile)
        {
            if (tile == null) return false;
            if (tile.ContentType == GameTileContentType.Destination) return ChangeContent(tile, GameTileContentType.Empty);
            return tile.ContentType == GameTileContentType.Empty && ChangeContent(tile, GameTileContentType.Destination);
        }

        bool ChangeContent(GameTile tile, GameTileContentType content)
        {
            GameTileContentType previous = tile.ContentType;
            tile.ContentType = content;
            if (FindPaths()) return true;
            tile.ContentType = previous;
            FindPaths();
            return false;
        }

        public bool FindPaths()
        {
            frontier.Clear();
            foreach (GameTile tile in tiles)
            {
                tile.ClearPath();
                if (tile.ContentType == GameTileContentType.Destination)
                {
                    tile.BecomeDestination();
                    frontier.Enqueue(tile);
                }
            }
            if (frontier.Count == 0) return false;
            while (frontier.Count > 0)
            {
                GameTile tile = frontier.Dequeue();
                if (tile.IsAlternative)
                {
                    Enqueue(tile.GrowPathTo(tile.North));
                    Enqueue(tile.GrowPathTo(tile.South));
                    Enqueue(tile.GrowPathTo(tile.East));
                    Enqueue(tile.GrowPathTo(tile.West));
                }
                else
                {
                    Enqueue(tile.GrowPathTo(tile.West));
                    Enqueue(tile.GrowPathTo(tile.East));
                    Enqueue(tile.GrowPathTo(tile.South));
                    Enqueue(tile.GrowPathTo(tile.North));
                }
            }
            foreach (GameTile tile in tiles) if (!tile.HasPath) return false;
            return true;
        }

        void Enqueue(GameTile tile)
        {
            if (tile != null) frontier.Enqueue(tile);
        }
    }
}
