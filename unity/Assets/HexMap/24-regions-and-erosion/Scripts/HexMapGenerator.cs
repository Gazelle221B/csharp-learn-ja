using System.Collections.Generic;
using UnityEngine;

namespace CSharpLearn.HexMap.RegionsAndErosion
{
    public sealed class HexMapGenerator : MonoBehaviour
    {
        public HexGrid Grid;

        public bool UseFixedSeed = true;

        public int Seed = 12345;

        [Range(0f, 0.5f)]
        public float JitterProbability = 0.25f;

        [Range(20, 200)]
        public int ChunkSizeMin = 30;

        [Range(20, 200)]
        public int ChunkSizeMax = 100;

        [Range(0f, 1f)]
        public float HighRiseProbability = 0.25f;

        [Range(0f, 0.4f)]
        public float SinkProbability = 0.2f;

        [Range(5, 95)]
        public int LandPercentage = 50;

        [Range(1, 5)]
        public int WaterLevel = 3;

        [Range(-4, 0)]
        public int ElevationMinimum = -2;

        [Range(6, 10)]
        public int ElevationMaximum = 8;

        [Range(0, 10)]
        public int MapBorderX = 5;

        [Range(0, 10)]
        public int MapBorderZ = 5;

        [Range(0, 10)]
        public int RegionBorder = 5;

        [Range(1, 4)]
        public int RegionCount = 1;

        [Range(0, 100)]
        public int ErosionPercentage = 50;

        // The blue texture is kept for the seabed, so land never looks like a lake.
        const int SeabedTerrain = 2;

        static readonly int[] LandTerrain = { 0, 1, 4, 3 };

        HexCellPriorityQueue searchFrontier;

        int searchFrontierPhase;

        int cellCount;

        struct MapRegion
        {
            public int xMin, xMax, zMin, zMax;
        }

        List<MapRegion> regions;

        public int LandCellCount { get; private set; }
        public int RemainingLandBudget { get; private set; }
        public int GenerationIterations { get; private set; }

        public void GenerateMap(int x, int z)
        {
            if (Grid == null || !HexGrid.IsValidMapSize(x, z)) throw new System.ArgumentException("Use an initialized grid and a supported map size.");
            Random.State originalRandomState = Random.state;
            if (!UseFixedSeed)
            {
                Seed = Random.Range(0, int.MaxValue);
                Seed ^= (int)System.DateTime.Now.Ticks;
                Seed ^= (int)Time.unscaledTime;
                Seed &= int.MaxValue;
            }
            Random.InitState(Seed);
            try
            {
                cellCount = x * z;
                Grid.CreateMap(x, z);
                if (searchFrontier == null)
                {
                    searchFrontier = new HexCellPriorityQueue();
                }
                for (int i = 0; i < cellCount; i++)
                {
                    Grid.Cells[i].WaterLevel = WaterLevel;
                }
                CreateRegions();
                CreateLand();
                ErodeLand();
                SetTerrainType();
                for (int i = 0; i < cellCount; i++)
                {
                    Grid.Cells[i].SearchPhase = 0;
                }

                LandCellCount = 0;
                foreach(HexCell cell in Grid.Cells) if (!cell.IsUnderwater) LandCellCount++;
                Grid.SetEditMode(true);
                Grid.GetComponent<HexMapEditor>()?.SetEditMode(true);
                Grid.Refresh();
            }
            finally { Random.state = originalRandomState; }
        }

        void CreateRegions()
        {
            if (regions == null)
            {
                regions = new List<MapRegion>();
            }
            else
            {
                regions.Clear();
            }

            MapRegion region;
            switch (RegionCount)
            {
                default:
                region.xMin = MapBorderX;
                region.xMax = Grid.Width - MapBorderX;
                region.zMin = MapBorderZ;
                region.zMax = Grid.Height - MapBorderZ;
                AddRegion(region);
                break;
                case 2:
                if (Random.value < 0.5f)
                {
                    region.xMin = MapBorderX;
                    region.xMax = Grid.Width / 2 - RegionBorder;
                    region.zMin = MapBorderZ;
                    region.zMax = Grid.Height - MapBorderZ;
                    AddRegion(region);
                    region.xMin = Grid.Width / 2 + RegionBorder;
                    region.xMax = Grid.Width - MapBorderX;
                    AddRegion(region);
                }
                else
                {
                    region.xMin = MapBorderX;
                    region.xMax = Grid.Width - MapBorderX;
                    region.zMin = MapBorderZ;
                    region.zMax = Grid.Height / 2 - RegionBorder;
                    AddRegion(region);
                    region.zMin = Grid.Height / 2 + RegionBorder;
                    region.zMax = Grid.Height - MapBorderZ;
                    AddRegion(region);
                }
                break;
                case 3:
                region.xMin = MapBorderX;
                region.xMax = Grid.Width / 3 - RegionBorder;
                region.zMin = MapBorderZ;
                region.zMax = Grid.Height - MapBorderZ;
                AddRegion(region);
                region.xMin = Grid.Width / 3 + RegionBorder;
                region.xMax = Grid.Width * 2 / 3 - RegionBorder;
                AddRegion(region);
                region.xMin = Grid.Width * 2 / 3 + RegionBorder;
                region.xMax = Grid.Width - MapBorderX;
                AddRegion(region);
                break;
                case 4:
                region.xMin = MapBorderX;
                region.xMax = Grid.Width / 2 - RegionBorder;
                region.zMin = MapBorderZ;
                region.zMax = Grid.Height / 2 - RegionBorder;
                AddRegion(region);
                region.xMin = Grid.Width / 2 + RegionBorder;
                region.xMax = Grid.Width - MapBorderX;
                AddRegion(region);
                region.zMin = Grid.Height / 2 + RegionBorder;
                region.zMax = Grid.Height - MapBorderZ;
                AddRegion(region);
                region.xMin = MapBorderX;
                region.xMax = Grid.Width / 2 - RegionBorder;
                AddRegion(region);
                break;
            }
        }

