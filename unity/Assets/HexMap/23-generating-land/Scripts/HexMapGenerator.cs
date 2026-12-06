using System.Collections.Generic;
using UnityEngine;

namespace CSharpLearn.HexMap.GeneratingLand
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

        // The blue texture is kept for the seabed, so land never looks like a lake.
        const int SeabedTerrain = 2;

        static readonly int[] LandTerrain = { 0, 1, 4, 3 };

        HexCellPriorityQueue searchFrontier;

        int searchFrontierPhase;

        int cellCount;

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
                CreateLand();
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

        void CreateLand()
        {
            int landBudget = Mathf.RoundToInt(cellCount * LandPercentage * 0.01f);
            RemainingLandBudget = landBudget;
            GenerationIterations = 0;
            for (int guard = 0; landBudget > 0 && guard < 10000; guard++)
            {
                GenerationIterations++;
                int chunkSize = Random.Range(ChunkSizeMin, ChunkSizeMax - 1);
                if (Random.value < SinkProbability)
                {
                    landBudget = SinkTerrain(chunkSize, landBudget);
                }
                else
                {
                    landBudget = RaiseTerrain(chunkSize, landBudget);
                }
            }
            RemainingLandBudget = landBudget;
            if (landBudget > 0) Debug.LogWarning("Failed to use up " + landBudget + " land budget.");
        }

        int RaiseTerrain(int chunkSize, int budget)
        {
            searchFrontierPhase += 1;
            HexCell firstCell = GetRandomCell();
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

        int SinkTerrain(int chunkSize, int budget)
        {
            searchFrontierPhase += 1;
            HexCell firstCell = GetRandomCell();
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

        void SetTerrainType()
        {
            for (int i = 0; i < cellCount; i++)
            {
                HexCell cell = Grid.Cells[i];
                cell.TerrainTypeIndex = cell.IsUnderwater ? SeabedTerrain :
                    LandTerrain[Mathf.Min(cell.Elevation - cell.WaterLevel, LandTerrain.Length - 1)];
            }
        }

        HexCell GetRandomCell()
        {
            return Grid.Cells[Random.Range(0, cellCount)];
        }
    }
}
