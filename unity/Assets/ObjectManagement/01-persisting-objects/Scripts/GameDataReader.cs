using System.IO;
using UnityEngine;

namespace CSharpLearn.ObjectManagement.Lesson01
{
    public sealed class GameDataReader
    {
        private readonly BinaryReader reader;

        public GameDataReader(BinaryReader reader) => this.reader = reader;

        public int ReadInt() => reader.ReadInt32();

        public float ReadFloat()
        {
            float value = reader.ReadSingle();
            if (!float.IsFinite(value)) throw new InvalidDataException("保存に無効な小数があります。");
            return value;
        }

        public Vector3 ReadVector3() => new Vector3(ReadFloat(), ReadFloat(), ReadFloat());

        public Quaternion ReadQuaternion() =>
            new Quaternion(ReadFloat(), ReadFloat(), ReadFloat(), ReadFloat());

        public void RequireRecords(int count, int bytesPerRecord)
        {
            Stream stream = reader.BaseStream;
            if (count < 0 || (long)count * bytesPerRecord != stream.Length - stream.Position)
            {
                throw new InvalidDataException("保存の個数と残りの長さが合いません。");
            }
        }
    }
}
