# MenuMind UI - Quick Start Implementation

## 5-Minute Setup

### 1. Copy Component
```bash
cp MenuMindUI.jsx src/pages/
```

### 2. Update Routes
```javascript
// src/App.jsx
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import MenuMindUI from './pages/MenuMindUI'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/*" element={<MenuMindUI />} />
      </Routes>
    </BrowserRouter>
  )
}
```

### 3. Install Lucide Icons
```bash
npm install lucide-react
```

### 4. Run
```bash
npm run dev
```

**That's it!** You now have three fully functional UIs running.

---

## Integration with Backend

### Admin Dashboard Integration

```javascript
// src/hooks/useAdminData.js
import { useState, useEffect } from 'react'

export function useAdminData() {
  const [restaurants, setRestaurants] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      fetch('/api/admin/restaurants').then(r => r.json()),
      fetch('/api/admin/stats').then(r => r.json())
    ]).then(([restaurantsData, statsData]) => {
      setRestaurants(restaurantsData)
      setStats(statsData)
      setLoading(false)
    })
  }, [])

  return { restaurants, stats, loading }
}
```

Then in AdminDashboard:
```javascript
const { restaurants, stats, loading } = useAdminData()

// Replace hardcoded values with dynamic data
<h2 className="text-4xl font-bold mb-4">{stats?.activeRestaurants || 0}</h2>
```

### Owner Portal Integration

```javascript
// src/hooks/useRestaurantUpload.js
import { useState } from 'react'

export function useRestaurantUpload() {
  const [loading, setLoading] = useState(false)
  const [qrCode, setQrCode] = useState(null)

  const uploadMenu = async (file, name, color) => {
    setLoading(true)
    
    const formData = new FormData()
    formData.append('file', file)
    formData.append('name', name)
    formData.append('accent_color', color)

    try {
      const response = await fetch('/upload', {
        method: 'POST',
        body: formData
      })
      
      const data = await response.json()
      
      // Fetch and set QR code
      const qrResponse = await fetch(`/qr/${data.id}`)
      const qrBlob = await qrResponse.blob()
      setQrCode(URL.createObjectURL(qrBlob))
      
      return data
    } finally {
      setLoading(false)
    }
  }

  return { uploadMenu, qrCode, loading }
}
```

Update RestaurantDashboard:
```javascript
const { uploadMenu, qrCode, loading } = useRestaurantUpload()

const handleUpload = async (e) => {
  const file = e.target.files?.[0]
  if (file) {
    const result = await uploadMenu(file, restaurantName, accentColor)
    setMenuUploaded(true)
    setQrCode(result.qr_url)
  }
}
```

### Customer Chat Integration

```javascript
// src/hooks/useRestaurantChat.js
import { useState, useCallback } from 'react'

export function useRestaurantChat(restaurantId) {
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)
  const [restaurantInfo, setRestaurantInfo] = useState(null)

  // Load restaurant info on mount
  useEffect(() => {
    fetch(`/chat/${restaurantId}/info`)
      .then(r => r.json())
      .then(data => {
        setRestaurantInfo(data)
        setMessages([{
          id: 1,
          type: 'bot',
          text: `Hi! 👋 Welcome to ${data.name}. What would you like to know about our menu?`
        }])
      })
  }, [restaurantId])

  const sendMessage = useCallback(async (text) => {
    const userMsg = { id: Date.now(), type: 'user', text }
    setMessages(prev => [...prev, userMsg])
    setLoading(true)

    try {
      const response = await fetch(`/chat/${restaurantId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text })
      })

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let botText = ''
      let botMsgId = Date.now() + 1

      const processStream = async () => {
        try {
          while (true) {
            const { done, value } = await reader.read()
            if (done) break

            const chunk = decoder.decode(value)
            const lines = chunk.split('\n')

            for (const line of lines) {
              if (line.startsWith('data: ')) {
                botText += line.replace('data: ', '')
                
                setMessages(prev => {
                  const updated = [...prev]
                  const botMsgIndex = updated.findIndex(m => m.id === botMsgId)
                  
                  if (botMsgIndex >= 0) {
                    updated[botMsgIndex].text = botText
                  } else {
                    updated.push({ id: botMsgId, type: 'bot', text: botText })
                  }
                  
                  return updated
                })
              }
            }
          }
        } finally {
          setLoading(false)
        }
      }

      await processStream()
    } catch (error) {
      console.error('Chat error:', error)
      setLoading(false)
    }
  }, [restaurantId])

  return { messages, loading, restaurantInfo, sendMessage }
}
```

Update CustomerChat:
```javascript
const { messages, loading, restaurantInfo, sendMessage } = useRestaurantChat(restaurantId)
const accentColor = restaurantInfo?.accent_color || '#f59e0b'

