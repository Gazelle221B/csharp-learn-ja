using System.IO;
using UnityEngine;

namespace CSharpLearn.ObjectManagement.Lesson01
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
    }
}
