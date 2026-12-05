using System;
using System.IO;
using UnityEngine;

namespace CSharpLearn.ObjectManagement.Lesson10
{
    public sealed class PersistentStorage : MonoBehaviour
    {
        private string savePath;

        public string SavePath
        {
            get => savePath ?? Path.Combine(Application.persistentDataPath, "object-management.save");
            set => savePath = value;
        }

        public void Save(int version, Action<GameDataWriter> write)
        {
            string path = SavePath;
            string temporaryPath = path + ".tmp";
            Directory.CreateDirectory(Path.GetDirectoryName(path));
            try
            {
                using (var writer = new BinaryWriter(File.Create(temporaryPath)))
                {
                    var dataWriter = new GameDataWriter(writer);
                    dataWriter.Write(-version);
                    write(dataWriter);
                }

                if (File.Exists(path)) File.Replace(temporaryPath, path, null);
                else File.Move(temporaryPath, path);
            }
            finally
            {
                File.Delete(temporaryPath);
            }
        }

        public bool TryOpenReader(int latestVersion, out GameDataReader dataReader, out int count)
        {
            dataReader = null;
            count = 0;
            try
            {
                // コルーチンで後から読むため、ファイル全体をメモリへ写します。
                byte[] data = File.ReadAllBytes(SavePath);
                var reader = new BinaryReader(new MemoryStream(data));
                try
                {
                    int header = reader.ReadInt32();
                    if (header < -latestVersion)
                    {
                        throw new InvalidDataException("この保存の版には対応していません。");
                    }

                    int version = header < 0 ? -header : 0;
                    count = version == 0 ? header : reader.ReadInt32();
                    if (count < 0) throw new InvalidDataException("保存された個数が不正です。");

                    dataReader = new GameDataReader(reader, version);
                    return true;
                }
                catch
                {
                    reader.Dispose();
                    throw;
                }
            }
            catch (Exception error) when (error is IOException
                || error is UnauthorizedAccessException || error is InvalidDataException)
            {
                return false;
            }
        }
    }
}
