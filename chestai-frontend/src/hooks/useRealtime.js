import { useEffect, useState } from 'react'
import { realtimeStream } from '../services/realtimeService'

/**
 * Subscribe to the live FastAPI SSE stream.
 * Returns { connected, telemetry, lastEvent, events }.
 */
export function useRealtime(onEvent) {
  const [connected, setConnected] = useState(realtimeStream.connected)
  const [telemetry, setTelemetry] = useState(realtimeStream.latestTelemetry)
  const [lastEvent, setLastEvent] = useState(realtimeStream.latestEvent)
  const [events, setEvents] = useState([])

  useEffect(() => {
    const unsub = realtimeStream.subscribe((msg) => {
      if (msg.type === 'connection') {
        setConnected(msg.connected)
        return
      }
      if (msg.type === 'telemetry') {
        setTelemetry(msg.payload)
        setConnected(true)
      } else {
        setLastEvent(msg)
        setEvents((prev) => [msg, ...prev.slice(0, 14)])
      }
      if (onEvent) onEvent(msg)
    })
    return unsub
  }, [onEvent])

  return { connected, telemetry, lastEvent, events }
}
