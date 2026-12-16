"""
Procedural Blender 5.3 modeling script for the Isometric Room Portfolio.
Generates both `blender/room.blend` and `public/models/room.glb` with optimized
low-poly beveled geometry, Scandinavian light oak wood tones, charcoal accent
wall, vertical acoustic panels, panoramic sunset window, cream lounge chair,
round coffee table, pegboard, monitor arm & light bar, aluminum laptop stand,
digital clock, headphone stand, smartphone dock, and sleek retro-neon arcade.
"""

import math
import os
import random
import bpy
import bmesh
from mathutils import Euler, Matrix, Vector

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_DIR = os.path.dirname(SCRIPT_DIR)
BLEND_OUT = os.path.join(SCRIPT_DIR, "room.blend")
GLB_OUT = os.path.join(PROJECT_DIR, "public", "models", "room.glb")


# ---------------------------------------------------------------------------
# Scene & Material Helpers
# ---------------------------------------------------------------------------

def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def get_or_create_collection(name, parent=None):
    if name in bpy.data.collections:
        return bpy.data.collections[name]
    col = bpy.data.collections.new(name)
    if parent is None:
        bpy.context.scene.collection.children.link(col)
    else:
        parent.children.link(col)
    return col


def link_obj(obj, col):
    col.objects.link(obj)


def make_mat(name, color, roughness=0.55, metallic=0.0, emission=None, emission_strength=0.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = (*color[:3], 1.0)
        if "Roughness" in bsdf.inputs:
            bsdf.inputs["Roughness"].default_value = roughness
        if "Metallic" in bsdf.inputs:
            bsdf.inputs["Metallic"].default_value = metallic
        if emission is not None and "Emission Color" in bsdf.inputs:
            bsdf.inputs["Emission Color"].default_value = (*emission[:3], 1.0)
            if "Emission Strength" in bsdf.inputs:
                bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


def set_smooth(obj, smooth=True):
    mesh = obj.data
    if hasattr(mesh, "polygons"):
        for poly in mesh.polygons:
            poly.use_smooth = smooth


def add_bevel(obj, width=0.005, segments=1):
    mod = obj.modifiers.new(name="Bevel", type="BEVEL")
    mod.width = width
    mod.segments = segments
    mod.limit_method = "ANGLE"
    mod.angle_limit = math.radians(30)
    return mod


def add_subsurf(obj, levels=1):
    mod = obj.modifiers.new(name="Subsurf", type="SUBSURF")
    mod.levels = levels
    mod.render_levels = levels
    return mod


def make_box(name, size, loc, mat, col, rot=(0, 0, 0), bevel=0.004, smooth=False, segments=1):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=Vector(size), verts=bm.verts)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.location = Vector(loc)
    obj.rotation_euler = Euler(rot, "XYZ")
    if mat:
        obj.data.materials.append(mat)
    link_obj(obj, col)
    if bevel > 0:
        add_bevel(obj, width=bevel, segments=segments)
    if smooth:
        set_smooth(obj, True)
    return obj


def make_cylinder(name, radius, depth, loc, mat, col, verts=24, rot=(0, 0, 0), bevel=0.003, smooth=True):
    bm = bmesh.new()
    bmesh.ops.create_cone(
        bm,
        cap_ends=True,
        cap_tris=False,
        segments=verts,
        radius1=radius,
        radius2=radius,
        depth=depth,
    )
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.location = Vector(loc)
    obj.rotation_euler = Euler(rot, "XYZ")
    if mat:
        obj.data.materials.append(mat)
    link_obj(obj, col)
    if bevel > 0:
        add_bevel(obj, width=bevel, segments=1)
    if smooth:
        set_smooth(obj, True)
    return obj


def make_uv_plane(name, width, height, loc, rot, mat, col):
    """Creates a single-sided UV-mapped quad facing +Z before rotation, U:[0,1], V:[0,1]."""
    bm = bmesh.new()
    hw, hh = width * 0.5, height * 0.5
    v0 = bm.verts.new((-hw, -hh, 0.0))
    v1 = bm.verts.new((hw, -hh, 0.0))
    v2 = bm.verts.new((hw, hh, 0.0))
    v3 = bm.verts.new((-hw, hh, 0.0))
    face = bm.faces.new((v0, v1, v2, v3))
    uv_layer = bm.loops.layers.uv.new("UVMap")
    uvs = [(0.0, 0.0), (1.0, 0.0), (1.0, 1.0), (0.0, 1.0)]
    for loop, uv in zip(face.loops, uvs):
        loop[uv_layer].uv = uv
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.location = Vector(loc)
    obj.rotation_euler = Euler(rot, "XYZ")
    if mat:
        obj.data.materials.append(mat)
    link_obj(obj, col)
    return obj


# ---------------------------------------------------------------------------
# Room Architecture (Off-white wall, Charcoal accent wall, Oak floor, Panoramic Window)
# ---------------------------------------------------------------------------

