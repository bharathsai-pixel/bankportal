import { memo } from 'react'

function NotificationPanel({ notifications, onRead, onDelete }) {
  return (
    <div className="notification-list">
      {notifications.map((notification) => (
        <article
          className={`notification-item ${notification.read ? 'read' : ''}`}
          key={notification.id}
          aria-label={`${notification.category}: ${notification.message}`}
        >
          <span aria-hidden="true">!</span>
          <div>
            <strong>{notification.category}</strong>
            <p>{notification.message}</p>
          </div>
          <div className="inline-actions">
            <button type="button" className="text-action" onClick={() => onRead(notification.id)}>
              Mark read
            </button>
            <button type="button" className="text-action" onClick={() => onDelete(notification.id)}>
              Delete
            </button>
          </div>
        </article>
      ))}
    </div>
  )
}

export default memo(NotificationPanel)
