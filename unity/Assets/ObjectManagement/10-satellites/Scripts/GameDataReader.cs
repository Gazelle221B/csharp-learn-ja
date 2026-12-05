using System;
using System.IO;
using UnityEngine;
using Random = UnityEngine.Random;

namespace CSharpLearn.ObjectManagement.Lesson10
{
    public sealed class GameDataReader : IDisposable
    {
        private readonly BinaryReader reader;

        public int Version { get; }

        public GameDataReader(BinaryReader reader, int version)
        {
            this.reader = reader;
            Version = version;
        }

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

        public Color ReadColor() =>
            new Color(ReadFloat(), ReadFloat(), ReadFloat(), ReadFloat());

        public Random.State ReadRandomState()
        {
            try
            {
                return JsonUtility.FromJson<Random.State>(reader.ReadString());
            }
            catch (ArgumentException error)
            {
                throw new InvalidDataException("乱数の状態の形式が不正です。", error);
            }
        }

        public void Dispose() => reader.Dispose();
    }
}
