using System;
using System.Collections.Generic;
using UnityEngine;
namespace CSharpLearn.HexMap.Wrapping
{
    public sealed class HexGrid : MonoBehaviour
    {
        public static IReadOnlyList<Color> Palette { get; } = Array.AsReadOnly(new[]
        {
            new Color(0.80f, 0.62f, 0.24f),
            new Color(0.31f, 0.66f, 0.39f),
            new Color(0.23f, 0.53f, 0.75f),
            new Color(0.69f, 0.72f, 0.78f),
            new Color(0.68f, 0.37f, 0.32f),
        });

        readonly Dictionary<Material, Material> featureMaterials = new();
        readonly List<HexUnit> units = new();
        public IReadOnlyList<HexUnit> Units => units.AsReadOnly();

        Transform[] columns;
        int centerColumn = -1;
        public bool Wrapping { get; private set; }
        public float WrapWidth => Wrapping ? Width * HexMetrics.InnerDiameter : 0f;
        public int WrapSize => Wrapping ? Width : 0;
        public int Width { get; private set; }
        public int Height { get; private set; }
        public int ChunkCountX { get; private set; }
        public int ChunkCountZ { get; private set; }
        public HexCell[] Cells { get; private set; }
        public HexGridChunk[] Chunks { get; private set; }
        public Mesh Mesh => Chunks[0].Mesh;
        internal HexHash[] HashGrid { get; private set; }
        internal HexFeatureCatalog FeatureCatalog { get; private set; }
        Material ownedMaterial, terrainMaterial;
        public event Action MapChanged;
        public HexMapSearch Search { get; private set; }
        public HexCellShaderData ShaderData { get; private set; }
        public bool EditMode { get; private set; } = true;
        public void SetEditMode(bool editing)
        {
            EditMode = editing;
            foreach (Material material in new[] { terrainMaterial, RiverMaterial, RoadMaterial, WaterMaterial, WaterShoreMaterial, EstuaryMaterial })
                material.SetFloat("_HexMapEditMode", editing ? 1 : 0);
            foreach (Material material in featureMaterials.Values) material.SetFloat("_HexMapEditMode", editing ? 1 : 0);
        }
        internal Material GetFeatureMaterial(Material source)
        {
            if (featureMaterials.TryGetValue(source, out Material material)) return material;
            material = new Material(Shader.Find("CSharpLearn/HexMap/Wrapping/Feature"));
            material.SetColor("_BaseColor", source.GetColor("_BaseColor"));
            material.SetColor("_BackgroundColor", new Color(0.035f, 0.055f, 0.09f));
            material.SetTexture("_HexCellData", ShaderData.Texture);
            material.SetTexture("_GridCoordinates", ShaderData.GridCoordinates);
            material.SetVector("_HexCellData_TexelSize", new Vector4(1f / Width, 1f / Height, Width, Height));
            material.SetFloat("_HexMapEditMode", EditMode ? 1 : 0);
            material.SetFloat("_HexWrapWidth", WrapWidth);
            material.SetMatrix("_HexWorldToLocal", transform.worldToLocalMatrix);
            featureMaterials.Add(source, material);
            return material;
        }
        public void SetClimateDisplay(Texture2D texture, bool visible)
        {
            terrainMaterial.SetTexture("_ClimateData", texture);
            terrainMaterial.SetFloat("_ShowClimate", visible ? 1 : 0);
            foreach (Material material in new[] { RiverMaterial, WaterMaterial, WaterShoreMaterial, EstuaryMaterial })
                material.SetFloat("_HideForClimate", visible ? 1 : 0);
        }

