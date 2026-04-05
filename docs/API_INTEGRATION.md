# MenuMind API Integration Guide

## Overview

This guide shows exactly how to integrate the UI components with your backend API endpoints. Each example includes error handling, loading states, and real data flow.

---

## 1. Admin Dashboard Integration

### API Endpoints Needed

```
GET /api/admin/restaurants          → List all restaurants
GET /api/admin/stats                → Overall platform stats
DELETE /api/admin/restaurant/{id}   → Delete a restaurant
GET /api/admin/restaurant/{id}      → Get single restaurant details
```

### Implementation

```javascript
// src/hooks/useAdminData.js
import { useState, useEffect } from 'react'

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

export function useAdminData() {
  const [restaurants, setRestaurants] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        setError(null)

        // Fetch both in parallel
        const [restaurantsRes, statsRes] = await Promise.all([
          fetch(`${API_BASE}/api/admin/restaurants`, {
            headers: {
              'Authorization': `Bearer ${localStorage.getItem('admin_token')}`
            }
          }),
          fetch(`${API_BASE}/api/admin/stats`, {
            headers: {
              'Authorization': `Bearer ${localStorage.getItem('admin_token')}`
            }
          })
        ])

        if (!restaurantsRes.ok) throw new Error('Failed to fetch restaurants')
        if (!statsRes.ok) throw new Error('Failed to fetch stats')

        const restaurantsData = await restaurantsRes.json()
        const statsData = await statsRes.json()

        setRestaurants(restaurantsData)
        setStats(statsData)
      } catch (err) {
        setError(err.message)
        console.error('AdminData error:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const deleteRestaurant = async (id) => {
    try {
      const response = await fetch(`${API_BASE}/api/admin/restaurant/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('admin_token')}`
        }
      })

      if (!response.ok) throw new Error('Delete failed')

      setRestaurants(prev => prev.filter(r => r.id !== id))
      return true
    } catch (err) {
      setError(err.message)
      return false
    }
  }

  return { restaurants, stats, loading, error, deleteRestaurant }
}
```

### Update AdminDashboard Component

```javascript
import { useAdminData } from '../hooks/useAdminData'

const AdminDashboard = () => {
  const { restaurants, stats, loading, error, deleteRestaurant } = useAdminData()

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-white">Loading...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="bg-red-500/20 border border-red-500 text-red-200 px-6 py-4 rounded-lg">
          Error: {error}
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-950">
      {/* ... rest of component ... */}
      
      {/* Stats Cards with real data */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8">
          <p className="text-slate-400 text-sm font-medium uppercase tracking-wider mb-2">
            Active Restaurants
          </p>
          <h2 className="text-4xl font-bold mb-4">
            {stats?.activeRestaurants || 0}
          </h2>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8">
          <p className="text-slate-400 text-sm font-medium uppercase tracking-wider mb-2">
            Total Chats
          </p>
          <h2 className="text-4xl font-bold mb-4">
            {stats?.totalChats || 0}
          </h2>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8">
          <p className="text-slate-400 text-sm font-medium uppercase tracking-wider mb-2">
            Revenue
          </p>
          <h2 className="text-4xl font-bold mb-4">
            ${stats?.revenue || 0}
          </h2>
        </div>
      </div>

      {/* Restaurants Table with real data */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <tbody>
          {restaurants.map((r) => (
            <tr key={r.id} className="border-b border-slate-800 hover:bg-slate-800/50">
              <td className="px-6 py-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg" style={{ backgroundColor: r.accent_color }}></div>
                  <span className="font-medium">{r.name}</span>
                </div>
              </td>
              <td className="px-6 py-4">
                <span className="px-3 py-1 rounded-full text-xs font-medium bg-emerald-500/20 text-emerald-400">
                  {r.status}
                </span>
              </td>
              <td className="px-6 py-4 text-slate-300">{r.chat_count}</td>
              <td className="px-6 py-4 text-slate-500 text-sm">{new Date(r.created_at).toLocaleDateString()}</td>
              <td className="px-6 py-4 text-right">
                <button
                  onClick={() => deleteRestaurant(r.id)}
                  className="text-red-400 hover:text-red-300 p-2"
                >
                  <Trash2 size={16} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </div>
    </div>
  )
}
```

---

## 2. Restaurant Owner Portal Integration

### API Endpoints Needed

