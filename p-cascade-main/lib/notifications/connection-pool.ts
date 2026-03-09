/**
 * In-memory connection pool for SSE connections
 * Maps userId -> SSE Response object
 */

interface Connection {
  controller: ReadableStreamDefaultController
  userId: string
  lastHeartbeat: Date
}

class ConnectionPool {
  private connections: Map<string, Connection> = new Map()

  /**
   * Add a connection to the pool
   */
  add(userId: string, controller: ReadableStreamDefaultController): void {
    this.connections.set(userId, {
      controller,
      userId,
      lastHeartbeat: new Date()
    })
  }

  /**
   * Remove a connection from the pool
   */
  remove(userId: string): void {
    this.connections.delete(userId)
  }

  /**
   * Get connection for a user
   */
  get(userId: string): Connection | undefined {
    return this.connections.get(userId)
  }

  /**
   * Check if user has active connection
   */
  hasConnection(userId: string): boolean {
    return this.connections.has(userId)
  }

  /**
   * Broadcast notification to a specific user
   */
  sendToUser(userId: string, data: any): boolean {
    const connection = this.connections.get(userId)
    if (!connection) return false

    try {
      const encoder = new TextEncoder()
      connection.controller.enqueue(
        encoder.encode(`data: ${JSON.stringify(data)}\n\n`)
      )
      return true
    } catch (error) {
      // Connection closed, remove it
      this.remove(userId)
      return false
    }
  }

  /**
   * Update last heartbeat for a connection
   */
  updateHeartbeat(userId: string): void {
    const connection = this.connections.get(userId)
    if (connection) {
      connection.lastHeartbeat = new Date()
    }
  }

  /**
   * Get all active connections
   */
  getAllConnections(): Connection[] {
    return Array.from(this.connections.values())
  }

  /**
   * Get connection count
   */
  getConnectionCount(): number {
    return this.connections.size
  }

  /**
   * Clean up stale connections (older than 5 minutes without heartbeat)
   */
  cleanupStaleConnections(): void {
    const now = new Date()
    const staleThreshold = 5 * 60 * 1000 // 5 minutes

    for (const [userId, connection] of this.connections.entries()) {
      const timeSinceHeartbeat = now.getTime() - connection.lastHeartbeat.getTime()
      if (timeSinceHeartbeat > staleThreshold) {
        try {
          connection.controller.close()
        } catch (error) {
          // Connection already closed
        }
        this.connections.delete(userId)
      }
    }
  }
}

// Singleton instance
export const connectionPool = new ConnectionPool()