        internal void BindCellTexture(Texture2D texture)
        {
            foreach (Material material in featureMaterials.Values) Destroy(material);
            featureMaterials.Clear();
            foreach (Material material in new[] { terrainMaterial, RiverMaterial, RoadMaterial, WaterMaterial, WaterShoreMaterial, EstuaryMaterial })
            {
                material.SetColor("_BackgroundColor", new Color(0.035f, 0.055f, 0.09f));
                material.SetTexture("_HexCellData", texture);
                material.SetFloat("_HexWrapWidth", WrapWidth);
                material.SetVector("_HexCellData_TexelSize", new Vector4(1f / texture.width, 1f / texture.height, texture.width, texture.height));
            }
        }
        readonly HexCellPriorityQueue visibilityFrontier = new(true);
        int visibilityPhase;
        public List<HexCell> GetVisibleCells(HexCell origin, int range)
        {
            if (origin == null || GetCell(origin.Coordinates) != origin || range < 0)
                throw new ArgumentException("Use a cell on this map and a nonnegative range.");
            // Use the same priority buckets, with separate scores so the path preview stays intact.
            var visible = ListPool<HexCell>.Get();
            if (visibilityPhase >= int.MaxValue - 2)
            {
                foreach (HexCell cell in Cells) cell.VisionPhase = 0;
                visibilityPhase = 0;
            }
            visibilityPhase += 2;
            visibilityFrontier.Clear();
            range += origin.ViewElevation;
            origin.VisionPhase = visibilityPhase;
            origin.VisionDistance = 0;
            visibilityFrontier.Enqueue(origin);
            while (visibilityFrontier.Count > 0)
            {
                HexCell current = visibilityFrontier.Dequeue();
                current.VisionPhase++;
                if (current.Explorable) visible.Add(current);
                int distance = current.VisionDistance + 1;
                if (distance > range) continue;
                for (HexDirection d = HexDirection.NE; d <= HexDirection.NW; d++)
                {
                    HexCell neighbor = current.GetNeighbor(d);
                    if (neighbor == null || !neighbor.Explorable || neighbor.VisionPhase > visibilityPhase ||
                        distance + neighbor.ViewElevation > range ||
                        distance > origin.Coordinates.DistanceTo(neighbor.Coordinates, WrapSize)) continue;
                    if (neighbor.VisionPhase < visibilityPhase)
                    {
                        neighbor.VisionPhase = visibilityPhase;
                        neighbor.VisionDistance = distance;
                        visibilityFrontier.Enqueue(neighbor);
                    }
                    else if (distance < neighbor.VisionDistance)
                    {
                        int oldPriority = neighbor.VisionDistance;
                        neighbor.VisionDistance = distance;
                        visibilityFrontier.Change(neighbor, oldPriority);
                    }
                }
            }
            return visible;
        }
        public void IncreaseVisibility(HexCell origin, int range)
        {
            List<HexCell> visible = GetVisibleCells(origin, range);
            foreach (HexCell cell in visible) cell.IncreaseVisibility();
            ListPool<HexCell>.Add(visible);
        }
        public void DecreaseVisibility(HexCell origin, int range)
        {
            List<HexCell> visible = GetVisibleCells(origin, range);
            foreach (HexCell cell in visible) cell.DecreaseVisibility();
            ListPool<HexCell>.Add(visible);
        }
        public void ResetVisibility()
        {
            if (Cells == null) return;
            foreach (HexCell cell in Cells) cell.ResetVisibility();
            foreach (HexUnit unit in units) unit.RebuildVision();
        }
        public bool GridVisible => terrainMaterial.IsKeywordEnabled("GRID_ON");

