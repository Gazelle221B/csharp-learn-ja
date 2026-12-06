using System.IO;

namespace CSharpLearn.HexMap.RegionsAndErosion
{
    internal readonly struct HexCellSaveData
    {
        internal const int Size = 12;
        internal readonly byte Terrain, Water, Urban, Farm, Plant, Special;
        internal readonly int Elevation;
        internal readonly bool Walled, Explored;
        internal readonly byte Incoming, Outgoing, Roads;

        HexCellSaveData(BinaryReader reader, int version)
        {
            Terrain = reader.ReadByte();
            Elevation = reader.ReadByte() - (version >= 4 ? 127 : 0);
            Water = reader.ReadByte();
            Urban = reader.ReadByte();
            Farm = reader.ReadByte();
            Plant = reader.ReadByte();
            Special = reader.ReadByte();
            byte wall = reader.ReadByte();
            Walled = wall == 1;
            Incoming = reader.ReadByte();
            Outgoing = reader.ReadByte();
            Roads = reader.ReadByte();
            byte explored = version >= 3 ? reader.ReadByte() : (byte)0;
            Explored = explored == 1;

            if (Terrain >= HexGrid.Palette.Count || Urban > 3 || Farm > 3 || Plant > 3 ||
                Special > 3 || wall > 1 || !ValidRiver(Incoming) || !ValidRiver(Outgoing) ||
                Roads > 63 || explored > 1)
                throw new InvalidDataException("Invalid value in cell data.");
            if (Special != 0 && (Incoming != 0 || Outgoing != 0 || Roads != 0) ||
                Incoming != 0 && Incoming == Outgoing)
                throw new InvalidDataException("The cell contains conflicting features.");
        }

        internal static HexCellSaveData Read(BinaryReader reader, int version) => new HexCellSaveData(reader, version);

        static bool ValidRiver(byte value) => value == 0 || value >= 128 && value <= 133;

        internal bool HasRoad(HexDirection direction) => (Roads & (1 << (int)direction)) != 0;
    }
}
