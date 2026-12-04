using System;
using System.Diagnostics;
using System.IO;
using System.Runtime.InteropServices;
using System.Text;
using UnityEditor;
using UnityEngine;
using Object = UnityEngine.Object;

namespace UnityVerify
{
    internal static class ScreenshotPixels
    {
        [StructLayout(LayoutKind.Sequential)]
        private struct NativeRect
        {
            internal int Left, Top, Right, Bottom;
        }

        [StructLayout(LayoutKind.Sequential)]
        private struct BitmapInfo
        {
            internal uint Size;
            internal int Width, Height;
            internal ushort Planes, BitsPerPixel;
            internal uint Compression, SizeImage;
            internal int XPelsPerMeter, YPelsPerMeter;
            internal uint ColorsUsed, ColorsImportant;
        }

        private delegate bool EnumWindowsProc(IntPtr window, IntPtr param);

        [DllImport("user32.dll")]
        private static extern IntPtr GetForegroundWindow();

        [DllImport("user32.dll")]
        private static extern bool EnumWindows(EnumWindowsProc callback, IntPtr param);

        [DllImport("user32.dll")]
        private static extern bool IsWindowVisible(IntPtr window);

        [DllImport("user32.dll")]
        private static extern uint GetWindowThreadProcessId(IntPtr window, out uint processId);

        [DllImport("user32.dll", CharSet = CharSet.Unicode)]
        private static extern int GetWindowText(IntPtr window, StringBuilder title, int capacity);

        [DllImport("user32.dll")]
        private static extern bool GetClientRect(IntPtr window, out NativeRect rect);

        [DllImport("user32.dll")]
        private static extern bool PrintWindow(IntPtr window, IntPtr device, uint flags);

        [DllImport("gdi32.dll")]
        private static extern IntPtr CreateCompatibleDC(IntPtr device);

        [DllImport("gdi32.dll")]
        private static extern IntPtr CreateDIBSection(IntPtr device, ref BitmapInfo info,
            uint usage, out IntPtr pixels, IntPtr section, uint offset);

        [DllImport("gdi32.dll")]
        private static extern IntPtr SelectObject(IntPtr device, IntPtr graphicsObject);

        [DllImport("gdi32.dll")]
        private static extern bool DeleteDC(IntPtr device);

        [DllImport("gdi32.dll")]
        private static extern bool DeleteObject(IntPtr graphicsObject);

        internal static bool TrySave(EditorWindow window, int width, int height, string file)
        {
            using var process = Process.GetCurrentProcess();
            var expectedTitle = window.titleContent.text;
            var handle = FindWindowHandle((uint)process.Id, expectedTitle);
            if (handle == IntPtr.Zero)
                throw new InvalidOperationException($"Could not find the {expectedTitle} capture window.");
            if (!GetClientRect(handle, out var bounds))
                throw new InvalidOperationException("Could not locate the Unity capture window.");

            var scale = EditorGUIUtility.pixelsPerPoint;
            var w = Mathf.Min(1200, bounds.Right, Mathf.RoundToInt(width * scale));
            var h = Mathf.Min(bounds.Bottom, Mathf.RoundToInt(height * scale));
            var pixels = ReadWindow(handle, w, h);
            if (pixels == null) return false;
            var texture = new Texture2D(w, h, TextureFormat.RGBA32, false);
            try
            {
                texture.SetPixels32(pixels);
                File.WriteAllBytes(file, texture.EncodeToPNG());
            }
            finally
            {
                Object.DestroyImmediate(texture);
            }
            return true;
        }

        private static IntPtr FindWindowHandle(uint expectedProcessId, string expectedTitle)
        {
            bool Matches(IntPtr candidate)
            {
                if (candidate == IntPtr.Zero || !IsWindowVisible(candidate)) return false;
                GetWindowThreadProcessId(candidate, out var pid);
                if (pid != expectedProcessId) return false;
                var buffer = new StringBuilder(128);
                GetWindowText(candidate, buffer, buffer.Capacity);
                return buffer.ToString() == expectedTitle;
            }

            var foreground = GetForegroundWindow();
            if (Matches(foreground)) return foreground;

            var found = IntPtr.Zero;
            EnumWindows((candidate, _) =>
            {
                if (!Matches(candidate)) return true;
                found = candidate;
                return false;
            }, IntPtr.Zero);
            return found;
        }

        private static Color32[] ReadWindow(IntPtr window, int width, int height)
        {
            var device = CreateCompatibleDC(IntPtr.Zero);
            if (device == IntPtr.Zero) throw new InvalidOperationException("Could not create a capture surface.");
            try
            {
                // Positive DIB height gives bottom-up rows, matching Texture2D.
                var info = new BitmapInfo { Size = 40, Width = width, Height = height, Planes = 1, BitsPerPixel = 32 };
                var bitmap = CreateDIBSection(device, ref info, 0, out var data, IntPtr.Zero, 0);
                if (bitmap == IntPtr.Zero) throw new InvalidOperationException("Could not allocate a capture bitmap.");
                var previous = SelectObject(device, bitmap);
                try
                {
                    const uint clientArea = 1;
                    const uint renderFullContent = 2;
                    if (!PrintWindow(window, device, clientArea | renderFullContent))
                        return null;

                    var source = new byte[width * height * 4];
                    Marshal.Copy(data, source, 0, source.Length);
                    var pixels = new Color32[width * height];
                    var visible = false;
                    for (int i = 0, j = 0; i < pixels.Length; i++, j += 4)
                    {
                        pixels[i] = new Color32(source[j + 2], source[j + 1], source[j], 255);
                        visible |= pixels[i].r != pixels[0].r || pixels[i].g != pixels[0].g ||
                            pixels[i].b != pixels[0].b;
                    }
                    return visible ? pixels : null;
                }
                finally
                {
                    SelectObject(device, previous);
                    DeleteObject(bitmap);
                }
            }
            finally
            {
                DeleteDC(device);
            }
        }
    }
}
