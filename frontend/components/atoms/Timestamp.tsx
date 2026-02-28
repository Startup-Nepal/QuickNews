import { formatDistanceToNow, format, differenceInHours } from 'date-fns'

interface TimestampProps {
  date: Date | string
  format?: 'relative' | 'absolute'
}

export const Timestamp: React.FC<TimestampProps> = ({ date, format: formatType = 'relative' }) => {
  const dateObj = typeof date === 'string' ? new Date(date) : date
  const now = new Date()

  // Calculate difference in hours
  const hoursDiff = Math.abs(differenceInHours(now, dateObj))

  let formatted = ''

  if (hoursDiff < 24) {
    formatted = 'few hours ago'
  } else {
    formatted =
      formatType === 'relative'
        ? formatDistanceToNow(dateObj, { addSuffix: true })
        : format(dateObj, 'MMM d, yyyy')
  }

  return <time dateTime={dateObj.toISOString()}>{formatted}</time>
}
