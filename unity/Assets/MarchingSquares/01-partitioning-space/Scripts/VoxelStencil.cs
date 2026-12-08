// Adapted from Jasper Flick, Catlike Coding Marching Squares. Code license: MIT-0.
namespace CSharpLearn.MarchingSquares.PartitioningSpace
{
    public class VoxelStencil
    {
        protected bool fillType;
        protected int centerX, centerY, radius;

        public int Radius => radius;
        public int XStart => centerX - radius;
        public int XEnd => centerX + radius;
        public int YStart => centerY - radius;
        public int YEnd => centerY + radius;

        public virtual void Initialize(bool fillType, int radius)
        {
            this.fillType = fillType;
            this.radius = radius;
        }

        public virtual void SetCenter(int x, int y)
        {
            centerX = x;
            centerY = y;
        }

        public virtual bool Apply(int x, int y, bool voxel) => fillType;
    }
}
