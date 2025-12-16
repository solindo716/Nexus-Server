# Design Guidelines: Nexus Minecraft Server Management System

## Design Approach

**Selected Framework**: Material Design 3 (data-heavy dashboard applications)
**Rationale**: This is a complex administrative dashboard requiring efficient data visualization, clear information hierarchy, and robust component patterns for managing game server statistics, economy, and player data.

---

## Typography System

**Font Families**:
- Primary: Inter (via Google Fonts) - UI text, buttons, labels
- Monospace: JetBrains Mono - numerical data, stats, logs

**Hierarchy**:
- Page Titles: text-3xl font-bold
- Section Headers: text-xl font-semibold  
- Card Titles: text-lg font-medium
- Body Text: text-base font-normal
- Data Labels: text-sm font-medium
- Metadata/Timestamps: text-xs font-normal

---

## Layout System

**Spacing Primitives**: Use Tailwind units of **2, 4, 6, 8, 12** for consistent rhythm
- Component padding: p-4, p-6, p-8
- Section margins: mb-8, mb-12
- Grid gaps: gap-4, gap-6
- Element spacing: space-y-4, space-x-6

**Container Structure**:
- Dashboard Shell: Sidebar navigation (w-64) + Main content area
- Content max-width: max-w-7xl mx-auto px-6
- Card containers: rounded-lg border with p-6

---

## Core Components

### Navigation
- **Sidebar**: Fixed left navigation (w-64) with hierarchical menu
  - Logo/Server name at top (p-6)
  - Navigation groups: Dashboard, Teams, Guilds, Players, Economy, VIP Management, Logs, Settings
  - Active state: background treatment with icon + label
  - Icons from Heroicons (outline style)

### Data Display

**Stat Cards**: 
- Grid layout: grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6
- Structure: Icon + Label + Large Number + Trend indicator
- Padding: p-6, rounded-lg border

**Data Tables**:
- Full-width responsive tables with fixed header
- Columns: Player Name, Level, Kills, Deaths, Points, Guild, Actions
- Alternating row treatment for readability
- Sortable headers with icon indicators
- Pagination controls at bottom

**Ranking Lists**:
- Card-based top 3 highlighting (larger size/prominence for #1)
- Medal icons for 1st/2nd/3rd positions
- Display: Avatar/Icon + Name + Stats + Badge
- Remaining ranks in condensed table format below

### Forms & Controls

**Input Fields**:
- Consistent height: h-10 or h-12
- Labels above inputs: text-sm font-medium mb-2
- Border radius: rounded-md
- Focus states clearly defined

**Buttons**:
- Primary actions: px-6 py-3 rounded-md
- Secondary actions: px-4 py-2 rounded-md  
- Icon buttons: w-10 h-10 rounded-full
- Destructive actions: Clearly distinguished visually

**VIP Management Panel**:
- Three-column card layout for VIP tiers (Guerreiro, Lorde, Mago)
- Each card shows: Tier name, benefits list, player count, quick actions
- Player assignment: Search dropdown + tier selector + confirm button

### Dashboard Layout

**Homepage Structure** (scrollable):
1. **Quick Stats Bar**: 4-column grid showing total players online, active guilds, current leader team, server balance
2. **Active Objectives Section**: Card showing current global objectives with rarity, location, time remaining
3. **Team Rankings**: Side-by-side cards for top 3 teams with points, members, buffs
4. **Recent Activity Log**: Timeline-style feed showing recent Nexus destructions, objective completions, major events
5. **Top Players Grid**: 3-column layout for Kills/Deaths/Points leaders

### Economy Dashboard

- **Guild Finances Table**: Searchable/filterable table showing guild name, bank balance, debt status, level
- **Transaction History**: Paginated log with timestamp, type, amount, players involved
- **Price Configuration Panel**: Form to adjust upgrade costs, shield prices, shop items
- **Economy Overview**: Summary cards showing total coins in circulation, daily transactions, VIP revenue

### Logs Page

- **Filter Controls**: Date range picker, event type selector (Nexus, Objectives, Rewards, VIP)
- **Log Table**: Timestamp, Event Type, Details, Players Involved, Outcome
- **Export Function**: Button to download filtered logs as CSV

---

## Visual Patterns

**Cards**: Primary container for grouped information
- Border treatment with rounded-lg
- Shadow for depth: shadow-sm
- Padding: p-6 standard
- Header + Content + Footer structure where applicable

**Badges**: Status indicators, VIP tiers, rarities
- Small rounded-full elements: px-3 py-1 text-xs
- Rarity colors indicated through distinct visual treatments

**Icons**: Heroicons (outline) throughout
- Navigation: 24px (w-6 h-6)
- Buttons: 20px (w-5 h-5)
- Inline indicators: 16px (w-4 h-4)

---

## Data Visualization

**Charts**: Use Chart.js via CDN for:
- Team points over time (line chart)
- Guild distribution by team (pie chart)
- Player level distribution (bar chart)
- Economy trends (area chart)

**Progress Bars**: For Nexus health, guild level progress, XP tracking
- Height: h-2 or h-3
- Rounded: rounded-full
- Animated on load

---

## Responsive Behavior

- **Desktop** (lg+): Full sidebar + multi-column grids
- **Tablet** (md): Collapsible sidebar + 2-column layouts
- **Mobile**: Hidden sidebar (hamburger menu) + single-column stacks

---

## Accessibility

- All interactive elements keyboard navigable
- Form inputs with proper labels and ARIA attributes
- Table headers properly marked with scope
- Icon-only buttons include aria-label
- Focus indicators visible on all interactive elements
- Sufficient contrast ratios throughout

---

## Images

**No hero images required** - This is a functional admin dashboard. Use icons and data visualization instead.

**Avatar placeholders**: For player/guild displays where relevant (optional profile pictures)

**Guild logos**: Small thumbnail displays in guild listings (64x64px, rounded)