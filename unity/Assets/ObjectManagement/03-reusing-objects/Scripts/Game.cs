using UnityEngine;

namespace CSharpLearn.ObjectManagement.Lesson03
{
    public class Game : Lesson02.Game
    {
        private float creationSpeed;
        private float destructionSpeed;
        private float creationProgress;
        private float destructionProgress;

        public float CreationSpeed
        {
            get => creationSpeed;
            set => creationSpeed = Mathf.Clamp(value, 0f, 10f);
        }

        public float DestructionSpeed
        {
            get => destructionSpeed;
            set => destructionSpeed = Mathf.Clamp(value, 0f, 10f);
        }

        public void SetCreationSpeed(float value) => CreationSpeed = value;
        public void SetDestructionSpeed(float value) => DestructionSpeed = value;

        protected override void Update()
        {
            HandlePoolInput();
            Advance(Time.deltaTime);
        }

        protected bool HandlePoolInput()
        {
            if (Lesson01.ObjectInput.CreatePressed)
            {
                CreateShape();
                return true;
            }
            if (ObjectInput.DestroyPressed)
            {
                DestroyShape();
                return true;
            }
            return HandleInput();
        }

        public void Advance(float deltaTime)
        {
            creationProgress += CreationSpeed * deltaTime;
            while (creationProgress >= 1f)
            {
                creationProgress -= 1f;
                CreateShape();
            }

            destructionProgress += DestructionSpeed * deltaTime;
            while (destructionProgress >= 1f)
            {
                destructionProgress -= 1f;
                DestroyShape();
            }
        }

        public void DestroyShape()
        {
            if (shapes.Count == 0) return;

            int index = Random.Range(0, shapes.Count);
            shapes[index].OriginFactory.Reclaim(shapes[index]);
            int last = shapes.Count - 1;
            shapes[index] = shapes[last];
            shapes.RemoveAt(last);
        }
    }
}