        public void SetGridVisible(bool visible)
        {
            if (visible) terrainMaterial.EnableKeyword("GRID_ON");
            else terrainMaterial.DisableKeyword("GRID_ON");
        }
        public Material RiverMaterial { get; private set; }
        public Material RoadMaterial { get; private set; }
        public Material WallMaterial { get; private set; }
        [SerializeField] Texture2D noiseTexture;
        public Texture2D NoiseTexture => noiseTexture;
        public void Initialize(int chunkCountX = 4, int chunkCountZ = 3, Material material = null, Texture2D noiseTexture = null, Material riverMaterial = null, Material roadMaterial = null, Material waterMaterial = null, Material waterShoreMaterial = null, Material estuaryMaterial = null, int seed = 1234, HexFeatureCatalog featureCatalog = null, Material wallMaterial = null)
        {
            if (chunkCountX < 1 || chunkCountZ < 1 || (long)chunkCountX * chunkCountZ > 400)
                throw new ArgumentOutOfRangeException(nameof(chunkCountX), "Use 1 to 400 chunks.");
            if (Cells != null) throw new InvalidOperationException("The grid is already initialized.");
            this.noiseTexture = noiseTexture != null ? noiseTexture : Resources.Load<Texture2D>("HexMapWrappingNoise");
            if (NoiseTexture == null || !NoiseTexture.isReadable)
                throw new InvalidOperationException("Assign a readable linear repeating noise texture.");
            HexMetrics.NoiseSource = NoiseTexture;
            HashGrid = HexMetrics.CreateHashGrid(seed);
            HexMetrics.UseHashGrid(HashGrid);
            FeatureCatalog = featureCatalog != null ? featureCatalog :
                Resources.Load<HexFeatureCatalog>("HexMapWrapping/Catalog");
            if (FeatureCatalog == null)
                throw new InvalidOperationException("Assign a feature catalog with urban, farm, and plant prefabs.");
            ownedMaterial = material != null ? new Material(material) :
                new Material(Shader.Find("CSharpLearn/HexMap/Wrapping/Terrain"));
            material = ownedMaterial;
            if (material.GetTexture("_MainTex") == null)
                material.SetTexture("_MainTex", Resources.Load<Texture2DArray>("HexMapWrapping/TerrainTextures"));
            RiverMaterial = riverMaterial != null ? new Material(riverMaterial) :
                new Material(Shader.Find("CSharpLearn/HexMap/Wrapping/River"));
            RiverMaterial.SetTexture("_MainTex", NoiseTexture);
            InitializeWaterMaterials(waterMaterial, waterShoreMaterial, estuaryMaterial);
            RoadMaterial = roadMaterial != null ? new Material(roadMaterial) :
                new Material(Shader.Find("CSharpLearn/HexMap/Wrapping/Road"));
            RoadMaterial.SetTexture("_MainTex", NoiseTexture);
            WallMaterial = wallMaterial != null ? wallMaterial : Resources.Load<Material>("HexMapWrapping/Materials/Wall");
            if (WallMaterial == null) throw new InvalidOperationException("Assign a URP wall material.");
            terrainMaterial = material;
            terrainMaterial.SetTexture("_GridTex", Resources.Load<Texture2D>("HexMapWrapping/GridPattern"));
            SetGridVisible(false);
            ShaderData = gameObject.AddComponent<HexCellShaderData>();
            SetEditMode(true);
            Search = gameObject.AddComponent<HexMapSearch>();
            Search.Initialize(this);
            CreateMap(chunkCountX * HexMetrics.ChunkSizeX, chunkCountZ * HexMetrics.ChunkSizeZ);
        }
        public static bool IsValidMapSize(int width, int height) =>
            width > 0 && height > 0 && width % HexMetrics.ChunkSizeX == 0 &&
            height % HexMetrics.ChunkSizeZ == 0 && (long)width * height <= 10000;

