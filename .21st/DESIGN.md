# Project Design Context

## Project

- Name: trustnexus
- Product type: B2B corporate website for enterprise facility infrastructure
- Stack: static HTML5, CSS3, and vanilla JavaScript
- Color mode: light
- Density: comfortable

## Design tokens (Synnax AI-Native Theme)

- Canvas: `#FAFAF8` / `#F4F4F1`
- Surface: `#FFFFFF`
- Ink: `#09090B` / `#52525B`
- Accent gradient: `#FF5E3A` -> `#FF3B6B` -> `#F59E0B`
- Engineering blue: `#2563EB`
- Dark showcase surface: `#09090B`
- Typography: Plus Jakarta Sans & JetBrains Mono

## Component patterns

- Responsive dropdown navigation with a mobile drawer
- Two-column enterprise hero with a facility image and dual calls to action
- Verified operational metrics in a horizontal KPI strip
- Responsive service and discipline card grids with restrained hover feedback
- Responsive OEM and client logo grids
- Scrollable, keyboard-focusable engineering comparison table
- Interactive exploded-stack visualizer with selectable architecture tiers and a live inspector
- Track-record cards with sector tags, project scope and OEM summaries
- Multi-column contact footer and a direct, high-contrast CTA
- Polite loading status, scroll reveals and counters that respect reduced motion
- Single-open FAQ accordion with category filters
- Industry selector cards linked to representative sector deployments
- Blog and insights resource cards linked to existing architecture, governance, and track-record content
- Careers contact CTA that invites enquiries without implying open roles

## Constraints

- Keep implementations compatible with the existing static HTML, CSS, and vanilla JavaScript stack.
- Preserve the TrustNexus palette and existing business copy.
- Keep navigation and accordions keyboard-accessible and responsive.
- Do not migrate to React, Tailwind, or shadcn unless explicitly requested.
- Do not invent customer metrics, performance claims, or content.

## 21st.dev references

- [Navbar with Dropdowns](https://21st.dev/@shadcnblockscom/components/shadcnblocks-com-navbar1)
- [Enterprise Hero with Dual CTAs](https://21st.dev/@uniquesonu/components/hero-section-enterprise-ready-landing-page-hero-with-dual-ctas)
- [Business Metrics Bar](https://21st.dev/@shadcnspace/components/statistics-02)
- [FAQ 3](https://21st.dev/@shadcnblockscom/components/faq3)
- [Service Grid](https://21st.dev/@ravikatiyar162/components/service-grid)
- [Case Study Bento Grid](https://21st.dev/@shadcnblockscom/components/casestudy-5)
- [Feature Comparison Table](https://21st.dev/@olewandowski1/components/comparison-3)
- [Logo Cloud](https://21st.dev/@shadcnui-blocks/components/logo-cloud-09)
- [Agency Footer](https://21st.dev/@shadcnspace/components/footer-01)
- [Status Loader](https://21st.dev/@sarat-asymmetrica/components/loader)
- [Interactive Isometric Stack](https://21st.dev/@abhishek-mallick/components/stack)
- [Hairline Exploded Diagram](https://21st.dev/@hello_54e122be/components/hairline-exploded)
- [Blog Grid](https://21st.dev/@shadcnspace/components/blog-01)
- [Team Section with Hiring CTA](https://21st.dev/@shaban/components/team-2)
- [Feature Grid Spotlight Cards](https://21st.dev/@mohammadshehadeh/components/feature-08)

## Decision

Adapt useful 21st.dev patterns to the existing static-site structure instead of installing React components. Preserve the TrustNexus palette and content, favor responsive grids and clear hierarchy, and keep interactive elements accessible with reduced-motion support.