        void AddRegion(MapRegion region)
        {
            // Small maps can leave a narrow region. Keep at least one valid starting cell.
            region.xMin = Mathf.Clamp(region.xMin, 0, Grid.Width - 1);
            region.xMax = Mathf.Clamp(region.xMax, region.xMin + 1, Grid.Width);
            region.zMin = Mathf.Clamp(region.zMin, 0, Grid.Height - 1);
            region.zMax = Mathf.Clamp(region.zMax, region.zMin + 1, Grid.Height);
            regions.Add(region);
        }
        void CreateLand()
        {
            int landBudget = Mathf.RoundToInt(cellCount * LandPercentage * 0.01f);
            RemainingLandBudget = landBudget;
            GenerationIterations = 0;
            for (int guard = 0; landBudget > 0 && guard < 10000; guard++)
            {
                GenerationIterations++;
                bool sink = Random.value < SinkProbability;
                for (int i = 0; i < regions.Count; i++)
                {
                    MapRegion region = regions[i];
                    int chunkSize = Random.Range(ChunkSizeMin, ChunkSizeMax - 1);
                    if (sink)
                    {
                        landBudget = SinkTerrain(chunkSize, landBudget, region);
                    }
                    else
                    {
                        landBudget = RaiseTerrain(chunkSize, landBudget, region);
                        if (landBudget == 0)
                        {
                            RemainingLandBudget = 0;
                            return;
                        }
                    }
                }
            }
            RemainingLandBudget = landBudget;
            if (landBudget > 0)
            {
                Debug.LogWarning("Failed to use up " + landBudget + " land budget.");
            }
        }

        int RaiseTerrain(int chunkSize, int budget, MapRegion region)
        {
            searchFrontierPhase += 1;
            HexCell firstCell = GetRandomCell(region);
            firstCell.SearchPhase = searchFrontierPhase;
            firstCell.Distance = 0;
            firstCell.SearchHeuristic = 0;
            searchFrontier.Enqueue(firstCell);
            HexCoordinates center = firstCell.Coordinates;

            int rise = Random.value < HighRiseProbability ? 2 : 1;
            int size = 0;
            while (size < chunkSize && searchFrontier.Count > 0)
            {
                HexCell current = searchFrontier.Dequeue();
                int originalElevation = current.Elevation;
                int newElevation = originalElevation + rise;
                if (newElevation > ElevationMaximum)
                {
                    continue;
                }
                current.Elevation = newElevation;
                if (
                originalElevation < WaterLevel &&
                newElevation >= WaterLevel && --budget == 0
                )
                {
                    break;
                }
                size += 1;

                for (HexDirection d = HexDirection.NE; d <= HexDirection.NW; d++)
                {
                    HexCell neighbor = current.GetNeighbor(d);
                    if (neighbor && neighbor.SearchPhase < searchFrontierPhase)
                    {
                        neighbor.SearchPhase = searchFrontierPhase;
                        neighbor.Distance = neighbor.Coordinates.DistanceTo(center);
                        neighbor.SearchHeuristic =
                        Random.value < JitterProbability ? 1: 0;
                        searchFrontier.Enqueue(neighbor);
                    }
                }
            }
            searchFrontier.Clear();
            return budget;
        }

