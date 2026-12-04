using System;
using System.IO;
using UnityEngine;

namespace CSharpLearn.ObjectManagement.Lesson01
{
    public class PersistentStorage : MonoBehaviour
    {
        private string savePath;

        public string SavePath
        {
            get => savePath ?? Path.Combine(Application.persistentDataPath, "object-management.save");
            set => savePath = value;
        }

        public void Save(Action<GameDataWriter> write)
        {
            string path = SavePath;
            string temporaryPath = path + ".tmp";
            Directory.CreateDirectory(Path.GetDirectoryName(path));
            try
            {
                using (var writer = new BinaryWriter(File.Create(temporaryPath)))
                {
                    write(new GameDataWriter(writer));
                }

                // 書き終わるまで、前の保存を残します。
                if (File.Exists(path)) File.Replace(temporaryPath, path, null);
                else File.Move(temporaryPath, path);
            }
            finally
            {
                File.Delete(temporaryPath);
            }
        }

        public bool TryLoad(Action<GameDataReader> read)
        {
            try
            {
                using (var reader = new BinaryReader(File.OpenRead(SavePath)))
                {
                    read(new GameDataReader(reader));
                }
                return true;
            }
            catch (Exception error) when (error is IOException
                || error is UnauthorizedAccessException || error is InvalidDataException)
            {
                return false;
            }
        }
    }
}
