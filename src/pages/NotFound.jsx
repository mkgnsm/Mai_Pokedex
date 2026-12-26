import { Link } from 'react-router'
import { useTitle } from '../hooks'

export default function NotFound({ title = 'Page not found' }) {
  useTitle(title)
  return (
    <>
      <h1>{title}</h1>
      <Link to="/" className="btn btn-main">Back to field guide</Link>
    </>
  )
}