# MenuMind Design System

## Color Palettes

### Admin Dashboard (Dark & Professional)
```
Primary Background:   #0f172a (slate-950)
Secondary Background: #1e293b (slate-900)
Tertiary Background:  #334155 (slate-700)
Border Color:         #475569 (slate-700)
Text Primary:         #ffffff (white)
Text Secondary:       #cbd5e1 (slate-300)
Text Tertiary:        #94a3b8 (slate-400)
Accent Primary:       #f59e0b (amber-500)
Accent Secondary:     #f97316 (orange-500)
Success:              #10b981 (emerald-500)
Danger:               #ef4444 (red-500)
```

### Owner Portal (Light & Friendly)
```
Primary Background:   #ffffff (white)
Secondary Background: #f8fafc (slate-50)
Tertiary Background:  #f1f5f9 (slate-100)
Border Color:         #e2e8f0 (slate-200)
Text Primary:         #0f172a (slate-950)
Text Secondary:       #64748b (slate-500)
Text Tertiary:        #94a3b8 (slate-400)
Accent Primary:       #16a34a (emerald-600)
Accent Secondary:     #15803d (emerald-700)
Success:              #22c55e (green-500)
Danger:               #dc2626 (red-600)
```

### Customer Chat (Dark & Intimate)
```
Primary Background:   #1e1b4b (slate-900)
Secondary Background: #2d2847 (slate-800)
Tertiary Background:  #475569 (slate-700)
Border Color:         #475569 (slate-700)
Text Primary:         #ffffff (white)
Text Secondary:       #e2e8f0 (slate-200)
Text Tertiary:        #cbd5e1 (slate-300)
Accent Primary:       Variable (by restaurant)
Message User:         #334155 (slate-700)
Message Bot:          #1e293b (slate-900)
```

---

## Typography System

### Font Stack
```css
/* Display Font (Headings 1-2) */
font-family: 'Sohne', 'Helvetica Neue', sans-serif;
letter-spacing: -0.02em;
font-weight: 700;

/* Body Font (Everything else) */
font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
font-weight: 400;

/* Code Font (Table data, tokens) */
font-family: 'SF Mono', Monaco, 'Cascadia Code', monospace;
font-size: 0.875rem;
```

### Type Scale

| Use Case | Size | Weight | Line Height | Letter Spacing | Example |
|----------|------|--------|-------------|----------------|---------|
| H1 (Page Title) | 32px | 700 | 1.2 | -0.02em | MenuMind Admin |
| H2 (Section) | 24px | 700 | 1.3 | -0.02em | Upload Menu |
| H3 (Subsection) | 20px | 600 | 1.4 | 0 | Restaurant Name |
| Body Large | 16px | 400 | 1.6 | 0 | Regular text |
| Body | 14px | 400 | 1.5 | 0 | Secondary info |
| Small | 12px | 500 | 1.4 | 0 | Labels, captions |
| Tiny | 10px | 600 | 1.3 | 0.1em | Uppercase labels |
| Code | 13px | 400 | 1.5 | 0 | URLs, tokens |

### Usage Examples
```jsx
// H1
<h1 className="text-4xl font-bold tracking-tight">MenuMind</h1>

// H2
<h2 className="text-2xl font-bold tracking-tight">Upload Menu</h2>

// H3
<h3 className="text-xl font-semibold">Restaurant Name</h3>

// Body
<p className="text-sm text-slate-600">Secondary information</p>

// Label
<label className="text-xs font-medium uppercase tracking-wider text-slate-500">
  Restaurant Name
</label>

// Code
<code className="text-xs font-mono bg-slate-100 px-2 py-1 rounded">
  yourdomain.com/chat/abc123
</code>
```

---

## Component Library

### Buttons

#### Primary Button
```jsx
<button className="px-4 py-2 bg-emerald-600 text-white rounded-lg font-medium hover:bg-emerald-700 transition-colors">
  Upload Menu
</button>
```