def build_room_shell(mats, col):
    room_w = 4.30  # X: -2.15 .. +2.15
    room_d = 4.10  # Y: -2.05 .. +2.05
    wall_h = 2.90
    wall_t = 0.16
    floor_t = 0.11

    hx = room_w * 0.5  # 2.15
    hy = room_d * 0.5  # 2.05

    # Floor Slab (light oak bevel trim)
    make_box(
        "FloorSlab",
        (room_w + wall_t, room_d + wall_t, floor_t),
        (wall_t * 0.5, wall_t * 0.5, -floor_t * 0.5 - 0.002),
        mats["oak_edge"],
        col,
        bevel=0.004,
    )

    # Top Light Oak Plank Surface
    bm = bmesh.new()
    v0 = bm.verts.new((-hx, -hy, 0.0))
    v1 = bm.verts.new((hx, -hy, 0.0))
    v2 = bm.verts.new((hx, hy, 0.0))
    v3 = bm.verts.new((-hx, hy, 0.0))
    face = bm.faces.new((v0, v1, v2, v3))
    uv_layer = bm.loops.layers.uv.new("UVMap")
    uvs = [(0.0, 0.0), (0.0, 1.0), (1.0, 1.0), (1.0, 0.0)]
    for loop, uv in zip(face.loops, uvs):
        loop[uv_layer].uv = uv
    mesh = bpy.data.meshes.new("FloorTop")
    bm.to_mesh(mesh)
    bm.free()
    floor_top = bpy.data.objects.new("FloorTop", mesh)
    floor_top.data.materials.append(mats["floor_top"])
    link_obj(floor_top, col)

    # Left Wall (Warm off-white)
    make_box(
        "WallLeft",
        (room_w + wall_t, wall_t, wall_h),
        (wall_t * 0.5, hy + wall_t * 0.5, wall_h * 0.5),
        mats["wall_offwhite"],
        col,
        bevel=0.002,
    )

    # Right Wall (Charcoal Accent Wall) with large Panoramic Window cutout
    # Panoramic window opening: y in [-0.34, +1.06] (1.40m wide), z in [0.88, 2.28] (1.40m tall)
    win_y0, win_y1 = -0.34, 1.06
    win_z0, win_z1 = 0.88, 2.28
    win_w = win_y1 - win_y0
    win_h = win_z1 - win_z0
    win_yc = (win_y0 + win_y1) * 0.5
    win_zc = (win_z0 + win_z1) * 0.5

    seg1_len = hy - win_y1
    make_box(
        "WallRight_Back",
        (wall_t, seg1_len, wall_h),
        (hx + wall_t * 0.5, win_y1 + seg1_len * 0.5, wall_h * 0.5),
        mats["wall_charcoal"],
        col,
        bevel=0.002,
    )
    seg2_len = win_y0 - (-hy)
    make_box(
        "WallRight_Front",
        (wall_t, seg2_len, wall_h),
        (hx + wall_t * 0.5, -hy + seg2_len * 0.5, wall_h * 0.5),
        mats["wall_charcoal"],
        col,
        bevel=0.002,
    )
    make_box(
        "WallRight_BelowWin",
        (wall_t, win_w, win_z0),
        (hx + wall_t * 0.5, win_yc, win_z0 * 0.5),
        mats["wall_charcoal"],
        col,
        bevel=0.002,
    )
    top_h = wall_h - win_z1
    make_box(
        "WallRight_AboveWin",
        (wall_t, win_w, top_h),
        (hx + wall_t * 0.5, win_yc, win_z1 + top_h * 0.5),
        mats["wall_charcoal"],
        col,
        bevel=0.002,
    )

    # Minimal Baseboards / Skirting
    bb_h, bb_t = 0.075, 0.018
    make_box(
        "BaseboardLeft",
        (room_w, bb_t, bb_h),
        (0.0, hy - bb_t * 0.5, bb_h * 0.5),
        mats["oak_baseboard"],
        col,
        bevel=0.002,
    )
    make_box(
        "BaseboardRight",
        (bb_t, room_d - bb_t, bb_h),
        (hx - bb_t * 0.5, -bb_t * 0.5, bb_h * 0.5),
        mats["charcoal"],
        col,
        bevel=0.002,
    )

    # Slim Matte-Black Aluminum Panoramic Window Frame + Center Architectural Mullion
    ft = 0.048
    fd = 0.13
    make_box("WinFrameTop", (fd, win_w + 0.03, ft), (hx + wall_t * 0.45, win_yc, win_z1 - ft * 0.35), mats["charcoal"], col, bevel=0.003)
    make_box("WinFrameBot", (fd, win_w + 0.03, ft), (hx + wall_t * 0.45, win_yc, win_z0 + ft * 0.35), mats["charcoal"], col, bevel=0.003)
    make_box("WinFrameBack", (fd, ft, win_h), (hx + wall_t * 0.45, win_y1 - ft * 0.35, win_zc), mats["charcoal"], col, bevel=0.003)
    make_box("WinFrameFront", (fd, ft, win_h), (hx + wall_t * 0.45, win_y0 + ft * 0.35, win_zc), mats["charcoal"], col, bevel=0.003)
    # Slim vertical + transom mullions for luxury loft window look
    make_box("WinMullionVert", (0.042, 0.028, win_h - ft), (hx + 0.068, win_yc + 0.16, win_zc), mats["charcoal"], col, bevel=0.002)
    make_box("WinHandleLever", (0.026, 0.014, 0.075), (hx + 0.022, win_yc + 0.145, win_zc - 0.12), mats["chrome"], col, bevel=0.002)

    # Warm Oak Windowsill Ledge
    make_box("WinSill", (0.19, win_w + 0.08, 0.024), (hx + 0.052, win_yc, win_z0 + 0.004), mats["oak_desk"], col, bevel=0.004)

    # Animated Sunset Skyline Window Plane facing -X into the room
    make_uv_plane(
        "WindowSky",
        win_w - 0.07,
        win_h - 0.07,
        (hx + wall_t * 0.72, win_yc, win_zc),
        (math.radians(90), 0.0, math.radians(-90)),
        mats["win_sky"],
        col,
    )


# ---------------------------------------------------------------------------
# Left Wall: Whiteboard, Pegboard, Frames, Vertical Acoustic Wood Slats, Floating Shelves
# ---------------------------------------------------------------------------