```
POST /upload                        → Upload menu PDF
GET /restaurant/{id}                → Get restaurant info
GET /qr/{id}                        → Get QR code image
DELETE /menu/{id}                   → Delete menu
GET /analytics/{id}                 → Get analytics
POST /restaurant/{id}/update        → Update restaurant info
```

### Implementation

```javascript
// src/hooks/useRestaurantPortal.js
import { useState, useEffect } from 'react'

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

export function useRestaurantPortal(restaurantId) {
  const [restaurant, setRestaurant] = useState(null)
  const [qrCode, setQrCode] = useState(null)
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState(null)

  // Load restaurant data on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        const response = await fetch(`${API_BASE}/restaurant/${restaurantId}`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('owner_token')}`
          }
        })

        if (!response.ok) throw new Error('Failed to load restaurant')

        const data = await response.json()
        setRestaurant(data)

        // Load QR code
        const qrResponse = await fetch(`${API_BASE}/qr/${restaurantId}`)
        const qrBlob = await qrResponse.blob()
        setQrCode(URL.createObjectURL(qrBlob))

        // Load analytics
        const analyticsResponse = await fetch(
          `${API_BASE}/analytics/${restaurantId}`,
          {
            headers: {
              'Authorization': `Bearer ${localStorage.getItem('owner_token')}`
            }
          }
        )
        if (analyticsResponse.ok) {
          const analyticsData = await analyticsResponse.json()
          setAnalytics(analyticsData)
        }
      } catch (err) {
        setError(err.message)
        console.error('Portal error:', err)
      } finally {
        setLoading(false)
      }
    }

    if (restaurantId) {
      fetchData()
    }
  }, [restaurantId])

  const uploadMenu = async (file, name, accentColor) => {
    try {
      setUploading(true)
      setError(null)

      const formData = new FormData()
      formData.append('file', file)
      formData.append('name', name)
      formData.append('accent_color', accentColor)

      const response = await fetch(`${API_BASE}/upload`, {
        method: 'POST',
        body: formData,
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('owner_token')}`
        }
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.detail || 'Upload failed')
      }

      const data = await response.json()

      // Refresh restaurant data
      const updatedResponse = await fetch(`${API_BASE}/restaurant/${data.id}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('owner_token')}`
        }
      })
      const updatedData = await updatedResponse.json()
      setRestaurant(updatedData)

      // Refresh QR code
      const qrResponse = await fetch(`${API_BASE}/qr/${data.id}`)
      const qrBlob = await qrResponse.blob()
      setQrCode(URL.createObjectURL(qrBlob))

      return { success: true, id: data.id }
    } catch (err) {
      setError(err.message)
      return { success: false, error: err.message }
    } finally {
      setUploading(false)
    }
  }

  const deleteMenu = async () => {
    try {
      const response = await fetch(`${API_BASE}/menu/${restaurantId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('owner_token')}`
        }
      })

      if (!response.ok) throw new Error('Delete failed')
      
      setQrCode(null)
      return { success: true }
    } catch (err) {
      setError(err.message)
      return { success: false, error: err.message }
    }
  }

  const updateRestaurant = async (name, accentColor) => {
    try {
      const response = await fetch(`${API_BASE}/restaurant/${restaurantId}/update`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('owner_token')}`
        },
        body: JSON.stringify({
          name,
          accent_color: accentColor
        })
      })

      if (!response.ok) throw new Error('Update failed')

      const data = await response.json()
      setRestaurant(data)
      return { success: true }
    } catch (err) {
      setError(err.message)
      return { success: false, error: err.message }
    }
  }

  return {
    restaurant,
    qrCode,
    analytics,
    loading,
    uploading,
    error,
    uploadMenu,
    deleteMenu,
    updateRestaurant
  }
}
```

### Update RestaurantDashboard Component

```javascript
import { useRestaurantPortal } from '../hooks/useRestaurantPortal'