**States**:
- Default: bg-emerald-600
- Hover: bg-emerald-700 (darker)
- Active: brightness-90
- Disabled: opacity-50 cursor-not-allowed

#### Secondary Button
```jsx
<button className="px-4 py-2 border border-slate-300 text-slate-900 rounded-lg font-medium hover:bg-slate-50 transition-colors">
  Cancel
</button>
```

#### Icon Button
```jsx
<button className="p-2 hover:bg-slate-100 rounded-lg transition-colors text-slate-400 hover:text-slate-600">
  <IconComponent size={16} />
</button>
```

#### Ghost Button
```jsx
<button className="text-sm font-medium text-blue-600 hover:text-blue-700 hover:underline">
  Learn more
</button>
```

### Cards

#### Elevated Card
```jsx
<div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-8">
  {/* Content */}
</div>
```

**Properties**:
- Border: 1px solid #e2e8f0
- Shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1)
- Border Radius: 16px
- Padding: 32px

#### Glass Card (Admin)
```jsx
<div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 hover:border-slate-700 transition-all">
  {/* Content */}
</div>
```

#### Input Fields
```jsx
<input
  type="text"
  className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
  placeholder="Enter text"
/>
```

**States**:
- Default: border-slate-300
- Focus: ring-2 ring-emerald-500 ring-offset-2
- Error: ring-2 ring-red-500 border-red-300
- Disabled: bg-slate-100 opacity-50

#### Color Picker
```jsx
<div
  className="w-16 h-16 rounded-lg cursor-pointer border-2 border-slate-300 hover:border-slate-400 transition-colors"
  style={{ backgroundColor: color }}
  onClick={() => colorInput.click()}
/>
```

### Badges

#### Status Badge
```jsx
<span className="px-3 py-1 rounded-full text-xs font-medium bg-emerald-500/20 text-emerald-600">
  Active
</span>
```

**Variants**:
- Active: bg-emerald-500/20 text-emerald-600
- Inactive: bg-slate-200 text-slate-700
- Pending: bg-yellow-500/20 text-yellow-700

### Loaders

#### Dot Loader
```jsx
<div className="flex gap-2">
  <div className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '0s' }} />
  <div className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '0.2s' }} />
  <div className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '0.4s' }} />
</div>
```

#### Spinner
```jsx
<div className="w-8 h-8 rounded-full border-2 border-slate-300 border-t-blue-500 animate-spin" />
```

### Tables

#### Header Row
```jsx
<thead className="bg-slate-950 border-b border-slate-800">
  <tr className="text-sm text-slate-400 font-medium uppercase tracking-wider">
    <th className="px-6 py-4 text-left">Column Name</th>
  </tr>
</thead>
```

#### Body Row
```jsx
<tbody>
  <tr className="border-b border-slate-800 hover:bg-slate-800/50 transition-colors">
    <td className="px-6 py-4 text-slate-300">Content</td>
  </tr>
</tbody>
```

---

## Spacing System

```
0    0px
1    4px
2    8px
3    12px
4    16px
6    24px
8    32px
12   48px
16   64px
```

### Usage Patterns

```
Layout Padding:   px-6 py-8 (24px horizontal, 32px vertical)
Card Padding:     p-8 (32px all sides)
Section Gap:      gap-8 (32px between items)
Content Gap:      gap-4 (16px between items)
Form Spacing:     space-y-4 (16px between form fields)
```

---

## Effects & Animations

### Hover Effects

```css
/* Subtle Scale */
hover:scale-105 transition-transform

/* Brightness */
hover:brightness-110 transition-all

/* Shadow Elevation */
hover:shadow-lg transition-shadow

/* Color Change */
hover:bg-slate-700 transition-colors
```

### Transitions

```css
/* Standard */
transition-all duration-200

/* Slow */
transition-all duration-300

/* Fast */
transition-colors duration-150
```

### Animation Keyframes

#### Fade In
```css
@keyframes fade-in {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
.animate-fade-in {
  animation: fade-in 0.3s ease-out;
}
```