def build_left_wall_props(mats, col):
    wy = 2.05  # Inner surface of off-white left wall

    # --- MINIMALIST WHITEBOARD (Skills & Tech Stack + Drawable Canvas) ---
    wb_x, wb_z = -1.36, 1.38
    wb_w, wb_h = 1.06, 0.72
    bar = 0.026
    make_box("WB_FrameTop", (wb_w, 0.024, bar), (wb_x, wy - 0.012, wb_z + wb_h * 0.5), mats["charcoal"], col, bevel=0.002)
    make_box("WB_FrameBot", (wb_w, 0.024, bar), (wb_x, wy - 0.012, wb_z - wb_h * 0.5), mats["charcoal"], col, bevel=0.002)
    make_box("WB_FrameLeft", (bar, 0.024, wb_h), (wb_x - wb_w * 0.5, wy - 0.012, wb_z), mats["charcoal"], col, bevel=0.002)
    make_box("WB_FrameRight", (bar, 0.024, wb_h), (wb_x + wb_w * 0.5, wy - 0.012, wb_z), mats["charcoal"], col, bevel=0.002)

    make_uv_plane(
        "WhiteboardSurface",
        wb_w - 0.028,
        wb_h - 0.028,
        (wb_x, wy - 0.020, wb_z),
        (math.radians(90), 0.0, 0.0),
        mats["whiteboard"],
        col,
    )
    make_box("WB_MarkerTray", (0.38, 0.048, 0.012), (wb_x + 0.22, wy - 0.040, wb_z - wb_h * 0.5 - 0.006), mats["charcoal_light"], col, bevel=0.002)
    make_cylinder("WB_MarkerRed", 0.007, 0.10, (wb_x + 0.12, wy - 0.044, wb_z - wb_h * 0.5 + 0.006), mats["arcade_neon"], col, rot=(0, math.radians(90), 0), bevel=0.001)
    make_cylinder("WB_MarkerBlack", 0.007, 0.10, (wb_x + 0.24, wy - 0.046, wb_z - wb_h * 0.5 + 0.006), mats["charcoal"], col, rot=(0, math.radians(90), 0.05), bevel=0.001)
    make_box("WB_Eraser", (0.088, 0.030, 0.022), (wb_x + 0.34, wy - 0.044, wb_z - wb_h * 0.5 + 0.008), mats["oak_desk"], col, bevel=0.003)

    # --- MINIMALIST PEGBOARD WITH GAMING ACCESSORIES ---
    pg_x, pg_z = -0.34, 1.38
    pg_w, pg_h = 0.56, 0.44
    make_box("PegboardFrame", (pg_w + 0.024, 0.022, pg_h + 0.024), (pg_x, wy - 0.012, pg_z), mats["oak_desk"], col, bevel=0.003)
    make_uv_plane(
        "PegboardSurface",
        pg_w,
        pg_h,
        (pg_x, wy - 0.025, pg_z),
        (math.radians(90), 0.0, 0.0),
        mats["pegboard"],
        col,
    )
    # Mini pegboard shelf & accessories (mini cartridge boxes, hanging keycap lanyard, compact handheld accessory)
    make_box("PegMiniShelf", (0.24, 0.075, 0.012), (pg_x - 0.10, wy - 0.058, pg_z + 0.04), mats["charcoal_light"], col, bevel=0.002)
    make_box("PegBox1", (0.052, 0.036, 0.068), (pg_x - 0.16, wy - 0.055, pg_z + 0.082), mats["offwhite"], col, bevel=0.002)
    make_box("PegBox2", (0.048, 0.036, 0.058), (pg_x - 0.09, wy - 0.055, pg_z + 0.077), mats["led_purple"], col, bevel=0.002)
    # Minimal hung mini controller / gaming badge on right side of pegboard
    make_box("PegHookR1", (0.016, 0.045, 0.010), (pg_x + 0.14, wy - 0.044, pg_z + 0.09), mats["chrome"], col, bevel=0.002)
    make_box("PegMiniPad", (0.11, 0.022, 0.062), (pg_x + 0.14, wy - 0.058, pg_z + 0.055), mats["charcoal"], col, bevel=0.006)
    make_box("PegMiniGripL", (0.028, 0.024, 0.054), (pg_x + 0.095, wy - 0.056, pg_z + 0.028), mats["charcoal"], col, rot=(0, 0.25, 0), bevel=0.005)
    make_box("PegMiniGripR", (0.028, 0.024, 0.054), (pg_x + 0.185, wy - 0.056, pg_z + 0.028), mats["charcoal"], col, rot=(0, -0.25, 0), bevel=0.005)
    make_box("PegNoteTag", (0.095, 0.006, 0.11), (pg_x - 0.12, wy - 0.032, pg_z - 0.095), mats["offwhite"], col, rot=(0, 0.08, 0), bevel=0.001)
    make_box("PegCoiledCord", (0.024, 0.026, 0.13), (pg_x + 0.03, wy - 0.042, pg_z - 0.065), mats["oak_desk"], col, bevel=0.004)

    # --- 2 MINIMALIST GALLERY FRAMES ABOVE PEGBOARD (LinkedIn & GitHub) ---
    frames_spec = [
        ("FrameLinkedIn", "FrameArt_LinkedIn", (-0.49, wy - 0.014, 1.88), 0.24, mats["frame_li"]),
        ("FrameGitHub", "FrameArt_GitHub", (-0.20, wy - 0.014, 1.88), 0.24, mats["frame_gh"]),
    ]
    for f_name, art_name, pos, size, mat_art in frames_spec:
        fx, fy, fz = pos
        fw = 0.018
        make_box(f"{f_name}_T", (size, 0.022, fw), (fx, fy, fz + size * 0.5 - fw * 0.5), mats["charcoal"], col, bevel=0.002)
        make_box(f"{f_name}_B", (size, 0.022, fw), (fx, fy, fz - size * 0.5 + fw * 0.5), mats["charcoal"], col, bevel=0.002)
        make_box(f"{f_name}_L", (fw, 0.022, size), (fx - size * 0.5 + fw * 0.5, fy, fz), mats["charcoal"], col, bevel=0.002)
        make_box(f"{f_name}_R", (fw, 0.022, size), (fx + size * 0.5 - fw * 0.5, fy, fz), mats["charcoal"], col, bevel=0.002)
        make_uv_plane(
            art_name,
            size - fw * 1.8,
            size - fw * 1.8,
            (fx, fy - 0.006, fz),
            (math.radians(90), 0.0, 0.0),
            mat_art,
            col,
        )

    # --- VERTICAL WOODEN ACOUSTIC PANELS BEHIND DESK ---
    # Charcoal acoustic felt backing + 26 slim vertical oak/walnut slats (x: 0.06 .. 2.00, z: 0.74 .. 1.96)
    make_box("AcousticFelt", (1.96, 0.012, 1.22), (1.04, wy - 0.006, 1.35), mats["acoustic_felt"], col, bevel=0.0)
    for si in range(26):
        sx = 0.11 + si * 0.074
        make_box(f"AcousticSlat_{si}", (0.034, 0.018, 1.22), (sx, wy - 0.018, 1.35), mats["oak_slat"], col, bevel=0.002)

    # --- FLOATING WOODEN SHELVES WITH WARM LED STRIPS ---
    sh_x, sh_y, sh_z = 1.04, wy - 0.14, 1.98
    sh_w, sh_d, sh_t = 2.02, 0.28, 0.042
    make_box("WallShelf", (sh_w, sh_d, sh_t), (sh_x, sh_y, sh_z), mats["oak_desk"], col, bevel=0.004)
    make_box("ShelfLedStrip", (sh_w - 0.08, 0.016, 0.008), (sh_x, sh_y - sh_d * 0.34, sh_z - sh_t * 0.5 - 0.004), mats["warm_led"], col, bevel=0.0)

    # Upper staggered floating wooden shelf (for minimalist decor + secondary warm LED strip)
    sh2_x, sh2_y, sh2_z = 1.46, wy - 0.12, 2.38
    sh2_w, sh2_d, sh2_t = 0.94, 0.23, 0.036
    make_box("WallShelfUpper", (sh2_w, sh2_d, sh2_t), (sh2_x, sh2_y, sh2_z), mats["oak_desk"], col, bevel=0.004)
    make_box("ShelfLedStripUpper", (sh2_w - 0.08, 0.014, 0.007), (sh2_x, sh2_y - sh2_d * 0.32, sh2_z - sh2_t * 0.5 - 0.003), mats["warm_led"], col, bevel=0.0)

    # Minimalist sculptural ceramic vase + stacked design books on upper shelf
    make_cylinder("UpperShelfVase", 0.036, 0.12, (sh2_x - 0.28, sh2_y - 0.01, sh2_z + sh2_t * 0.5 + 0.06), mats["cream_ceramic"], col, bevel=0.006)
    make_cylinder("UpperShelfVaseNeck", 0.018, 0.04, (sh2_x - 0.28, sh2_y - 0.01, sh2_z + sh2_t * 0.5 + 0.135), mats["cream_ceramic"], col, bevel=0.003)
    make_box("UpperShelfBook_0", (0.19, 0.14, 0.028), (sh2_x + 0.06, sh2_y - 0.01, sh2_z + sh2_t * 0.5 + 0.014), mats["offwhite"], col, bevel=0.003)
    make_box("UpperShelfBook_1", (0.17, 0.13, 0.024), (sh2_x + 0.06, sh2_y - 0.01, sh2_z + sh2_t * 0.5 + 0.040), mats["charcoal_light"], col, rot=(0, 0, 0.08), bevel=0.003)
    make_box("UpperShelfDecoCube", (0.065, 0.065, 0.065), (sh2_x + 0.31, sh2_y - 0.01, sh2_z + sh2_t * 0.5 + 0.033), mats["oak_slat"], col, rot=(0.2, 0.4, 0.5), bevel=0.005)

    # Bookshelf plant pot (/models/rhyzome_plant.glb) is loaded separately in Three.js on left end of WallShelf

    # Row of 9 Interactive Books (Education trigger) in cozy modern palette
    book_colors = [
        (0.14, 0.15, 0.18),
        (0.86, 0.83, 0.78),
        (0.68, 0.34, 0.26),
        (0.76, 0.58, 0.38),
        (0.24, 0.27, 0.34),
        (0.55, 0.66, 0.60),
        (0.16, 0.18, 0.22),
        (0.88, 0.84, 0.78),
        (0.30, 0.32, 0.36),
    ]
    for idx, c in enumerate(book_colors):
        cx = 0.45 + idx * 0.095
        ch = 0.21 + (0.018 if idx % 3 == 0 else 0.0)
        cmat = make_mat(f"ShelfCaseMat_{idx}", c, roughness=0.50)
        make_box(
            f"ShelfCase_{idx}",
            (0.042, 0.18, ch),
            (cx, sh_y + 0.01, sh_z + sh_t * 0.5 + ch * 0.5),
            cmat,
            col,
            rot=(0.0, 0.0, math.radians(-22)),
            bevel=0.003,
        )
        make_box(
            f"ShelfCasePages_{idx}",
            (0.030, 0.168, ch - 0.010),
            (cx - 0.002, sh_y + 0.006, sh_z + sh_t * 0.5 + ch * 0.5),
            mats["offwhite"],
            col,
            rot=(0.0, 0.0, math.radians(-22)),
            bevel=0.001,
        )

    # Minimalist collectible figurines in front of the books
    fig_colors = [(0.86, 0.68, 0.32), (0.36, 0.68, 0.82), (0.82, 0.42, 0.52)]
    for fi, fc in enumerate(fig_colors):
        fmat = make_mat(f"MiniFig_{fi}", fc, roughness=0.42)
        fx = 0.68 + fi * 0.085
        make_cylinder(f"ShelfFigBase_{fi}", 0.022, 0.012, (fx, sh_y - 0.095, sh_z + sh_t * 0.5 + 0.006), mats["charcoal"], col, bevel=0.002)
        make_cylinder(f"ShelfFigTorso_{fi}", 0.017, 0.040, (fx, sh_y - 0.095, sh_z + sh_t * 0.5 + 0.032), fmat, col, bevel=0.003)
        make_box(f"ShelfFigHead_{fi}", (0.034, 0.032, 0.034), (fx, sh_y - 0.095, sh_z + sh_t * 0.5 + 0.068), fmat, col, bevel=0.006)
        make_box(f"ShelfFigVisor_{fi}", (0.024, 0.008, 0.011), (fx, sh_y - 0.111, sh_z + sh_t * 0.5 + 0.070), mats["charcoal"], col, bevel=0.002)

    # Cinema Clapperboard leaning cleanly on main shelf
    clap_x = 1.54
    clap_z = sh_z + sh_t * 0.5 + 0.115
    make_box("ClapperBody", (0.22, 0.022, 0.21), (clap_x, sh_y + 0.01, clap_z), mats["charcoal"], col, rot=(math.radians(-6), 0, math.radians(-10)), bevel=0.003)
    make_uv_plane("ClapperFace", 0.20, 0.19, (clap_x - 0.003, sh_y - 0.004, clap_z), (math.radians(84), 0, math.radians(-10)), mats["clapper"], col)
    make_box("ClapperArm", (0.22, 0.022, 0.032), (clap_x - 0.01, sh_y - 0.01, clap_z + 0.125), mats["white"], col, rot=(math.radians(-6), math.radians(18), math.radians(-10)), bevel=0.002)

    # 3 Minimalist Decorative End Books/Boxes on Far Right of Main Shelf
    end_boxes = [
        (1.76, (0.34, 0.44, 0.36), 0.22),
        (1.83, (0.20, 0.22, 0.25), 0.24),
        (1.90, (0.76, 0.52, 0.40), 0.20),
    ]
    for ei, (ex, ecol, eh) in enumerate(end_boxes):
        emat = make_mat(f"ShelfEndBox_{ei}", ecol, roughness=0.55)
        make_box(f"ShelfEndBox_{ei}", (0.052, 0.17, eh), (ex, sh_y + 0.02, sh_z + sh_t * 0.5 + eh * 0.5), emat, col, bevel=0.004)