        public bool CreateMap(int width, int height, bool wrapping = false)
        {
            if (!IsValidMapSize(width, height)) return false;
            if (terrainMaterial == null) throw new InvalidOperationException("Initialize the grid first.");
            Search.Clear();
            ClearUnits();
            if (columns != null)
                foreach (Transform column in columns)
                {
                    column.gameObject.SetActive(false);
                    Destroy(column.gameObject);
                }
            if (Cells != null)
                foreach (HexCell cell in Cells)
                {
                    cell.gameObject.SetActive(false);
                    Destroy(cell.gameObject);
                }
            Width = width;
            Wrapping = wrapping;
            centerColumn = -1;
            HexMetrics.WrapSize = WrapSize;
            HexMetrics.NoiseSource = NoiseTexture;
            Height = height;
            ChunkCountX = width / HexMetrics.ChunkSizeX;
            ChunkCountZ = height / HexMetrics.ChunkSizeZ;
            ShaderData.Initialize(width, height);
            columns = new Transform[ChunkCountX];
            for (int i = 0; i < columns.Length; i++)
            {
                columns[i] = new GameObject("Column " + i).transform;
                columns[i].SetParent(transform, false);
            }
            Cells = new HexCell[width * height];
            Chunks = new HexGridChunk[ChunkCountX * ChunkCountZ];
            for (int i = 0; i < Chunks.Length; i++)
            {
                var chunkObject = new GameObject("Chunk " + i);
                chunkObject.transform.SetParent(columns[i % ChunkCountX], false);
                HexGridChunk chunk = Chunks[i] = chunkObject.AddComponent<HexGridChunk>();
                chunk.Initialize(this, terrainMaterial);
            }
            for (int row = 0, index = 0; row < Height; row++)
            {
                for (int column = 0; column < Width; column++, index++)
                {
                    var cellObject = new GameObject($"Cell {column}, {row}");
                    cellObject.transform.SetParent(transform, false);
                    cellObject.transform.localPosition = HexMetrics.Position(column, row);
                    HexCell cell = Cells[index] = cellObject.AddComponent<HexCell>();
                    cell.Coordinates = HexCoordinates.FromOffsetCoordinates(column, row);
                    cell.Index = index;
                    cell.Grid = this;
                    cell.ColumnIndex = column / HexMetrics.ChunkSizeX;
                    cell.Explorable = row > 0 && row < Height - 1 &&
                        (Wrapping || column > 0 && column < Width - 1);
                    cell.ShaderData = ShaderData;
                    ShaderData.RefreshTerrain(cell);
                    cell.Elevation = 0;
                    if (column > 0) cell.SetNeighbor(HexDirection.W, Cells[index - 1]);
                    if (Wrapping && column == Width - 1) cell.SetNeighbor(HexDirection.E, Cells[index - column]);
                    if (row > 0)
                    {
                        if ((row & 1) == 0)
                        {
                            cell.SetNeighbor(HexDirection.SE, Cells[index - Width]);
                            if (column > 0) cell.SetNeighbor(HexDirection.SW, Cells[index - Width - 1]);
                            else if (Wrapping) cell.SetNeighbor(HexDirection.SW, Cells[index - 1]);
                        }
                        else
                        {
                            cell.SetNeighbor(HexDirection.SW, Cells[index - Width]);
                            if (column < Width - 1) cell.SetNeighbor(HexDirection.SE, Cells[index - Width + 1]);
                            else if (Wrapping) cell.SetNeighbor(HexDirection.SE, Cells[index - 2 * Width + 1]);
                        }
                    }
                    int chunkX = column / HexMetrics.ChunkSizeX;
                    int chunkZ = row / HexMetrics.ChunkSizeZ;
                    int localX = column - chunkX * HexMetrics.ChunkSizeX;
                    int localZ = row - chunkZ * HexMetrics.ChunkSizeZ;
                    Chunks[chunkX + chunkZ * ChunkCountX].AddCell(localX + localZ * HexMetrics.ChunkSizeX, cell);
                }
            }
            Refresh();
            MapChanged?.Invoke();
            return true;
        }
        public HexUnit CreateUnit(HexCell cell, float orientation = 0)
        {
            if (cell == null || cell.Unit != null || GetCell(cell.Coordinates) != cell) return null;
            if (!float.IsFinite(orientation)) throw new ArgumentOutOfRangeException(nameof(orientation));
            HexUnit prefab = Resources.Load<HexUnit>("HexMapWrapping/Unit");
            if (prefab == null) throw new InvalidOperationException("Assign the unit prefab.");
            HexUnit unit = Instantiate(prefab);
            AddUnit(unit, cell, orientation);
            return unit;
        }
        public void AddUnit(HexUnit unit, HexCell cell, float orientation)
        {
            if (unit == null || unit.Grid != null || cell == null || cell.Unit != null ||
                GetCell(cell.Coordinates) != cell || !float.IsFinite(orientation))
                throw new ArgumentException("The unit needs an unoccupied cell on this map.");
            unit.Grid = this;
            unit.Location = cell;
            unit.Orientation = orientation;
            units.Add(unit);
            Search.Clear();
        }
        public void RemoveUnit(HexUnit unit)
        {
            if (unit == null || !units.Remove(unit)) return;
            Search.Clear();
            unit.ReleaseLocation();
            unit.Grid = null;
            unit.gameObject.SetActive(false);
            Destroy(unit.gameObject);
        }
        internal void ForgetUnit(HexUnit unit) => units.Remove(unit);
        public void ClearUnits()
        {
            while (units.Count > 0) RemoveUnit(units[units.Count - 1]);
        }
        public HexCell GetCell(Ray ray)
        {
            if (!Physics.Raycast(ray, out RaycastHit hit) ||
                hit.collider.GetComponentInParent<HexGrid>() != this) return null;
            HexUnit unit = hit.collider.GetComponentInParent<HexUnit>();
            return unit != null ? unit.Location : GetCell(hit.point);
        }
        public HexCell GetCell(Vector3 worldPosition) => GetCell(HexCoordinates.FromPosition(transform.InverseTransformPoint(worldPosition)));
        public HexCell GetCell(HexCoordinates coordinates) =>
            GetCell(coordinates.X + coordinates.Z / 2, coordinates.Z);

