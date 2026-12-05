using System.IO;
using UnityEngine;

namespace CSharpLearn.ObjectManagement.Lesson10
{
    public sealed class GameDataWriter
    {
        private readonly BinaryWriter writer;

        public GameDataWriter(BinaryWriter writer) => this.writer = writer;

        public void Write(int value) => writer.Write(value);
        public void Write(float value) => writer.Write(value);

        public void Write(Vector3 value)
        {
            Write(value.x);
            Write(value.y);
            Write(value.z);
        }

        public void Write(Quaternion value)
        {
            Write(value.x);
            Write(value.y);
            Write(value.z);
            Write(value.w);
        }

        public void Write(Color value)
        {
            Write(value.r);
            Write(value.g);
            Write(value.b);
            Write(value.a);
        }

        public void Write(Random.State value) => writer.Write(JsonUtility.ToJson(value));
    }
}