# ---------------------------------------------------------------------------
# Desk Zone: Side Cabinet, Modern Oak L-Desk w/ Matte Black Metal Legs,
# Monitor Arm, Light Bar, Laptop Stand, Clock, Phone Dock, Headphone Stand, Resume Doc
# ---------------------------------------------------------------------------

def build_desk_zone(mats, col):
    # --- SIDE DRAWER CABINET (under pegboard, holding table_lamp.glb) ---
    cab_x, cab_y = -0.25, 1.84
    cab_w, cab_d, cab_h = 0.46, 0.48, 0.56
    oak_t = 0.024
    body_h = cab_h - oak_t - 0.002
    make_box("DrawerCabBody", (cab_w, cab_d, body_h), (cab_x, cab_y, body_h * 0.5), mats["charcoal"], col, bevel=0.004)
    make_box("DrawerCabOakTop", (cab_w + 0.014, cab_d + 0.014, oak_t), (cab_x, cab_y, cab_h - oak_t * 0.5), mats["oak_desk"], col, bevel=0.003)
    make_box("DrawerFrontTop", (cab_w - 0.03, 0.02, 0.21), (cab_x, cab_y - cab_d * 0.5 - 0.005, 0.41), mats["charcoal_light"], col, bevel=0.003)
    make_box("DrawerFrontBot", (cab_w - 0.03, 0.02, 0.21), (cab_x, cab_y - cab_d * 0.5 - 0.005, 0.16), mats["charcoal_light"], col, bevel=0.003)
    make_box("DrawerPullTop", (0.11, 0.014, 0.010), (cab_x, cab_y - cab_d * 0.5 - 0.016, 0.47), mats["chrome"], col, bevel=0.002)
    make_box("DrawerPullBot", (0.11, 0.014, 0.010), (cab_x, cab_y - cab_d * 0.5 - 0.016, 0.22), mats["chrome"], col, bevel=0.002)
    # Minimal coaster/notepad on cabinet beside real table_lamp.glb
    make_box("CabNotepad", (0.12, 0.09, 0.010), (cab_x - 0.10, cab_y - 0.12, cab_h + 0.005), mats["offwhite"], col, rot=(0, 0, 0.14), bevel=0.002)
    make_cylinder("CabPencil", 0.004, 0.10, (cab_x - 0.05, cab_y - 0.12, cab_h + 0.014), mats["oak_desk"], col, rot=(math.radians(90), 0, 0.45), bevel=0.001)

    # --- MODERN L-SHAPED WOODEN DESK WITH MATTE BLACK METAL LEGS ---
    desk_z = 0.74
    slab = 0.042
    ret_z = 0.63

    # Natural oak desk tops
    make_box("DeskMainTop", (1.96, 0.70, slab), (1.04, 1.67, desk_z - slab * 0.5), mats["oak_desk"], col, bevel=0.004)
    make_box("DeskReturnTop", (0.62, 1.12, slab), (1.80, 0.92, ret_z - slab * 0.5), mats["oak_desk"], col, bevel=0.004)

    # Matte black square metal U-legs on left main desk
    leg_h = desk_z - slab
    leg_t = 0.036
    make_box("DeskMetalLegL_Front", (leg_t, leg_t, leg_h), (0.12, 1.38, leg_h * 0.5), mats["charcoal"], col, bevel=0.002)
    make_box("DeskMetalLegL_Back", (leg_t, leg_t, leg_h), (0.12, 1.94, leg_h * 0.5), mats["charcoal"], col, bevel=0.002)
    make_box("DeskMetalLegL_Bot", (leg_t, 0.60, 0.024), (0.12, 1.66, 0.012), mats["charcoal"], col, bevel=0.002)
    # Matte black corner column & return U-frame legs
    make_box("DeskMetalLegC_Back", (leg_t, leg_t, leg_h), (1.97, 1.96, leg_h * 0.5), mats["charcoal"], col, bevel=0.002)
    ret_leg_h = ret_z - slab
    make_box("DeskMetalLegR_L", (leg_t, leg_t, ret_leg_h), (1.54, 0.42, ret_leg_h * 0.5), mats["charcoal"], col, bevel=0.002)
    make_box("DeskMetalLegR_R", (leg_t, leg_t, ret_leg_h), (2.06, 0.42, ret_leg_h * 0.5), mats["charcoal"], col, bevel=0.002)
    make_box("DeskMetalLegR_Bot", (0.56, leg_t, 0.024), (1.80, 0.42, 0.012), mats["charcoal"], col, bevel=0.002)

    # Clean Under-Desk Cable Management Tray + Braided Spine + Warm/Subtle Ambient LED Strip
    make_box("CableTray", (0.86, 0.11, 0.055), (0.94, 1.90, desk_z - 0.10), mats["charcoal"], col, bevel=0.003)
    make_cylinder("CableSpine", 0.018, 0.58, (1.28, 1.94, 0.34), mats["charcoal_light"], col, bevel=0.002)
    make_box("DeskUnderGlowBar", (1.42, 0.018, 0.012), (1.06, 1.98, desk_z - slab - 0.008), mats["warm_led"], col, bevel=0.001)

    # --- GAMING PC TOWER UNDER DESK (Sleek Charcoal + Subtle Ambient Lavender/Blue Edge) ---
    pc_x, pc_y = 1.56, 1.74
    make_box("PCTower", (0.22, 0.44, 0.45), (pc_x, pc_y, 0.225), mats["charcoal"], col, bevel=0.005)
    make_box("PCTowerInner", (0.15, 0.38, 0.36), (pc_x - 0.025, pc_y, 0.225), mats["charcoal_light"], col, bevel=0.003)
    make_box("PCTowerGPU", (0.042, 0.22, 0.032), (pc_x - 0.048, pc_y - 0.02, 0.21), mats["led_purple"], col, bevel=0.003)
    make_cylinder("PCTowerFan_0", 0.050, 0.016, (pc_x, pc_y - 0.218, 0.14), mats["led_purple"], col, rot=(math.radians(90), 0, 0), bevel=0.002)
    make_cylinder("PCTowerFan_1", 0.050, 0.016, (pc_x, pc_y - 0.218, 0.30), mats["led_purple"], col, rot=(math.radians(90), 0, 0), bevel=0.002)
    make_box("PCTowerGlowStrip", (0.19, 0.010, 0.36), (pc_x, pc_y - 0.222, 0.23), mats["led_purple"], col, bevel=0.002)

    # --- DESK SURFACE PROPS ---
    # Extended Felt Desk Mat
    make_box("DeskMat", (0.96, 0.42, 0.005), (0.88, 1.56, desk_z + 0.0025), mats["desk_mat"], col, bevel=0.002)

    # Monitor Arm (desk clamp + post + articulated arm behind 27-inch monitor)
    make_box("MonitorArmClamp", (0.065, 0.065, 0.022), (0.88, 1.98, desk_z + 0.011), mats["charcoal"], col, bevel=0.003)
    make_cylinder("MonitorArmPost", 0.018, 0.46, (0.88, 1.98, desk_z + 0.23), mats["charcoal"], col, bevel=0.002)
    make_box("MonitorArmLink", (0.045, 0.13, 0.032), (0.88, 1.92, desk_z + 0.40), mats["charcoal_light"], col, bevel=0.004)
    make_box("MonitorArmVesa", (0.11, 0.022, 0.11), (0.88, 1.855, desk_z + 0.41), mats["charcoal"], col, bevel=0.003)

    # Minimal Real-Time Digital Clock (between Radio & Monitor)
    clk_x, clk_y = 0.50, 1.78
    make_box("DeskClockBody", (0.13, 0.052, 0.056), (clk_x, clk_y, desk_z + 0.028), mats["charcoal"], col, rot=(math.radians(-12), 0, math.radians(-16)), bevel=0.006)
    make_uv_plane("DeskClockFace", 0.114, 0.044, (clk_x - 0.009, clk_y - 0.0285, desk_z + 0.030), (math.radians(78), 0, math.radians(-16)), mats["digital_clock"], col)

    # Sleek Desk Headphone Stand + Headphones on right-back of desk (clickable audio toggle)
    hs_x, hs_y = 1.44, 1.82
    make_box("DeskHpStandBase", (0.11, 0.11, 0.012), (hs_x, hs_y, desk_z + 0.006), mats["charcoal"], col, bevel=0.003)
    make_cylinder("DeskHpStandStem", 0.009, 0.25, (hs_x, hs_y + 0.01, desk_z + 0.13), mats["charcoal_light"], col, bevel=0.002)
    make_box("DeskHpStandRest", (0.042, 0.058, 0.016), (hs_x, hs_y, desk_z + 0.255), mats["oak_desk"], col, bevel=0.004)
    # Over-ear headphones resting cleanly on stand
    bm_hb = bmesh.new()
    segs = 14
    r_hb = 0.068
    for i in range(segs + 1):
        a = math.pi * (i / segs)
        pt = Vector((math.cos(a) * r_hb, 0.0, math.sin(a) * r_hb * 1.15))
        ret = bmesh.ops.create_cube(bm_hb, size=0.016)
        bmesh.ops.scale(bm_hb, vec=(1.0, 1.3, 1.0), verts=ret["verts"])
        mat_r = Matrix.Translation(pt) @ Matrix.Rotation(a - math.pi * 0.5, 4, "Y")
        bmesh.ops.transform(bm_hb, matrix=mat_r, verts=ret["verts"])
    m_hb = bpy.data.meshes.new("HeadphoneBand")
    bm_hb.to_mesh(m_hb)
    bm_hb.free()
    hb = bpy.data.objects.new("HeadphoneBand", m_hb)
    hb.location = (hs_x, hs_y - 0.005, desk_z + 0.185)
    hb.rotation_euler = Euler((0, 0, math.radians(-18)), "XYZ")
    hb.data.materials.append(mats["charcoal"])
    link_obj(hb, col)
    set_smooth(hb, True)
    make_cylinder("HeadphoneCupL", 0.042, 0.034, (hs_x - 0.062, hs_y - 0.022, desk_z + 0.165), mats["charcoal_light"], col, rot=(0, math.radians(90), math.radians(-18)), bevel=0.010)
    make_cylinder("HeadphoneCupR", 0.042, 0.034, (hs_x + 0.062, hs_y + 0.014, desk_z + 0.165), mats["charcoal_light"], col, rot=(0, math.radians(90), math.radians(-18)), bevel=0.010)

    # Minimalist Smartphone on Dock (clickable -> opens Contact Me!)
    ph_x, ph_y = 1.38, 1.50
    make_box("PhoneDock", (0.072, 0.064, 0.018), (ph_x, ph_y, desk_z + 0.009), mats["charcoal_light"], col, rot=(0, 0, math.radians(-22)), bevel=0.004)
    make_box("DeskPhoneBody", (0.068, 0.010, 0.136), (ph_x, ph_y, desk_z + 0.078), mats["charcoal"], col, rot=(math.radians(24), 0, math.radians(-22)), bevel=0.004)
    make_uv_plane("DeskPhoneScreen", 0.060, 0.124, (ph_x - 0.003, ph_y - 0.007, desk_z + 0.079), (math.radians(66), 0, math.radians(-22)), mats["phone_screen"], col)

    # Wireless Mouse (minimalist white/matte slate)
    make_box("WirelessMouse", (0.064, 0.105, 0.028), (1.16, 1.52, desk_z + 0.016), mats["white"], col, bevel=0.010, smooth=True)
    make_cylinder("MouseWheel", 0.008, 0.008, (1.16, 1.55, desk_z + 0.028), mats["charcoal"], col, rot=(0, math.radians(90), 0), bevel=0.002)

    # Laptop (/models/laptop.glb) rests directly on the return desk in Three.js

    # Interactive Resume Document + Brass/Matte Stylus on Front of Return Wing
    make_box("ResumeDocBody", (0.24, 0.31, 0.008), (1.76, 0.56, ret_z + 0.004), mats["offwhite"], col, rot=(0, 0, math.radians(-12)), bevel=0.001)
    make_uv_plane("ResumeDocFace", 0.22, 0.29, (1.76, 0.56, ret_z + 0.009), (0.0, 0.0, math.radians(-12)), mats["resume_doc"], col)
    make_cylinder("ReturnStylus", 0.005, 0.14, (1.63, 0.49, ret_z + 0.009), mats["charcoal"], col, rot=(math.radians(90), 0, math.radians(24)), bevel=0.001)


