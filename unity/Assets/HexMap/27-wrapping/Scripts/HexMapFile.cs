using System;
using System.IO;
using System.Collections.Generic;

namespace CSharpLearn.HexMap.Wrapping
{
    public static class HexMapFile
    {
        public const int FormatVersion = 5;
        public static int GetFileSize(HexGrid grid) => 17 + grid.Cells.Length * HexCellSaveData.Size + grid.Units.Count * 12;

        public static void Save(HexGrid grid, string path)
        {
            string destination = Path.GetFullPath(path);
            string folder = Path.GetDirectoryName(destination);
            Directory.CreateDirectory(folder);
            string temporary = Path.Combine(folder, Guid.NewGuid().ToString("N") + ".tmp");
            try
            {
                using (var writer = new BinaryWriter(File.Open(temporary, FileMode.CreateNew)))
                {
                    writer.Write(FormatVersion);
                    writer.Write(grid.Width);
                    writer.Write(grid.Height);
                    writer.Write(grid.Wrapping);
                    foreach (HexCell cell in grid.Cells) cell.WriteSave(writer);
                    writer.Write(grid.Units.Count);
                    foreach (HexUnit unit in grid.Units)
                    {
                        writer.Write(unit.Location.Coordinates.X);
                        writer.Write(unit.Location.Coordinates.Z);
                        writer.Write(unit.Orientation);
                    }
                }
                if (File.Exists(destination)) File.Replace(temporary, destination, null);
                else File.Move(temporary, destination);
            }
            finally { File.Delete(temporary); }
        }

        public static void Load(HexGrid grid, string path)
        {
            int width = 20, height = 15;
            bool wrapping;
            HexCellSaveData[] cells;
            var units = new List<(HexCoordinates coordinates, float orientation)>();
            using (var reader = new BinaryReader(File.OpenRead(path)))
            {
                if (reader.BaseStream.Length < 4) throw new InvalidDataException("Missing map header.");
                int version = reader.ReadInt32();
                if (version < 0 || version > FormatVersion)
                    throw new InvalidDataException("Unsupported map version.");
                if (version >= 1)
                {
                    if (reader.BaseStream.Length < 12) throw new InvalidDataException("Missing map size.");
                    width = reader.ReadInt32();
                    height = reader.ReadInt32();
                }
                if (version >= 5 && reader.BaseStream.Position >= reader.BaseStream.Length)
                    throw new InvalidDataException("Missing wrapping flag.");
                wrapping = version >= 5 && reader.ReadBoolean();
                if (!HexGrid.IsValidMapSize(width, height) ||
                    reader.BaseStream.Length < reader.BaseStream.Position + (long)width * height * (version >= 3 ? HexCellSaveData.Size : 11))
                    throw new InvalidDataException("Unexpected map size.");
                cells = new HexCellSaveData[width * height];
                for (int i = 0; i < cells.Length; i++) cells[i] = HexCellSaveData.Read(reader, version);
                if (version >= 2)
                {
                    if (reader.BaseStream.Length - reader.BaseStream.Position < 4)
                        throw new InvalidDataException("Missing unit count.");
                    int count = reader.ReadInt32();
                    if (count < 0 || count > cells.Length ||
                        reader.BaseStream.Length - reader.BaseStream.Position != (long)count * 12)
                        throw new InvalidDataException("Unexpected unit data size.");
                    var occupied = new HashSet<int>();
                    for (int i = 0; i < count; i++)
                    {
                        int x = reader.ReadInt32(), z = reader.ReadInt32();
                        float orientation = reader.ReadSingle();
                        long column = (long)x + z / 2;
                        if (z < 0 || z >= height || column < 0 || column >= width ||
                            !float.IsFinite(orientation) || !occupied.Add((int)column + z * width))
                            throw new InvalidDataException("Invalid or duplicate unit location.");
                        units.Add((new HexCoordinates(x, z), orientation));
                    }
                }
                if (reader.BaseStream.Position != reader.BaseStream.Length)
                    throw new InvalidDataException("Unexpected trailing map data.");
            }
            // Check shared edges using coordinates before replacing the current map.
            for (int i = 0; i < cells.Length; i++) ValidateEdges(i, width, height, wrapping, cells);
            bool immediateMode = grid.ShaderData.ImmediateMode;
            grid.ShaderData.ImmediateMode = true;
            try
            {
                if (grid.Width != width || grid.Height != height || grid.Wrapping != wrapping)
                    grid.CreateMap(width, height, wrapping);
                else { grid.Search.Clear(); grid.ClearUnits(); }
                for (int i = 0; i < cells.Length; i++) grid.Cells[i].ApplySave(cells[i]);
                foreach (var unit in units) grid.CreateUnit(grid.GetCell(unit.coordinates), unit.orientation);
                grid.ResetVisibility();
                grid.Refresh();
            }
            finally { grid.ShaderData.ImmediateMode = immediateMode; }
        }

        static void ValidateEdges(int index, int width, int height, bool wrapping, HexCellSaveData[] cells)
        {
            int column = index % width, row = index / width;
            HexCellSaveData data = cells[index];
            for (HexDirection direction = HexDirection.NE; direction <= HexDirection.NW; direction++)
            {
                int riverCode = 128 + (int)direction;
                bool road = data.HasRoad(direction);
                bool incoming = data.Incoming == riverCode;
                bool outgoing = data.Outgoing == riverCode;
                if (!road && !incoming && !outgoing) continue;
                int neighborColumn = column, neighborRow = row;
                switch (direction)
                {
                    case HexDirection.NE: neighborColumn += row & 1; neighborRow++; break;
                    case HexDirection.E: neighborColumn++; break;
                    case HexDirection.SE: neighborColumn += row & 1; neighborRow--; break;
                    case HexDirection.SW: neighborColumn -= 1 - (row & 1); neighborRow--; break;
                    case HexDirection.W: neighborColumn--; break;
                    case HexDirection.NW: neighborColumn -= 1 - (row & 1); neighborRow++; break;
                }
                if (wrapping) neighborColumn = (neighborColumn + width) % width;
                if (neighborColumn < 0 || neighborColumn >= width || neighborRow < 0 || neighborRow >= height)
                    throw new InvalidDataException("An edge leads outside the map.");
                HexCellSaveData other = cells[neighborColumn + neighborRow * width];
                HexDirection opposite = direction.Opposite();
                int reverse = 128 + (int)opposite;
                if (road && !other.HasRoad(opposite) || incoming && other.Outgoing != reverse ||
                    outgoing && other.Incoming != reverse)
                    throw new InvalidDataException("The two cells disagree about their shared edge.");
                if (road && (incoming || outgoing || Math.Abs(data.Elevation - other.Elevation) > 1) ||
                    outgoing && data.Elevation < other.Elevation && data.Water != other.Elevation)
                    throw new InvalidDataException("The shared edge can't carry this road or river.");
            }
        }
    }
}
