# Monthly Facebook Page Factory

## Goal
Create and operate one niche-focused Facebook Page per monthly cycle, reusing the existing image-generation and scheduled Page-publishing pipeline. Every niche Page has an independent name, logo, cover image, visual style, content niche, and Page-scoped publishing identity.

## Safety boundary
- The existing TrendSpark Page, logo, queue, and schedule are not modified by this feature.
- No Facebook Page is created through undocumented endpoints, browser automation, or credential workarounds.
- Automatic Page creation remains disabled until Meta confirms that this app is eligible for the relevant Page-creation API access.
- If Meta does not grant eligibility, the cycle waits for the user to create the Page manually and connect it through the supported OAuth flow.
- A Page must be explicitly connected and its token stored before it can receive scheduled posts.

## Data foundation
Migration 0012 adds:
- `page_brand_profiles`: one isolated niche/brand record per connected Facebook Page, with Page-scoped logo and cover object keys.
- `page_factory_cycles`: one unique monthly niche plan and a state machine that records Meta eligibility, manual Page connection, branding, activation, and failures.

Logo and cover assets use the namespace `page-brands/{facebook_page_id}/`, preventing accidental cross-Page branding reuse.

## Planned delivery phases
1. **Foundation (this change):** schema, Page-scoped brand asset key rules, profile validation, and tests.
2. **Niche planner:** monthly cycle creation, niche history/overlap checks, research evidence, and a safe approval/skip state.
3. **Brand creator:** generate original logo and cover assets, store them privately, and persist profile metadata.
4. **Multi-Page publishing:** change queue replenishment and publishing to operate per connected Page, using each Page's own profile and logo. Preserve the current TrendSpark Page's existing behavior and schedule.
5. **Meta eligibility path:** add the official Page-creation API only after Meta confirms eligibility; otherwise use the existing supported Page OAuth connection for manually created Pages.
6. **Performance loop:** collect Page-specific insights and use them to inform the next monthly niche selection.

## Current architecture finding
The existing database already stores multiple connected Pages and associates posts with a Page ID, but automatic queue replenishment currently selects a single active Page and the social-image template has a single embedded TrendSpark logo. Multi-Page queueing and dynamic branding must therefore be implemented before activating multiple niche Pages. Do not enable this foundation migration by itself as a claim that the factory is operational.