# ---------------------------------------------------------------------------
# Right Wall Props: Redesigned Modern-Retro Neon Arcade Machine
# ---------------------------------------------------------------------------

def build_right_wall_props(mats, col):
    build_arcade_machine(mats, col, pos=(1.80, -1.24, 0.0))


def build_arcade_machine(mats, col, pos):
    ax, ay, az = pos
    w = 0.72
    side_t = 0.032

    profile = [
        (0.32, 0.0),
        (0.32, 1.76),
        (-0.22, 1.76),
        (-0.30, 1.50),
        (-0.16, 1.46),
        (-0.08, 0.98),
        (-0.36, 0.92),
        (-0.36, 0.84),
        (-0.24, 0.82),
        (-0.24, 0.0),
    ]

    for side, y_off in [("Front", -w * 0.5), ("Back", w * 0.5)]:
        bm = bmesh.new()
        verts = [bm.verts.new((px, y_off, pz)) for (px, pz) in profile]
        face = bm.faces.new(verts)
        bmesh.ops.solidify(bm, geom=[face], thickness=side_t)
        mesh = bpy.data.meshes.new(f"ArcadeSide_{side}")
        bm.to_mesh(mesh)
        bm.free()
        obj = bpy.data.objects.new(f"ArcadeSide_{side}", mesh)
        obj.location = (ax, ay, az)
        obj.data.materials.append(mats["arcade_black"])
        link_obj(obj, col)
        add_bevel(obj, width=0.004, segments=1)

        # Subtle Lavender-Cyan Neon Edge Molding
        trim_pts = profile[1:10]
        for ti in range(len(trim_pts) - 1):
            p1 = Vector((trim_pts[ti][0], 0, trim_pts[ti][1]))
            p2 = Vector((trim_pts[ti + 1][0], 0, trim_pts[ti + 1][1]))
            mid = (p1 + p2) * 0.5
            seg_vec = p2 - p1
            seg_len = seg_vec.length
            ang = math.atan2(seg_vec.z, seg_vec.x)
            ty = y_off + (-side_t * 0.52 if side == "Front" else side_t * 0.52)
            make_box(
                f"ArcadeTrim_{side}_{ti}",
                (seg_len + 0.012, 0.014, 0.016),
                (ax + mid.x, ay + ty, az + mid.z),
                mats["arcade_neon"],
                col,
                rot=(0, -ang, 0),
                bevel=0.002,
            )

    inner_w = w - side_t * 1.2
    make_box("ArcadeLowerBody", (0.56, inner_w, 0.84), (ax + 0.03, ay, 0.42), mats["arcade_black"], col, bevel=0.003)
    make_box("ArcadeCoinDoor", (0.014, 0.24, 0.30), (ax - 0.252, ay, 0.42), mats["charcoal_light"], col, bevel=0.003)
    make_box("ArcadeCoinSlotL", (0.018, 0.036, 0.048), (ax - 0.258, ay - 0.055, 0.45), mats["arcade_neon"], col, bevel=0.002)
    make_box("ArcadeCoinSlotR", (0.018, 0.036, 0.048), (ax - 0.258, ay + 0.055, 0.45), mats["arcade_neon"], col, bevel=0.002)

    make_box("ArcadeControlDeck", (0.34, inner_w, 0.11), (ax - 0.22, ay, 0.89), mats["arcade_black"], col, rot=(0, math.radians(-8), 0), bevel=0.004)
    make_box("ArcadeMarquee", (0.50, inner_w, 0.24), (ax + 0.05, ay, 1.63), mats["arcade_black"], col, bevel=0.004)
    make_uv_plane(
        "ArcadeMarqueeFace",
        inner_w - 0.04,
        0.18,
        (ax - 0.262, ay, 1.63),
        (math.radians(107), 0.0, math.radians(-90)),
        mats["arcade_marquee"],
        col,
    )
    make_box("ArcadeBackScreenHousing", (0.28, inner_w, 0.56), (ax + 0.19, ay, 1.22), mats["arcade_black"], col, bevel=0.003)

    scr_cx, scr_cy, scr_cz = ax - 0.148, ay, 1.21
    scr_w, scr_h = inner_w - 0.11, 0.40
    bz_rot = (0, math.radians(12), 0)
    bz_t = 0.030
    bz_d = 0.032
    tilt_m = Matrix.Rotation(math.radians(12), 3, "Y")
    for b_name, loc_off, b_size in [
        ("ArcadeCRTBezel_Top", Vector((0, 0, scr_h * 0.5 + bz_t * 0.45)), (bz_d, scr_w + bz_t * 2, bz_t)),
        ("ArcadeCRTBezel_Bot", Vector((0, 0, -scr_h * 0.5 - bz_t * 0.45)), (bz_d, scr_w + bz_t * 2, bz_t)),
        ("ArcadeCRTBezel_L", Vector((0, -scr_w * 0.5 - bz_t * 0.45, 0)), (bz_d, bz_t, scr_h)),
        ("ArcadeCRTBezel_R", Vector((0, scr_w * 0.5 + bz_t * 0.45, 0)), (bz_d, bz_t, scr_h)),
    ]:
        w_off = tilt_m @ loc_off
        make_box(b_name, b_size, (scr_cx + w_off.x, scr_cy + w_off.y, scr_cz + w_off.z), mats["charcoal_light"], col, rot=bz_rot, bevel=0.003)

    make_uv_plane(
        "ArcadeScreen",
        scr_w,
        scr_h,
        (scr_cx - 0.010, scr_cy, scr_cz),
        (math.radians(78), 0.0, math.radians(-90)),
        mats["arcade_screen"],
        col,
    )

    deck_z = 0.96
    for jy in (-0.16, 0.12):
        make_cylinder(f"ArcadeStickShaft_{jy}", 0.007, 0.055, (ax - 0.26, ay + jy, deck_z + 0.025), mats["chrome"], col, bevel=0.001)
        bm_s = bmesh.new()
        bmesh.ops.create_uvsphere(bm_s, u_segments=14, v_segments=10, radius=0.022)
        m_s = bpy.data.meshes.new(f"ArcadeBall_{jy}")
        bm_s.to_mesh(m_s)
        bm_s.free()
        ball = bpy.data.objects.new(f"ArcadeBall_{jy}", m_s)
        ball.location = (ax - 0.26, ay + jy, deck_z + 0.058)
        ball.data.materials.append(mats["arcade_neon"])
        link_obj(ball, col)
        set_smooth(ball, True)

    btn_specs = [
        (-0.22, -0.06, mats["white"]), (-0.25, -0.02, mats["arcade_neon"]), (-0.28, -0.05, mats["white"]),
        (-0.22, 0.02, mats["charcoal_light"]), (-0.25, 0.06, mats["arcade_neon"]),
        (-0.22, 0.20, mats["white"]), (-0.25, 0.24, mats["arcade_neon"]), (-0.28, 0.21, mats["white"]),
        (-0.22, 0.28, mats["charcoal_light"]), (-0.25, 0.31, mats["arcade_neon"]),
    ]
    for bi, (bx, by, bmat) in enumerate(btn_specs):
        make_cylinder(f"ArcadeBtn_{bi}", 0.015, 0.016, (ax + bx, ay + by, deck_z - 0.002), bmat, col, bevel=0.003)


