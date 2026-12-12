using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.InputSystem;

namespace CSharpLearn.GamePatterns.Command
{
    // キーと命令の対応表を持ち、押されたキーの命令を作って花壇に渡します。
    // した命令は done に積み、Z で取り消し、X でやり直します。
    public sealed class GardenInput : MonoBehaviour
    {
        // キーごとに「新しい命令を作る関数」を覚えます。命令ごとに「する前の様子」を覚えるためです。
        readonly Dictionary<Key, Func<IGardenCommand>> bindings = new Dictionary<Key, Func<IGardenCommand>>
        {
            [Key.A] = () => new MoveCommand(-1),
            [Key.D] = () => new MoveCommand(1),
            [Key.R] = () => new PlantCommand('r'),
            [Key.Y] = () => new PlantCommand('y'),
        };
        readonly Stack<IGardenCommand> done = new Stack<IGardenCommand>();
        readonly Stack<IGardenCommand> undone = new Stack<IGardenCommand>();

        public GardenBed Garden { get; set; }
        public int DoneCount => done.Count;
        public int UndoneCount => undone.Count;
        public IReadOnlyDictionary<Key, Func<IGardenCommand>> Bindings => bindings;

        // from のキーの命令を、to のキーへ付け替えます。
        public void Rebind(Key from, Key to)
        {
            if (!bindings.TryGetValue(from, out Func<IGardenCommand> make)) return;
            bindings.Remove(from);
            bindings[to] = make;
        }

        // キーから来た命令も、ほかの場所(テストや、自動で動かす係)から来た命令も、ここを通ります。
        public void Run(IGardenCommand command)
        {
            command.Execute(Garden);
            done.Push(command);
            undone.Clear();
        }

        public void Undo()
        {
            if (done.Count == 0) return;
            IGardenCommand command = done.Pop();
            command.Undo(Garden);
            undone.Push(command);
        }

        public void Redo()
        {
            if (undone.Count == 0) return;
            IGardenCommand command = undone.Pop();
            command.Execute(Garden);
            done.Push(command);
        }

        void Update()
        {
            Keyboard keyboard = Keyboard.current;
            if (keyboard == null || Garden == null) return;
            if (keyboard[Key.Z].wasPressedThisFrame) Undo();
            if (keyboard[Key.X].wasPressedThisFrame) Redo();
            foreach (KeyValuePair<Key, Func<IGardenCommand>> pair in bindings)
            {
                if (keyboard[pair.Key].wasPressedThisFrame) Run(pair.Value());
            }
        }
    }
}
