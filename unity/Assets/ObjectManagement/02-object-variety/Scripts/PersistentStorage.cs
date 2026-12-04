using System;
using System.IO;
using CSharpLearn.ObjectManagement.Lesson01;

namespace CSharpLearn.ObjectManagement.Lesson02
{
    public sealed class PersistentStorage : Lesson01.PersistentStorage
    {
        public void Save(int version, Action<GameDataWriter> write)
        {
            Save(writer =>
            {
                writer.Write(-version);
                write(writer);
            });
        }

        public bool TryLoad(int latestVersion, Action<GameDataReader, int, int> read)
        {
            return TryLoad(reader =>
            {
                int header = reader.ReadInt();
                if (header < -latestVersion)
                {
                    throw new InvalidDataException("この保存の版には対応していません。");
                }

                int version = header < 0 ? -header : 0;
                int count = version == 0 ? header : reader.ReadInt();
                read(reader, version, count);
            });
        }
    }
}
