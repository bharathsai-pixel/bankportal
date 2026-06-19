import NotificationPanel from '../components/NotificationPanel'
import { useBank } from '../context/BankContext'

export default function Notifications() {
  const { notifications, markNotification, deleteNotification } = useBank()

  return (
    <section className="panel">
      <div className="section-heading">
        <h2>Notification Center</h2>
        <span>Money, loan, failed transaction, security</span>
      </div>
      <NotificationPanel
        notifications={notifications}
        onRead={markNotification}
        onDelete={deleteNotification}
      />
    </section>
  )
}
