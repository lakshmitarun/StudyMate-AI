# Branding assets

Vector artwork adapted from the user-supplied StudyMate AI reference: graduation cap, open book, AI monogram, purple/blue colors and cyan orbit. The icon uses actual SVG paths (including the AI monogram), with no embedded bitmap, glow or background. Wordmarks use live SVG text with system sans-serif fallbacks.

- logo.svg / logo-light.svg: navy wordmark for light surfaces.
- logo-dark.svg: white wordmark for dark surfaces.
- logo-icon.svg: transparent icon-only master, suitable in either theme.
- logo-icon-1024.png: transparent high-resolution export.
- apple-touch-icon.png: 180px transparent export.

Shared component: app/components/brand.tsx. Accessible links go to /. CSS selects theme variants and collapses dashboard branding to the icon on small screens. All SVGs have fixed viewBox proportions and no external resources. Next.js image dimensions reserve layout space. app/favicon.ico, app/icon.svg and app/apple-icon.png provide browser and Apple icons; application metadata also references the branding assets.

Visual checks performed in the actual localhost browser: desktop landing light/dark, mobile landing dark, mobile login, registration and recovery. Authenticated sidebar, live reset-password flow and transient loading state were not visually verified. No credentials were entered or security controls bypassed for inspection.

Supabase, Groq, SQL/RLS and API handlers were not modified. No demo mode, deployment or Git push was added.