        int SinkTerrain(int chunkSize, int budget, MapRegion region)
        {
            searchFrontierPhase += 1;
            HexCell firstCell = GetRandomCell(region);
            firstCell.SearchPhase = searchFrontierPhase;
            firstCell.Distance = 0;
            firstCell.SearchHeuristic = 0;
            searchFrontier.Enqueue(firstCell);
            HexCoordinates center = firstCell.Coordinates;

            int sink = Random.value < HighRiseProbability ? 2 : 1;
            int size = 0;
            while (size < chunkSize && searchFrontier.Count > 0)
            {
                HexCell current = searchFrontier.Dequeue();
                int originalElevation = current.Elevation;
                int newElevation = current.Elevation - sink;
                if (newElevation < ElevationMinimum)
                {
                    continue;
                }
                current.Elevation = newElevation;
                if (
                originalElevation >= WaterLevel &&
                newElevation < WaterLevel
                )
                {
                    budget += 1;
                }
                size += 1;

                for (HexDirection d = HexDirection.NE; d <= HexDirection.NW; d++)
                {
                    HexCell neighbor = current.GetNeighbor(d);
                    if (neighbor && neighbor.SearchPhase < searchFrontierPhase)
                    {
                        neighbor.SearchPhase = searchFrontierPhase;
                        neighbor.Distance = neighbor.Coordinates.DistanceTo(center);
                        neighbor.SearchHeuristic =
                        Random.value < JitterProbability ? 1: 0;
                        searchFrontier.Enqueue(neighbor);
                    }
                }
            }
            searchFrontier.Clear();
            return budget;
        }

        void ErodeLand()
        {
            List<HexCell> erodibleCells = ListPool<HexCell>.Get();
            for (int i = 0; i < cellCount; i++)
            {
                HexCell cell = Grid.Cells[i];
                if (IsErodible(cell))
                {
                    erodibleCells.Add(cell);
                }
            }

            int targetErodibleCount =
            (erodibleCells.Count * (100 - ErosionPercentage)) / 100;

            while (erodibleCells.Count > targetErodibleCount)
            {
                int index = Random.Range(0, erodibleCells.Count);
                HexCell cell = erodibleCells[index];
                HexCell targetCell = GetErosionTarget(cell);

                cell.Elevation -= 1;
                targetCell.Elevation += 1;

                if (!IsErodible(cell))
                {
                    erodibleCells[index] = erodibleCells[erodibleCells.Count - 1];
                    erodibleCells.RemoveAt(erodibleCells.Count - 1);
                }

                for (HexDirection d = HexDirection.NE; d <= HexDirection.NW; d++)
                {
                    HexCell neighbor = cell.GetNeighbor(d);
                    if (
                    neighbor && neighbor.Elevation == cell.Elevation + 2 &&
                    !erodibleCells.Contains(neighbor)
                    )
                    {
                        erodibleCells.Add(neighbor);
                    }
                }

                if (IsErodible(targetCell) && !erodibleCells.Contains(targetCell))
                {
                    erodibleCells.Add(targetCell);
                }

                for (HexDirection d = HexDirection.NE; d <= HexDirection.NW; d++)
                {
                    HexCell neighbor = targetCell.GetNeighbor(d);
                    if (
                    neighbor && neighbor != cell &&
                    neighbor.Elevation == targetCell.Elevation + 1 &&
                    !IsErodible(neighbor)
                    )
                    {
                        erodibleCells.Remove(neighbor);
                    }
                }
            }

            ListPool<HexCell>.Add(erodibleCells);
        }

        bool IsErodible(HexCell cell)
        {
            int erodibleElevation = cell.Elevation - 2;
            for (HexDirection d = HexDirection.NE; d <= HexDirection.NW; d++)
            {
                HexCell neighbor = cell.GetNeighbor(d);
                if (neighbor && neighbor.Elevation <= erodibleElevation)
                {
                    return true;
                }
            }
            return false;
        }

        HexCell GetErosionTarget(HexCell cell)
        {
            List<HexCell> candidates = ListPool<HexCell>.Get();
            int erodibleElevation = cell.Elevation - 2;
            for (HexDirection d = HexDirection.NE; d <= HexDirection.NW; d++)
            {
                HexCell neighbor = cell.GetNeighbor(d);
                if (neighbor && neighbor.Elevation <= erodibleElevation)
                {
                    candidates.Add(neighbor);
                }
            }
            HexCell target = candidates[Random.Range(0, candidates.Count)];
            ListPool<HexCell>.Add(candidates);
            return target;
        }

        void SetTerrainType()
        {
            for (int i = 0; i < cellCount; i++)
            {
                HexCell cell = Grid.Cells[i];
                cell.TerrainTypeIndex = cell.IsUnderwater ? SeabedTerrain :
                    LandTerrain[Mathf.Min(cell.Elevation - cell.WaterLevel, LandTerrain.Length - 1)];
            }
        }

        HexCell GetRandomCell(MapRegion region)
        {
            return Grid.GetCell(HexCoordinates.FromOffsetCoordinates(
                Random.Range(region.xMin, region.xMax),
                Random.Range(region.zMin, region.zMax)));
        }
    }
}
