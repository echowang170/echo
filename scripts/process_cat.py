"""
Process cat.gif → cat_nobg.webp + cat_sleep.webp

Usage:
    pip install rembg pillow
    python3 scripts/process_cat.py [--sleep-start 194]
"""

import sys
import argparse
from PIL import Image
from rembg import remove

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--sleep-start', type=int, default=194,
                        help='First frame (1-indexed) of the sleep loop (default: 194)')
    args = parser.parse_args()

    gif = Image.open('cat.gif')
    n = gif.n_frames
    print(f"Total frames: {n}")

    frames = []
    durations = []
    for i in range(n):
        gif.seek(i)
        durations.append(gif.info.get('duration', 70))
        removed = remove(gif.copy().convert('RGBA'))
        frames.append(removed)
        if (i + 1) % 20 == 0:
            print(f"  {i + 1}/{n} done")

    print("Saving cat_nobg.webp ...")
    frames[0].save(
        'cat_nobg.webp',
        save_all=True,
        append_images=frames[1:],
        duration=durations,
        loop=1,
        quality=90
    )

    # Sleep loop: last frame first (matches end of full animation), then sleep-start..last-1
    sleep_idx = args.sleep_start - 1  # convert to 0-indexed
    last = len(frames) - 1
    sleep_frames = [frames[last]] + frames[sleep_idx:last]
    sleep_durs   = [durations[last]] + durations[sleep_idx:last]
    print(f"Saving cat_sleep.webp (frame {last+1} + {sleep_idx+1}~{last}, {len(sleep_frames)} frames) ...")
    sleep_frames[0].save(
        'cat_sleep.webp',
        save_all=True,
        append_images=sleep_frames[1:],
        duration=sleep_durs,
        loop=0,
        quality=90
    )
    print("Done.")

if __name__ == '__main__':
    main()
