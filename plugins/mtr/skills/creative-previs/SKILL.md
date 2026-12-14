---
name: creative-previs
description: Use when a director needs an editable Three.js previs, shot breakdown, continuity pass, reference prompts or an animatic for a narrative film, brand film, product commercial, UGC or motion graphics. Also triggers on dựng thử từng shot, tiền kỳ phim and sửa nhịp bản dựng. Excludes final generation.
---

# Creative previs

Make the viewer's next decision visible in motion. Keep generated imagery and the final film with the user. Work in the user's language. Paths below start beside this file.

1. **Route.** Run `node scripts/previs.mjs list` after [setup](references/production.md). Read the chosen `profiles/<id>/profile.json`, its `direction.md` and exactly the listed `references/<module>.md` files. Without dependencies read profile manifests directly. Choose one primary profile by desired response. Flag unsupported briefs. Separate supplied facts, assumptions, missing blockers and approved claims.
2. **Direct.** For an open brief compare two distinct premises, choose by message, emotion and feasibility, and explain the rejected tradeoff. For a locked premise preserve it. Write the causal beats, script, delivery cues, visual invariants and audience response. Record direction approval or explicit delegation before rendering. Pending direction permits a plan. For independent sequences or constrained context follow [handoffs](references/coordination.md).
3. **Block.** Apply the [reference and rehearsal pass](references/rehearsal.md). Follow [production](references/production.md) and the [complete example](examples/soir.json). Author editable JSON, one standalone prompt per required external image, and an ordered shot list. Every shot needs a reason to cut, pose and light endpoints, action, local cues and matched boundary states. Run check and inspect the board at intended crop.
4. **Revise.** Protect locked lengths. Total frames equal the sum minus overlaps. On conflict hold the edit, report both totals, offer alternatives and get approval before changing timing or adding handles. For a slower dolly with fixed duration, shorten travel by moving the start closer, preserve the last pose and recheck both adjacent joins by ID. Restore locked identity wherever it drifts.
5. **Prove.** Render, verify and watch the entire cut at speed. Review first, middle and last frames and every seam against the profile rubric. A deadline, thumbnails or passing probes leave unobserved motion **unknown**. Report a partial result until verified. Separate technical checks, creative review and user acceptance. Lead with the animatic, then clips, editable source, shot cards, prompts, defects and limitations. For planning-only work return the plan and identify unrendered items.