const handleSend = () => {
  if (!input.trim()) return
  sendMessage(input)
  setInput('')
}
```

---

## Environment Configuration

### .env.example
```
VITE_API_BASE_URL=http://localhost:8000
VITE_CHAT_API_KEY=your-openai-key
VITE_ADMIN_TOKEN=your-admin-token
```

### vite.config.js
```javascript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  define: {
    __API_BASE__: JSON.stringify(process.env.VITE_API_BASE_URL || 'http://localhost:8000')
  }
})
```

---

## Mock Data for Testing

### Admin Dashboard Test Data
```javascript
const mockRestaurants = [
  {
    id: '1',
    name: 'Namaste Kitchen',
    chats: 342,
    color: '#f59e0b',
    created: '2025-03-01',
    status: 'active'
  },
  {
    id: '2',
    name: 'Spice Route',
    chats: 156,
    color: '#ef4444',
    created: '2025-02-15',
    status: 'active'
  },
  // ... more restaurants
]
```

### Owner Portal Test Data
```javascript
const mockRestaurantData = {
  id: 'abc123',
  name: 'My Restaurant',
  accentColor: '#16a34a',
  created: '2025-02-01',
  totalChats: 234,
  topQuestions: 8,
  qrCode: 'data:image/png;base64,...'
}
```

### Chat Test Messages
```javascript
const mockMessages = [
  {
    id: 1,
    type: 'bot',
    text: 'Hi! 👋 Welcome to Namaste Kitchen. What would you like to know about our menu?'
  },
  {
    id: 2,
    type: 'user',
    text: 'Do you have vegetarian options?'
  },
  {
    id: 3,
    type: 'bot',
    text: 'We have several vegetarian options! Our Paneer Tikka and Dal Makhani are very popular. Would you like to know more about any specific dish?'
  }
]
```

---

## Testing Checklist

- [ ] Admin Dashboard loads without errors
- [ ] Restaurant table displays correctly on mobile
- [ ] Owner portal upload works
- [ ] Color picker changes accent color
- [ ] QR code displays and downloads
- [ ] Chat messages appear in real-time
- [ ] Mobile layout is responsive
- [ ] All buttons are clickable
- [ ] Text is readable (contrast)
- [ ] Images load properly

---

## Common Issues & Fixes

### Issue: "Module not found: 'lucide-react'"
```bash
npm install lucide-react
```

### Issue: Tailwind styles not applying
```javascript
// In index.css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

### Issue: API calls 404
```javascript
// Check your .env file
VITE_API_BASE_URL=http://localhost:8000
```

### Issue: Chat SSE not streaming
```javascript
// Verify backend returns:
// Content-Type: text/event-stream
// data: text\n\n
```

---

## Performance Optimization

### Code Splitting
```javascript
import { lazy, Suspense } from 'react'

const AdminDashboard = lazy(() => import('./AdminDashboard'))
const RestaurantDashboard = lazy(() => import('./RestaurantDashboard'))
const CustomerChat = lazy(() => import('./CustomerChat'))

// Use with Suspense
<Suspense fallback={<LoadingSpinner />}>
  <AdminDashboard />
</Suspense>
```

### Memoization
```javascript
import { memo } from 'react'

const RestaurantCard = memo(({ restaurant }) => (
  <div>... card content ...</div>
), (prevProps, nextProps) => prevProps.restaurant.id === nextProps.restaurant.id)
```

### Image Optimization
```javascript
// Use WebP with fallback
<picture>
  <source srcset="qr-code.webp" type="image/webp" />
  <img src="qr-code.png" alt="QR Code" />
</picture>
```

---

## Deployment Checklist

- [ ] Remove debug navigation buttons
- [ ] Set correct BASE_URL in .env
- [ ] Optimize images and assets
- [ ] Add security headers (CSP, X-Frame-Options)
- [ ] Enable HTTPS
- [ ] Configure CORS properly
- [ ] Test on mobile devices
- [ ] Monitor error logs
- [ ] Set up analytics
- [ ] Create admin user accounts

---

## Next Steps

1. **Week 1**: Integrate with backend APIs
2. **Week 2**: Add authentication and authorization
3. **Week 3**: Implement analytics and metrics
4. **Week 4**: Deploy to production
5. **Week 5**: Monitor and optimize based on real data

---

## Support

Need help? Check:
- MenuMind backend plan document
- MENUMIND_UI_GUIDE.md (comprehensive guide)
- React documentation: https://react.dev
- Tailwind docs: https://tailwindcss.com
