Goal
- Build a first-person, open-world voxel sandbox survival game with feature parity in core mechanics to mainstream voxel survival games (mining, crafting, building, survival, logic wiring), using original names, art, and code.
- Tech stack: TypeScript + Three.js + WebGL for the client; Node.js for multiplayer server. If another engine is preferred, adapt structure and API but keep features.

Non-infringement constraints
- Don’t use any trademarked names or original IP (no original item/biome/mob names, logos, textures, sounds, or lore). Create all assets from scratch.
- Use generic terms: “logic wiring” (not brand names), “hell-like dimension,” “void-like dimension,” “explosive ambusher,” etc.
- No copying code or assets from existing games.

Deliverables
- Playable client and dedicated server with cross-platform support (Windows/macOS/Linux; browser-based).
- Clean, modular code with tests, docs, and a minimal modding API.
- Save/load worlds; seed-based procedural generation; configurable world options.
- Original low-poly PBR or stylized texture pack; original SFX; minimal OST.

Core systems
1) World and blocks
- Infinite, procedurally generated voxel terrain via chunking (e.g., 16×16×256).
- Noise-based biomes: plains, forest, desert, tundra, jungle, swamp, ocean, mountains, mushroom, etc.
- Rich block taxonomy: solid, transparent, fluid, plant, gravity-affected, light-emitting, interactive (containers, smelters), logic-wiring components.
- Greedy meshing + face culling + frustum culling + optional occlusion + LOD for performance.
- Lighting: skylight + block light; light propagation and smooth transitions; basic AO.

2) Player, physics, and interaction
- First-person controls; configurable keybinds and FOV; sprint, sneak, swim, climb.
- Voxel-precise selection; block breaking/placing with tool effects and hardness.
- Inventory with stack sizes, hotbar, armor slots, offhand; item durability.
- Health, hunger, saturation, exhaustion; status effects (buffs/debuffs).
- Beds for respawn points; daytime sleep rules; death/respawn flow.

3) Crafting and progression
- 2×2 and 3×3 crafting grids, shaped/unshaped recipes.
- Smelting/blasting/smoking analogs; fuel system; XP from smelting/combat/mining.
- Enchanting-like progression: arcane table + catalyst resource; forge/anvil for item repair and combining; disenchanting altar to remove modifiers.
- Brewing-like system with base reagents and modifiers for duration/potency.
- Tech progression from wood → stone → metal → rare alloys; tool tiers.

4) Logic wiring (generic)
- Dust/wire, repeaters, comparators, torches, lamps, pistons, observers, buttons, levers, plates.
- Power levels, update ticks, edge detection, diode behavior, BUD-like detection.
- Document clear block update order and simulation step; ensure determinism in multiplayer.

5) Entities and AI
- Passive, neutral, and hostile mobs; spawn rules by light, biome, and dimension.
- AI behaviors: pathfinding (A* on nav-voxels), wandering, flee, group aggro, ranged/melee.
- Townsfolk NPCs with jobs, schedules, trading, and reputation; simple economy.
- Breeding, growth cycles, taming, mounts, leashing, fishing.
- Bosses and mini-bosses with multi-phase mechanics (original designs).

6) Combat and equipment
- Melee and ranged with criticals, knockback, armor, shields/parry, projectiles.
- Armor materials/tiers; enchant-style modifiers; potions/food buffs.
- Damage types (physical, fire, fall, explosion, magic) and resistances.

7) Worldgen, structures, and dimensions
- Structures: villages, dungeons, temples, mineshafts, strongholds, shipwrecks, ruins, outposts; loot tables; maps/treasure.
- Portals to two additional dimensions: “hell-like” (lava, basalt, high danger) and “void-like” (floating islands, late-game challenge).
- Biome transitions with rivers, beaches, shores; climate bands and humidity.

8) Fluids and environment
- Water and lava analogs: level-based flows, source blocks, interaction (obsidian-like creation), cauldrons, boats, swimming.
- Weather (rain, storms, snow), temperature effects; thunderstorms with lightning.

9) UX and accessibility
- Minimalist HUD with toggles; tooltips; keybind remapping; colorblind-friendly options; subtitles for audio cues.
- In-game recipe book and advancements/objectives.

10) Multiplayer and persistence
- Authoritative server; client prediction + server reconciliation; anti-cheat hooks.
- Chunk-based networking; delta compression; interest management.
- Player-to-player interactions: chat, emotes, trading, shared structures.
- World saves: region files with chunk compression; rollback/backup tool.

11) Modding and data-driven content
- Data packs: JSON/TOML for recipes, loot tables, structures, biomes, entities.
- Scriptable behaviors via sandboxed JS/TS on server side; resource packs for textures/sounds/shaders.
- Stable, versioned plugin API with semver.

12) Performance targets
- 60 FPS on mid-range PCs at 16-chunk render distance; smooth chunk streaming.
- Memory budget per client < 1.5 GB at default settings.
- Server supports 20 TPS with 20 concurrent players and moderate logic-wiring builds.

Testing and tooling
- Unit tests for core math, world/chunk IO, inventory, crafting, logic wiring.
- Integration tests for worldgen determinism (seeded), light propagation, fluid flows.
- Replayable scenarios for mob AI and combat balancing.
- Headless server stress tests; profiling hooks; crash reporter.

Project structure (TypeScript + Three.js suggested)
- packages/engine: ECS, rendering, input, physics, audio.
- packages/world: chunks, blocks, lighting, fluids, worldgen, structures.
- packages/gameplay: items, recipes, entities, AI, combat, logic wiring.
- packages/server: networking, auth, authority sim, persistence.
- packages/tools: world editor, structure exporter, data pack validator.
- apps/client: game shell; apps/dedicated-server: headless server.

Acceptance criteria
- All systems above implemented with original assets and names; core mechanics parity achieved.
- Deterministic worldgen by seed; stable multiplayer with survival loop playable end-to-end.
- Logic wiring supports common contraptions (clocks, latches, counters, piston doors).
- No third-party copyrighted material; all assets licensed appropriately (e.g., CC0/MIT for your own work).
- Documentation: README, setup guide, modding guide, API reference, and contributor guide.

Out-of-scope (explicit)
- No use of trademarked names or visual/audio likenesses.
- No copying code/assets from existing games or decompiled sources.

Notes for implementer
- Prefer ECS; implement chunk streaming and greedy meshing early.
- Lock update tick (e.g., 20 TPS) and simulate logic wiring and AI on server tick.
- Start with minimal vertical slice: worldgen + mining/placing + inventory + crafting + save/load + simple mob + basic wiring. Then expand biomes, structures, fluids, NPCs, dimensions.

End of prompt.