const RestaurantDashboard = ({ restaurantId }) => {
  const {
    restaurant,
    qrCode,
    analytics,
    loading,
    uploading,
    error,
    uploadMenu,
    updateRestaurant
  } = useRestaurantPortal(restaurantId)

  const [name, setName] = useState('')
  const [color, setColor] = useState('#16a34a')

  useEffect(() => {
    if (restaurant) {
      setName(restaurant.name)
      setColor(restaurant.accent_color)
    }
  }, [restaurant])

  const handleUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    const result = await uploadMenu(file, name, color)
    if (!result.success) {
      alert(`Upload failed: ${result.error}`)
    }
  }

  const handleNameChange = async (newName) => {
    setName(newName)
    const result = await updateRestaurant(newName, color)
    if (!result.success) {
      alert(`Update failed: ${result.error}`)
    }
  }

  if (loading) {
    return <div>Loading...</div>
  }

  if (error && !restaurant) {
    return <div className="text-red-500">Error: {error}</div>
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* ... Header ... */}
      
      {/* Upload Section */}
      <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-8">
        <h2 className="text-2xl font-bold text-slate-900 mb-6">Upload Menu</h2>

        {uploading && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-blue-700">
            Uploading... Please wait.
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700 mb-4">
            {error}
          </div>
        )}

        {!qrCode ? (
          <div>
            {/* Upload input */}
            <input
              type="file"
              accept=".pdf"
              onChange={handleUpload}
              disabled={uploading}
              className="block w-full mb-4"
            />
          </div>
        ) : (
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-6 text-center">
            <p className="font-semibold text-emerald-900">Menu uploaded successfully!</p>
          </div>
        )}

        {/* Info fields */}
        <div className="space-y-4 mt-6">
          <input
            type="text"
            value={name}
            onChange={(e) => handleNameChange(e.target.value)}
            placeholder="Restaurant name"
            className="w-full px-4 py-3 border border-slate-300 rounded-lg"
          />
          <input
            type="color"
            value={color}
            onChange={(e) => {
              setColor(e.target.value)
              updateRestaurant(name, e.target.value)
            }}
            className="w-16 h-16 rounded-lg cursor-pointer"
          />
        </div>
      </div>

      {/* QR Code Section */}
      {qrCode && (
        <div className="mt-8 bg-white rounded-2xl shadow-lg border border-slate-200 p-8">
          <h3 className="text-lg font-bold mb-6">Your QR Code</h3>
          <img src={qrCode} alt="QR Code" className="w-64 h-64 mx-auto mb-6" />
          
          <button
            onClick={() => {
              const link = document.createElement('a')
              link.href = qrCode
              link.download = `${restaurant.name}-qr.png`
              link.click()
            }}
            className="w-full px-4 py-3 bg-emerald-600 text-white rounded-lg font-medium hover:bg-emerald-700"
          >
            Download QR
          </button>
        </div>
      )}

      {/* Analytics Section */}
      {analytics && (
        <div className="mt-8 grid grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow border border-slate-200 p-6">
            <p className="text-slate-600 text-sm font-medium mb-2">Total Chats</p>
            <h3 className="text-3xl font-bold">{analytics.total_chats}</h3>
            <p className="text-xs text-slate-500 mt-2">+{analytics.chats_this_week}% this week</p>
          </div>
          <div className="bg-white rounded-xl shadow border border-slate-200 p-6">
            <p className="text-slate-600 text-sm font-medium mb-2">Top Questions</p>
            <h3 className="text-3xl font-bold">{analytics.top_questions?.length || 0}</h3>
          </div>
        </div>
      )}
    </div>
  )
}
```

---

## 3. Customer Chat Integration

### API Endpoints Needed

```
GET /chat/{id}/info                 → Get restaurant info
POST /chat/{id}                     → Send message (SSE response)
```

### Implementation

```javascript
// src/hooks/useCustomerChat.js
import { useState, useEffect, useRef } from 'react'

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

