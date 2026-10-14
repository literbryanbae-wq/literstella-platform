# Shared Event Release

An event is managed only in this package. Do not maintain per-app event copy.
A canonical commit is not, by itself, a completed shared release.

1. Identify the latest production source of Class, Challenge/Diary, READ and English.
2. Sync this package into every applicable consumer. Preserve unrelated work.
3. Run `node packages/navigation-events/sync.mjs <app-root> --check` against each
   consumer. Its manifest self-check alone cannot detect an outdated package.
4. Run the app guards/build and deploy each applicable consumer.
5. Verify the event list/detail/CTA, images and mobile/wide production screens.
6. Record per-app commits, deployment IDs and any missing verification in the handoff.

Do not silently leave another consumer to a different session. If one is not
deployed, report the shared release as incomplete. English must use its actual
live baseline, not pending feature commits. Its public event assets come from
the generated manifest, avoiding a separate manually maintained image list.
