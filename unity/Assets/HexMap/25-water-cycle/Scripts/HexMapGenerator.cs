using System.Collections.Generic;
using UnityEngine;

namespace CSharpLearn.HexMap.WaterCycle
{
    public enum HexMapDisplayMode { Terrain, Moisture, Clouds }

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

        [Range(0f, 1f)] public float StartingMoisture = 0.1f;
        [Range(0f, 1f)] public float EvaporationFactor = 0.5f;
        [Range(0f, 1f)] public float PrecipitationFactor = 0.25f;
        [Range(0f, 1f)] public float RunoffFactor = 0.25f;
        [Range(0f, 1f)] public float SeepageFactor = 0.125f;
        public HexDirection WindDirection = HexDirection.NW;
        [Range(1f, 10f)] public float WindStrength = 4f;

        public struct ClimateData
        {
            public float Clouds, Moisture;
        }
        List<ClimateData> climate = new();
        List<ClimateData> nextClimate = new();
        public IReadOnlyList<ClimateData> Climate => climate;
        public HexMapDisplayMode DisplayMode { get; private set; }
        Texture2D climateTexture;
        public Texture2D ClimateTexture => climateTexture;

        public void CreateClimate(int cycles = 40)
        {
            if (cycles < 0) throw new System.ArgumentOutOfRangeException(nameof(cycles));
            cellCount = Grid.Cells.Length;
            climate.Clear();
            nextClimate.Clear();
            for (int i = 0; i < cellCount; i++)
            {
                climate.Add(new ClimateData { Moisture = StartingMoisture });
                nextClimate.Add(default);
            }
            for (int cycle = 0; cycle < cycles; cycle++) EvolveClimateStep();
        }

        public void EvolveClimateStep()
        {
            if (climate.Count != Grid.Cells.Length)
                throw new System.InvalidOperationException("Initialize this map's climate first.");
            for (int i = 0; i < cellCount; i++) EvolveClimate(i);
            List<ClimateData> swap = climate;
            climate = nextClimate;
            nextClimate = swap;
        }

        // The blue texture is kept for the seabed, so land never looks like a lake.
        const int SeabedTerrain = 2;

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
                CreateClimate();
                SetTerrainType();
                SetDisplayMode(DisplayMode);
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

        void EvolveClimate (int cellIndex)
        {
            HexCell cell = Grid.Cells[cellIndex];
            ClimateData cellClimate = climate[cellIndex];

            if (cell.IsUnderwater)
            {
                cellClimate.Moisture = 1f;
                cellClimate.Clouds += EvaporationFactor;
            }
            else
            {
                float evaporation = cellClimate.Moisture * EvaporationFactor;
                cellClimate.Moisture -= evaporation;
                cellClimate.Clouds += evaporation;
            }

            float precipitation = cellClimate.Clouds * PrecipitationFactor;
            cellClimate.Clouds -= precipitation;
            cellClimate.Moisture += precipitation;

            // Cells painted above the generated maximum must not give a negative limit.
            float cloudMaximum = Mathf.Max(0f, 1f - cell.ViewElevation / (ElevationMaximum + 1f));
            if (cellClimate.Clouds > cloudMaximum)
            {
                cellClimate.Moisture += cellClimate.Clouds - cloudMaximum;
                cellClimate.Clouds = cloudMaximum;
            }

            HexDirection mainDispersalDirection = WindDirection.Opposite();
            float cloudDispersal = cellClimate.Clouds * (1f / (5f + WindStrength));
            float runoff = cellClimate.Moisture * RunoffFactor * (1f / 6f);
            float seepage = cellClimate.Moisture * SeepageFactor * (1f / 6f);
            for (HexDirection d = HexDirection.NE; d <= HexDirection.NW; d++)
            {
                HexCell neighbor = cell.GetNeighbor(d);
                if (!neighbor)
                {
                    continue;
                }
                ClimateData neighborClimate = nextClimate[neighbor.Index];
                if (d == mainDispersalDirection)
                {
                    neighborClimate.Clouds += cloudDispersal * WindStrength;
                }
                else
                {
                    neighborClimate.Clouds += cloudDispersal;
                }

                int elevationDelta = neighbor.ViewElevation - cell.ViewElevation;
                if (elevationDelta < 0)
                {
                    cellClimate.Moisture -= runoff;
                    neighborClimate.Moisture += runoff;
                }
                else if (elevationDelta == 0) {
                    cellClimate.Moisture -= seepage;
                    neighborClimate.Moisture += seepage;
                }

                nextClimate[neighbor.Index] = neighborClimate;
            }

            ClimateData nextCellClimate = nextClimate[cellIndex];
            nextCellClimate.Moisture += cellClimate.Moisture;
            if (nextCellClimate.Moisture > 1f)
            {
                nextCellClimate.Moisture = 1f;
            }
            nextClimate[cellIndex] = nextCellClimate;
            climate[cellIndex] = new ClimateData();
        }

