using System;
using System.IO;

namespace CSharpLearn.HexMap.SavingAndLoading
{
    public static class HexMapFile
    {
        public const int FormatVersion = 0;
        public const int Width = 20;
        public const int Height = 15;
        public const int FileSize = sizeof(int) + Width * Height * HexCellSaveData.Size;

        public static void Save(HexGrid grid, string path)
        {
            RequireMapSize(grid);
            string destination = Path.GetFullPath(path);
            string folder = Path.GetDirectoryName(destination);
            Directory.CreateDirectory(folder);
            string temporary = Path.Combine(folder, Guid.NewGuid().ToString("N") + ".tmp");
            try
            {
                using (var writer = new BinaryWriter(File.Open(temporary, FileMode.CreateNew)))
                {
                    writer.Write(FormatVersion);
                    foreach (HexCell cell in grid.Cells) cell.WriteSave(writer);
                }

                // 完成したファイルができてから、前の保存を差し替えます。
                if (File.Exists(destination)) File.Replace(temporary, destination, null);
                else File.Move(temporary, destination);
            }
            finally
            {
                File.Delete(temporary);
            }
        }

        public static void Load(HexGrid grid, string path)
        {
            RequireMapSize(grid);
            var cells = new HexCellSaveData[Width * Height];
            using (var reader = new BinaryReader(File.OpenRead(path)))
            {
                if (reader.BaseStream.Length != FileSize)
                    throw new InvalidDataException("Unexpected map file size.");
                if (reader.ReadInt32() != FormatVersion)
                    throw new InvalidDataException("Unsupported map version.");
                for (int i = 0; i < cells.Length; i++) cells[i] = HexCellSaveData.Read(reader);
            }

            // 片側だけに道があるデータなどを、盤へ移す前に弾きます。
            for (int i = 0; i < cells.Length; i++) ValidateEdges(grid.Cells[i], cells[i], cells);
            for (int i = 0; i < cells.Length; i++) grid.Cells[i].ApplySave(cells[i]);
            grid.Refresh();
        }

        static void RequireMapSize(HexGrid grid)
        {
            if (grid == null || grid.Width != Width || grid.Height != Height)
                throw new InvalidOperationException("Format 0 requires a 20 x 15 map.");
        }

        static void ValidateEdges(HexCell cell, HexCellSaveData data, HexCellSaveData[] cells)
        {
            for (HexDirection direction = HexDirection.NE; direction <= HexDirection.NW; direction++)
            {
                int riverCode = 128 + (int)direction;
                bool road = data.HasRoad(direction);
                bool incoming = data.Incoming == riverCode;
                bool outgoing = data.Outgoing == riverCode;
                if (!road && !incoming && !outgoing) continue;

                HexCell neighbor = cell.GetNeighbor(direction);
                if (neighbor == null) throw new InvalidDataException("An edge leads outside the map.");
                HexCoordinates coordinates = neighbor.Coordinates;
                int column = coordinates.X + coordinates.Z / 2;
                HexCellSaveData other = cells[column + coordinates.Z * Width];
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
