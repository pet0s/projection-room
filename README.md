# projection-room

The site of a theatre projection: a start page, a 3D model of the projection room with eight walls (`room.html`, Russian and English), the shot list (`roadmap/`) and the folding props (`props/`).

**Open it:** https://pet0s.github.io/projection-room/

In the room:

- Walk around and watch a flat clip projected on all the walls.
- Load your own video or picture, or ready files, one per screen.
- Move the viewer's point and see how much of each wall stays without picture.
- Cut a frame into one PNG per screen.

To run it on your own computer: `python3 -m http.server` in this folder, then open http://localhost:8000. The pages are built elsewhere; new clips go into `clips/`. To cut a whole clip, use `dah.py` with the command the page gives you (needs Python with numpy and opencv-python, and ffmpeg).

The pictures in `clips/`, `img/` and `roadmap/` belong to the artist; please do not reuse them. 3D drawing by [three.js](https://threejs.org) (MIT licence, see `vendor/LICENSE`).