        public void SetTerrainType()
        {
            for (int i = 0; i < Grid.Cells.Length; i++)
            {
                HexCell cell = Grid.Cells[i];
                float moisture = climate[i].Moisture;
                cell.PlantLevel = 0;
                if (cell.IsUnderwater) cell.TerrainTypeIndex = SeabedTerrain;
                else if (moisture < 0.05f) cell.TerrainTypeIndex = 4;
                else if (moisture < 0.12f) cell.TerrainTypeIndex = 0;
                else if (moisture < 0.28f) cell.TerrainTypeIndex = 3;
                else
                {
                    cell.TerrainTypeIndex = 1;
                    if (moisture >= 0.85f) cell.PlantLevel = 3;
                }
            }
        }

        internal void ResetClimateDisplay()
        {
            climate.Clear();
            nextClimate.Clear();
            DisplayMode = HexMapDisplayMode.Terrain;
            Grid.SetClimateDisplay(climateTexture, false);
        }

        float GetDisplayValue(int index) => DisplayMode switch
        {
            HexMapDisplayMode.Clouds => climate[index].Clouds,
            _ => climate[index].Moisture
        };

        public string DescribeDisplay(int index)
        {
            if (DisplayMode == HexMapDisplayMode.Terrain) return "Terrain textures | climate values are hidden";
            string legend = DisplayMode + " | dark = 0, pale yellow = 1 (capped)";
            if (index >= climate.Count || index >= Grid.Cells.Length) return legend;
            return legend + System.FormattableString.Invariant(
                $" | column {index % Grid.Width}, row {index / Grid.Width} = {GetDisplayValue(index):F3}");
        }

        public void SetDisplayMode(HexMapDisplayMode mode)
        {
            DisplayMode = mode;
            if (climate.Count != Grid.Cells.Length) CreateClimate();
            if (climateTexture == null || climateTexture.width != Grid.Width || climateTexture.height != Grid.Height)
            {
                if (climateTexture != null) Destroy(climateTexture);
                climateTexture = new Texture2D(Grid.Width, Grid.Height, TextureFormat.RGBAFloat, false, true)
                { name = "Climate values", filterMode = FilterMode.Point, wrapMode = TextureWrapMode.Clamp };
            }
            var pixels = new Color[climate.Count];
            for (int i = 0; i < pixels.Length; i++)
            {
                pixels[i] = new Color(GetDisplayValue(i), 0, 0, 1);
            }
            climateTexture.SetPixels(pixels);
            climateTexture.Apply(false, false);
            Grid.SetClimateDisplay(climateTexture, mode != HexMapDisplayMode.Terrain);
            Grid.GetComponent<HexMapEditor>()?.RefreshDisplayStatus();
        }

        void OnDestroy()
        {
            if (climateTexture != null) Destroy(climateTexture);
        }
        HexCell GetRandomCell(MapRegion region)
        {
            return Grid.GetCell(HexCoordinates.FromOffsetCoordinates(
                Random.Range(region.xMin, region.xMax),
                Random.Range(region.zMin, region.zMax)));
        }
    }
}