# ---------------------------------------------------------------------------
# Foreground Floor Props: Large Textured Beige Rug, Cream Lounge Chair,
# Small Round Oak Coffee Table + Chessboard
# ---------------------------------------------------------------------------

def build_foreground_props(mats, col):
    # --- LARGE TEXTURED BEIGE BOUCLE RUG ---
    rw, rd = 2.05, 1.56
    bm_rug = bmesh.new()
    bmesh.ops.create_cube(bm_rug, size=1.0)
    bmesh.ops.scale(bm_rug, vec=(rw, rd, 0.012), verts=bm_rug.verts)
    uv_layer = bm_rug.loops.layers.uv.new("UVMap")
    for face in bm_rug.faces:
        for loop in face.loops:
            v = loop.vert.co
            loop[uv_layer].uv = (v.x / rw + 0.5, v.y / rd + 0.5)
    m_rug = bpy.data.meshes.new("RoundRug")
    bm_rug.to_mesh(m_rug)
    bm_rug.free()
    rug = bpy.data.objects.new("RoundRug", m_rug)
    rug.location = (-0.36, -0.44, 0.006)
    rug.data.materials.append(mats["rug_beige"])
    link_obj(rug, col)
    add_bevel(rug, width=0.004, segments=1)

    # --- MODERN CREAM BOUCLE LOUNGE CHAIR (hero 3/4 view beside coffee table) ---
    lc_x, lc_y = -0.58, -1.32
    lc_yaw = math.radians(-165)
    chair_parts = []

    def add_chair_part(mesh_obj):
        mesh_obj.rotation_euler = (Euler((0, 0, lc_yaw), "XYZ").to_matrix() @ mesh_obj.rotation_euler.to_matrix()).to_euler("XYZ")
        rel = mesh_obj.location - Vector((lc_x, lc_y, 0.0))
        rot_rel = Matrix.Rotation(lc_yaw, 3, "Z") @ rel
        mesh_obj.location = Vector((lc_x + rot_rel.x, lc_y + rot_rel.y, mesh_obj.location.z))
        chair_parts.append(mesh_obj)

    # 4 Slim Matte Black Steel Legs
    for lx_off, ly_off, li in [(-0.26, -0.22, 0), (0.26, -0.22, 1), (-0.25, 0.22, 2), (0.25, 0.22, 3)]:
        leg = make_cylinder(f"LoungeLeg_{li}", 0.015, 0.16, (lc_x + lx_off, lc_y + ly_off, 0.08), mats["charcoal"], col, verts=14, bevel=0.002)
        add_chair_part(leg)

    # Main Cream Upholstered Seat Cushion
    seat = make_box("CreamLoungeChair", (0.72, 0.66, 0.20), (lc_x, lc_y, 0.24), mats["cream_boucle"], col, bevel=0.055, smooth=True, segments=2)
    add_chair_part(seat)

    # Wraparound Curved Cream Backrest + Soft Arm Bolsters
    back = make_box("LoungeChairBack", (0.70, 0.18, 0.42), (lc_x, lc_y - 0.26, 0.46), mats["cream_boucle"], col, rot=(math.radians(-12), 0, 0), bevel=0.06, smooth=True, segments=2)
    add_chair_part(back)
    arm_l = make_box("LoungeArmL", (0.16, 0.56, 0.28), (lc_x - 0.30, lc_y - 0.04, 0.38), mats["cream_boucle"], col, bevel=0.05, smooth=True, segments=2)
    add_chair_part(arm_l)
    arm_r = make_box("LoungeArmR", (0.16, 0.56, 0.28), (lc_x + 0.30, lc_y - 0.04, 0.38), mats["cream_boucle"], col, bevel=0.05, smooth=True, segments=2)
    add_chair_part(arm_r)

    # Cozy Textured Lumbar Throw Cushion
    pil = make_box("LoungeCushion", (0.36, 0.11, 0.24), (lc_x + 0.03, lc_y - 0.12, 0.44), mats["cushion_terracotta"], col, rot=(math.radians(22), math.radians(-8), 0), bevel=0.038, smooth=True, segments=2)
    add_chair_part(pil)

    # --- SMALL ROUND OAK & MATTE BLACK COFFEE TABLE + MINI CHESSBOARD ---
    ox, oy = 0.52, -1.04
    table_h = 0.32
    make_cylinder("CoffeeTableTop", 0.32, 0.026, (ox, oy, table_h - 0.013), mats["oak_desk"], col, verts=36, bevel=0.006)
    for ti in range(3):
        ang = math.radians(ti * 120 + 25)
        lx = ox + math.cos(ang) * 0.18
        ly = oy + math.sin(ang) * 0.18
        make_cylinder(f"CoffeeTableLeg_{ti}", 0.016, table_h - 0.02, (lx, ly, (table_h - 0.02) * 0.5), mats["charcoal"], col, verts=14, bevel=0.002)

    # Chessboard + Pieces seated cleanly atop the Round Coffee Table
    cz = table_h
    c_yaw = math.radians(16)
    make_box("ChessBoardFrame", (0.26, 0.26, 0.016), (ox, oy, cz + 0.008), mats["charcoal_light"], col, rot=(0, 0, c_yaw), bevel=0.003)
    make_uv_plane("ChessBoardTop", 0.24, 0.24, (ox, oy, cz + 0.017), (0, 0, c_yaw), mats["chessboard"], col)

    rng = random.Random(7)
    for pi in range(16):
        gx = (rng.randint(-3, 3) + 0.5) * 0.026
        gy = (rng.randint(-3, 3) + 0.5) * 0.026
        rot_v = Matrix.Rotation(c_yaw, 3, "Z") @ Vector((gx, gy, 0.0))
        pmat = mats["offwhite"] if pi % 2 == 0 else mats["charcoal"]
        px, py = ox + rot_v.x, oy + rot_v.y
        ph = 0.020 + (pi % 3) * 0.005
        make_cylinder(f"ChessPieceBase_{pi}", 0.0085, 0.005, (px, py, cz + 0.020), pmat, col, verts=10, bevel=0.001)
        make_cylinder(f"ChessPiece_{pi}", 0.005, ph, (px, py, cz + 0.023 + ph * 0.5), pmat, col, verts=10, bevel=0.001)
        make_cylinder(f"ChessPieceCap_{pi}", 0.0062, 0.005, (px, py, cz + 0.024 + ph), pmat, col, verts=10, bevel=0.001)


