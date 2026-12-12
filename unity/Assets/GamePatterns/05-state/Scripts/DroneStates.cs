using UnityEngine;

namespace CSharpLearn.GamePatterns.State
{
    // ドローンの様子です。キーへの反応(Handle)、毎フレームの仕事(Tick)、入るときと出るときの仕事を持ちます。
    // 次の様子に移るときは、その様子を返します。移らないときは null を返します。
    public interface IDroneState
    {
        string Name { get; }
        IDroneState Handle(Drone drone, char key);
        IDroneState Tick(Drone drone, float deltaTime);
        void Enter(Drone drone);
        void Exit(Drone drone);
    }

    public sealed class LandedState : IDroneState
    {
        public string Name => "着地";

        public IDroneState Handle(Drone drone, char key)
        {
            if (key == 'u' && drone.Battery > 0) return new FlyingState();
            if (key == 'c') return new ChargingState();
            return null;
        }

        public IDroneState Tick(Drone drone, float deltaTime) => null;
        public void Enter(Drone drone) => drone.Height = 0f;
        public void Exit(Drone drone) { }
    }

    public sealed class FlyingState : IDroneState
    {
        public const float DrainPerSecond = 10f;

        public string Name => "飛行";
        public int Photos { get; private set; } // この飛行で撮った枚数。飛ぶたびに新しく作るので 0 から数える

        public IDroneState Handle(Drone drone, char key)
        {
            if (key == 'p') Photos++;
            return key == 'l' ? new LandedState() : null;
        }

        public IDroneState Tick(Drone drone, float deltaTime)
        {
            drone.Battery = Mathf.Max(drone.Battery - DrainPerSecond * deltaTime, 0f);
            return drone.Battery <= 0f ? new LandedState() : null;
        }

        public void Enter(Drone drone)
        {
            drone.Propeller = true;
            drone.Height = 1.6f;
        }

        public void Exit(Drone drone)
        {
            drone.Propeller = false;
            drone.LastFlightPhotos = Photos;
        }
    }

    public sealed class ChargingState : IDroneState
    {
        public const float ChargePerSecond = 20f;

        public string Name => "充電";

        public IDroneState Handle(Drone drone, char key) => key == 'c' ? new LandedState() : null;

        public IDroneState Tick(Drone drone, float deltaTime)
        {
            drone.Battery = Mathf.Min(drone.Battery + ChargePerSecond * deltaTime, 100f);
            return null;
        }

        // 線をつなぐ・外すのは、充電に入るときと出るときの仕事です。
        public void Enter(Drone drone) => drone.Cable = true;
        public void Exit(Drone drone) => drone.Cable = false;
    }
}