        public HexCell GetCell(int column, int row)
        {
            if (row < 0 || row >= Height) return null;
            if (Wrapping)
            {
                column %= Width;
                if (column < 0) column += Width;
            }
            if (column < 0 || column >= Width) return null;
            return Cells[column + row * Width];
        }

        public void CenterMap(float x)
        {
            if (!Wrapping) return;
            float columnX = Mathf.Repeat(x, WrapWidth) / (HexMetrics.ChunkSizeX * HexMetrics.InnerDiameter);
            // For an even number of columns, center between two of them.
            int center = Mathf.FloorToInt(columnX + (ChunkCountX % 2 == 0 ? 0.5f : 0f));
            if (center == centerColumn) return;
            centerColumn = center;
            int first = center - ChunkCountX / 2;
            int last = first + ChunkCountX - 1;
            for (int i = 0; i < columns.Length; i++)
            {
                float offset = i < first ? WrapWidth : i > last ? -WrapWidth : 0f;
                columns[i].localPosition = new Vector3(offset, 0f, 0f);
            }
        }

        internal Transform GetColumn(int index) => columns[index];

        public Vector3 GetDisplayedPosition(HexCell cell) =>
            GetColumn(cell.ColumnIndex).TransformPoint(cell.Position);

        internal Vector3 PositionNear(Vector3 position, float referenceX)
        {
            if (!Wrapping) return position;
            float delta = position.x - referenceX;
            if (delta > WrapWidth * 0.5f) position.x -= WrapWidth;
            else if (delta < -WrapWidth * 0.5f) position.x += WrapWidth;
            return position;
        }
        public void Refresh()
        {
            foreach (HexGridChunk chunk in Chunks) chunk.Refresh();
            Flush();
        }
        public void Flush()
        {
            foreach (HexGridChunk chunk in Chunks) chunk.Flush();
            ShaderData.Flush();
        }
        void OnEnable()
        {
            if (NoiseTexture != null) HexMetrics.NoiseSource = NoiseTexture;
            HexMetrics.WrapSize = WrapSize;
            if (Cells != null) ShaderData.ViewElevationChanged();
        }
        void OnDestroy()
        {
            foreach (Material material in featureMaterials.Values) Destroy(material);
            featureMaterials.Clear();
            DestroyWaterMaterials();
            if (ownedMaterial != null) Destroy(ownedMaterial);
            if (RiverMaterial != null) Destroy(RiverMaterial);
            if (RoadMaterial != null) Destroy(RoadMaterial);
        }

        public Material WaterMaterial { get; private set; }
        public Material WaterShoreMaterial { get; private set; }
        public Material EstuaryMaterial { get; private set; }

        void InitializeWaterMaterials(Material waterMaterial, Material waterShoreMaterial, Material estuaryMaterial)
        {
            WaterMaterial = CreateWaterMaterial("Water", waterMaterial);
            WaterShoreMaterial = CreateWaterMaterial("WaterShore", waterShoreMaterial);
            EstuaryMaterial = CreateWaterMaterial("Estuary", estuaryMaterial);
        }

        Material CreateWaterMaterial(string shaderName, Material source)
        {
            var material = source != null ? new Material(source) : new Material(Shader.Find("CSharpLearn/HexMap/Wrapping/" + shaderName));
            material.SetTexture("_MainTex", NoiseTexture);
            return material;
        }

        void DestroyWaterMaterials()
        {
            if (WaterMaterial != null) Destroy(WaterMaterial);
            if (WaterShoreMaterial != null) Destroy(WaterShoreMaterial);
            if (EstuaryMaterial != null) Destroy(EstuaryMaterial);
        }
    }
}