export function useCustomerChat(restaurantId) {
  const [messages, setMessages] = useState([])
  const [restaurantInfo, setRestaurantInfo] = useState(null)
  const [loading, setLoading] = useState(false)
  const [streaming, setStreaming] = useState(false)
  const [error, setError] = useState(null)
  const eventSourceRef = useRef(null)

  // Load restaurant info on mount
  useEffect(() => {
    const fetchRestaurantInfo = async () => {
      try {
        const response = await fetch(`${API_BASE}/chat/${restaurantId}/info`)
        if (!response.ok) throw new Error('Failed to load restaurant info')

        const data = await response.json()
        setRestaurantInfo(data)

        // Initialize with greeting
        setMessages([{
          id: Date.now(),
          type: 'bot',
          text: `Hi! 👋 Welcome to ${data.name}. What would you like to know about our menu?`
        }])
      } catch (err) {
        setError(err.message)
        console.error('RestaurantInfo error:', err)
      }
    }

    if (restaurantId) {
      fetchRestaurantInfo()
    }

    return () => {
      // Cleanup EventSource on unmount
      if (eventSourceRef.current) {
        eventSourceRef.current.close()
      }
    }
  }, [restaurantId])

  const sendMessage = async (text) => {
    if (!text.trim() || streaming) return

    try {
      // Add user message to UI immediately
      const userMessage = {
        id: Date.now(),
        type: 'user',
        text: text.trim()
      }
      setMessages(prev => [...prev, userMessage])

      // Create placeholder for bot response
      const botMessageId = Date.now() + 1
      const botMessage = {
        id: botMessageId,
        type: 'bot',
        text: ''
      }
      setMessages(prev => [...prev, botMessage])
      setStreaming(true)

      // Open EventSource for streaming
      const eventSource = new EventSource(
        `${API_BASE}/chat/${restaurantId}?message=${encodeURIComponent(text)}`
      )

      eventSourceRef.current = eventSource

      let botText = ''

      eventSource.onmessage = (event) => {
        const chunk = event.data.replace('data: ', '')
        botText += chunk

        // Update bot message in real-time
        setMessages(prev => {
          const updated = [...prev]
          const botMsgIndex = updated.findIndex(m => m.id === botMessageId)
          if (botMsgIndex >= 0) {
            updated[botMsgIndex].text = botText
          }
          return updated
        })
      }

      eventSource.onerror = (err) => {
        console.error('Chat stream error:', err)
        eventSource.close()
        setStreaming(false)
        
        if (botText === '') {
          // If no text was streamed, show error
          setMessages(prev => {
            const updated = [...prev]
            const botMsgIndex = updated.findIndex(m => m.id === botMessageId)
            if (botMsgIndex >= 0) {
              updated[botMsgIndex].text = 'Sorry, something went wrong. Please try again.'
            }
            return updated
          })
        }
      }

      // Monitor connection
      const timeout = setTimeout(() => {
        if (streaming) {
          eventSource.close()
          setStreaming(false)
        }
      }, 30000) // 30 second timeout

      // Wait for stream to finish
      await new Promise((resolve) => {
        const checkComplete = setInterval(() => {
          if (eventSource.readyState === EventSource.CLOSED) {
            clearInterval(checkComplete)
            clearTimeout(timeout)
            resolve()
          }
        }, 100)
      })

      setStreaming(false)
    } catch (err) {
      setError(err.message)
      console.error('Chat error:', err)
      setStreaming(false)
    }
  }

  return {
    messages,
    restaurantInfo,
    loading: loading || !restaurantInfo,
    streaming,
    error,
    sendMessage
  }
}
```

### Update CustomerChat Component

```javascript
import { useCustomerChat } from '../hooks/useCustomerChat'
import { Send, RefreshCw } from 'lucide-react'

