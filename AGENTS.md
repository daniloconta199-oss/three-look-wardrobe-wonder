<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

- Keep the main-menu scenery as a CDN asset behind the controls, with its central mirror reserved for readable interactions; this preserves the dressing-room composition on the vertical game canvas.
- Synthesize the short menu-click effect with a shared, gesture-created browser AudioContext and gate it with the sound toggle; this avoids external services and keeps audio failures from blocking controls.
- Keep the dressing-room scene in Vestiario and its entry state in MenuPrincipal; returning to the menu preserves the sound setting without replaying the opening sequence.
- Use one clean full-body illustration on the dressing-room stage; the current Meus Looks cards are previews and must not composite hair or garment cutouts.
- Keep the fashion entry as a persistent sibling of both scenes, with the menu controls exiting upward, a gentle scenery zoom, moving satin curtains and a scene swap at the closed midpoint; this prevents remounting or interrupting the reveal.
- Keep a synchronous entry lock through the timed Lobby sequence and Closet reveal; this prevents duplicate entry and releases controls only after arrival.
- Scope full-viewport phone sizing to the game canvas while the Closet is visible; this removes side gutters without changing the Lobby composition.
- Draw scenery and preview-card fashion icons with CSS and inline SVG; complete character illustrations use uploaded CDN images rather than generated placeholders.
- Keep the three Meus Looks cards mapped one-to-one to complete character illustrations; selecting a card swaps the single stage image and never layers artwork.
- Size the dressing-room stage and closet with shared container-relative top/bottom bounds, reserving the footer height; this keeps the enlarged composition from overlapping controls on short phones.

- Keep the complete-look catalog and pure helpers in src/lib/looks.ts; all full-body images share the existing stage frame to avoid layout jumps.
- Persist the selected look only in browser localStorage, read after hydration; Clear restores the basic illustration and removes the saved value.
- Keep the Start control disabled and without a click handler until gameplay is requested; it is a visual preview, not navigation.
