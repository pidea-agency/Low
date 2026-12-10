# Reports

The editor no longer reads or writes localStorage. New edits stay in memory, present a temporary-edit notice, and are not overwritten by a background query refresh. Navigating between report IDs remounts the editor. Existing browser drafts were neither read nor deleted. PDF export continues to use the displayed editor state and existing layout. Visual PDF verification remains pending.

F03, F05, D02 and legacy draft recovery are gated together. The approved contract is one authoritative current report, immutable revisions with author and time metadata, optimistic concurrency and idempotent submissions. Decide how to import legacy browser drafts with explicit authorized selection, reconcile legacy serialized data, keep recoverable original data and test the DTO/generator contract before activating save.