#### Bounce
```css
@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}
.animate-bounce {
  animation: bounce 1s infinite;
}
```

#### Pulse
```css
@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}
.animate-pulse {
  animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}
```

---

## Responsive Design

### Breakpoints

```css
Mobile:   0px - 640px   (default)
Tablet:   640px - 1024px (md:)
Desktop:  1024px+       (lg:)
```

### Common Patterns

```jsx
// Stack on mobile, side-by-side on desktop
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

// Hide on mobile
<div className="hidden lg:block">

// Full width on mobile, constrained on desktop
<div className="w-full max-w-6xl mx-auto">

// Responsive padding
<div className="px-4 sm:px-6 lg:px-8">

// Responsive font size
<h1 className="text-2xl md:text-3xl lg:text-4xl">
```

---

## Accessibility Guidelines

### Color Contrast
- Text on background: Minimum 4.5:1 (AA standard)
- Large text: Minimum 3:1
- Test with: https://webaim.org/resources/contrastchecker/

### Focus States
```jsx
className="focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
```

### ARIA Labels
```jsx
<button aria-label="Download QR code">
  <DownloadIcon />
</button>
```

### Keyboard Navigation
- Tab through interactive elements in logical order
- Buttons should be at least 44x44px on touch devices
- Forms should have associated labels

---

## Dark Mode Considerations

### Light Background (Owner Portal)
- Primary text: #0f172a (highest contrast)
- Secondary text: #64748b (good contrast)
- Borders: #e2e8f0 (subtle)

### Dark Background (Admin, Chat)
- Primary text: #ffffff (highest contrast)
- Secondary text: #cbd5e1 (good contrast)
- Borders: #475569 (subtle)

---

## File Organization

```
src/
├── components/
│   ├── AdminDashboard.jsx
│   ├── RestaurantDashboard.jsx
│   ├── CustomerChat.jsx
│   └── common/
│       ├── Button.jsx
│       ├── Card.jsx
│       ├── Badge.jsx
│       └── Loader.jsx
├── styles/
│   ├── index.css
│   └── animations.css
├── hooks/
│   ├── useAdminData.js
│   ├── useRestaurantUpload.js
│   └── useRestaurantChat.js
└── utils/
    └── api.js
```

---

## Naming Conventions

### CSS Classes
- Use Tailwind utility classes primarily
- Custom classes: `component-name__element--modifier`
- Example: `card__header--active`

### Components
- PascalCase: `AdminDashboard`, `RestaurantCard`
- Hooks: `useAdminData`, `useRestaurantChat`
- Utils: `formatDate`, `calculateStats`

### Props
- camelCase: `restaurantId`, `onUpload`, `isLoading`
- Booleans: `is*`, `has*`, `can*` prefixes

---

## Browser Defaults to Reset

```css
/* Remove default button styles */
button {
  border: none;
  background: none;
  cursor: pointer;
  font-family: inherit;
}

/* Remove default input styles */
input {
  border: none;
  background: none;
  font: inherit;
}

/* Remove default list styles */
ul, ol {
  list-style: none;
  padding: 0;
  margin: 0;
}
```

---

## Performance Tips

1. **Use Tailwind's @apply for reusable patterns**
   ```css
   @apply px-4 py-2 rounded-lg font-medium transition-colors;
   ```

2. **Lazy load images**
   ```jsx
   <img loading="lazy" src="..." alt="..." />
   ```

3. **Code split large components**
   ```jsx
   const AdminDashboard = lazy(() => import('./AdminDashboard'))
   ```

4. **Memoize expensive components**
   ```jsx
   export default memo(RestaurantCard)
   ```

5. **Optimize animations**
   - Use `transform` and `opacity` (hardware accelerated)
   - Avoid animating `width` and `height`
   - Use `will-change: transform` sparingly

---

This design system provides consistency across all three interfaces while maintaining distinct visual identities for each user role.
