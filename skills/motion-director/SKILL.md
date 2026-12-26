---
name: motion-director
description: Select and adapt original Motion Lab microinteractions, navigation transitions and page motion to make an interface feel thoughtfully crafted. Use when refining animation timing, interaction states, scroll sequences or touch behavior.
---
# Motion Director

Motion should make an interaction clearer, feel responsive and preserve control. Avoid putting every effect into the same screen.

1. Inspect the actual Motion Lab components catalog and applicable examples. Identify the real interaction: feedback, spatial continuity, loading, navigation, confirmation or narrative.
2. Choose a small coherent set of effects. Define idle, interaction, motion, completion, error and cancellation states; where possible use reversible progress rather than independent timers.
3. Adapt the component source to the host app. Match timing, easing, materials and contrast to the brand, support mouse, touch and keyboard, and preserve semantic elements. Provide visible alternatives to gesture-only or press-and-hold actions. Magnetic motion must not shrink the usable touch target or move focus.
4. Favor composited transforms and opacity. Bound canvas work and frame loops, stop when offscreen or unmounted, avoid costly layout thrashing, and always honor reduced-motion preferences.
5. Test repeated and interrupted interactions; verify rapid clicks do not duplicate unintended actions, progress matches real states, focus is restored, and no scroll or Back gesture is hijacked. Check mobile width and report untested hardware separately.

If the user requests an effect not yet present in the library, say so and implement an original variant only within the approved scope. Deliver actual code and measured/observed results, not promises.