# ---------------------------------------------------------------------------
# Main Build & Export
# ---------------------------------------------------------------------------

def build_all():
    clear_scene()

    col_room = get_or_create_collection("RoomArchitecture")
    col_left = get_or_create_collection("LeftWallProps")
    col_desk = get_or_create_collection("DeskZone")
    col_right = get_or_create_collection("RightWallProps")
    col_fg = get_or_create_collection("ForegroundProps")

    mats = {
        "wall_offwhite": make_mat("WallOffWhite", (0.83, 0.79, 0.73), roughness=0.90),
        "wall_charcoal": make_mat("WallCharcoal", (0.055, 0.062, 0.080), roughness=0.86),
        "floor_top": make_mat("FloorOakTop", (0.72, 0.56, 0.39), roughness=0.52),
        "oak_edge": make_mat("OakEdge", (0.56, 0.41, 0.27), roughness=0.62),
        "oak_baseboard": make_mat("OakBaseboard", (0.64, 0.48, 0.33), roughness=0.58),
        "oak_desk": make_mat("OakDesk", (0.58, 0.42, 0.27), roughness=0.46),
        "oak_slat": make_mat("AcousticOakSlat", (0.48, 0.33, 0.20), roughness=0.52),
        "acoustic_felt": make_mat("AcousticFelt", (0.045, 0.048, 0.058), roughness=0.95),
        "win_sky": make_mat("WindowSky", (0.95, 0.65, 0.48), roughness=1.0, emission=(0.95, 0.65, 0.48), emission_strength=1.15),
        "charcoal": make_mat("CharcoalMatte", (0.048, 0.052, 0.064), roughness=0.50, metallic=0.18),
        "charcoal_light": make_mat("CharcoalLight", (0.14, 0.15, 0.18), roughness=0.58),
        "desk_mat": make_mat("DeskMatDark", (0.075, 0.080, 0.095), roughness=0.88),
        "white": make_mat("CleanWhite", (0.93, 0.93, 0.92), roughness=0.35),
        "offwhite": make_mat("OffWhite", (0.86, 0.84, 0.79), roughness=0.48),
        "cream_ceramic": make_mat("CreamCeramic", (0.88, 0.85, 0.78), roughness=0.32),
        "chrome": make_mat("BrushedAluminum", (0.76, 0.78, 0.82), roughness=0.22, metallic=0.88),
        "warm_led": make_mat("WarmLedStrip", (1.0, 0.78, 0.48), roughness=0.2, emission=(1.0, 0.74, 0.42), emission_strength=3.6),
        "led_purple": make_mat("AmbientPurpleBlue", (0.48, 0.35, 0.98), roughness=0.3, emission=(0.45, 0.34, 1.0), emission_strength=2.8),
        "arcade_black": make_mat("ArcadeBlack", (0.055, 0.058, 0.072), roughness=0.45),
        "arcade_neon": make_mat("ArcadeNeonAccent", (0.48, 0.36, 0.96), roughness=0.35, emission=(0.46, 0.34, 0.95), emission_strength=0.65),
        "arcade_screen": make_mat("ArcadeScreenMat", (0.04, 0.12, 0.06), roughness=0.25, emission=(0.25, 0.85, 0.38), emission_strength=0.9),
        "arcade_marquee": make_mat("ArcadeMarqueeMat", (0.07, 0.07, 0.10), roughness=0.32, emission=(0.10, 0.08, 0.14), emission_strength=0.3),
        "whiteboard": make_mat("WhiteboardMat", (0.97, 0.97, 0.98), roughness=0.22),
        "pegboard": make_mat("PegboardMat", (0.12, 0.13, 0.16), roughness=0.65),
        "digital_clock": make_mat("DigitalClockMat", (0.03, 0.04, 0.06), roughness=0.2, emission=(0.95, 0.75, 0.45), emission_strength=1.2),
        "phone_screen": make_mat("PhoneScreenMat", (0.08, 0.10, 0.18), roughness=0.18, emission=(0.45, 0.55, 0.95), emission_strength=0.9),
        "resume_doc": make_mat("ResumeDocMat", (0.95, 0.94, 0.92), roughness=0.45),
        "frame_li": make_mat("FrameLinkedInMat", (0.94, 0.94, 0.92), roughness=0.45),
        "frame_gh": make_mat("FrameGitHubMat", (0.94, 0.94, 0.92), roughness=0.45),
        "clapper": make_mat("ClapperMat", (0.12, 0.13, 0.15), roughness=0.5),
        "rug_beige": make_mat("RugBeigeMat", (0.74, 0.68, 0.58), roughness=0.95),
        "cream_boucle": make_mat("CreamBoucle", (0.88, 0.84, 0.76), roughness=0.88),
        "cushion_terracotta": make_mat("CushionWarm", (0.66, 0.42, 0.30), roughness=0.85),
        "chessboard": make_mat("ChessboardMat", (0.55, 0.36, 0.22), roughness=0.45),
    }

    build_room_shell(mats, col_room)
    build_left_wall_props(mats, col_left)
    build_desk_zone(mats, col_desk)
    build_right_wall_props(mats, col_right)
    build_foreground_props(mats, col_fg)

    os.makedirs(os.path.dirname(BLEND_OUT), exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=BLEND_OUT)

    os.makedirs(os.path.dirname(GLB_OUT), exist_ok=True)
    bpy.ops.export_scene.gltf(
        filepath=GLB_OUT,
        export_format="GLB",
        use_selection=False,
        export_apply=True,
        export_texcoords=True,
        export_normals=True,
        export_materials="EXPORT",
        export_draco_mesh_compression_enable=True,
        export_draco_mesh_compression_level=6,
    )
    print(f"Exported BLEND -> {BLEND_OUT}")
    print(f"Exported GLB   -> {GLB_OUT}")


if __name__ == "__main__":
    build_all()
