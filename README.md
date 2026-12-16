# threejsPortfolio

Interactive isometric 3D developer portfolio room built with Three.js, Vite, and Blender.

## Tech Stack

- **3D & Rendering:** Three.js (`^0.174.0`), `GLTFLoader` + local Draco decoder (`public/draco/`)
- **3D Modeling & Export:** Blender (`blender/build_room.py`, `blender/room.blend`) + compressed GLB assets (`public/models/`)
- **Bundler:** Vite (`^6.2.0`)

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```
