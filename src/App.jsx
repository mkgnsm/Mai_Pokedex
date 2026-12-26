import { AppProvider } from './AppContext'
import AppRouter from './Router'

export default function App() {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  )
}