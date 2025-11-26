# Finote Design Guidelines
**Tagline:** Keep track, stay productive

## Design Approach
**Selected System:** Material Design 3 with productivity-focused adaptations  
**Rationale:** Finote is a data-intensive productivity application requiring clear information hierarchy, consistent patterns for financial data, and proven UI components that users trust with their money.

**Key Design Principles:**
- Data clarity over decoration
- Consistent patterns for financial trust
- Efficient task completion
- Professional, focused aesthetic

---

## Typography System

**Font Stack:** Inter (via Google Fonts CDN)
- **Display/Headers (H1):** 2.5rem (40px), font-weight: 700, letter-spacing: -0.02em
- **Section Headers (H2):** 2rem (32px), font-weight: 600, letter-spacing: -0.01em
- **Card Headers (H3):** 1.25rem (20px), font-weight: 600
- **Body Text:** 1rem (16px), font-weight: 400, line-height: 1.5
- **Small/Meta Text:** 0.875rem (14px), font-weight: 400
- **Financial Numbers:** Tabular numerals enabled, font-weight: 600, sizes as context requires

**Number Display Rules:**
- All currency values: Monospaced, bold weight, larger than surrounding text
- Dashboard totals: 2rem+, prominent placement
- List items: 1rem, right-aligned in tables

---

## Layout System

**Spacing Primitives:** Use Tailwind units of **2, 4, 6, 8, 12, 16** exclusively
- Component internal padding: p-4 to p-6
- Card spacing: p-6 to p-8
- Section margins: mt-8, mb-8, gap-6
- Dashboard grid gaps: gap-6
- Form field spacing: space-y-4

**Grid Structures:**
- **Dashboard:** 12-column grid, responsive breakpoints
  - Desktop (lg:): 3-4 column cards for metrics
  - Tablet (md:): 2 column layout
  - Mobile: Single column stack
- **Transaction Lists:** Full-width with internal grid for amount/category/date alignment
- **Settings/Forms:** Max-width of 42rem (672px) centered

---

## Component Library

### Navigation
**Top Navigation Bar:**
- Height: h-16
- Sticky positioning (sticky top-0)
- Contains: Logo, main nav links, user avatar/profile
- Mobile: Hamburger menu with slide-out drawer

**Sidebar (Dashboard/App Views):**
- Width: w-64 on desktop, collapsible to icon-only w-20
- Hidden on mobile, replaced by bottom tab bar
- Icons from Heroicons (outline style)
- Active state: filled background, subtle left border accent

**Bottom Tab Bar (Mobile):**
- Fixed position, h-16
- 4-5 primary navigation items
- Icons with labels on active state

### Dashboard Cards
**Metric Cards:**
- Elevated surface (shadow-md)
- Rounded corners (rounded-xl)
- Padding: p-6
- Structure: Icon/label at top, large number display, trend indicator (↑↓), sparkline chart optional

**Chart Cards:**
- Larger format (min-h-80)
- Chart.js integration with consistent color usage
- Header with time range selector (Today/Week/Month/Year tabs)
- Legend positioned below chart

### Transaction Components
**Transaction List Item:**
- Horizontal layout: Category icon | Description/Notes | Date | Amount
- Dividers between items (border-b)
- Padding: py-4, px-6
- Tap target: Full row clickable
- Swipe actions on mobile: Edit (left), Delete (right)

**Add Transaction Form:**
- Modal overlay on mobile/tablet
- Sidebar drawer on desktop (w-96)
- Fields: Amount (large input), Category (icon grid selector), Date (calendar picker), Notes (textarea), Payment method (dropdown)
- Primary CTA button: Full width, height h-12

### AI Chat Interface
**Chat Container:**
- Fixed bottom-right corner on desktop (w-96, max-h-[600px])
- Full-screen modal on mobile
- Messages: Alternating alignment (user right, AI left)
- Input bar: Sticky bottom, h-14, with send button

**Message Bubbles:**
- User: Rounded-2xl, right-aligned, max-w-[80%]
- AI: Rounded-2xl, left-aligned, max-w-[80%]
- Financial data in messages: Formatted as inline cards

### Forms & Inputs
**Text Inputs:**
- Height: h-12
- Rounded: rounded-lg
- Border: 2px solid (focus state increases to 3px)
- Padding: px-4
- Labels: Above input, text-sm, font-medium, mb-2