const CustomerChat = ({ restaurantId }) => {
  const { messages, restaurantInfo, loading, streaming, error, sendMessage } = useCustomerChat(restaurantId)
  const [input, setInput] = useState('')
  const messagesEndRef = useRef(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = () => {
    if (!input.trim() || streaming) return
    sendMessage(input)
    setInput('')
  }

  const accentColor = restaurantInfo?.accent_color || '#f59e0b'

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex flex-col">
      {/* Header */}
      {restaurantInfo && (
        <div className="border-b border-slate-700 bg-slate-800/50 backdrop-blur-sm px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-full"
              style={{ backgroundColor: accentColor }}
            ></div>
            <div>
              <h1 className="text-lg font-bold text-white">{restaurantInfo.name}</h1>
              <p className="text-xs text-slate-400">Ask about our menu</p>
            </div>
          </div>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-4">
        {error && (
          <div className="bg-red-500/20 border border-red-500 text-red-200 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-xs sm:max-w-md rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                msg.type === 'user'
                  ? 'bg-gradient-to-br from-slate-700 to-slate-600 text-white'
                  : 'bg-slate-700/50 text-slate-100 border border-slate-600'
              }`}
            >
              {msg.text}
            </div>
          </div>
        ))}

        {streaming && (
          <div className="flex justify-start">
            <div className="bg-slate-700/50 border border-slate-600 rounded-2xl px-4 py-3 flex gap-2">
              <div className="w-2 h-2 rounded-full bg-slate-400 animate-bounce"></div>
              <div className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              <div className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '0.4s' }}></div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="border-t border-slate-700 bg-slate-800/50 backdrop-blur-sm px-4 sm:px-6 py-4">
        <div className="flex gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            disabled={streaming || loading}
            placeholder="Ask about the menu..."
            className="flex-1 bg-slate-700/50 border border-slate-600 rounded-full px-4 py-3 text-white placeholder-slate-400 focus:outline-none focus:border-slate-500 text-sm disabled:opacity-50"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || streaming || loading}
            className="w-10 h-10 rounded-full flex items-center justify-center transition-all disabled:opacity-50"
            style={{ backgroundColor: accentColor }}
          >
            <Send size={18} className="text-white" />
          </button>
        </div>
        <p className="text-xs text-slate-500 mt-2 text-center">Powered by MenuMind</p>
      </div>
    </div>
  )
}

export default CustomerChat
```

---

## Error Handling Best Practices

### Network Errors

```javascript
const handleNetworkError = (error) => {
  if (error instanceof TypeError) {
    // Network failure
    return 'Unable to reach server. Please check your internet connection.'
  }
  return error.message
}
```

### API Response Errors

```javascript
const handleApiError = async (response) => {
  if (!response.ok) {
    try {
      const error = await response.json()
      return error.detail || error.message || 'Unknown error'
    } catch {
      return `Server error: ${response.status}`
    }
  }
  return null
}
```

### Retry Logic

```javascript
async function fetchWithRetry(url, options, retries = 3) {
  for (let i = 0; i < retries; i++) {
    try {
      const response = await fetch(url, options)
      if (response.ok) return response
      
      // Don't retry on 4xx errors (client error)
      if (response.status >= 400 && response.status < 500) {
        throw new Error(`Client error: ${response.status}`)
      }
    } catch (err) {
      if (i === retries - 1) throw err
      await new Promise(resolve => setTimeout(resolve, 1000 * (i + 1)))
    }
  }
}
```

---

## Authentication

### Token Management

```javascript
// src/utils/auth.js
export const getAuthToken = () => {
  return localStorage.getItem('auth_token')
}

export const setAuthToken = (token) => {
  localStorage.setItem('auth_token', token)
}

export const removeAuthToken = () => {
  localStorage.removeItem('auth_token')
}

export const getAuthHeaders = () => {
  const token = getAuthToken()
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  }
}
```

### API Interceptor

```javascript
// src/utils/api.js
const API_BASE = import.meta.env.VITE_API_BASE_URL

export async function apiCall(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`
  
  const defaultOptions = {
    headers: getAuthHeaders(),
    ...options
  }

  const response = await fetch(url, defaultOptions)

  // Handle 401 (Unauthorized)
  if (response.status === 401) {
    removeAuthToken()
    window.location.href = '/login'
    throw new Error('Session expired')
  }

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.detail || 'Request failed')
  }

  return response.json()
}
```

---

## Rate Limiting

### Client-Side Rate Limiting

```javascript
export function useRateLimit(limit = 5, windowMs = 1000) {
  const [timestamps, setTimestamps] = useState([])

  const checkLimit = useCallback(() => {
    const now = Date.now()
    const recent = timestamps.filter(t => now - t < windowMs)

    if (recent.length >= limit) {
      return false
    }

    setTimestamps([...recent, now])
    return true
  }, [timestamps, limit, windowMs])

  return checkLimit
}
```

---

## Example API Responses

### Upload Response
```json
{
  "id": "abc123",
  "qr_url": "https://yourdomain.com/chat/abc123",
  "name": "Namaste Kitchen",
  "accent_color": "#f59e0b",
  "created_at": "2025-03-01T10:00:00Z"
}
```

### Chat Response (SSE)
```
data: Hello\n\n
data: , how can I\n\n
data: help you today?\n\n
```

### Stats Response
```json
{
  "activeRestaurants": 3,
  "totalChats": 587,
  "revenue": 45.00,
  "topDishes": ["Paneer Tikka", "Dal Makhani"]
}
```

This guide provides everything needed to integrate the UI with your backend. Adjust endpoints and data structures as needed for your specific API design.
