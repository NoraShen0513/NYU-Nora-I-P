# V3 verification

Chromium checks passed at 390×844 (phone) and 1180×820 (display):

- Eight configured station areas, same-station NFC selection across tabs, replacement of card type and resetting card selections on station change.
- Tandon map has a room-area marker rather than six question markers; eight station choices and room preview work. Planned neighborhoods have no fabricated installation coordinates. OSM overview requires a connection; external map tiles were not tested in automation.
- Setup links include the selected station for entry, each role and each question, plus the iPad display link.
- With a mocked cloud service, a selected image is compressed/uploaded and stored with role, question and station. A separate browser context reads the record and displays its image.
- Pagination retrieves 206 mock records across three requests. Gallery supports all-rooms and per-room filtering, opening/closing a detail dialog, English/Chinese and retaining the collection when a refresh fails.
- Regression checks passed for mobile rendering, persisted NFC selection, local publishing without public consent, receipt PNG download, mobile album, reset and unconfigured local-demo display.

No automated test wrote to the user's real public collection. Real Supabase read/schema access was verified in the previous configuration step. Actual upload policies, physical NFC, iOS camera/microphone permissions, and phone-to-iPad synchronization still require a real-device test.
