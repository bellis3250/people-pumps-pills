# Launch audit and Eloqua plan — 25 November 2026

## What is ready

The standalone Cloudflare experience has bundled zone photos, videos, posters and the co-brand logo. Store B/C selection now frames a named building, outlines it, and shows its illustrative availability. Pickup previews show an explicit confirmation plan, not a reservation.

Verified in desktop Chrome: all 12 shoe-stop/stage combinations, physical box placement and pallet movement, forward progression, reader-off behavior, panel replacement, completion, eight-step tour order, camera targets, autoplay and backward navigation. Verified emulated phone layouts at 320px/390px and landscape; the cross-store plan and eight-step forward/backward tour were also checked at 390px. Not a physical-device or Safari certification. Production build passes; existing bundle-size warning remains.

## Missing inputs and remaining launch work

| Item | Current finding | Required action |
|---|---|---|
| Playbook PDF | `playbookUrl` is blank | Upload final PDF, supply URL, verify chapter page numbers. |
| Eloqua form | Site 365128 and action exist; `formName` blank | Create/identify actual form, supply exact HTML name and field mappings, test processing. |
| Confirmation | Hidden iframe POST returns true immediately; UI does not know Eloqua accepted it | Add a validated confirmation-page callback or use an Eloqua thank-you redirect. Count success only after confirmation; show failure/retry appropriately. |
| Assessment booking | `bookingUrl` blank | Supply scheduling URL or configure routing for assessment requests through the form. |
| Customer proof | Levata story and Lowe's link blank | Supply approved copy/result and source links, or hide those optional modules. |
| Product image | Overhead-reader image blank | Supply approved image, or retain an explicitly labeled placeholder during demo. |
| Eloqua shell | `S2S_HOST` placeholder remains | Configure Cloudflare host, asset base, form and content URLs on the Eloqua landing page. |
| Remote media | HEAD checks returned 404 for recv/stock/floor/check/tag JPGs and tc22r/fx-rfid MP4s | Use the existing bundled `/media/` copies through absolute Cloudflare URLs in the Eloqua configuration, or replace the File Storage URLs. Standalone page already uses bundled copies. |
| Branding/posters | Default co-brand and video-poster settings blank | Bundled files exist; configure absolute hosted URLs for Eloqua. |
| Fallback page | Shell references `/stuck-to-scaled-lite` | Confirm it is published and test fallback; this audit did not verify its availability. |
| Optional 3D replacements | Model manifest slots null | Procedural models are intentional working fallbacks, not broken/missing scene content. |

Configured product-image links, separate logos and privacy URL returned HTTP 200 in this audit. HTTP availability alone does not validate permissions or content approval. Launch-only settings should hide optional unfinished modules; hiding placeholders does not fix form submission or missing deliverables.

## Recommended Eloqua setup

1. **Use an Eloqua landing page as the campaign URL.** Load Cloudflare-hosted app.js/app.css into that page using `eloqua/eloqua-shell.html`, keeping updates deployed from GitHub. Prefer this direct shell to the iframe fallback so the app and Eloqua tracking share the page context. Verify CORS and published-page behavior.
2. **Configure one lead form.** Visible fields: first name, company, work email. Map request type, selected stage, deepest visited stage, quiz result, opened zones, stage dwell seconds, tour participation, reader-off interaction, optional estimator inputs, UTM source/medium/campaign/content and web/booth channel. These mappings already exist in `SETTINGS.eloqua.fields`; exact Eloqua HTML names must match.
3. **Separate browsing from declared interest.** `s2sStage` is the stage currently viewed; `s2sDeepestStage` measures exploration, not the buyer's actual maturity. Use quiz result for suggested maturity and explicit assessment request for sales intent. The current `s2sTour` field means participation, not completion. Add separate completion and shoe-journey fields if required for nurturing.
4. **Configure form processing.** Match the contact by email; update mapped contact fields (or a custom object if retaining repeated interactions); deliver the playbook email; add the contact to the appropriate nurture campaign. Route assessment requests to the designated owner. Use existing consent/subscription rules. These Eloqua assets and processing steps are planned, not provisioned here.
5. **Track the funnel at two levels.** Use Eloqua for contact-linked visits, form submissions and follow-up. Use the existing `s2s_*` dataLayer events in GTM/GA4 for detailed UX reporting: item_start, item_step, item_finish, item_chain_open, item_pickup_preview, tour_finish, quiz_result and gate_submit. Pick a single GA4 delivery path: the app already calls gtag when present and also pushes dataLayer, so blindly adding both causes duplicates. Never pass names or email addresses into analytics events.
6. **Add useful milestones without noise.** The app currently attempts Eloqua virtual page views only for stage, quiz_result, gate_submit and tour_finish. Test those in Eloqua visitor activity, including URL/referrer handling. If needed, add journey completion and pickup preview as deliberate milestones; do not track every simulated RFID read. Current Store B/C selection itself has no dedicated analytics event; add one only if comparison interest is a reporting requirement.
7. **Validate identity and conversion.** Verify the site ID, tracking script loaded once, visitor GUID availability, published-domain tracking and consent behavior. Check that a test submission appears in Eloqua, the contact receives intended fields, and processing completes. A dataLayer gate_submit event or `connected:true` currently proves only a configured submission attempt, not successful capture. Do not report it as a confirmed lead.
8. **Report and act.** Dashboard: visits → tour/journey starts → completions → quiz results → confirmed form submissions → assessment requests. Break down by campaign/source and device. Send Crawl/Walk/Run nurture based on quiz result, with playbook interest separate from an explicit sales request. Exclude staff and booth testing from marketing performance; separate kiosk sessions before reuse.

## Acceptance before campaign launch

- Test from the published Eloqua page with campaign UTMs, not only the Cloudflare preview.
- Verify a permitted test contact, exact hidden-field values, visitor association, confirmation, PDF delivery, campaign entry and assessment routing.
- Verify rejection/network-failure behavior; no false success message.
- Check tracking once per action and consent-denied behavior. No duplicated GA4 events.
- Verify all PDF/chapter, booking, proof, photo/video and fallback links.
- Check iPhone/Safari and a mid-range Android phone before broad email promotion.

## Oracle references

- [Embedding a form in an external page](https://docs.oracle.com/en/cloud/saas/marketing/eloqua-user/Help/Forms/Tasks/EmbeddingFormInWebPage.htm): official form HTML and tracking integration.
- [Form processing](https://docs.oracle.com/en/cloud/saas/marketing/eloqua-user/Help/Forms/FormProcessing/FormProcessingSteps.htm?cshid=FormProcessingSteps): contact updates, campaign entry and follow-up actions.
- [Visitor tracking](https://docs.oracle.com/en/cloud/saas/marketing/eloqua-user/Help/EloquaAsynchronousTrackingScripts/EloquaAsynchronousTrackingScripts.htm): browser identity and cookie limitations.
- [Visitor GUID on external forms](https://docs.oracle.com/en/cloud/saas/marketing/eloqua-user/Help/EloquaAsynchronousTrackingScripts/Tasks/RepostingExternalForms.htm): retrieve the visitor GUID before sending it with form data.
