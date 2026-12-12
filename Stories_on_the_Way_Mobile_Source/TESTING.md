# Verification of this source bundle

Checked in Chromium with a 390 × 844 mobile viewport and a 1180 × 820 display viewport:

- Role-first and question-first NFC URLs, duplicate cards and same-category replacement.
- A new browser tab retains the other card; already-open tabs follow the latest selection.
- Reload and normal homepage resume, default English, Chinese toggle and classroom reset.
- An actual image file passes through the photo picker and compression path; local submission, album entry and downloadable PNG receipt work.
- Station introduction, language controls and ten NFC setup links render without browser exceptions.
- With a mocked Supabase endpoint, a consented image uploads with role and station metadata. A separate browser context displays that record. During a failed refresh, the display retains its last successful collection.
- Adapter checks confirm that unchecked consent and simulated examples do not call the shared API.

These checks do not certify a real Supabase project, database policies, iOS camera/microphone permissions or physical NFC tags. No live cloud credentials are configured in this bundle. Follow 开始这里.md to deploy, then test one real phone contribution on another device.
