import { useState, useEffect } from 'react'
import { healthAPI } from '../services/api.js'

export default function ServerStatusBanner() {
  const [isServerOnline, setIsServerOnline] = useState(true)
  const [isChecking, setIsChecking] = useState(true)

  useEffect(() => {
    const checkServerStatus = async () => {
      try {
        await healthAPI.check()
        setIsServerOnline(true)
      } catch (error) {
        if (
          error.code === 'ERR_NETWORK' ||
          error.code === 'ECONNREFUSED' ||
          error.code === 'ECONNABORTED'
        ) {
          setIsServerOnline(false)
        } else {
          setIsServerOnline(true)
        }
      } finally {
        setIsChecking(false)
      }
    }

    checkServerStatus()
    const interval = setInterval(checkServerStatus, 15000)
    return () => clearInterval(interval)
  }, [])

  if (isChecking || isServerOnline) {
    return null
  }

  return (
    <div className="fixed top-0 left-0 right-0 z-50 bg-rose-600 px-4 py-3 text-white shadow-lg">
      <div className="mx-auto flex max-w-7xl items-center justify-between">
        <div>
          <p className="font-semibold text-sm">Backend API is currently unreachable</p>
          <p className="text-xs text-rose-100">
            Start the backend server with <code className="rounded bg-rose-700 px-1.5 py-0.5">npm run dev</code> inside <code className="rounded bg-rose-700 px-1.5 py-0.5">backend/</code>, or check <code className="rounded bg-rose-700 px-1.5 py-0.5">VITE_API_URL</code>.
          </p>
        </div>
      </div>
    </div>
  )
}