**Buttons:**
- Primary: h-12, rounded-lg, font-medium, px-6
- Secondary: Same dimensions, bordered variant
- Icon buttons: Square aspect ratio, p-3, rounded-lg
- Disabled state: Reduced opacity (opacity-50), cursor-not-allowed

**Dropdowns/Selects:**
- Match text input styling
- Chevron icon right-aligned
- Dropdown menu: shadow-lg, rounded-lg, max-h-60 with scroll

### Data Visualization
**Charts (Chart.js):**
- Line charts: Expense/income trends over time
- Bar charts: Category comparisons
- Pie/Donut charts: Spending breakdown
- Consistent padding: p-4 around chart canvas
- Responsive: Maintain aspect ratio, scale to container

**Progress Bars:**
- Budget tracking: Full width, h-2, rounded-full
- Label above: Category name and percentage
- Indicator below: Current/limit amounts

### Modals & Overlays
**Modal Structure:**
- Centered on desktop, full-screen on mobile
- Backdrop: Semi-transparent overlay
- Max-width: max-w-2xl on desktop
- Header: Sticky, includes title and close button
- Footer: Sticky, contains action buttons

**Toasts/Notifications:**
- Top-right corner positioning
- Auto-dismiss after 4s
- Icons: Success (checkmark), Error (X), Warning (!)
- Width: w-96, slide-in animation

---

## Icons & Assets

**Icon Library:** Heroicons (via CDN)
- Navigation: Outline variants
- Actions: Outline variants
- Status indicators: Solid variants
- Size standards: w-5 h-5 for inline, w-6 h-6 for prominent, w-8 h-8 for hero sections

**Category Icons:**
- Food: utensils
- Travel: airplane
- Shopping: shopping-bag
- Bills: document-text
- Subscriptions: arrow-path-rounded-square
- Groceries: shopping-cart
- Health: heart
- Others: ellipsis-horizontal-circle

**Illustrations:**
- Empty states: Simple line illustrations for "no transactions," "no subscriptions"
- Error states: Friendly error illustrations
- Success confirmations: Subtle celebratory graphics

---

## Responsive Behavior

**Breakpoints (Tailwind):**
- Mobile: Base (< 768px)
- Tablet: md: (768px+)
- Desktop: lg: (1024px+)
- Large Desktop: xl: (1280px+)

**Adaptive Patterns:**
- Navigation: Top bar → Bottom tabs on mobile
- Dashboards: Multi-column → Single column stack
- Forms: Sidebar drawer → Full-screen modal
- Charts: Horizontal scroll on mobile if needed
- Tables: Card-based list view on mobile

**Touch Targets:**
- Minimum 44×44px for all interactive elements
- Increased padding on mobile for easier tapping

---

## Accessibility Standards

- All form inputs have associated labels (not just placeholders)
- Focus states: 3px outline on all interactive elements
- Color contrast: Minimum WCAG AA compliance
- Keyboard navigation: Full app navigable without mouse
- Screen reader: Proper ARIA labels on icons and actions
- Financial numbers: Always include currency symbols and proper formatting

---

## Animation Guidelines

**Use Sparingly:**
- Page transitions: Subtle fade (200ms)
- Modal entry/exit: Slide + fade (300ms)
- Chart updates: Smooth number counting (500ms)
- List additions: Slide-in from top (200ms)
- Loading states: Skeleton screens (no spinners unless < 1s)

**No Animations:**
- Financial data updates (instant for trust)
- Form validation (instant feedback)
- Navigation changes on desktop

---

## Special Considerations

**Financial Data Display:**
- Always show currency symbols
- Use comma/period separators based on locale
- Negative amounts: Clearly indicated (red text, minus sign, or parentheses)
- Large numbers: Abbreviated with K/M/B suffixes where appropriate

**Trust Indicators:**
- Secure connection badges on auth pages
- "Last synced" timestamps on dashboards
- Transaction confirmation screens before destructive actions
- Encrypted data indicators in settings

**Dark Mode:**
- Full support required
- Charts: Adjusted palette for dark backgrounds
- Elevated surfaces: Subtle lightening, not heavy shadows
- Text: Reduced contrast to prevent eye strain (not pure white on black)