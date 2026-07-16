import '../styles/globals.css'
import { AuthProvider } from '../context/AuthContext'
import { PreferencesProvider } from '../context/PreferencesContext'

export default function App({ Component, pageProps }){
  return (
    <PreferencesProvider>
      <AuthProvider>
        <Component {...pageProps} />
      </AuthProvider>
    </PreferencesProvider>
  )
}
