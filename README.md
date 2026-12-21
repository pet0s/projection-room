# projection-room

A 3D model of a projection room with eight walls, in the browser. Russian and English.

**Open it:** https://pet0s.github.io/projection-room/

- Walk around the room and watch a flat clip projected on all the walls.
- Load your own video or picture, or ready files, one per screen.
- Move the viewer's point and see how much of each wall stays without picture.
- Cut a frame into one PNG per screen.

To run it on your own computer: `python3 -m http.server` in this folder, then open http://localhost:8000. To cut a whole clip, use `dah.py` with the command the page gives you (needs Python with numpy and opencv-python, and ffmpeg).

The pictures in `clips/` belong to the artist; please do not reuse them. 3D drawing by [three.js](https://threejs.org) (MIT licence, see `vendor/LICENSE`).
